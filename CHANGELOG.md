# Changelog

All notable changes to this portfolio are recorded here, newest first.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Added

- AKIFIT in-development case study with actual fictional-data preview screens, no private repository or public demo link.
- Direct recruiter contact shortcut, project status labels and previous/next case study links.

- Terminal commands: `?` as a help shortcut, combined `ls` flags such as
  `-la`, `contact`, `history`, `echo`, `date`, `exit`, `about`, `education`,
  and `open` as an alias for `cd`.
- `history` lists submitted commands, and Ctrl+U clears the current input
  while Ctrl+L clears the output.
- The terminal quick actions now include `clear`.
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
- `rel="me"` identity links in the document head, and the public email in the
  JSON-LD `Person` block.
- The 404 page now follows the visitor's stored or system light/dark theme.
- Feature requests can be opened with the dedicated issue template.
- The sitemap now lists the English and French CV pages.
- `package.json` now declares search keywords.
- `index.html` declares an `hreflang="fr"` alternate for the French CV.
- Body text uses `text-wrap: pretty` for balanced wrapping.
- More-repositories links are labeled with their project names.
- The 404 page links to the site map.
- Mailto links pre-fill a subject and body.
- The asset check also verifies the sitemap's URLs, and the sitemap carries
  lastmod dates.
- `scrollbar-gutter: stable` keeps the scrollbar width from shifting the layout.
- Unrevealed sections are hidden from assistive technology until they appear.
- About, Education and contact lists expose accessible labels for screen readers.
- `index.html` declares `format-detection="telephone=no"`.
- `scroll-padding-top` keeps anchored sections visible under the fixed navigation.
- Terminal quick commands and suggestions are exposed as labelled lists, and the
  live region announces only additions.
- About details, Hero tech-stack chips, Contact methods and skill groups carry
  accessible labels for screen readers.
- `favicon.svg` is required by the build-time asset check.
- The 404 page links to the English and French CVs and marks GitHub as an
  identity link.

### Changed

- The footer's "Back to top" link now has an accessible label.
- The no-JavaScript fallback links to the site map.
- The Open Graph image declares its secure URL.
- Sections are now associated with their headings for screen readers, and
  decorative navigation icons are hidden from assistive technology.
- The reveal-delay style is shared through a single `revealDelay` helper.
- The theme keeps following system changes until the visitor picks one, and
  `prefers-contrast: more` strengthens borders and muted text.
- The asset check now also requires `CNAME`, `robots.txt`, `sitemap.xml` and
  `.well-known/security.txt` to exist, and `npm run check` runs the CV check.
- `npm run check:audit` runs `npm audit`, and pull-request CI audits
  dependencies.
- The theme toggle exposes `aria-pressed`, and `<main>` is labeled for screen
  readers.
- CI now runs a production build in addition to the checks on pull requests.
- The active featured screenshot follows keyboard focus, and profile links
  announce that they open in a new tab.
- `.gitattributes` normalises text files to LF and marks binary assets.
- A critical vite vulnerability was patched via `npm audit fix`.
