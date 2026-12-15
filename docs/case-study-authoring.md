# Case-study authoring guide

Use the [Azure Portfolio Platform](../site/projects/azure-portfolio.html) and [Service Desk AI Knowledge Base](../site/projects/service-desk-ai.html) pages as reference implementations. The case studies are complete static HTML documents with shared CSS and optional JavaScript enhancements. The [project specification](PROJECT_SPEC.md) defines the site structure, [AGENTS.md](../AGENTS.md) defines repository working rules, and the [publishing guide](project-publishing.md) covers catalogue visibility and release checks.

## Start with source evidence

Choose a stable, unique project slug and create `site/projects/<slug>.html`. Record the source repository, commit, inspected paths and any test reports available before writing the technical narrative. Check whether local changes differ from the cited commit. Keep temporary test fixtures, browser profiles and screenshots outside the repository.

Use these evidence levels consistently.

| Evidence level | Meaning |
| --- | --- |
| Implemented | Source shows a reachable implementation. Cite the relevant file and revision. |
| Demonstrated | A reproducible run or reviewable output supports the claim. Record the conditions and the result. |
| Owner-reported | Attribute the historical observation to the owner or the project notes and state whether independent evidence exists. |
| Planned | The activity or feature is proposed. Identify its validation criteria. |
| Unverified | Evidence for the current behaviour or result is incomplete. Record what still needs checking. |

A configuration file can demonstrate intent and source coverage. Test or deployment outcomes require execution evidence. Document observed design choices as observations when historical alternatives, decisions or rationales are undocumented. Use a historical ADR number and approval status only when the record supports them.

## Assemble the page

Copy the document shell from either reference. Set `lang="en-GB"`, the page title and relevant approved metadata. Retain the skip link, primary navigation, footer, `/assets/css/styles.css` and deferred `/assets/js/main.js`. The document has one `main` and one H1. Serve `site/` as the local web root so root-relative links resolve as intended.

Use the established Projects containing-section style in the primary navigation. The breadcrumb uses a labelled navigation landmark, with links to Home and Projects and `aria-current="page"` on the final, non-link item. Place the Back to Projects link after the article. Internal links stay in the current tab. External HTTP(S) links use `target="_blank"`, `rel="noopener noreferrer"`, the existing decorative external-link icon and an accessible name and tooltip that indicate a new tab.

A hero identifies the project, its category and maturity, its type, technologies and repository. Include a start date only when supported. A live link requires an approved public destination. Keep the maturity label consistent with the catalogue card and use the corresponding `project-status--*` modifier.

| Maturity | CSS modifier |
| --- | --- |
| Completed | `project-status--completed` |
| Working prototype | `project-status--working-prototype` |
| Paused prototype | `project-status--paused-prototype` |
| In development | `project-status--in-development` |
| Planned | `project-status--planned` |
| Archived | `project-status--archived` |

Maturity describes the work. Featured, listed and unpublished describe its publication visibility. Maintain the catalogue card, authored summary and applicable sitemap links through the [publishing guide](project-publishing.md).

## Keep sections and contents in sync

Use a `.case-study-layout` containing its `.case-study-toc` before an `article.case-study-content`. Give each `section.case-study-section` a stable fragment ID, `tabindex="-1"` for programmatic focus, and `aria-labelledby` pointing to its H2. Use unique IDs throughout the page.

| Section | Fragment ID |
| --- | --- |
| Overview | `overview` |
| Requirements | `requirements` |
| Architecture | `architecture` |
| Technical decisions | `technical-decisions` |
| Implementation | `implementation` |
| Security & costs | `security-costs` |
| Troubleshooting | `troubleshooting` |
| Testing & results | `testing-results` |
| Lessons learned | `lessons-learned` |
| Next steps | `next-steps` |

For an appropriate omission, remove both the section and its contents link. For an added section, link its unique fragment ID in document order. A page without a contents landmark uses a single-column article. The shared enhancement reads destinations from the DOM, opens the authored list on desktop and supplies a disclosure below the desktop breakpoint. The authored list is visible with JavaScript disabled. Author the button with `hidden` and `aria-expanded="false"`. Its `aria-controls` must match the list ID. Leave `data-enhanced` and active-link attributes to the script.

```html
<div class="case-study-layout">
    <nav class="case-study-toc" aria-label="On this page">
        <p class="case-study-toc__heading">On this page</p>
        <button class="button button--secondary case-study-toc__toggle" type="button"
            aria-controls="example-contents" aria-expanded="false" hidden>On this page</button>
        <ul class="case-study-toc__list" id="example-contents" role="list">
            <li><a class="case-study-toc__link" href="#overview">Overview</a></li>
        </ul>
    </nav>
    <article class="case-study-content" aria-labelledby="case-study-title">
        <section class="case-study-section" id="overview" aria-labelledby="overview-heading" tabindex="-1">
            <h2 id="overview-heading">Overview</h2>
            <p>Summarise the project and its current scope.</p>
        </section>
    </article>
</div>
```

## Component reference

Use the classes below as authored hooks. The examples are independent fragments to place in the existing document shell.

