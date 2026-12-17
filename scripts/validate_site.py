"""Validate the static publish directory and its approved release contract."""

import argparse
from collections import Counter
from dataclasses import dataclass, field
import hashlib
from html.parser import HTMLParser
import json
import os
from pathlib import Path
import re
import stat
import subprocess
import sys
from urllib.parse import unquote, urljoin, urlsplit
from xml.etree import ElementTree


ROOT = Path(__file__).resolve().parent.parent
VOID_ELEMENTS = set("area base br col embed hr img input link meta param source track wbr".split())
TEXT_EXTENSIONS = {".html", ".css", ".js", ".svg", ".xml", ".txt", ".json", ".md"}
CSS_REFERENCES = re.compile(
    r"""url\(\s*(?:"([^"]*)"|'([^']*)'|([^\s)]+))\s*\)|@import\s+["']([^"']+)["']""",
    re.IGNORECASE,
)
SECRET_PATTERNS = {
    "private key": r"-----BEGIN (?:[A-Z0-9 ]+ )?PRIVATE KEY-----",
    "provider access token": r"\b(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,}|"
    r"(?:AKIA|ASIA)[A-Z0-9]{16}|xox[baprs]-[A-Za-z0-9-]{10,}|AIza[\w-]{35})\b",
    "credential assignment": r"""(?i)\b(?:AccountKey|SharedAccessKey|client[_ -]?secret|"""
    r"""api[_ -]?key|access[_ -]?token|password)["']?\s*[:=]\s*["']?[A-Za-z0-9_./+=-]{12,}""",
    "signed access URL": r"(?i)[?&](?:sig|x-amz-signature|x-goog-signature)=[\w%+/=-]{16,}",
    "URL with embedded credentials": r"(?i)https?://[^\s/@:]+:[^\s/@]+@",
}
REVIEW_PATTERN = re.compile(
    r"(?i)\b(?:tenant[ _-]?id|subscription[ _-]?id|client[ _-]?id|ticket[ _-]?id)"
    r"""["']?\s*[:=]\s*["']?[a-z0-9][a-z0-9-]{7,}"""
)


class ToolError(Exception):
    """A prerequisite, invocation or tool execution failure."""


def strict_json(source):
    def unique(pairs):
        result = dict(pairs)
        if len(result) != len(pairs):
            raise ValueError("duplicate JSON key")
        return result

    def invalid_constant(_value):
        raise ValueError("non-JSON numeric constant")

    return json.loads(source, object_pairs_hook=unique, parse_constant=invalid_constant)


def digest(path):
    with path.open("rb") as stream:
        return hashlib.file_digest(stream, "sha256").hexdigest()


@dataclass
class Element:
    tag: str
    attrs: dict
    line: int
    children: list = field(default_factory=list)
    parent: "Element | None" = field(default=None, repr=False, compare=False)

    def elements(self):
        for child in self.children:
            if isinstance(child, Element):
                yield child
                yield from child.elements()

    def raw_text(self):
        return "".join(child.raw_text() if isinstance(child, Element) else child for child in self.children)

    def text(self):
        return " ".join(self.raw_text().split())

    def has_class(self, name):
        return name in self.attrs.get("class", "").split()

    def is_rendered_markup(self):
        element = self
        while element is not None:
            if element.tag == "template" or "hidden" in element.attrs or element.attrs.get("aria-hidden") == "true":
                return False
            element = element.parent
        return True


class Document(HTMLParser):
    def __init__(self, source):
        super().__init__(convert_charrefs=True)
        self.root = Element("", {}, 1)
        self.stack = [self.root]
        self.feed(source)
        self.close()
        self.elements = list(self.root.elements())
        self.ids = Counter(element.attrs["id"] for element in self.elements if "id" in element.attrs)

    def handle_starttag(self, tag, attrs):
        element = Element(tag, {key: value or "" for key, value in attrs}, self.getpos()[0], parent=self.stack[-1])
        self.stack[-1].children.append(element)
        if tag not in VOID_ELEMENTS:
            self.stack.append(element)

    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)
        if tag not in VOID_ELEMENTS:
            self.stack.pop()

    def handle_endtag(self, tag):
        for index in range(len(self.stack) - 1, 0, -1):
            if self.stack[index].tag == tag:
                del self.stack[index:]
                break

    def handle_data(self, data):
        self.stack[-1].children.append(data)


