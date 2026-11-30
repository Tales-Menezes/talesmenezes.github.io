# Credential management

The portfolio keeps credentials in static HTML. [About](../site/about.html) contains the detailed earned catalogue and a separate study subsection. The [homepage](../site/index.html) uses compact cards for selected credentials. Both variants share the same card styles and lifecycle rules. The full earned catalogue is available with JavaScript disabled.

## Metadata and presentation

| Attribute | Use |
| --- | --- |
| `data-credential-id` | Required stable lowercase slug for the qualification. Reuse it on every copy across pages. Use this data attribute as the shared identifier. |
| `data-category` | Required category slug from the table below. |
| `data-variant` | Required `compact` or `detailed`. |
| `data-status` | Include when lifecycle status is established. Accepted values are `active`, `in-progress` and `expired`. |
| `data-expires` | Include only for a verified exact expiry date in `YYYY-MM-DD` format. Omit it when the date is unknown or the qualification is confirmed to have no expiry. |
| `data-credential-status` | Place this hook on the visible status element in both variants. |

Compact cards use a concise qualification title, exam code and level, with the issuer where useful. Detailed cards use the full qualification title, a confirmed exam code when available, confirmed issuer, level and category. They can also show verified dates and a genuine verification link. Exam codes are secondary identifiers. Omit empty metadata rows and containers.

| Lifecycle value | Visible label | Use |
| --- | --- | --- |
| `active` | Active | Confirmed current qualification. The label uses the success colour. |
| `in-progress` | In progress | Study target in the separate Currently studying subsection. The label uses the warning colour. |
| `expired` | Expired | Previously held qualification retained in the earned catalogue. The title, icon and status use the expired colour. |

For an earned qualification with unverified validity, omit `data-status` and use the neutral label **Exam passed** or **Qualification earned** as appropriate. Include **Status pending verification** where readers need that context. Pending verification describes an information gap. The lifecycle values remain the three listed above.

## Categories and filtering

| Filter order | Label | Card category value |
| --- | --- | --- |
| 1 | Cloud & Infrastructure | `cloud-infrastructure` |
| 2 | Identity & Security | `identity-security` |
| 3 | Modern Workplace | `modern-workplace` |
| 4 | Development & AI | `development-ai` |
| 5 | All | View of every category |

With JavaScript, About defaults to **Cloud & Infrastructure** on each fresh load. The buttons filter the direct credential cards in `#earned-credentials .credential-catalogue__grid`. The study subsection and homepage sit outside this boundary. **All** includes every earned card, including records with unrecognised categories. Filtering keeps focus on the selected button and preserves the catalogue order.

The results line reports the visible and total earned counts, for example **Showing 4 of 10 qualifications**, with a polite announcement after a selection. An empty category or catalogue shows **No qualifications in this category yet.** The controls and study section remain available. With JavaScript disabled, unavailable or unable to initialise the filter, the static catalogue remains visible in its authored order and the filter and count stay hidden.

## Automatic expiry and catalogue order

Both pages use the same expiry logic on initialisation. It validates the exact `YYYY-MM-DD` format, rejects year `0000` and checks real Gregorian dates, including month lengths and leap years. It builds today's date from the visitor's local calendar components. A qualification remains within its recorded validity period through the expiry day and becomes expired on the following local calendar day.

- An active or unverified record with a valid past expiry becomes **Expired** in the rendered page. A date on or after today preserves the existing lifecycle and label.
- Missing or invalid dates, unsupported status values and records missing their status element retain their source presentation. In-progress study targets and manually expired records retain their status even if a date is present.
- The transition is one-way during a page visit. Once a rendered record is expired, the engine preserves it even if subsequently given an earlier date. A reload starts from the original HTML and evaluates the device date again, so an incorrect device clock can affect the result. A page left open after midnight may need reloading.
- After expiry processing, About arranges earned cards as active, unverified, then expired. It preserves authored order within each group. Unsupported statuses and misplaced in-progress records fall into the middle ordering group without changing their lifecycle. Keep study targets in the separate subsection. Featured homepage cards keep their authored selection and order.

Expiry is a browser presentation update that runs once per load. It is driven by the visitor's device date, with no stored state between loads. Source HTML changes, issuer verification, renewal and reactivation remain manual responsibilities. Use verified metadata and manual maintenance for issuer-specific expiry conventions.

## Maintenance procedures

