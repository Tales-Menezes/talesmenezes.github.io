# Portfolio content specification

Version 1.0 — 14 December 2026. Phase 4.5.0 implementation baseline. Consolidated from owner-approved Phase 4 content decisions. Public-safe copy and implementation requirements; not a record of private evidence. Use alongside AGENTS.md and docs/PROJECT_SPEC.md. Where older content conflicts, this specification governs content only. Flag technical conflicts for owner review.

## 1. Global content and release rules

- Name: Tales Menezes. Positioning: Cloud Infrastructure & Automation. Current role: Field Engineer, London, UK. Aspirational direction: cloud engineering and solutions architecture; do not imply current employment as an architect.
- British English. First-person case studies. Distinguish professional work, personal engineering projects and learning prototypes. Preserve approved dark design, native HTML/CSS/minimal JavaScript, shared navigation and progressive enhancement.
- Professional publication notice: This case study describes anonymised professional engineering experience. Architecture diagrams and technical examples are reconstructed for educational purposes and do not disclose client-specific configurations or proprietary materials.
- Personal publication notice: This project was undertaken for practical learning and professional development. Implementation status and validation limitations are documented within the case study.
- Do not publish client identifiers, internal tickets, production scripts, logs, exports, tenant IDs, credentials or sensitive configurations. Use independently authored generic examples and synthetic data only. Publication rights must be confirmed by owner; anonymisation is not clearance. Omit telephony account count until owner clears it for publication. No invented metrics, independent audit claims or unsupported outcomes.
- AI assistance must be explicit where material. Do not equate AI-generated code with independent expertise. No new services, dependencies or production changes without approval.

## 2. Homepage — site/index.html

Eyebrow: FIELD ENGINEER · LONDON, UK

Name: Tales Menezes

Headline: Cloud Infrastructure & Automation

Tagline: Build. Automate. Improve.

Intro: Microsoft cloud professional with hands-on experience in identity, endpoint management and cloud operations. Developing secure, repeatable infrastructure and automation solutions through practical engineering projects.

Primary CTA: Explore my projects → projects.html. Secondary CTA: About me → about.html.

Static terminal (no typing animation):

```text
$ whoami
Tales Menezes
$ cat profile.json
role: Field Engineer
platform: Microsoft Cloud
focus: Infrastructure & Automation
tools: PowerShell, Terraform, Python
learning: AZ-104
status: Always learning
```

Credibility strip: Microsoft Cloud Experience — 2 years (only at/after January 2027, otherwise use “Since 2025”); 11 Credentials Earned; 14 years Business Leadership. Verify at release.

Featured projects: Azure Portfolio Platform, Microsoft 365 Governance & Remediation, Telephony Provisioning Automation, in that order. Reuse catalogue metadata and use these homepage summaries. CTA: Explore all projects.

| Project | Homepage summary |
|---|---|
| Azure Portfolio Platform | Azure-hosted portfolio with automated deployment, controlled releases and documented architectural decisions. |
| Microsoft 365 Governance & Remediation | Controlled Microsoft 365 remediation using PowerShell, temporary privileged access and structured validation. |
| Telephony Provisioning Automation | Resolving incorrect telephony licence provisioning through PowerShell automation and controlled deployment. |

Keep the separate governance outcome note “Assigned remediation completed, with residual exceptions handed over.”

Heading: What I work with

Intro: Combining professional Microsoft cloud experience with hands-on engineering projects in infrastructure, automation and secure cloud operations.

- Automation & IaC: PowerShell, Terraform, Python, Git, GitHub Actions.
- Cloud Infrastructure: Azure VNets, VMs, Storage, AVD.
- Modern Workplace: Intune, Autopilot, Exchange Online, Teams, SharePoint.
- Identity & Security: Entra ID, Active Directory, Conditional Access, PIM, MFA, LAPS.

Heading: Professional certifications

Industry-recognised qualifications across Microsoft cloud technologies and cloud architecture.

Feature MD-102, MS-700, AWS Solutions Architect – Associate. Replace AWS SAA with AZ-104 only after verified pass. Link to About credentials. Contact CTA and shared footer.

## 3. About — site/about.html

### Professional profile