class Validation:
    def __init__(self, site, contract):
        self.site = site
        self.contract = contract
        self.origin = contract["origin"]
        self.project_routes = {f"/projects/{project}.html" for project in contract["projects"]}
        self.indexable = set(contract["navigation"]) | self.project_routes
        self.routes = {route: ("index.html" if route == "/" else route[1:])
                       for route in self.indexable | set(contract["noindex"])}
        self.redirects = {rule["route"]: rule["redirect"] for rule in contract["routing"]["routes"]}
        self.files = set()
        self.expected_files = set()
        self.sources = {}
        self.documents = {}
        self.svg_ids = {}
        self.external_hosts = set()
        self.sensitive_sources = set()
        self.errors = 0
        self.warnings = 0

    def report(self, path, message, line=None, *, advisory=False):
        self.warnings += int(advisory)
        self.errors += int(not advisory)
        location = f"{path}:{line}" if line else path
        print(f"{location}: {'warning' if advisory else 'error'}: {message}", flush=True)

    def require(self, condition, path, message, line=None):
        if not condition:
            self.report(path, message, line)

    def inventory(self):
        expected = (set(self.routes.values()) | set(self.contract["additional_public_files"]) |
                    set(self.contract["scripts"]) |
                    {path[1:] for path in (*self.contract["icons"], self.contract["public_cv"],
                                           self.contract["social_image"])})
        self.expected_files = expected

        def walk_error(error):
            raise error

        for directory, folders, files in os.walk(self.site, onerror=walk_error):
            for name in sorted(folders + files):
                path = Path(directory, name)
                relative = path.relative_to(self.site).as_posix()
                info = path.lstat()
                reparse = getattr(info, "st_file_attributes", 0) & stat.FILE_ATTRIBUTE_REPARSE_POINT
                if reparse or path.is_symlink() or not (stat.S_ISREG(info.st_mode) or stat.S_ISDIR(info.st_mode)):
                    self.report("site/", "Remove a symlink, reparse point or special file from the publish tree.")
                    if name in folders:
                        folders.remove(name)
                elif stat.S_ISREG(info.st_mode):
                    self.files.add(relative)

        # Filesystem enumeration preserves actual casing even on Windows.
        self.case_paths = {path.casefold(): path for path in sorted(self.files)}
        for path in sorted(expected - self.files):
            self.report(path, "Approved public file is missing or uses different filename casing.")
        for path in sorted(self.files - expected):
            directory = path.rpartition("/")[0]
            self.report(f"site/{directory}/" if directory in {"assets", "assets/images", "assets/documents", "assets/js",
                                                              "assets/css", "projects"} else "site/",
                        "Unapproved file in this directory. Remove it or obtain approval before updating the allowlist.")
        for path in sorted(self.files & expected):
            if Path(path).suffix in TEXT_EXTENSIONS:
                try:
                    self.sources[path] = (self.site / path).read_text(encoding="utf-8")
                except UnicodeError:
                    self.report(path, "Public text must be valid UTF-8.")
        cv = self.contract["public_cv"][1:]
        if cv in self.files:
            self.require(digest(self.site / cv) == self.contract["public_cv_sha256"], cv,
                         "PDF differs from the approved public CV. Confirm publication approval before updating the digest.")

    def check_confidentiality(self, path, source):
        for label, pattern in SECRET_PATTERNS.items():
            for match in re.finditer(pattern, source):
                self.sensitive_sources.add(path)
                self.report(path, f"Possible {label}. Remove it or have the owner investigate privately.",
                            source.count("\n", 0, match.start()) + 1)
        for match in REVIEW_PATTERN.finditer(source):
            self.report(path, "Review a possible internal identifier before publication.",
                        source.count("\n", 0, match.start()) + 1, advisory=True)

    def local_reference(self, value, base):
        target = urlsplit(urljoin(f"{self.origin}/{base}", value))
        site_host = urlsplit(self.origin).hostname
        if target.scheme in {"http", "https"} and target.hostname != site_host:
            if target.hostname:
                self.external_hosts.add(target.hostname)
            return None
        if target.scheme not in {"http", "https"}:
            return None
        return unquote(target.path), unquote(target.fragment)

    def check_reference(self, value, path, line=None, *, local_asset=False):
        try:
            reference = self.local_reference(value, path)
            if reference is None and local_asset:
                scheme = urlsplit(urljoin(self.origin, value)).scheme
                self.require(scheme == "data", path, "Page assets must be local or embedded.", line)
        except ValueError:
            self.report(path, "Malformed URL reference.", line)
            return
        if reference is None:
            return
        route, fragment = reference
        route = self.redirects.get(route, route)
        destination = self.routes.get(route, route.removeprefix("/"))
        if destination not in self.files:
            exact = self.case_paths.get(destination.casefold())
            if exact:
                hint = f" Use {exact}." if exact in self.expected_files else ""
                self.report(path, "Local reference has incorrect path casing." + hint, line)
            else:
                self.report(path, "Local reference is missing. Check the path in the referenced element.", line)
            return
        targets = self.documents[destination].ids if destination in self.documents else self.svg_ids.get(destination)
        if fragment and targets is not None:
            fragment = fragment.split(":~:text=", 1)[0]
            self.require(not fragment or fragment in targets or
                         (destination in self.documents and fragment.lower() == "top"), path,
                         f"Fragment is missing from {destination}. Check its ID and casing.", line)

    def check_css_references(self, source, path, first_line=1):
        # Preserve line offsets when removing comments.
        source = re.sub(r"/\*.*?\*/", lambda match: "\n" * match[0].count("\n"), source, flags=re.S)
        for match in CSS_REFERENCES.finditer(source):
            value = next(group for group in match.groups() if group is not None)
            if not value.startswith("#") or path in self.documents or path in self.svg_ids:
                self.check_reference(value, path, first_line + source.count("\n", 0, match.start()),
                                     local_asset=True)

    def check_links(self, path, document):
        self.require(all(value == 1 for value in document.ids.values()), path, "Duplicate HTML IDs.")
        for element in document.elements:
            tag, attrs = element.tag, element.attrs
            self.require(tag != "base", path, "Remove the base element. The site uses document-relative URLs.", element.line)
            for key in ("href", "src", "poster", "action", "formaction", "xlink:href", "data"):
                if key in attrs and (key != "data" or tag == "object"):
                    self.check_reference(attrs[key], path, element.line,
                                         local_asset=tag not in {"a", "area", "form", "button", "input"}
                                         or key in {"src", "poster"})
            for key in ("srcset", "imagesrcset"):
                remaining = attrs.get(key, "").strip(" ,")
                while remaining:
                    url = remaining.split(maxsplit=1)[0]
                    self.check_reference(url.rstrip(","), path, element.line, local_asset=True)
                    if url.endswith(","):
                        remaining = remaining[len(url):].strip(" ,")
                    else:
                        remaining = remaining[len(url):].partition(",")[2].strip(" ,")
            for key in ("aria-controls", "aria-describedby", "aria-labelledby", "for", "headers"):
                if key in attrs:
                    self.require(all(item in document.ids for item in attrs[key].split()), path,
                                 f"{key} references a missing ID. Check the spelling and casing.", element.line)
            if "style" in attrs:
                self.check_css_references(attrs["style"], path, element.line)
            if tag == "style":
                self.check_css_references(element.raw_text(), path, element.line)

    def check_metadata(self, route, path, document):
        elements = document.elements
        heads = [element for element in elements if element.tag == "head"]
        head = list(heads[0].elements()) if len(heads) == 1 else []
        titles = [element.text() for element in head if element.tag == "title"]
        self.require(len(titles) == 1 and bool(titles[0]), path, "Add one non-empty title in the document head.")
        meta = {}
        for element in head:
            if element.tag == "meta":
                key = element.attrs.get("name") or element.attrs.get("property")
                if key:
                    key = key.lower()
                    self.require(key not in meta, path, "Duplicate named metadata.", element.line)
                    meta[key] = element.attrs.get("content", "")
        description = meta.get("description", "").strip()
        self.require(bool(description), path, "Add a non-empty meta description.")
        noindex = route in self.contract["noindex"]
        robots = {v for v in re.split(r"[\s,]+", meta.get("robots", "").lower()) if v}
        self.require(("noindex" in robots) == noindex and "none" not in robots and
                     "googlebot" not in meta and "bingbot" not in meta, path,
                     "Robots directives conflict with the approved indexability.")
        links = [element.attrs for element in head if element.tag == "link"]
        canonical = [item.get("href") for item in links if "canonical" in item.get("rel", "").split()]
        self.require(canonical == ([] if route == self.contract["error_page"] else [self.origin + route]),
                     path, "Check the absolute production canonical URL.")
        icons = [item.get("href") for item in links if "icon" in item.get("rel", "").split()]
        self.require(Counter(icons) == Counter(self.contract["icons"]), path, "Expected the shared SVG and ICO links.")
        if route != self.contract["error_page"]:
            image_url = self.origin + self.contract["social_image"]
            expected = {"og:type": "website", "og:site_name": self.contract["site_name"],
                        "og:locale": self.contract["language"].replace("-", "_"),
                        "og:url": self.origin + route, "og:title": titles[0] if titles else "",
                        "og:description": description, "og:image": image_url,
                        "og:image:type": "image/png", "twitter:card": "summary"}
            for key, value in expected.items():
                self.require(meta.get(key) == value, path, f"Check the {key} metadata against the approved page or asset.")
            self.require(bool(meta.get("og:image:alt", "").strip()), path, "Add a social image text alternative.")
            image = self.contract["social_image"][1:]
            if image in self.files:
                with (self.site / image).open("rb") as stream:
                    header = stream.read(24)
                self.require(header.startswith(b"\x89PNG\r\n\x1a\n") and len(header) == 24 and
                             header[12:16] == b"IHDR" and
                             all(int.from_bytes(header[offset:offset + 4], "big") > 0 and
                                 meta.get(f"og:image:{dimension}") == str(int.from_bytes(header[offset:offset + 4], "big"))
                                 for offset, dimension in ((16, "width"), (20, "height"))),
                             path, "The social image must be PNG and match its declared dimensions.")
        self.check_json_ld(route, path, elements)
        self.require(meta.get("referrer") == "no-referrer", path, "Retain the approved referrer policy.")
        scripts = [element for element in elements if element.tag == "script" and
                   element.attrs.get("type") != "application/ld+json"]
        expected_scripts = {f"/{file}": ("module" if kind == "module" else "")
                            for file, kind in self.contract["scripts"].items()}
        actual_scripts = [(script.attrs.get("src"), script.attrs.get("type", "")) for script in scripts]
        self.require(Counter(actual_scripts) == Counter(expected_scripts.items()) and
                     all(not script.text() for script in scripts), path,
                     "Use only the approved first-party scripts with their expected script types.")
        self.require(sum(element.tag == "script" and element.attrs.get("src") ==
                         self.contract["analytics_module"] for element in head) == 1,
                     path, "Load the first-party consent module exactly once in the head.")
        return titles[0] if titles else "", description

    def check_json_ld(self, route, path, elements):
        scripts = [element for element in elements if element.tag == "script" and
                   element.attrs.get("type") == "application/ld+json"]
        self.require(len(scripts) == (1 if route == "/about.html" else 0), path,
                     "Expected a single Person JSON-LD block on About only.")
        for script in scripts:
            try:
                person = strict_json(script.raw_text())
            except ValueError:
                self.report(path, "Invalid JSON-LD. Check JSON syntax and duplicate keys.", script.line)
                continue
            approved = self.contract["person"]
            expected = {"@context": "https://schema.org", "@type": "Person",
                        "@id": self.origin + route + "#person", "url": self.origin + route,
                        "name": approved["name"], "jobTitle": approved["jobTitle"], "sameAs": approved["sameAs"],
                        "worksFor": {"@type": "Organization", "name": approved["employer"]}}
            self.require(isinstance(person, dict) and all(person.get(k) == v for k, v in expected.items()) and
                         set(person) == set(expected) | {"description"} and
                         isinstance(person.get("description"), str) and bool(person["description"].strip()),
                         path, "Person JSON-LD must match the approved profile fields and approved social links.", script.line)

    def check_shared(self, route, path, document):
        elements = document.elements
        headers = [element for element in elements if element.tag == "header" and element.has_class("site-header")]
        footers = [element for element in elements if element.tag == "footer" and element.has_class("site-footer")]
        self.require(len(headers) == len(footers) == 1, path, "Expected one shared header and footer.")
        if len(headers) != 1 or len(footers) != 1:
            return
        header = list(headers[0].elements())
        nav = [element for element in header if element.tag == "nav" and
               element.attrs.get("id") == "primary-navigation" and element.attrs.get("aria-label") == "Primary"]
        toggles = [element for element in header if element.tag == "button" and
                   element.attrs.get("aria-controls") == "primary-navigation" and
                   element.attrs.get("aria-expanded") == "false" and "hidden" in element.attrs and
                   element.attrs.get("aria-label")]
        self.require(len(nav) == len(toggles) == 1, path, "Check the primary navigation and mobile disclosure.")
        if len(nav) == 1:
            links = [element for element in nav[0].elements() if element.tag == "a"]
            expected = list(self.contract["navigation"].items())
            actual = [(link.attrs.get("href"), link.text()) for link in links]
            cv_links = [link for link in links if "download" in link.attrs]
            cv_target = None
            if len(cv_links) == 1:
                try:
                    cv_target = self.local_reference(cv_links[0].attrs.get("href", ""), path)
                except ValueError:
                    pass  # The link checker reports the malformed URL.
            self.require(len(links) == len(expected) + 1 and actual[:-1] == expected and
                         len(cv_links) == 1 and cv_links[0] is links[-1] and cv_links[0].text() == "Download CV" and
                         cv_target == (self.contract["public_cv"], ""),
                         path, "Check the shared primary links, their order and the public CV download.")
            current = [link.attrs.get("href") for link in links if link.attrs.get("aria-current") == "page"]
            parent = [link.attrs.get("href") for link in links if link.has_class("site-nav__link--section-current")]
            self.require(current == ([route] if route in self.contract["navigation"] else []) and
                         parent == (["/projects.html"] if route in self.project_routes else []), path,
                         "Check the primary navigation's current-page or current-section state.")
        footer_links = [(element.attrs.get("href"), element.text()) for element in footers[0].elements()
                        if element.tag == "a"]
        self.require(footer_links == [(self.contract["cookie_preferences"], "Cookie preferences"),
                                      (self.contract["person"]["sameAs"][-1], "GitHub")], path,
                     "Check the shared Cookie preferences and GitHub footer links.")

    def check_catalogue(self, path, document, featured):
        projects = self.contract["projects"]
        categories = self.contract["categories"]
        statuses = self.contract["statuses"]
        cards = [element for element in document.elements if "data-project-id" in element.attrs]
        ids = [card.attrs["data-project-id"] for card in cards]
        self.require(ids == (self.contract["featured"] if featured else list(projects)), path,
                     "Check the approved project count, unique IDs and card order.")
        for card, project_id in zip(cards, ids):
            if project_id not in projects:
                continue
            project = projects[project_id]
            children = list(card.elements())
            memberships = [(item.attrs["data-category"], item.text()) for item in children if "data-category" in item.attrs]
            self.require(Counter(memberships) == Counter((category, categories[category])
                         for category in project["categories"]), path, f"Check categories for {project_id}.", card.line)
            classification = [item.text() for item in children if item.has_class("project-card__type")]
            maturity = [item.text() for item in children if item.has_class("project-status")]
            study = [item.attrs.get("href") for item in children if item.tag == "a" and item.text() == "Read case study"]
            self.require(card.tag == "article" and card.is_rendered_markup()
                         and card.attrs.get("data-status") == project["status"] and
                         classification == [project["classification"]] and maturity == [statuses[project["status"]]] and
                         study == [f"/projects/{project_id}.html"], path,
                         f"Check visibility, classification, maturity and case-study link for {project_id}.", card.line)
        if featured:
            return
        counts = Counter(category for project in projects.values() for category in project["categories"])
        expected = [("", f"All ({len(projects)})", "true")]
        expected += [(key, f"{label} ({counts[key]})", "false") for key, label in categories.items()]
        filters = [(item.attrs["data-project-filter"], item.text(), item.attrs.get("aria-pressed"))
                   for item in document.elements if item.tag == "button" and "data-project-filter" in item.attrs]
        self.require(filters == expected, path, "Check project filter labels, counts, order and default selection.")
        totals = Counter(project["status"] for project in projects.values())
        totals["total"] = len(projects)
        metrics = [(item.attrs["data-project-metric"], child.text().lstrip("0"))
                   for item in document.elements if "data-project-metric" in item.attrs
                   for child in item.elements() if child.tag == "dd"]
        self.require(Counter(metrics) == Counter((name, str(count)) for name, count in totals.items()), path,
                     "Check the catalogue totals by maturity status.")

    def check_release_files(self):
        path = "sitemap.xml"
        if path in self.sources:
            ns = "{http://www.sitemaps.org/schemas/sitemap/0.9}"
            try:
                root = ElementTree.fromstring(self.sources[path])
                locations = [element.text for element in root.findall(f"{ns}url/{ns}loc")]
                self.require(root.tag == f"{ns}urlset" and len(root) == len(locations) and
                             Counter(locations) == Counter(self.origin + route for route in self.indexable), path,
                             "Sitemap entries must match the indexable production canonicals once each.")
            except ElementTree.ParseError as error:
                self.report(path, "Invalid sitemap XML.", error.position[0])
        path = "robots.txt"
        if path in self.sources:
            rules = [line.split("#", 1)[0].strip() for line in self.sources[path].splitlines()]
            self.require([rule for rule in rules if rule] ==
                         ["User-agent: *", "Allow: /", f"Sitemap: {self.origin}/sitemap.xml"], path,
                         "Expected unrestricted crawling and the production sitemap URL.")
        path = "staticwebapp.config.json"
        if path in self.sources:
            try:
                config = strict_json(self.sources[path])
            except ValueError:
                self.report(path, "Invalid SWA JSON. Check syntax and duplicate keys.")
            else:
                self.require(config == self.contract["routing"], path,
                             "Only the approved legacy 301 and custom 404 rewrite are allowed.")
        for source, target in self.redirects.items():
            self.require(source not in self.routes and source[1:] not in self.files and
                         target not in self.redirects and target in self.routes and self.routes[target] in self.files,
                         path, "A redirect shadows a public route, chains or loops, or targets a missing page.")
        error_target = self.contract["routing"]["responseOverrides"]["404"]["rewrite"]
        self.require(error_target in self.routes and self.routes[error_target] in self.files and
                     error_target not in self.redirects, path, "The 404 rewrite must target an existing page without redirects.")

    def run(self, supporting_docs):
        self.inventory()
        for path, source in self.sources.items():
            self.check_confidentiality(path, source)
            if path.endswith(".html"):
                self.documents[path] = Document(source)
            if path.endswith(".svg"):
                try:
                    svg = ElementTree.fromstring(source)
                    self.svg_ids[path] = {item.attrib["id"] for item in svg.iter() if "id" in item.attrib}
                    self.require(svg.tag == "{http://www.w3.org/2000/svg}svg", path, "Expected an SVG root element.")
                except ElementTree.ParseError as error:
                    self.report(path, "Invalid SVG XML.", error.position[0])
        for file in sorted(supporting_docs.rglob("*.md")):
            self.check_confidentiality(file.relative_to(supporting_docs.parent).as_posix(),
                                       file.read_text(encoding="utf-8"))
        seen = ({}, {})
        for route, path in sorted(self.routes.items()):
            if path not in self.documents:
                continue
            document = self.documents[path]
            self.check_links(path, document)
            self.check_shared(route, path, document)
            for label, value, previous in zip(("title", "description"),
                                              self.check_metadata(route, path, document), seen):
                key = value.casefold()
                if key and key in previous:
                    self.report(path, f"Duplicate {label} also used by {previous[key]}.")
                previous[key] = path
            if route in {"/", "/projects.html"}:
                self.check_catalogue(path, document, featured=route == "/")
        for path, source in self.sources.items():
            if path.endswith((".css", ".svg")):
                self.check_css_references(source, path)
            if path in self.svg_ids:
                for element in ElementTree.fromstring(source).iter():
                    for key in ("href", "{http://www.w3.org/1999/xlink}href"):
                        if key in element.attrib:
                            self.check_reference(element.attrib[key], path,
                                                 local_asset=element.tag != "{http://www.w3.org/2000/svg}a")
        self.check_release_files()
        self.report("site/", f"{len(self.external_hosts)} external hosts referenced. Link availability was not queried.",
                    advisory=True)
        self.report("site/", "Owner review still applies to publication rights and confidential material in PDFs and imagery.",
                    advisory=True)


