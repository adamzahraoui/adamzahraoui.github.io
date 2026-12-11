# Changelog

All notable changes to this portfolio are recorded here, newest first.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Added

- Terminal commands: `?` as a help shortcut, combined `ls` flags such as
  `-la`, `contact`, `echo`, `date`, `exit`, `about`, `education`, and `open`
  as an alias for `cd`.
- Copy-email button in the contact section, with clipboard feedback.
- Print styles that drop navigation and decorative layers.
- `robots.txt`, `sitemap.xml`, web app manifest, `humans.txt`, structured
  `Person` data, and a custom `404.html` for GitHub Pages.
- Build-time asset check (`scripts/check-assets.mjs`) so broken local
  references fail the build instead of shipping.
- Pull-request CI (lint, type check, asset check), weekly Dependabot updates
  for npm and GitHub Actions, and a `security.txt` alongside the security
  policy.
- Contributing guide, pull-request template and bug-report issue template.
- Arrow-key navigation for the featured screenshot switcher, a focusable
  `<main>` for the skip link, and current-section highlighting in the mobile
  menu.
- Email link in the footer, a direct email action in the hero, and a GitHub
  link on the 404 page.
- Web app manifest locale, identity, and CV / Projects / Contact shortcuts.

### Changed

- Sections are now associated with their headings for screen readers, and
  decorative navigation icons are hidden from assistive technology.
- The reveal-delay style is shared through a single `revealDelay` helper.
- The theme keeps following system changes until the visitor picks one, and
  `prefers-contrast: more` strengthens borders and muted text.
- The asset check now also requires `CNAME`, `robots.txt`, `sitemap.xml` and
  `.well-known/security.txt` to exist.