I am a London-based Field Engineer working across Microsoft cloud technologies, identity, endpoint management and cloud operations. I am developing my expertise in Azure infrastructure, automation and infrastructure as code through practical projects using Terraform, PowerShell and Python.

My professional experience combines client-facing technical delivery with more than a decade of business leadership. I bring commercial awareness, stakeholder communication and a focus on practical, repeatable solutions. My long-term direction is cloud solutions architecture and consulting.

### Current role

Field Engineer — Instant On IT, London | June 2026–present.

I take ownership of client-facing technical investigations and controlled implementations, coordinating with technical leads, cloud engineers and vendors where required. My work spans diagnosis, resolution and validation.

- Identity and secure access: Entra ID, Active Directory, MFA, Conditional Access troubleshooting, PIM and user lifecycle administration.
- Endpoint and workplace: Intune, Autopilot, device compliance, Exchange Online, Teams and SharePoint.
- Cloud infrastructure operations: AVD sessions and FSLogix recovery; managed switches, VLANs and wireless access points within established designs.
- Automation and service improvement: PowerShell-assisted administration, configuration remediation and repeatable processes.
- Client-facing technical delivery: investigation, stakeholder communication, controlled changes and escalation.

### Technical experience

Use the four homepage domains plus Development & Applied AI. Clearly separate professional experience from projects/labs. Professional: Microsoft 365, Entra ID, AD, Intune, Autopilot, CA, PIM, MFA, LAPS, Exchange, Teams Phone, SharePoint, AVD, FSLogix, PowerShell and managed networking. Projects/labs: Azure VNets, NSGs, VMs, Storage, Private Endpoints, Private DNS, Load Balancer, Terraform, Git, GitHub Actions, Azure CLI, Python, Docker and Azure AI Search. AI application work is a learning prototype, not production AI experience. No numerical skill ratings.

### Engineering philosophy

Understand before changing. Make it repeatable. Validate the outcome.

### Career journey

My interest in technology began in Brazil, building computers and networks, studying computer science and working with databases. After moving to London in 2003, I studied business management and built a career in hospitality leadership. In 2024 I returned to technology through cloud study and practical projects, moving into Microsoft cloud support in January 2025 and progressing to Field Engineer in June 2026. I now combine technical problem-solving with the commercial and people skills developed throughout my earlier career.

| Period | Role / milestone |
|---|---|
| June 2026–present | Field Engineer, Instant On IT |
| January 2025–May 2026 | 1st Line Cloud Support Engineer, Instant On IT |
| 2024 | Cloud career transition: AWS, Terraform and Python study and projects |
| 2023–2024 | General Manager, The Fulham Arms / Liberation Group |
| 2021–2023 | General Manager, Enderby House / Young’s |
| 2019–2021 | General Manager, The Orange / Cubitt House; led up to 60 staff, average weekly sales £75k, record £145k week |
| 2017–2019 | General Manager, Bill’s |
| 2010–2017 | Management progression, Nando’s |
| 2009–2013 | BA (Hons) Business and Management, University of Westminster |

Transferable strengths: commercial awareness, stakeholder communication, process improvement and leadership. Languages: Portuguese native, English fluent, Spanish fluent, Italian intermediate.

### Credentials

11 earned; 10 current and one expired as of content approval. Verify issuer names, dates, badge artwork and individual verification links before release. Do not invent links or dates. Preserve existing verified links only. Filters: Cloud & Infrastructure (default), Identity & Security, Modern Workplace, Development & AI, All (last). Active credentials before expired; expired credential greyed out, clearly labelled, with note that it can be renewed. Current study separate, not counted as earned.

| Credential | Category | Status |
|---|---|---|
| Microsoft Azure Fundamentals (AZ-900) | Cloud & Infrastructure | Earned |
| AWS Certified Solutions Architect – Associate | Cloud & Infrastructure | Current; expires 4 July 2027 |
| AWS Certified Cloud Practitioner | Cloud & Infrastructure | Current; expires 4 July 2027 |
| HashiCorp Terraform Associate (003) | Cloud & Infrastructure | Expired 19 September 2026 |
| Microsoft Security, Compliance and Identity Fundamentals (SC-900) | Identity & Security | Earned |
| Microsoft Endpoint Administrator Associate (MD-102) | Modern Workplace | Current; expires 12 July 2027 |
| Microsoft Teams Administrator Associate (MS-700) | Modern Workplace | Current; expires 19 September 2027 |
| Microsoft 365 Fundamentals (MS-900) | Modern Workplace | Earned |
| Microsoft Azure AI Fundamentals (AI-900) | Development & AI | Earned |
| PCAP – Certified Associate Python Programmer | Development & AI | Earned |
| PCEP – Certified Entry-Level Python Programmer | Development & AI | Earned |

