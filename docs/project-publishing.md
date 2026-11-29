# Project publishing

Track development status and publication status separately. Development status describes the maturity of the work. Publication status determines where the project appears on the website.

## Development status

| Status | Meaning |
| --- | --- |
| Completed | The documented scope of the project is complete. |
| Working prototype | A working implementation demonstrates the core approach. |
| In development | Implementation is underway. |
| Planned | Work is proposed or scheduled. |
| Archived | Active work has ended. |

Any maturity status can accompany any publication status. Record and verify the status wherever the project appears. A prototype can be featured when it is suitable for publication and the case study clearly describes its scope.

## Publication status

| Status | Homepage | Projects page | Deployed case study | Sitemap when implemented |
| --- | --- | --- | --- | --- |
| Featured | Included | Included | Publicly accessible | Included |
| Listed | Omitted | Included | Publicly accessible | Included |
| Unpublished | Omitted | Omitted | Excluded | Entry removed |

These are manual publishing conventions. The Projects page and case studies are provisional page shells. Deployment exclusion, sitemap changes, routing and direct URL validation are work for later phases. For every withdrawal, review internal links and validate the expected response from the direct URL once the release is deployed.

## Maintenance procedures

1. **Add a project.** Verify facts, status and publication suitability. Create the case study under `site/projects/` and add the Projects listing entry for a Featured or Listed project. Keep the title, category, maturity, summary and links consistent across the homepage, listing and case study.
2. **Assign an identifier.** Choose a unique, stable lowercase slug such as `azure-portfolio`. Reuse it for `data-project-id`, the comment boundaries and the heading ID. Keep it stable if the display title changes.
3. **Create the illustration.** Put a self-contained SVG in `site/assets/images/`. Use a `552 × 240` viewBox, the site palette, legible labels and directional connectors. Show the architecture the project actually uses. Use descriptive alternative text and match the image dimensions to the SVG.
4. **Add or remove a homepage card.** Copy the complete article and its two comments into `.project-grid` in `site/index.html` for a Featured project. To change it to Listed, remove that whole block and retain the listing and case study. If zero projects are featured, remove the whole featured section. Keep the primary Projects navigation link.
5. **Reorder cards.** Move complete comment-bounded blocks in the HTML. The document order sets the visual and keyboard order. Aim for two or three carefully selected projects on the homepage.
6. **Change development status.** Update the visible status and its CSS modifier where used, plus the listing and case study. Keep publication status as a separate editorial decision.
7. **Replace a featured project.** Remove the old card as a complete block. Insert the replacement with its own slug, approved illustration and links. Choose Listed or Unpublished for the outgoing project and follow the corresponding procedure.
8. **Withdraw a project.** Remove its homepage card and listing entry. Exclude the case study and any project-only public assets from the deployment. Remove its sitemap entry when applicable, update incoming internal links and validate the direct case study URL and any asset URLs after deployment.
9. **Restore a project.** Recheck publication approval, facts and maturity. Restore the deployable case study and its assets, add the listing entry, and add a homepage card if the project is Featured. Restore relevant internal links and the sitemap entry when applicable. Verify the direct URL after deployment.
10. **Validate locally.** Serve `site/` as the web root. Check the card, listing and case study together, including status, links, alt text, keyboard focus, responsive layout and accessible names. When publishing or withdrawing, repeat the public route and sitemap checks after the applicable deployment work.

HTML comments, `hidden`, CSS visibility and `robots.txt` provide no access control. Removing a card leaves its direct case study URL accessible for as long as the page is served. Material withdrawn from the website can remain accessible in a public GitHub repository, Git history or cached copies. Keep sensitive material out of public repositories.

## Reusable card skeleton

Replace the example slug, title, links, tags and alternative text with approved project details. Use the CSS modifier for the project's development status where one is available. Internal case study links stay in the current tab. External repository links open in a new tab with `target="_blank"` and `rel="noopener noreferrer"`. Preserve other required `rel` values and use the external-link icon and a project-specific accessible name that announces the new tab.

```html
<!-- PROJECT: example-project -->
<article class="project-card" data-project-id="example-project" aria-labelledby="example-project-title">
    <div class="project-card__meta">
        <span class="project-card__category">Cloud infrastructure</span>
        <span class="project-status project-status--in-development">In development</span>
    </div>
    <img class="project-card__diagram" src="/assets/images/example-project-architecture.svg"
        width="552" height="240" alt="Describe the flow and the components shown.">
    <div>
        <h3 class="project-card__title" id="example-project-title">Example project</h3>
        <p class="project-card__description">Summarise the problem and the solution in one sentence.</p>
    </div>
    <ul class="tech-tags" role="list" aria-label="Technologies">
        <li class="tech-tag">Example technology</li>
    </ul>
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
</article>
<!-- END PROJECT: example-project -->
```
