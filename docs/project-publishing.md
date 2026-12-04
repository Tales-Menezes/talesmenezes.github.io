# Project publishing

Track development status and publication status separately. Development status describes the maturity of the work. Publication status determines where the project appears on the website.

## Development status

| Status | `data-status` | Meaning |
| --- | --- | --- |
| Completed | `completed` | The documented scope of the project is complete. |
| Working prototype | `working-prototype` | A working implementation demonstrates the core approach. |
| In development | `in-development` | Implementation is underway. |
| Planned | `planned` | Work is proposed or scheduled. |
| Archived | `archived` | Active work has ended. |

Any maturity status can accompany any publication status. A Working prototype can be Featured when its case study clearly describes its scope. A Completed project can be Listed, and an Archived project can remain publicly accessible. Assign maturity manually from verified facts and keep it consistent wherever the project appears.

## Publication status

| Status | Homepage | Projects page | Deployed case study | Sitemap when implemented |
| --- | --- | --- | --- | --- |
| Featured | Included | Included | Publicly accessible | Included |
| Listed | Omitted | Included | Publicly accessible | Included |
| Unpublished | Omitted | Omitted | Excluded | Entry removed |

These are manual publishing conventions. Category filters only control which published catalogue cards are shown. Exclude Unpublished content from the deployable files. Case-study content and professional technical investigations remain deferred to Phase 4. Deployment exclusion, sitemap changes, routing and public URL validation belong to the applicable later phases.

## Publish a project

1. Prepare the case study under `site/projects/` and verify its facts and suitability for publication.
2. Prepare an architecture diagram or an approved visual. For an architecture diagram, use a self-contained SVG in `site/assets/images/` with a `552 × 240` viewBox, the site palette, legible labels and directional connectors. Show the architecture the project actually uses. Give the image descriptive alternative text and dimensions that match the asset.
3. Choose a unique, stable lowercase slug such as `azure-portfolio`. Reuse it for `data-project-id`, the comment boundaries and the heading ID. Keep it stable if the title changes.
4. Choose a stable lowercase category identifier for `data-category` and put its human-readable label in `.project-card__category`. Use the same label for every project in that category.
5. Set the verified maturity in `data-status` and update the visible `.project-status` label and corresponding CSS modifier. Keep the case study and any compact card consistent with the detailed article.
6. Add the complete comment-bounded detailed article directly inside `.project-catalogue__cards` in `site/projects.html`. The catalogue discovers categories from these articles in order of first appearance.
7. For a Featured project, add a compact variant to `.project-grid` in `site/index.html`. Follow the existing compact markup and use the same project ID, category identifier and label, maturity, title and destinations. The summary can be shortened for the homepage while keeping the facts consistent.
8. Update the authored `<dl id="project-summary">` in `site/projects.html`. Always include Projects and include each maturity with a positive count in the order shown above. Use at least two digits, such as `02`. This summary is the manually maintained fallback. JavaScript recalculates the enhanced summary from the published detailed articles on page load and keeps its counts global during filtering.
9. Update relevant internal links, navigation and sitemap entries when applicable.
10. Before requesting Git approval, serve `site/` locally as the web root. Check the case study and both card variants where applicable. Verify links, alt text, keyboard focus, accessible names, responsive layout, category filters, results count and global summary. Repeat the catalogue check with JavaScript disabled to verify the authored summary and links.

## Maintenance procedures

- **Add a project to an existing category.** Reuse both the `data-category` value and the visible category label from an existing article.
- **Introduce a category.** Set a new `data-category` value and label on the first published article in that category. Its filter appears on reload without JavaScript changes. Removing the last article in a category removes its filter.
- **Feature or unfeature a project.** Add or remove the complete compact article and its two comments in `.project-grid`. To change a Featured project to Listed, retain its detailed article and case study. If zero projects are Featured, remove the whole featured section and keep the primary Projects navigation link. Aim for two or three carefully selected homepage projects.
- **Reorder cards.** Move complete comment-bounded blocks. Authored order sets the visual and keyboard order. Category buttons follow the first appearance of each category after All projects.
- **Change maturity.** Update `data-status`, the visible label and CSS modifier in both variants where present, plus the case study. Update the authored summary. Keep publication status as a separate editorial decision.
- **Archive a published project.** Follow the maturity procedure with `archived`. Keep the detailed article and case study if the project remains Featured or Listed. It still contributes to Projects and Archived.
- **Replace a featured project.** Remove the old compact card as a complete block. Insert the replacement with its own slug, approved illustration and links. Choose Listed or Unpublished for the outgoing project and follow the corresponding procedure.
- **Unpublish a project.** Remove the compact card if present and the detailed article, then update the authored summary. Exclude the case study and any project-only public assets from the deployment. Remove its sitemap entry when applicable, update incoming internal links and validate the direct case-study and asset URLs after deployment.
- **Restore a project.** Recheck publication approval, facts and maturity. Restore the case study, assets and detailed article. Update the summary and add a compact card if the project is Featured. Restore relevant internal links and sitemap entries when applicable. Verify the direct URL after deployment.

## Publication safety

HTML comments, filtering, `hidden`, CSS visibility and `robots.txt` provide no access control. Removing a card leaves its direct case-study URL accessible for as long as the page is served. Material withdrawn from the website can remain accessible in a public GitHub repository, Git history or cached copies. Keep confidential client information, credentials, internal screenshots, private documentation and unsupported professional claims out of public content and repositories.

## Reusable detailed card

Replace the example slug, heading and focus IDs, title, links, tags and alternative text with approved project details. Omit the whole Engineering focus block when there are no documented focus areas. Keep the case-study link in the current tab. Include the optional GitHub link for an approved public repository. External repository links open in a new tab with `target="_blank"` and `rel="noopener noreferrer"`. Preserve other required `rel` values and use the external-link icon, tooltip and a project-specific accessible name that announces the new tab.

```html
<!-- PROJECT: example-project -->
<article class="project-card project-card--detailed" data-project-id="example-project"
    data-category="cloud-infrastructure" data-status="in-development" aria-labelledby="example-project-title">
    <img class="project-card__diagram" src="/assets/images/example-project-architecture.svg"
        width="552" height="240" alt="Describe the flow and the components shown.">
    <div class="project-card__content">
        <div class="project-card__meta">
            <span class="project-card__category">Cloud infrastructure</span>
            <span class="project-status project-status--in-development">In development</span>
        </div>
        <div>
            <h3 class="project-card__title" id="example-project-title">Example project</h3>
            <p class="project-card__description">Summarise the problem and the solution in one sentence.</p>
        </div>
        <ul class="tech-tags" role="list" aria-label="Technologies">
            <li class="tech-tag">Example technology</li>
        </ul>
        <div class="project-card__focus">
            <h4 id="example-project-focus-title">Engineering focus</h4>
            <ul class="project-card__focus-list" aria-labelledby="example-project-focus-title">
                <li>Example focus area</li>
            </ul>
        </div>
        <div class="project-card__actions">
            <a href="/projects/example-project.html" aria-label="Case study for Example project">Case study</a>
            <a class="external-link" href="https://github.com/example/example-project"
                target="_blank" rel="noopener noreferrer" aria-label="GitHub repository for Example project (opens in a new tab)"
                title="Opens in a new tab">
                GitHub<svg class="external-link__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                    stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
                    <path d="M13 3h8v8m0-8L11 13m7 1v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h5" />
                </svg>
            </a>
        </div>
    </div>
</article>
<!-- END PROJECT: example-project -->
```