Current study: Azure Administrator Associate (AZ-104). No certification claim until passed.

## 4. Contact and CV

Contact page: London, United Kingdom; email Tales.UK@gmail.com; LinkedIn https://www.linkedin.com/in/tales-menezes-699b3479; GitHub https://github.com/Tales-Menezes. Links only. Keep forms, phone numbers, home addresses and maps off this page. The Phase 5.0 [analytics exception](PROJECT_SPEC.md#3-technology-stack) allows consent-gated measurement of the contact method. Shared header CV link and About CV CTA point to approved public PDF in site/assets/documents/. Use existing naming convention or agree one canonical path. Do not publish recruitment CV or editable source. Verify signed-out links and actual PDF before release.

Public CV baseline: Tales_Menezes_CV_Public.pdf. Owner must supply revised public PDF if not already available locally. Align AI project entry to: “AI-assisted learning prototype exploring document ingestion, chunking, metadata and keyword retrieval for service desk knowledge. Successfully tested Azure-hosted keyword retrieval; further development paused.” Telephony entry must distinguish pilot testing and exported candidate/results review from independent post-update verification. No claim of quantified savings. Keep two-page ATS-friendly layout and existing approved employment/education/credential content. Do not silently regenerate or publish an unapproved CV.

## 5. Projects — site/projects.html

Order below is canonical. First three featured. Use horizontal cards on desktop, stacked mobile; simplified SVG architecture, status, type, stack, focus and case-study link. Repository links only where public and appropriate. No professional production repositories. All default; multi-category filters, unique cards, accurate pre-rendered counts, full catalogue with JS disabled. Preserve existing enhancement validation. Categories: Cloud Infrastructure (1), Automation (4), Identity & Security (3), Modern Workplace (3), Development & Applied AI (1); All (6). Statuses include Completed, In development, Paused prototype. Governance completion refers to assigned remediation with residual exceptions handed over. Portfolio stays In development until v2 release validated.

| Project / path under site/projects/ | Type / status | Categories | Stack / focus |
|---|---|---|---|
| Azure Portfolio Platform — azure-portfolio.html | Personal engineering / In development | Cloud Infrastructure; Automation | Azure Static Web Apps, Azure DNS, GitHub Actions; hosting, CI/CD, controlled releases |
| Microsoft 365 Governance & Remediation — m365-governance.html | Professional / Completed | Identity & Security; Automation; Modern Workplace | Entra ID, PIM, PowerShell, Exchange Online, Teams; governance, change management |
| Telephony Provisioning Automation — telephony-provisioning.html | Professional / Completed | Automation; Identity & Security | PowerShell, Exchange Online, Entra ID; attribute management, bulk automation, validation |
| Hybrid Autopilot Provisioning Recovery — hybrid-autopilot.html | Professional / Completed | Modern Workplace; Identity & Security | Intune, Autopilot, AD, Entra ID, Windows Server; hybrid identity, troubleshooting |
| Automated SharePoint Library Synchronisation — sharepoint-library-sync.html | Professional / Completed | Automation; Modern Workplace | Intune, OneDrive, SharePoint Online, Entra ID; configuration management, repeatability |
| Service Desk AI Knowledge Base — service-desk-ai.html | Personal learning / Paused prototype | Development & Applied AI | Python, Flask, Azure AI Search, Terraform, Docker; document retrieval, experimentation |

Full catalogue descriptions are the opening descriptions of each case below. Homepage summaries follow section 2. Label project links “Read case study” on the homepage and catalogue. Featured diagrams: GitHub → Actions → Azure SWA; governance findings → PowerShell (PIM authorises access) → Microsoft 365 → validation; directory → PowerShell → provisioning attributes → telephony platform. Other diagrams follow case architecture notes. Future development section (planned, not delivered): Azure Secure Network Foundation — networking, security and Terraform; Microsoft 365 Governance Toolkit — PowerShell, auditing and structured reporting; Azure Monitoring & Recovery — observability, backup and operational resilience. No launch dependency.

