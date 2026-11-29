# Azure Portfolio Rebuild — Master Project Specification

Version: 1.0  
Project owner: Tales Menezes  
Domain: talesmenezes.com  
Repository: Tales-Menezes/talesmenezes.github.io  
Development branch: rebuild/v2  
Baseline commit: b13172b  
Baseline tag: v1.0-baseline

## 1. Project objective

Rebuild the existing professional portfolio into a modern, technically credible Azure Cloud Engineer portfolio.

The website must appeal to recruiters, technical hiring managers and experienced cloud engineers. It should communicate professional capabilities quickly while providing detailed engineering evidence through project case studies.

The website itself must be documented as a cloud engineering project.

## 2. Professional positioning

Target identity:

**Azure Cloud Engineer | Identity, Infrastructure and Automation**

Accurately represent the owner's current Azure Cloud Support role. Distinguish professional responsibilities from personal projects, labs, certified knowledge and ongoing learning.

Do not invent experience, qualifications, achievements or measurable outcomes.

Professional content will be finalised following a dedicated discovery interview during Phase 4.

## 3. Technology stack

- Semantic HTML5.
- CSS3 with centralised design tokens.
- Minimal vanilla JavaScript.
- Lightweight SVG architecture diagrams and icons.
- Git and GitHub for source control.
- GitHub Actions for validation and deployment.
- Azure Static Web Apps Free for hosting.
- Azure DNS for custom domain resolution.

Do not introduce frontend frameworks, external font services, animation libraries, databases or additional cloud services without explicit approval.

## 4. Design direction

Use Gerard Ostebovik's portfolio at https://ostebovik.net/ as inspiration for technical organisation and project documentation.

Use Dylan Winkleman's portfolio at https://www.dylancloudlab.net/ as secondary inspiration for content flow.

Create an original design rather than copying either website.

The design must be compact, modern, professional and technically focused.

Avoid excessive whitespace, oversized hero sections, unnecessary decorative graphics and prolonged animations.

## 5. Design tokens

Colours:

- Background: #0B1120
- Surface: #111827
- Primary text: #F1F5F9
- Secondary text: #A8B3C7
- Accent: #38BDF8
- Border: #334155
- Success: #86EFAC
- Warning: #FBBF24
- Expired credential accent: #94A3B8

Typography:

- System font stack.
- Clear semantic heading hierarchy.
- Readable body text, initially 16px.
- Monospace typography for technical code and terminal content.
- Compact section eyebrows.

Layout:

- Maximum content width: 1200px.
- Card radius: 8px.
- Button radius: 6px.
- Spacing scale: 4, 8, 12, 16, 24, 32 and 48px.
- Major section spacing: approximately 32–48px.

Theme:

- Dark theme only.
- TM monogram with full name.
- No theme-switching functionality initially.

## 6. Animation

- Approximately 180ms transitions.
- Subtle 2–3px card elevation on hover.
- Accent border and colour transitions.
- Visible keyboard focus states.
- Respect prefers-reduced-motion.
- No typing animations, parallax, scroll hijacking, loading screens or long entrance animations.

## 7. Sitemap and navigation

Primary pages:

- Home: index.html
- About: about.html
- Projects: projects.html
- Contact: contact.html

Project detail pages:

- projects/azure-portfolio.html
- projects/service-desk-ai.html

Supporting routes:

- Legacy home.html redirect.
- Custom 404 page.

Shared navigation:

- TM monogram and full name.
- Home, About, Projects and Contact.
- Prominent CV download button.
- Active-page indicator.
- Compact sticky desktop header.
- Accessible mobile hamburger menu.

External HTTP and HTTPS links open in a new tab using `target="_blank"` and `rel="noopener noreferrer"`. Keep any other required `rel` values. Add the shared decorative external-link icon, retain the visible link text at the start of its accessible name, and include “opens in a new tab” in that name. Provide a pointer tooltip for the new-tab behaviour and keep the icon visible on keyboard focus.

Internal navigation, same-site destinations, local resources and page fragments use the current tab. Email and telephone links retain their native behaviour.

## 8. Homepage

Display sections in this order:

1. Hero with name, professional positioning, introduction and project CTA.
2. Static terminal-style engineering profile.
3. Compact professional credibility strip.
4. Two featured project cards.
5. Four core technical capability domains.
6. Selected certifications.
7. Contact CTA and footer.

Use a two-column hero on suitable desktop screens and a stacked layout on mobile.

The terminal is static and must not imitate a live command session.

Featured projects appear before technical skills.

Keep the detailed career transition story on the About page.

## 9. About page

Include:

- Professional introduction.
- Current role and verified responsibilities.
- Technical capability cards.
- Certification inventory.
- Current professional development.
- Reverse chronological career timeline.
- CV and contact links.

Group technical capabilities into:

- Cloud infrastructure.
- Identity and security.
- Modern workplace.
- Automation and development.

Distinguish professional experience, personal projects, hands-on labs, certified knowledge and current learning.

Certification filters, in order:

1. Cloud & Infrastructure.
2. Identity & Security.
3. Modern Workplace.
4. Development & AI.
5. All.

Default to Cloud & Infrastructure.

Display current credentials first within each category.

Expired certifications must remain visible using desaturated badges, muted but accessible styling and explicit expired status. Do not imply that expired credentials are current.

Display certifications in progress separately from earned qualifications.

Verify exact credential names, status, dates and verification links before publication.

## 10. Projects listing

Use horizontal detailed project cards on desktop and stacked cards on mobile.

Each card includes:

