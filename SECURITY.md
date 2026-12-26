# Security policy

## Reporting a vulnerability

Report security issues privately to Adam Zahraoui. Include the affected page or file, your reproduction steps and the impact you observed.

- Email [adamzahraoui1337@gmail.com](mailto:adamzahraoui1337@gmail.com)
- [Open a private GitHub security advisory](https://github.com/adamzahraoui/adamzahraoui.github.io/security/advisories/new)

## Scope

The full deployment includes an Express API for chat, contact and public GitHub activity. The GitHub Pages build uses local assistant answers, a checked-in public GitHub snapshot and email drafts. API credentials belong in server-side environment variables.

The portfolio keeps chats in page memory. When AI is enabled, the server sends the chat context to the configured model provider. When email delivery is enabled, the contact API forwards the submitted form to the configured mail service. The application has no user accounts or persistent conversation database.