## 6. Case study content

Use existing case-study layout, breadcrumbs, metadata, responsive section navigation, expandable technical decisions where appropriate. First five cases use ten sections; AI case uses six. Publication notices per section 1. Architecture descriptions below are implementation briefs for accessible SVGs, not verified production topology.

### 6.1 Azure Portfolio Platform

Designing and delivering a lightweight, Azure-hosted professional portfolio with automated deployment, controlled releases and documented architectural decisions.

Personal engineering project | In development | Started November 2026 | Owner and developer.

1. **Project overview:** I migrated my portfolio from AWS S3 to Azure and began a complete redevelopment to demonstrate cloud hosting, automated deployment, maintainable frontend design and technical documentation.
2. **Requirements and constraints:** Professional presentation, accessible content, lightweight architecture, secure and repeatable deployment, continuity and recovery, and cost-efficient operation.
3. **Solution architecture:** Azure Static Web Apps, Azure DNS and GitHub Actions support the static site. Development uses VS Code, semantic HTML, CSS and minimal JavaScript. The new site is isolated under site/ on rebuild/v2; main retains production. No dedicated VM, application server or database is required.
4. **Technical decisions:** Managed hosting rather than self-managed infrastructure; native frontend rather than unnecessary frameworks; isolated development and controlled releases. Detailed decision records are planned or maintained in the repository as applicable.
5. **Implementation:** I use a phased specification, shared design tokens and components, incremental reviews and risk-based testing. AI accelerates implementation, not accountability. Technical understanding, architectural decisions and solution validation remain my responsibility.
6. **Security and costs:** Protect deployment credentials, control production changes and exclude confidential data. Managed HTTPS and deployment authentication require final release checks. Free-tier hosting is the starting point; domain, DNS and tooling costs are separate and actual costs require verification.
7. **Troubleshooting:** Isolated local preview to site/, stabilised project filters with pre-rendered content and validation before enhancement, and contained wide evidence tables on mobile.
8. **Testing and validation:** Local responsive, navigation, keyboard and JavaScript fallback checks were performed during foundation development. Final Lighthouse, production HTTPS, deployment and recovery checks remain pending.
9. **Lessons learned:** Simplify architecture, control changes and understand the implementation. AI-assisted development requires technical ownership and validation.
10. **Future development:** Automate quality checks, monitor availability and costs, and improve evidence and release processes.

Diagram: VS Code/Codex → local preview; VS Code → rebuild/v2 → approved merge to main → GitHub Actions → Azure SWA. Visitor DNS resolution via Azure DNS; visitor HTTPS connects to SWA, not through DNS. New deployment path pending. Public repository https://github.com/Tales-Menezes/talesmenezes.github.io. Live site https://talesmenezes.com/; do not imply v2 live until validated. Retain useful existing evidence, mark planned ADRs as planned, no fabricated Lighthouse or cost figures.

### 6.2 Microsoft 365 Governance & Remediation

Controlled remediation of Microsoft 365 resources through PowerShell-assisted administration, temporary privileged access and structured validation.

Professional engineering experience | December 2026 | Completed — residual exceptions handed over | Remediation owner.