| Component | Markup and hooks | Optional content and common mistakes |
| --- | --- | --- |
| Hero | `header.case-study-hero` with a single H1, `.case-study-hero__classification`, `.case-study-hero__lead`, `dl.case-study-meta`, `ul.tech-tags` with `.tech-tag` children and `.case-study-hero__actions`. | Omit unsupported dates and public demos. Use `.case-study-hero__note` for a release clarification when relevant. |
| Overview cards | `.case-study-overview` groups `.case-study-overview__item` elements. Give each item an H3 and concise text. | The usual cards cover problem, solution and role. Keep personal project work and any professional experience distinct. |
| Contents | `nav.case-study-toc` has the accessible name On this page. The button, list and links use the hooks in the example above. | Each content link needs exactly one destination. Keep the list visible in authored HTML. |
| Architecture figure | `figure.architecture-figure` contains a labelled `.technical-scroll` region, an image with intrinsic dimensions and meaningful alt text, and a visible `figcaption`. | Provide equivalent context near the diagram. Keep the catalogue image separate. |
| Contained scrolling | `.technical-scroll` wraps a wide diagram, table or code block. Give the wrapper `role="region"` and a descriptive `aria-label` or `aria-labelledby`. | Keep the content inside the wrapper. Verify native keyboard scrolling and avoid unnecessary tab stops where it fits. |
| Technical table | `table.technical-table` uses a caption with an ID, `thead`, `tbody`, `th scope="col"` and `th scope="row"`. Name the scroller with the caption ID. | Keep the caption descriptive. Mark long technical identifiers with `code` so they can wrap safely. |
| Status column | Give the column header and each status cell `.technical-table__status`. Put the visible label in `.documentation-status`. | Keep labels short. `data-state="passed"` and `"resolved"` use success styling. `"pending"`, `"failed"` and `"open"` use warning styling. A neutral label such as Reported can omit the attribute. |
| Expandable decision | Group `details.technical-decision` elements in `.technical-decisions`. Each starts with `summary.technical-decision__summary` containing `.technical-decision__label` and `.technical-decision__status`. Place labelled fields in `dl.technical-decision__body`. | Omit `open` for collapsed records and omit `name` to allow multiple open records. Only include `.technical-decision__identifier` for a documented identifier. |
| Callout | Use an appropriately headed `section.technical-callout` with `aria-labelledby` and `.technical-callout__heading`. `technical-callout--information` records the intent and uses the base accent styling. `technical-callout--success` and `technical-callout--warning` select their respective colours. | Use text to convey meaning. Give decorative SVGs `aria-hidden="true"` and `focusable="false"`. Reserve success callouts for supported outcomes. |
| Implementation milestones | `ol.implementation-steps` contains `li` elements with H3s and technical explanations. | The list provides numbering. Each step can contain a snippet, a callout or a source link when useful. |
| Code snippet | `figure.code-snippet` uses `figcaption.code-snippet__header`, a title, a language label, a hidden button and a labelled `.code-snippet__scroll.technical-scroll` region containing `pre > code`. A hidden `.code-snippet__feedback[role="status"]` provides local feedback. | Preserve the intended whitespace in `code` and escape HTML characters. Keep the button hidden in source and give it a snippet-specific accessible name. JavaScript enhances eligible snippets and handles clipboard failure. |
| Troubleshooting | Group `article.troubleshooting-record` elements in `.troubleshooting-records`. Use a unique ID and labelled heading, `.troubleshooting-record__header`, `.troubleshooting-record__identifier`, a textual status and `dl.documentation-fields`. | Record symptom, investigation, root cause, resolution and validation when available. Attribute source findings and leave unverified work open. A paragraph explaining the evidence gap is suitable when no record is available. |
| Evidence table | Use the technical table and status column pattern with test area, acceptance criterion, result and evidence method. | Link only to evidence that exists. Distinguish source, observed results and pending validation. |
| Lessons learned | Use `ul.lesson-list`, H3s and `dl.documentation-fields` for observation, why it matters and how it informs future work. | Treat analysis as provisional unless supported by historical notes. |
| Completed and outstanding work | Use `.delivery-status` with separate children containing headings and lists. | State the evidence level of completed work and keep remaining checks visible. |

### Hero and overview

```html
<header class="case-study-hero">
    <div class="case-study-hero__classification">
        <p class="section-eyebrow">AUTOMATION &amp; AI</p>
        <span class="project-status project-status--working-prototype">Working prototype</span>
    </div>
    <h1 id="case-study-title">Project title.</h1>
    <p class="case-study-hero__lead">Describe the engineering goal.</p>
    <dl class="case-study-meta">
        <div><dt>Project type</dt><dd>Personal project</dd></div>
    </dl>
    <ul class="tech-tags" role="list" aria-label="Technologies">
        <li class="tech-tag">Python</li>
    </ul>
</header>
<div class="case-study-overview">
    <div class="case-study-overview__item">
        <h3>The problem</h3>
        <p>Describe the need and its context.</p>
    </div>
</div>
```

### Architecture figure and evidence table

