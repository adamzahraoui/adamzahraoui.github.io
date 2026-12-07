# Security policy

## Reporting a vulnerability

Please do not open a public issue for security problems. Report them privately
to Adam Zahraoui:

- Email: adamzahraoui1337@gmail.com
- Or open a private security advisory on GitHub:
  <https://github.com/adamzahraoui/adamzahraoui.github.io/security/advisories/new>

Include the affected page or file, steps to reproduce, and the impact you
observed. Reports are read on a best-effort basis alongside coursework.

## Scope notes

This is a static site: there is no backend, no user accounts, and no form
that submits personal data. The only third-party script loaded in production
is Google Analytics (gtag.js), gated to the production hostnames in
`src/lib/analytics.ts`, with analytics consent defaults set to denied.