1. **Project overview:** Following an existing governance review, I took ownership of investigating and implementing authorised remediation activities across Microsoft 365 resources. I adapted scripts, resolved technical issues, validated changes and documented outstanding exceptions.
2. **Requirements and constraints:** Work within authorised scope, protect privileged access and business continuity, apply consistent changes, verify outcomes and clarify ambiguous destructive requests.
3. **Solution architecture:** Existing Entra ID PIM, PowerShell, Exchange Online and Teams administration supported controlled remediation and reporting. No new infrastructure was required.
4. **Technical decisions:** Use temporary privileged access; isolate Exchange and Teams PowerShell sessions when authentication conflicted; defer ambiguous destructive changes until clarified.
5. **Implementation:** Investigate resources, activate required access, adapt scripts with AI assistance, correlate object identifiers, execute authorised changes, re-export and investigate discrepancies, verify corrections, document handover and deactivate temporary privileges.
6. **Security and costs:** Temporary access and authorised scope limited change exposure. Existing services and automation reduced repetitive work; savings were not measured.
7. **Troubleshooting:** Resolved authentication conflict through separate sessions; detected an unsuccessful ownership change through validation, reapplied and verified it; escalated archive-versus-delete ambiguity and avoided unintended deletion.
8. **Testing and validation:** Compared post-execution state with intended changes, corrected discrepancies and handed over residual exceptions. Assigned activities were completed; this is not an organisation-wide compliance claim.
9. **Lessons learned:** Execution is not evidence; technical capability is not authorisation; automation requires controlled validation.
10. **Future development:** Independently develop a read-only Microsoft 365 Governance Toolkit for identity, licensing, ownership, access and mailbox forwarding audits, with structured reporting and possible Azure Automation integration. Planned, not implemented.

Diagram: governance findings → engineer → PowerShell → Exchange Online/Teams → validation and handover; Entra PIM authorises privileged access (dashed relationship). Do not depict PIM as data plane. Supporting docs under docs/case-studies/m365-governance/: README.md, technical-decisions.md, remediation-workflow.md, troubleshooting.md, validation-methodology.md, publication-notice.md. Reconstructed generic methodology only.

### 6.3 Telephony Provisioning Automation

Resolving incorrect telephony licence provisioning through PowerShell-based identity attribute automation, controlled deployment and validation.

Professional engineering experience | October 2026 | Completed | Automation development and implementation owner.

1. **Project overview:** A third-party telephony platform was incorrectly provisioning licences to accounts that did not require telephony services, including guest and administrative accounts. Following a vendor recommendation to use attribute-based provisioning, I developed an AI-assisted PowerShell solution to automate the required directory attribute updates.
2. **Requirements and constraints:** Populate extension identifiers for eligible users, exclude unsuitable accounts, protect existing values and minimise bulk-change risk.
3. **Solution architecture:** Exchange Online PowerShell retrieves user and mailbox properties, processes office telephone numbers and populates CustomAttribute1 with the last four digits. Optional Microsoft Graph licence verification is supported; actual Graph usage is unconfirmed. The telephony platform consumes the attributes for provisioning.
4. **Technical decisions:** Attribute-based provisioning; defensive automation with eligibility checks, overwrite protection, dry-run support and candidate review; progressive deployment from individual to group to wider scope.
5. **Implementation:** I developed the script with AI assistance, incorporating number normalisation, eligibility filtering, attribute comparison, configurable scope and reporting. Accounts without suitable telephone numbers were skipped; matching values remained unchanged and conflicts required explicit overwrite permission.
6. **Security and costs:** Scoped execution, confirmation prompts and overwrite protection reduced unintended-change risk. The incorrect licensing issue was resolved; financial savings were not quantified.
7. **Troubleshooting:** Addressed unsuitable account inclusion through attribute-based eligibility, number processing and controlled updates, with individual execution failures reported.
8. **Testing and validation:** Tested an individual user, then a group, then wider rollout. The licensing issue was successfully resolved. Candidate exports are not independent post-execution verification.
9. **Lessons learned:** Bulk automation should filter eligible accounts, protect existing configuration and validate outcomes through progressively wider deployment. AI-assisted development does not remove production accountability.
10. **Future development:** Duplicate extension detection, independent post-execution attribute verification and reusable reporting.

Diagram: directory → PowerShell eligibility/normalisation → eligible: CustomAttribute1 update → telephony platform; unsuitable: skip/no change. Script does not directly assign licences. Supporting docs under docs/case-studies/telephony-provisioning/: README.md, automation-design.md, validation.md. Original script excluded. Generic synthetic examples only. Do not publish scale until cleared by owner.

### 6.4 Hybrid Autopilot Provisioning Recovery

Restoring hybrid Windows device provisioning through infrastructure dependency investigation, connector lifecycle remediation and post-change validation.

Professional engineering experience | October 2026 | Completed — recovery confirmed | Technical investigation and remediation owner.

