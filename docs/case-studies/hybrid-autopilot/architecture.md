# Hybrid provisioning architecture

| Component | Responsibility |
| --- | --- |
| Windows device and Autopilot/Intune | Intune delivers the offline domain join information to the device. The device eventually needs domain controller connectivity. |
| Intune Connector for Active Directory | Processes offline domain join requests and creates computer objects in AD DS. This was the component replaced. |
| AD DS and Entra Connect Sync | AD DS stores computer objects. Entra Connect Sync is a separate directory synchronisation dependency. |
| Microsoft Entra ID | Receives synchronised objects and supports device registration. |

This is a reconstructed reference flow. Exact topology, installed versions and individual registration traces are outside the public record.

- [Hybrid Autopilot enrolment](https://learn.microsoft.com/en-us/autopilot/windows-autopilot-hybrid)
- [Intune Connector for Active Directory](https://learn.microsoft.com/en-us/autopilot/tutorial/user-driven/hybrid-azure-ad-join-intune-connector)
