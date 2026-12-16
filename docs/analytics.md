# Google Analytics 4

Phase 5.0 authorises measurement ID `G-K234ZF408X` on `https://talesmenezes.com`. The site uses the direct Google tag. The vendor serves `gtag.js` from `www.googletagmanager.com`. This integration uses a GA4 measurement ID and has no Tag Manager container.

## Architecture and consent

- `/assets/js/analytics.js` is a first-party ES module on every rebuild page, including the privacy notice, case studies and custom 404. The footer links to `/privacy.html#cookie-preferences` as ordinary HTML.
- A first visit shows a non-modal banner at the bottom of the viewport. The banner shares the 1,200px content limit. On desktop, the text sits beside two equal outlined buttons. At narrower widths the text wraps above the side-by-side buttons. Visitors can also manage their choice on the privacy page. The module requests the Google tag only after acceptance on the exact production origin. Local and preview origins support the same consent controls with collection disabled.
- The banner heading is “Analytics preferences”. Its description reads “Optional Google Analytics helps me understand how this portfolio is used.” The inline “Privacy & cookies” link opens `/privacy.html`. The buttons show “Accept” and “Reject” and have accessible names “Accept analytics” and “Reject analytics”.
- The choice is stored in `localStorage` under `portfolio.analytics-consent.v1` until the visitor changes it or clears site data. This preference has its own lifetime. If storage is blocked, an explicit choice applies to that document. Without JavaScript the notice and all normal navigation remain available and analytics stays off.
- Reject analytics on the privacy page to withdraw consent. The module sets Google's per-measurement-ID disable flag, stops custom events and expires accessible `_ga` and `_ga_*` cookies at the root for host-only and site-domain scope. It also synchronises changes from other tabs and checks the choice when a cached page is restored. Withdrawal applies to future tracking. Requests already made and data already received by Google are outside the browser's control. See [Google's tag privacy controls](https://developers.google.com/tag-platform/security/guides/privacy).
- One tag and configuration are allowed per document. `send_page_view: false` suppresses the automatic initial page view, and the module sends one `page_view` after setup. Accepting again or restoring the same cached document does not send another manual view. The history-based page view setting controls automatic events separately. See [Google's manual page view guide](https://developers.google.com/analytics/devguides/collection/ga4/views).
- Measurement uses a fixed list of public routes and page titles. The explicit `/404.html` route is eligible, and arbitrary missing paths are excluded to protect data in requested URLs. Pages with query strings or fragments that do not identify an element on the page are also excluded. Incoming referrers with query strings, fragments or unknown paths make the page ineligible. Page locations omit fragments, referrer reporting is suppressed and the rebuild sends no HTTP referrer headers. The site passes no email addresses, visitor-supplied identifiers, raw click destinations or confidential material as event parameters.

## Events

| Event | Trigger and event-specific parameters |
| --- | --- |
| `page_view` | One view of an eligible document after acceptance. Uses its approved page context. |
| `contact_click` | Contact page action. `contact_method` is `email`, `linkedin` or `github`. The GitHub contact action counts here only. |
| `github_click` | Public profile or portfolio repository link. The repository link may add `project_id: azure-portfolio`. |
| `cv_download` | Activation of a public CV download link. The only event-specific parameter is `document_id: public_cv`. The event excludes the download address and filename. It measures a link interaction, with successful transfer outside its scope. |

## Approved dashboard settings

| Setting | Owner-supplied value |
| --- | --- |
| Measurement ID | `G-K234ZF408X` |
| Production origin | `https://talesmenezes.com` |
| Optional enhanced measurement events, including File downloads | Disabled |
| Page changes based on browser history events | Disabled target. Owner confirmation outstanding. |
| Event and user data retention | 2 months |
| Reset on new user activity | Disabled |
| Google Signals | Disabled |
| User-provided data collection | Disabled |
| Granular location and device data | Disabled |
| Advertising personalisation | Disabled in all 307 regions |
| Four optional account data-sharing settings | All unchecked |
| Analytics cookie expiration | 2 months, relative to first visit |

Standard aggregated reports sit outside the two-month setting for detailed event and user data. The browser cookie lifetime is a separate setting. JavaScript sets the cookies' host and root-path scope for withdrawal and leaves `cookie_expires` and `cookie_update` to the Google tag dashboard. The tag explicitly sets `allow_google_signals` and `allow_ad_personalization_signals` to `false` and denies `ad_storage`, `ad_user_data` and `ad_personalization`. [GA4 data retention](https://support.google.com/analytics/answer/7667196), [Google tag cookie settings](https://developers.google.com/tag-platform/security/guides/customize-cookies), [Google tag privacy controls](https://developers.google.com/tag-platform/security/guides/privacy)

Before release, the owner should confirm that history-based page views are disabled and that the direct tag uses only the intended GA4 destination. Keep optional file download measurement disabled so Google receives the `cv_download` interaction with its fixed identifier. Review the notice and privacy contact for publication, including any applicable disclosures about who operates the site, Google's role, visitors' rights and international transfers. Dashboard values are owner-supplied and the local validation uses a mock. [Enhanced measurement event parameters](https://support.google.com/analytics/answer/9216061)

## Testing without property traffic

Serve `site/` locally and verify that preview and loopback addresses never request the vendor script. Use an intercepted production origin and a mock `gtag.js` for consent paths. Block network access to Google and verify zero tag loads or collection calls before consent, after rejection and after withdrawal. Check the allowed event names and parameters, one configuration and page view per document, preferences across navigation, blocked script behaviour, and keyboard access at 320px, 768px and 1366px. The live GA4 property is outside this test.

## Removal

For retirement, first ship an approved cleanup that disables the measurement ID and clears site-owned analytics cookies and `portfolio.analytics-consent.v1` for returning visitors. Then remove the module reference, the module, the contact tracking attributes and their consent styles. Update the notice, footer and specification to reflect the approved post-removal behaviour. Review the referrer policy separately. Any property-side data or stream changes require owner approval.