1. **Project overview:** Following escalation from first-line support, I investigated recurring hybrid Autopilot build failures. Logs and Microsoft documentation led me to a deprecated Intune Connector for Active Directory. I replaced it with a supported version; colleagues confirmed subsequent successful builds.
2. **Requirements and constraints:** Diagnose using evidence, restore provisioning with supported components, preserve the existing architecture and confirm recovery.
3. **Solution architecture:** Intune Connector for Active Directory processes offline domain join requests and prepares computer accounts in AD DS. Intune delivers the offline domain join information to the device. Directory synchronisation and device registration support hybrid identity; the device still requires eventual domain controller connectivity.
4. **Technical decisions:** Evidence-led diagnosis of a shared dependency; supported replacement rather than repairing a deprecated component; targeted remediation rather than redesign.
5. **Implementation:** Review logs and documentation, inspect installed connector version, remove legacy connector, install supported replacement and request subsequent build validation.
6. **Security and costs:** Supported components improve maintainability; targeted changes retained existing architecture. No additional cloud services or measured savings claimed.
7. **Troubleshooting:** Isolate shared dependency, confirm deprecation against documentation and installed version, prove service recovery through subsequent builds.
8. **Testing and validation:** Installed version checked, supported replacement installed and colleagues confirmed successful builds. Long-term reliability and build duration were not measured.
9. **Lessons learned:** Understand dependencies, maintain component lifecycles and validate the service rather than just installation.
10. **Future development:** Read-only connector version, service and event monitoring within a proposed Governance Toolkit; assess cloud-native Entra join where suitable. Neither implemented here.

Diagram: device ↔ Autopilot/Intune ↔ Intune Connector for AD ↔ AD DS; AD DS → Entra Connect Sync → Entra ID (reference dependency, not changed); device registration with Entra ID. Connector is not Entra Connect Sync. Exact topology and versions not established. Reference Microsoft Learn: https://learn.microsoft.com/en-us/autopilot/windows-autopilot-hybrid and https://learn.microsoft.com/en-us/autopilot/tutorial/user-driven/hybrid-azure-ad-join-intune-connector (verify links). Supporting docs under docs/case-studies/hybrid-autopilot/: README.md, architecture.md, technical-decisions.md, remediation-workflow.md, troubleshooting.md, validation-methodology.md, future-development.md, publication-notice.md.

### 6.5 Automated SharePoint Library Synchronisation

Restoring automated SharePoint library synchronisation through Intune configuration remediation, controlled testing and reusable deployment practices.

Professional engineering experience | November 2026 | Completed — personally validated | Technical remediation and implementation owner.

1. **Project overview:** Following a SharePoint migration, outdated library identifiers in an existing Intune configuration meant engineers had to synchronise libraries manually during device builds. I investigated and corrected the references, restoring automation and establishing a reusable approach.
2. **Requirements and constraints:** Preserve existing architecture and access controls, make targeted changes, deploy in a controlled manner and validate functionality. No custom scripts or new infrastructure.
3. **Solution architecture:** Existing Intune Settings Catalog configuration targets devices/users through assigned groups. OneDrive synchronises configured SharePoint libraries according to the signed-in user's existing permissions. Corrected library identifiers restore the intended configuration.
4. **Technical decisions:** Reuse native configuration rather than scripts; repair references rather than redesign; pilot before wider deployment.
5. **Implementation:** Inspect existing configuration, identify outdated library identifiers, obtain correct identifiers, update configuration, pilot on a device and extend deployment after testing.
6. **Security and costs:** Preserve the distinction between policy assignment and authorisation. Existing services reduce repetitive manual configuration; no measured savings or permission changes claimed.
7. **Troubleshooting:** Trace migration dependency failure, identify outdated references and confirm functional recovery after correction.
8. **Testing and validation:** Tested on a pilot device before wider deployment and personally confirmed successful synchronisation. Long-term reliability, processing time and fleet-wide audit remain unmeasured.
9. **Lessons learned:** Manage migration dependencies, maximise native capabilities and make solutions repeatable across environments without reusing tenant-specific values.
10. **Future development:** Reusable deployment guide, migration dependency validation and proposed read-only Intune Configuration Auditor. API coverage and feasibility require testing.

