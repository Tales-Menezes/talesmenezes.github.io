# SharePoint synchronisation architecture

1. A Microsoft Entra security group scopes the existing Settings Catalog configuration.
2. An administrator reconciles the migrated SharePoint library identifiers and updates the policy.
3. Intune delivers the configured references to the managed Windows endpoint.
4. OneDrive synchronises authorised libraries and makes them available in File Explorer.

The signed-in user’s existing SharePoint permissions govern access. Intune handles configuration delivery, while OneDrive performs synchronisation. See the [Microsoft OneDrive policy reference](https://learn.microsoft.com/en-us/sharepoint/use-group-policy#configure-team-site-libraries-to-sync-automatically).