- Architecture diagram.
- Project category.
- Current project status.
- Project title.
- Concise problem and solution summary.
- Technology tags.
- Engineering focus.
- Case study link.
- GitHub repository link where available.

Display filters only for categories containing projects.

Initial projects:

- Azure Portfolio Rebuild — in development.
- Service Desk AI Knowledge Base — working prototype.

Initial categories:

- Cloud infrastructure.
- Automation & AI.

Support future Identity & Security and Modern Workplace categories.

Include a compact What's next section.

Project lifecycle states:

- Completed.
- Working prototype.
- In development.
- Planned.
- Archived.

## 11. Technical case study template

Create a reusable detailed case study layout containing:

1. Overview, status and personal contribution.
2. Requirements and constraints.
3. Solution architecture.
4. Technical decisions.
5. Implementation.
6. Security and cost considerations.
7. Troubleshooting.
8. Testing and results.
9. Lessons learned.
10. Future improvements.

Use sticky section navigation on desktop and collapsible contents on smaller screens.

Architecture Decision Records must be expandable and document context, decision, alternatives, rationale and trade-offs.

Troubleshooting records should document symptom, investigation, root cause, resolution and validation.

Support code blocks with copy functionality, responsive architecture diagrams, evidence screenshots, results tables and repository links.

Distinguish implemented components from planned functionality.

Maintain detailed technical documentation in GitHub alongside polished website case studies.

## 12. Contact page

Include LinkedIn, GitHub, approved professional email and London, United Kingdom as the general location.

Do not introduce a contact form or backend service.

Do not publish unapproved personal contact details.

## 13. Responsive design

Initial breakpoints:

- Mobile: 320–767px.
- Tablet: 768–1023px.
- Desktop: 1024px and above.
- Wide desktop: 1440px and above.

Use mobile-first CSS.

Mobile navigation must be accessible by keyboard and touch.

Stack hero and project cards on smaller screens.

Use two-column technical capability cards where space permits and four columns on desktop.

Architecture diagrams, tables and code blocks must remain usable on narrow screens.

Avoid page-level horizontal overflow.

## 14. Repository organisation

Separate publicly deployable website files into site/.

Keep engineering documentation in docs/.

Maintain AGENTS.md at the repository root.

Preserve the existing GitHub Actions workflow until the deployment engineering phase.

Include README, LICENSE and .gitignore.

The site directory must contain the HTML pages, shared assets, approved public CV, favicons, sitemap.xml, robots.txt and staticwebapp.config.json.

Do not publish secrets, private information or customer documentation. Files outside site/ are still publicly accessible if committed to a public GitHub repository.

## 15. Azure and deployment restrictions

Retain the existing Azure Static Web Apps resource:

- Resource: talesmenezes-site.
- Resource group: rg-network.
- SKU: Free.
- Production branch: main.

Preserve the existing production website throughout development.

Use rebuild/v2 for redevelopment.

Do not merge to main, deploy to production, change DNS, modify Azure resources or change hosting tiers without explicit authorisation.

Review the deployment workflow before changing its application location to site/.

Validate pull request preview deployments where supported.

Document release and rollback procedures.

## 16. SEO and accessibility

Implement:

- Semantic HTML and appropriate landmarks.
- Logical heading hierarchy.
- Keyboard navigation and visible focus.
- Accessible interactive controls.
- WCAG 2.2 AA accessibility target.
- Descriptive alternative text.
- Unique page titles and meta descriptions.
- Canonical URLs.
- Open Graph metadata.
- Appropriate Person structured data using verified public details.
- Sitemap and robots.txt.
- SVG and ICO favicons.
- Legacy URL compatibility.
- Helpful 404 handling.

## 17. Testing and acceptance

Test:

- Chrome, Edge and Firefox.
- Mobile, tablet and desktop layouts.
- Keyboard and touch interactions.
- Reduced-motion behaviour.
- Navigation and external links.
- Certification and project filters.
- Expandable technical decisions.
- CV download.
- Browser console errors.
- Missing assets and broken links.
- HTML validity.
- Lighthouse performance and accessibility.
- Deployment, HTTPS and domain behaviour.

Original homepage Lighthouse baseline:

- Performance: 100.
- Accessibility: 100.
- Best Practices: 96.
- SEO: 90.

Target 100 across all four categories where practical, without sacrificing functionality or usability.

Do not claim tests have passed unless they have actually been performed.

## 18. Implementation workflow

Before each task:

1. Inspect repository status and current branch.
2. Read AGENTS.md and this specification.
3. Inspect relevant existing files.
4. Identify the task scope and affected files.
5. Report conflicts or uncertainties before proceeding.

During implementation:

- Make small, understandable changes.
- Reuse shared styles and components.
- Avoid unrelated refactoring.
- Preserve existing functionality outside the task scope.
- Use clearly marked provisional content when necessary.
- Do not invent technical or professional claims.

After implementation:

- Summarise changed files.
- Explain significant decisions.
- Report tests performed and actual results.
- Identify remaining limitations.
- Suggest a descriptive Git commit message.
- Wait for project owner review.

Do not commit, push, merge or deploy without explicit approval.

## 19. Delivery phases

Phase 1 — Audit and baseline.

Phase 2 — Design and specification.

Phase 3 — Repository foundation, shared components and page shells.

Phase 4 — Professional discovery, verified content and technical case studies.

Phase 5 — Deployment engineering, Azure configuration and operational documentation.

Phase 6 — Quality assurance, production release and measured results.

Implement only the currently authorised task. Do not attempt to complete every phase in a single operation.