def execute(args, *, source=None):
    try:
        return subprocess.run(args, input=source, capture_output=True, encoding="utf-8",
                              errors="replace", timeout=90, check=False)
    except (OSError, subprocess.TimeoutExpired) as error:
        raise ToolError(f"{args[0]} could not run. Check its path and permissions.") from error


def run_language_checks(validation, args):
    tools = validation.contract["tools"]
    if not args.vnu_jar.is_file() or digest(args.vnu_jar) != tools["nu_sha256"]:
        raise ToolError("Supply the checksum-verified Nu artifact with --vnu-jar. See docs/validation.md.")
    node = execute([args.node, "--version"])
    java = execute([args.java, "-version"])
    if node.returncode or node.stdout.strip() != "v" + tools["node_version"]:
        raise ToolError(f"Use Node.js {tools['node_version']} via --node.")
    if java.returncode or not re.search(r'\bversion "' + re.escape(tools["java_version"]) + r'"', java.stderr + java.stdout):
        raise ToolError(f"Use Java {tools['java_version']} via --java.")

    files = [str(validation.site / path) for path in sorted(validation.sources) if path.endswith((".html", ".css"))]
    if not files:
        raise ToolError("No HTML or CSS inputs were available for Nu.")
    result = execute([args.java, "-jar", str(args.vnu_jar.resolve()), "--format", "json", "--also-check-css", *files])
    try:
        output = json.loads(result.stderr.strip() or result.stdout.strip())
        messages = output["messages"]
    except (ValueError, KeyError, TypeError) as error:
        raise ToolError("Nu did not return structured diagnostics. Check the Java runtime and Nu artifact.") from error
    errors = 0
    for item in messages:
        kind = item.get("type")
        if kind in {"non-document-error", "fatal"}:
            raise ToolError("Nu could not process one or more local inputs.")
        if kind != "error" and item.get("subType") != "warning":
            continue
        reported = unquote(urlsplit(item.get("url", "")).path).replace("\\", "/")
        path = next((file for file in validation.sources if reported.endswith("/" + file)), "Nu")
        line = item.get("lastLine", item.get("firstLine"))
        message = item.get("message", "")
        # Nu's extract and Node's source excerpt can contain raw page data.
        for pattern in SECRET_PATTERNS.values():
            message = re.sub(pattern, "[redacted]", message)
        if path in validation.sensitive_sources:
            message = "Markup or CSS diagnostic in a file flagged for possible sensitive material."
        errors += int(kind == "error")
        validation.report(path, f"Nu: {message}", line, advisory=kind != "error")
    if result.returncode not in (0, 1) or (result.returncode and not errors):
        raise ToolError("Nu returned a failure without document errors.")
    print(f"Nu checked {len(files)} HTML/CSS files.", flush=True)

    scripts = validation.contract["scripts"]
    for path, kind in scripts.items():
        if path not in validation.sources:
            continue  # Inventory has already reported this as a blocking finding.
        result = execute([args.node, f"--input-type={kind}", "--check", "-"], source=validation.sources[path])
        if result.returncode:
            if result.returncode != 1 or "SyntaxError:" not in result.stderr:
                raise ToolError("Node could not complete its syntax check.")
            match = re.search(r"\[stdin\]:(\d+)", result.stderr)
            validation.report(path, "JavaScript syntax error. Inspect the indicated line with Node --check.",
                              int(match[1]) if match else None)
    print(f"Node checked {sum(path in validation.sources for path in scripts)} JavaScript files.", flush=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--site", type=Path, default=ROOT / "site")
    parser.add_argument("--contract", type=Path, default=ROOT / "scripts/site_contract.json")
    parser.add_argument("--supporting-docs", type=Path, default=ROOT / "docs/case-studies")
    parser.add_argument("--vnu-jar", required=True, type=Path)
    parser.add_argument("--java", default="java")
    parser.add_argument("--node", default="node")
    args = parser.parse_args()
    try:
        if not args.site.is_dir() or not args.supporting_docs.is_dir():
            raise ToolError("Provide existing --site and --supporting-docs directories.")
        contract = strict_json(args.contract.read_text(encoding="utf-8"))
        validation = Validation(args.site.absolute(), contract)
        validation.run(args.supporting_docs)
        run_language_checks(validation, args)
    except ToolError as error:
        print(f"Validation incomplete: {error}", file=sys.stderr)
        return 2
    except (OSError, ValueError, KeyError, AttributeError, TypeError) as error:
        print(f"Validation incomplete: input or contract error ({type(error).__name__}). Check input paths and contract.",
              file=sys.stderr)
        return 2
    print(f"Validation complete: {validation.errors} blocking findings, {validation.warnings} advisories.", flush=True)
    return 1 if validation.errors else 0


if __name__ == "__main__":
    sys.exit(main())
