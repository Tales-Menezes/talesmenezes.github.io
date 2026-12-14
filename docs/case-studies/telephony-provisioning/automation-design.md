# Automation design

Exchange Online PowerShell supplied user and mailbox properties. The workflow checked account eligibility, normalised the office number and derived an extension from its last four digits. An approved change populated `CustomAttribute1`. The telephony platform consumed this attribute for provisioning.

| Synthetic candidate | Existing value | Illustrative behaviour |
| --- | --- | --- |
| `account-demo-a`, eligible, normalised number ending `0123` | Empty | Propose `0123`, preserving the leading zero. |
| `account-demo-b`, eligible, normalised number ending `0456` | `0456` | Leave the matching value in place. |
| `account-demo-c`, eligible, normalised number ending `0789` | `0345` | Flag the conflict for review and require explicit overwrite permission. |
| `account-demo-d`, unsuitable account or missing suitable number | Any | Skip the account. |

Dry-run and candidate review support controlled execution. Optional Microsoft Graph licence verification was supported by the design; its use during the rollout remains unconfirmed. The original script and operational records are excluded.