1. **Add an earned qualification.** Confirm the identity, issuer, title and achievement. Choose a unique stable slug and category, then add a detailed card to the earned grid. Use a neutral label until current validity is confirmed. Keep an existing slug when correcting a title or renewing the same qualification.
2. **Add or remove a featured qualification.** Insert or remove the complete compact article inside the homepage `.credential-grid`. When adding, copy the detailed record's ID, category, verified lifecycle and exact expiry metadata. Keep the homepage selection and order intentional. Compact cards omit the detailed date and verification sections.
3. **Record verified dates.** Show earned and expiry dates in the detailed card with `<time datetime="YYYY-MM-DD">` and readable date text. Set `data-expires` on every copy when an exact expiry is verified, including compact copies. Record only the dates supported by evidence.
4. **Distinguish absent dates.** A confirmed non-expiring qualification may include a visible note such as “This qualification does not expire”, with `data-expires` omitted. For unknown expiry, omit the attribute and leave the uncertainty clear. Preserve a separately verified lifecycle state where supported by evidence. An absent attribute alone conveys no information about lifetime validity.
5. **Renew or mark expired.** When renewing, keep the ID and update the confirmed status and new verified expiry across both pages. Update visible date text and any verification link affected by the renewal. For a confirmed expired qualification, set `data-status="expired"` and the visible label **Expired** on every copy. Keep the record and its verified dates. A featured expired record remains visible with its label until an editorial change is approved.
6. **Move a study target after achievement.** Move the record into the earned grid, retain its stable ID and category, and replace target copy with verified earned information. Choose the confirmed lifecycle or neutral achievement label. Remove the study copy so the target appears once on About.
7. **Add a verification link.** Add a genuine public issuer URL to the detailed card. Use `.credential-card__verification` and `.external-link`, `target="_blank"` and `rel="noopener noreferrer"`. Use a descriptive accessible name beginning with the visible link text and including “opens in a new tab”. Add the existing decorative, non-focusable external-link icon and the new-tab tooltip.
8. **Remove a credential.** Remove the complete article from the earned grid or study subsection. Remove any corresponding featured copy and review references to the qualification elsewhere in the portfolio.
9. **Validate changes.** Serve `site/` locally. Check ID uniqueness on each page, matching IDs and lifecycle metadata across pages, appropriate headings and visible labels, readable narrow layouts, and static access with JavaScript disabled. Check verified links under the applicable access permissions. Verify that study cards are separate and that the compact grid still handles an odd last card.

Phase 4 verification should confirm exact titles, issuers, exam codes and versions, earned dates, current lifecycle, expiry dates or non-expiring status, and public verification links before publication. Resolve the provisional Terraform title and version and the Python qualification title, exam code and issuer. Review which qualifications should be featured.

To test expiry, serve a temporary local copy with illustrative `data-expires` values set before, on and after a controlled local date. Add examples with absent status, a missing status element and invalid dates such as `1900-02-29`. Load the shared production script, then inspect the rendered status text, attributes and DOM order. Repeat the same metadata on compact and detailed cards, and use the browser's timezone override with a fixed instant near midnight to check local date boundaries. Keep fixtures outside the repository and retain only verified dates in the source cards.

## HTML examples

Every identifier, title, issuer and date below is illustrative. Add the shared decorative credential SVG to production cards using the existing markup conventions.

```html
<!-- Detailed qualification with verified dates -->
<article class="credential-card" data-credential-id="example-cloud"
    data-category="cloud-infrastructure" data-variant="detailed"
    data-status="active" data-expires="2028-01-07">
    <p class="credential-card__code">EX-101</p>
    <h3 class="credential-card__title">Example Cloud Qualification</h3>
    <p class="credential-card__issuer text-muted">Example Issuer</p>
    <dl class="credential-card__metadata">
        <div><dt>Level</dt><dd>Associate</dd></div>
        <div><dt>Category</dt><dd>Cloud &amp; Infrastructure</dd></div>
    </dl>
    <dl class="credential-card__dates">
        <div><dt>Earned</dt><dd><time datetime="2025-01-07">7 January 2025</time></dd></div>
        <div><dt>Expires</dt><dd><time datetime="2028-01-07">7 January 2028</time></dd></div>
    </dl>
    <p class="credential-card__status" data-credential-status>Active</p>
</article>

<!-- Compact copy of the same qualification -->
<article class="credential-card" data-credential-id="example-cloud"
    data-category="cloud-infrastructure" data-variant="compact"
    data-status="active" data-expires="2028-01-07">
    <p class="credential-card__code">EX-101</p>
    <h3 class="credential-card__title">Example Cloud</h3>
    <p class="text-muted">Associate</p>
    <p class="credential-card__status" data-credential-status>Active</p>
</article>

<!-- Expired qualification with a verified expiry -->
<article class="credential-card" data-credential-id="example-security"
    data-category="identity-security" data-variant="detailed"
    data-status="expired" data-expires="2024-07-01">
    <h3 class="credential-card__title">Example Security Qualification</h3>
    <p class="credential-card__issuer text-muted">Example Issuer</p>
    <dl class="credential-card__metadata">
        <div><dt>Level</dt><dd>Associate</dd></div>
        <div><dt>Category</dt><dd>Identity &amp; Security</dd></div>
    </dl>
    <dl class="credential-card__dates">
        <div><dt>Expired on</dt><dd><time datetime="2024-07-01">1 July 2024</time></dd></div>
    </dl>
    <p class="credential-card__status" data-credential-status>Expired</p>
</article>

<!-- Study target outside the earned grid -->
<article class="credential-card" data-credential-id="example-development"
    data-category="development-ai" data-variant="detailed" data-status="in-progress">
    <p class="credential-card__code">EX-202</p>
    <h4 class="credential-card__title">Example Development Qualification</h4>
    <p class="credential-card__issuer text-muted">Example Issuer</p>
    <dl class="credential-card__metadata">
        <div><dt>Level</dt><dd>Associate</dd></div>
        <div><dt>Category</dt><dd>Development &amp; AI</dd></div>
    </dl>
    <p class="text-muted">Studying the qualification topics through practical exercises.</p>
    <p class="credential-card__status" data-credential-status>In progress</p>
</article>
```