```html
<figure class="architecture-figure">
    <div class="technical-scroll" role="region" aria-label="Application architecture diagram">
        <img src="/assets/images/service-desk-ai-case-study-architecture.svg" width="840" height="494"
            alt="Flask handles uploads and keyword queries. Terraform configures infrastructure separately.">
    </div>
    <figcaption>Application data flow and the separate provisioning path.</figcaption>
</figure>
<div class="technical-scroll" role="region" aria-labelledby="example-results-caption">
    <table class="technical-table">
        <caption id="example-results-caption">Query validation</caption>
        <thead>
            <tr>
                <th scope="col">Test</th>
                <th scope="col" class="technical-table__status">Status</th>
                <th scope="col">Evidence</th>
            </tr>
        </thead>
        <tbody>
            <tr>
                <th scope="row">Keyword retrieval</th>
                <td class="technical-table__status"><span class="documentation-status" data-state="pending">Pending</span></td>
                <td>Check a known query against a sanitised fixture.</td>
            </tr>
        </tbody>
    </table>
</div>
```

### Decision and callout

```html
<div class="technical-decisions">
    <details class="technical-decision" id="decision-search">
        <summary class="technical-decision__summary">
            <span class="technical-decision__label"><strong>Use keyword search</strong></span>
            <span class="technical-decision__status">Observed</span>
        </summary>
        <dl class="technical-decision__body">
            <dt>Context</dt><dd>Search needs a baseline retrieval mode.</dd>
            <dt>Selected approach</dt><dd>Send keyword text to the index.</dd>
            <dt>Alternatives and rationale</dt><dd>Historical rationale awaits verification.</dd>
            <dt>Trade-offs</dt><dd>Measure relevance separately.</dd>
        </dl>
    </details>
</div>
<section class="technical-callout technical-callout--information" aria-labelledby="example-scope-heading">
    <h3 class="technical-callout__heading" id="example-scope-heading">Validation scope</h3>
    <p>This example describes a source-reviewed design choice.</p>
</section>
```

### Milestone and copyable code

```html
<ol class="implementation-steps">
    <li>
        <h3>Review local configuration</h3>
        <p>This JSON is illustrative.</p>
        <figure class="code-snippet">
            <figcaption class="code-snippet__header">
                <span class="code-snippet__title" id="example-config-title">Example configuration</span>
                <span class="code-snippet__language">JSON</span>
                <button class="button button--secondary code-snippet__copy" type="button"
                    aria-label="Copy example configuration" hidden>Copy</button>
            </figcaption>
            <div class="technical-scroll code-snippet__scroll" role="region" aria-labelledby="example-config-title">
                <pre><code>{
    "example": true
}</code></pre>
            </div>
            <p class="code-snippet__feedback text-muted" role="status" hidden></p>
        </figure>
    </li>
</ol>
```

## Draw and verify the architecture

Place an original, lightweight SVG in `site/assets/images/` with a unique case-study filename. Keep its catalogue counterpart unchanged. Supply an intrinsic width, height and `viewBox`; use system typography and avoid remote fonts, scripts and assets. Label data movement and infrastructure provisioning separately. If line styles or colours encode differences, add visible labels and a legend. Mark planned or unverified flows explicitly. Include accurate alt text, a visible caption, surrounding technical explanations and a component table.

Inspect the figure on phones, at tablet and desktop widths and with enlarged text. The shared scroller keeps labels readable when the diagram is wider than the viewport. Check that keyboard users can reach and scroll the overflowing region and that the surrounding page stays within the viewport.

## Protect privacy and publish deliberately

Remove credentials, sensitive identifiers, private paths, customer material and employer confidential information from code, source excerpts, screenshots and logs. Review linked evidence as well as files copied into `site/`. Files outside `site/` may still be publicly accessible through the GitHub repository. Treat published history as public. For claims about authentication, tenant isolation, encryption, costs or reliability, use evidence specific to the control or measurement.

Use the [publishing workflow](project-publishing.md) to update the catalogue, homepage features, summaries, links and applicable sitemap entries. When retiring a project, decide whether to leave it published as archived or withdraw the page and related assets. Catalogue filters and removal of navigation links affect discovery. Access control requires a separate boundary. Production workflow changes and releases follow their approved deployment tasks.

## Pre-publication checklist

- [ ] Verify claims against pinned sources and real execution evidence. Identify owner reports, planned work and unverified outcomes.
- [ ] Clear screenshots, examples, logs and linked material for public use.
- [ ] Verify the detailed diagram, alt text and caption and protect existing catalogue artwork.
- [ ] Use shared classes and scripts, an ordered heading hierarchy, unique IDs and labelled controls.
- [ ] Check breadcrumb and Back to Projects links, all contents destinations, and external link names and attributes.
- [ ] Check narrow viewports, enlarged text and actual browser zoom. Verify column proportions, intact status labels, contained scrolling and readable diagrams.
- [ ] Test keyboard order, visible focus, disclosure controls, copy feedback, reduced motion and JavaScript-disabled fallback.
- [ ] Check clipboard content with local read-back where permitted. Check independent success and failure feedback.
- [ ] Review console errors, local resource failures, file hashes and the authorised Git diff.
- [ ] Obtain owner approval before publishing and record release validation separately.