Diagram: Entra security group → Intune Settings Catalog → corrected library IDs → OneDrive on managed Windows endpoint → File Explorer. SharePoint migrated library IDs manually reconciled by administrator; SharePoint ↔ OneDrive authorised sync; signed-in user existing access governs permissions. Intune does not sync files or grant SharePoint access. Supporting docs under docs/case-studies/sharepoint-library-sync/: README.md, architecture.md, technical-decisions.md, remediation-workflow.md, deployment-guide.md, troubleshooting.md, validation-methodology.md, future-development.md, publication-notice.md. Generic guide and synthetic identifiers only.

### 6.6 Service Desk AI Knowledge Base

An AI-assisted learning project exploring document ingestion, intelligent search and Azure cloud integration for service desk knowledge retrieval.

Personal learning project | Paused prototype | AI-assisted prototyping and experimentation.

1. **Project overview:** While studying Microsoft AI technologies, I explored how a searchable knowledge base could help first-line support engineers locate client-specific technical procedures more efficiently. The project was inspired by a practical service desk challenge and provided an opportunity to experiment with Azure AI services.
2. **Solution architecture:** The prototype combines Python, Flask and Azure AI Search to process documents, divide content into searchable chunks and retrieve relevant information using keyword searches and client metadata. The repository also includes Terraform infrastructure definitions, PowerShell setup scripts and Docker configuration.
3. **Development approach:** AI-assisted development played a significant role throughout the project, including code generation, architectural exploration and troubleshooting. My involvement focused on defining the problem, experimenting with the proposed solution, configuring components and testing functionality as part of my learning journey.
4. **Results:** I successfully uploaded documents and retrieved relevant content using an Azure-hosted search index. The prototype demonstrated basic ingestion and retrieval. Advanced retrieval modes, production security and infrastructure lifecycle automation require further validation.
5. **Lessons learned:** The project introduced me to document processing, search indexing, metadata filtering and integration with Azure services. It highlighted the importance of understanding and validating AI-generated implementations before relying on them in production.
6. **Current status and future development:** Development was paused when my employer began developing a more mature AI solution. The prototype remains a record of practical learning. Future development would begin with a technical refresher, source review and reproducible testing before additional functionality.

Diagram: documents → Python/Flask extraction/chunking → Azure AI Search; engineer → search interface ↔ index. No validated vector/hybrid/semantic, production RAG, tenant isolation, authentication, infrastructure provisioning or cleanup claims. Existing repository https://github.com/Tales-Menezes/service-desk-ai-knowledge-base; no new documentation suite, no development required before launch. Review public repository for confidential content before linking. Historical keyword retrieval owner-reported; no fresh runtime test. Metadata filtering is not authorisation.

## 7. Implementation sequence and acceptance

- 4.5.0: establish this specification in docs/CONTENT_SPEC.md; inspect AGENTS.md and PROJECT_SPEC.md, reconcile only obsolete content requirements; confirm branch and working tree. No site changes.
- 4.5.1: homepage, About, credentials, CV and contact. Verify copy, links, responsive layout and credential filters; flag missing approved PDF or links rather than inventing them.
- 4.5.2: catalogue, featured cards, category counts, maturity labels and future development. Verify keyboard and no-JS fallback; case links must resolve by integrated review (do not create fake completed content).
- 4.5.3: four professional cases and sanitised supporting documentation. Use approved copy, reconstructed diagrams and generic examples. Avoid unnecessary duplicate documentation; no proprietary materials.
- 4.5.4: portfolio and AI case updates. Preserve valid existing evidence and qualify pending checks. AI prototype six sections; no new app development.
- 4.5.5: integrated regression, recruiter review and final content acceptance. Inspect all HTML, SVG, CV and public docs for confidentiality, accuracy, links, accessibility, responsive behaviour and consistency. Confirm publication rights, credential validity, launch-date experience, approved public CV and repository safety. Record unresolved defects and stop for owner approval.

Phase 5 separately covers production cutover, CI/CD authentication and versions, PR cleanup, DNS/HTTPS/www/canonical routing, metadata/favicon, sitemap/robots, custom 404/legacy redirect, quality checks, costs and release recovery. No commits, pushes, merges, deployments, Azure/DNS or credential changes without explicit owner approval. Preserve production root and existing user changes. Report concise files changed, implementation, tests and remaining issues.
