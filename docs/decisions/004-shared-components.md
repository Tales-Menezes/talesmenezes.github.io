# ADR-004 — Shared navigation and footer architecture

- **Status** Accepted
- **Date** 29 November 2026

## Context

The initial portfolio has six content pages and uses vanilla HTML, shared CSS and minimal JavaScript. Azure Static Web Apps hosts the portfolio, and `site/` is the intended web root for the rebuild. The navigation and footer need to stay consistent across pages with a maintenance cost appropriate to this scope.

## Alternatives considered

| Alternative | Advantages | Drawbacks |
| --- | --- | --- |
| Complete static HTML pages with repeated header and footer markup | Each page is complete when served, navigation works without JavaScript, and deployment needs no build step. | Shared markup changes must be applied across all pages, and current-page attributes are maintained by hand. |
| Runtime JavaScript HTML component injection | Shared markup lives in one place and can be updated independently of the pages. | Navigation depends on script execution and a component request. Rendering can be delayed, and load failures and focus behaviour need handling. |
| Build-time HTML templates using a lightweight script | Shared markup lives in one place and the generated HTML remains complete and usable without JavaScript. | Introduces a generation step and custom tooling. Changes must be rebuilt, and the generated output needs verification. |
| Established static site generator | Provides reusable templates, layouts and publishing features suited to a larger site. The output remains static HTML. | Adds a toolchain, dependencies and maintenance overhead for a six-page site. |

## Decision

Use complete static HTML documents with shared CSS and JavaScript. Navigation remains functional without JavaScript. The deferred script progressively enhances the mobile navigation with a disclosure button. Root-relative URLs resolve pages and assets consistently from `site/`, including on nested case study pages.

## Rationale

With six pages, the effort of updating repeated markup is manageable. Complete HTML is available on the first response and works without JavaScript. This keeps local previews and deployment straightforward because the site has no additional build process or runtime component requests.

## Consequences

- Header and footer markup appears in each page and can drift if only some copies are updated.
- Each page declares its navigation state in HTML. Primary pages mark the current link, and nested case studies style Projects as the containing section.
- Root-relative URLs require serving `site/` as the web root for local previews and deployment.
- Shared CSS and JavaScript keep presentation and interaction consistent across the repeated markup.

## Mitigation

Apply shared markup updates to all six pages and keep selectors consistent with the shared stylesheet and script. Include cross-page checks for navigation destinations, header and footer consistency, current-page attributes, and keyboard and no-JavaScript navigation in acceptance testing.

Phase 5.0 adds the Cookie preferences link to every shared footer and a linkable privacy page. The footer and privacy notice stay available as HTML. A separate [analytics module](../analytics.md) adds consent controls in all environments and limits collection to the production origin. Include the footer link and module on new rebuild pages, including nested case studies and recovery pages.

## Reconsideration criteria

Revisit build-time templating or a static site generator if the page count grows significantly, repeated markup becomes difficult to maintain, header or footer inconsistencies recur, or technical articles or a blog introduce more complex publishing needs.
