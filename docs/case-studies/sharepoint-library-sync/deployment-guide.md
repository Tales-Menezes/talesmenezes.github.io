# Reconstructed deployment guide

Use this as a generic planning aid. The example identifiers are placeholders and are unsuitable as policy values.

| Item | Synthetic example |
| --- | --- |
| Pilot group | `sync-pilot-demo` |
| Stale reference | `library-reference-demo-old` |
| Intended reference after migration | `library-reference-demo-new` |

1. Verify policy prerequisites, the intended library and the pilot user’s existing permission. Obtain the current identifier from SharePoint using the [official configuration reference](https://learn.microsoft.com/en-us/sharepoint/use-group-policy#configure-team-site-libraries-to-sync-automatically).
2. Record the previously configured reference in the authorised change record. Update the target setting with the verified reference and scope the pilot.
3. Confirm the configuration reaches the pilot and that OneDrive synchronises the intended library for the user. Check that the expected library appears in File Explorer.
4. Review pilot results before wider assignment. Keep access changes within their separate authorisation process.
