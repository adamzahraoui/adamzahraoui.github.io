# Adam Zahraoui — Developer Portfolio

[![Deploy to GitHub Pages](https://github.com/adamzahraoui/adamzahraoui.github.io/actions/workflows/deploy.yml/badge.svg)](https://github.com/adamzahraoui/adamzahraoui.github.io/actions/workflows/deploy.yml)
[![CI](https://github.com/adamzahraoui/adamzahraoui.github.io/actions/workflows/ci.yml/badge.svg)](https://github.com/adamzahraoui/adamzahraoui.github.io/actions/workflows/ci.yml)

A single-page portfolio built from the public GitHub profile of [adamzahraoui](https://github.com/adamzahraoui).
All copy is curated in one typed file, and the site renders instantly from static assets — no GitHub API calls at runtime, no tokens in the frontend.

Sections: hero, tech ticker, about, skills, featured projects (with an
interactive screenshot showcase), an interactive project terminal, education
and contact.

Small fixes are welcome: see [CONTRIBUTING.md](CONTRIBUTING.md) for the local
workflow, [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) for expectations, and
[SECURITY.md](SECURITY.md) to report a vulnerability privately.

## Contents

- [Requirements](#requirements)
- [Deployment](#deployment)
- [Stack](#stack)
- [Commands](#commands)
- [Editing the content](#editing-the-content)
- [Refreshing the GitHub data](#refreshing-the-github-data)
- [The bilingual CV](#the-bilingual-cv)
- [Google Analytics 4](#google-analytics-4)
- [Search, sharing and static assets](#search-sharing-and-static-assets)
- [The project terminal](#the-project-terminal)
- [Accessibility and behaviour notes](#accessibility-and-behaviour-notes)
- [Content provenance](#content-provenance)
- [Troubleshooting](#troubleshooting)

## Requirements

- Node.js 22 or newer (declared in `engines` in `package.json`).
- npm, with the committed lockfile (`npm ci` in CI).
- Dependency advisories are audited with `npm run check:audit` (part of
  `npm run check`) and on every pull request via CI.

The build is fully static: `npm run build` type-checks the project and writes
`dist/`. Pushes to `main` deploy that folder to GitHub Pages through
[`.github/workflows/deploy.yml`](.github/workflows/deploy.yml), while
[`.github/workflows/ci.yml`](.github/workflows/ci.yml) runs the full check and a
production build on pull requests.

## Deployment

Pushes to `main` (or a manual `workflow_dispatch` run) build the site with
Node 22 and publish `dist/` via the official Pages actions; no branch-based
publishing is used.

The custom domain is declared twice on purpose:

- `CNAME` in the repository root — the GitHub Pages setting for this
  user-site repository.
- `public/CNAME` — copied into `dist/` by Vite, so the built artifact also
  carries the domain at its root.

If the domain ever changes, update both files plus the absolute URLs in
`index.html`, `public/robots.txt`, `public/sitemap.xml` and
`public/.well-known/security.txt`.

## Stack

- React 19 + TypeScript + Vite
- Tailwind CSS v4 (`@tailwindcss/vite`)
- Lucide icons, plus two small inline brand SVGs (`src/components/BrandIcons.tsx`)
- Inter (body) and JetBrains Mono (technical labels), self-hosted via Fontsource
- Oxlint for linting, `tsc -b` for type checking

## Project structure

```text
src/
  components/   React sections and UI pieces
  data/         portfolio.ts (visitor-facing copy) + github-snapshot.json
  hooks/        theme and active-section hooks
  lib/          terminal logic, analytics and the motion helper
  index.css     Tailwind entry point and design tokens
public/         CVs, images, icons and static SEO files
scripts/        build-time checks and the GitHub snapshot refresh
.github/        deploy, CI, Dependabot and PR/issue templates
.github/ISSUE_TEMPLATE/  bug report and feature request forms
CONTRIBUTING.md Contributor workflow and pull-request checklist
CODE_OF_CONDUCT.md  Community expectations and enforcement
SECURITY.md     Private vulnerability reporting policy
CHANGELOG.md    Notable changes, newest first
CNAME           Custom-domain declaration (also copied via public/CNAME)
.gitattributes  LF line endings and binary-asset handling
```


## Commands

```bash
npm install          # install dependencies
npm run dev          # dev server with HMR
npm run build        # asset + CV checks, type-check, then production build into dist/
npm run check        # lint + type-check + asset and CV checks
npm run typecheck    # type-check only
npm run lint         # lint
npm run check:assets # verify local /public assets referenced by the content exist
npm run check:cv     # verify declared CV files exist and PDFs are real PDFs
npm run check:audit # audit dependencies for known advisories
npm run preview      # serve the production build locally
npm run refresh:github   # refresh the GitHub data snapshot
```

## Editing the content

**Everything visitor-facing lives in [`src/data/portfolio.ts`](src/data/portfolio.ts).**

| What you want to change | Where |
| --- | --- |
| Name, monogram, site meta / SEO text | `meta`, `brand` |
| Profile photo shown in the hero | `meta.avatarUrl` (file in `public/images/`) |
| Hero headline, intro, action buttons | `hero` |
| CV files, languages, download labels | `hero.cv` (files in `public/cv/`) |
| About copy and fact list | `about` |
| Knowledge sharing copy and photos | `knowledgeSharing` (files in `public/images/`) |
| Skill groups and badges | `skills.groups` |
| Tech ticker label and items | `ticker` |
| Featured projects (name, description, tech, links, kind, status/role) | `projects.items` |
| Featured showcase (screenshots + HUD metrics) | `projects.items[].featured`, `.preview`, `.metrics`; images in `public/images/projects/` |
| Short repo list under the grid | `projects.moreRepos` |
| Terminal heading, welcome text, prompt, cd hint, quick buttons | `terminal` |
| Education entry and stated goals | `education` |
| Contact links | `contact.links` |
| Footer text and links | `footer` |
| Section links in the navigation | `nav` |

Types are exported from the same file (`Project`, `SkillGroup`, `SocialLink`, `EducationEntry`,
`KnowledgeSharing`), so edits are type-checked. A project's card becomes clickable as soon as it
has a real `repoUrl`; cards without one (for example an in-progress project whose repository is
not public yet) stay visible but are not linked — never invent a URL.

The first project with `featured: true` is rendered as a full-width showcase above the grid.
Its optional `preview` array drives the screenshot switcher and `metrics` renders the small HUD
figures next to the description. Screenshots live in `public/images/projects/` as responsive
WebP (`-768.webp` plus the full size). The original JPGs stay in the same folder so visitors with
a cached older page still see the images after a deploy.

The one exception is the terminal's generated copy — `help` text, error messages
and the exact command list live in
[`src/lib/terminal.ts`](src/lib/terminal.ts), next to the parser that produces
them. Everything a visitor reads in the terminal's welcome area (title, prompt,
welcome lines, `cd` hint, quick-command buttons) is in `portfolio.terminal`.

Design tokens (colours, borders, light/dark values) are CSS variables in
[`src/index.css`](src/index.css); component layout lives in `src/components/`.

## Refreshing the GitHub data

`src/data/github-snapshot.json` is a local, curated snapshot of the public GitHub
profile and repository list. It is refreshed by:

```bash
npm run refresh:github
```

The script (`scripts/refresh-github.mjs`) calls the public REST API without
authentication (60 requests/hour per IP, no token, nothing secret in the repo),
handles pagination, and rewrites the JSON file. If GitHub is unreachable the old
snapshot is left untouched and the script exits non-zero.

The site itself never calls GitHub: the snapshot is imported at build time.

## The bilingual CV

The hero shows a **Curriculum vitae** panel with two rows: **Download CV**
(English / Français) and **View CV** (English / Français, opens in a new tab).

| Language | HTML (`public/cv/`) | PDF (`public/cv/`) |
| --- | --- | --- |
| English | `adam-zahraoui-cv.html` | `adam-zahraoui-cv-en.pdf` |
| Français | `adam-zahraoui-cv-fr.html` | `adam-zahraoui-cv-fr.pdf` |

All four paths live in `hero.cv.languages` in `src/data/portfolio.ts`, so adding
a language or renaming a file is a one-place edit.

- **Downloads only appear for real files.** A language is listed under
  *Download CV* only when its `pdf` value is set; set `pdf: null` and that
  download disappears while the *View CV* link stays. `npm run build` starts
  with `scripts/check-cv.mjs`, which fails the build if a declared file is
  missing or is not a genuine PDF — HTML is never renamed to `.pdf`.
- **Regenerating the PDFs.** They are printed from the HTML with headless
  Chromium (A4, 12 mm margins, toolbar hidden, links kept clickable):

```bash
CHROME="$(ls -d ~/.cache/ms-playwright/chromium_headless_shell-*/chrome-headless-shell-linux64/chrome-headless-shell | tail -1)"
for pair in "adam-zahraoui-cv.html:adam-zahraoui-cv-en.pdf" \
            "adam-zahraoui-cv-fr.html:adam-zahraoui-cv-fr.pdf"; do
  src="${pair%%:*}"; out="${pair##*:}"
  "$CHROME" --no-sandbox --disable-gpu --no-pdf-header-footer \
    --print-to-pdf="$PWD/public/cv/$out" "file://$PWD/public/cv/$src"
done
```

- **If PDFs cannot be generated**, leave `pdf: null` for that language: the
  *View CV* links keep working and each HTML page has its own
  “Print / Save as PDF” (“Imprimer / Enregistrer en PDF”) button, so visitors
  can print it themselves.
- Print styling lives in each HTML file’s `@media print` block (`@page A4`,
  `.toolbar { display: none }`, `break-inside: avoid` on entries and projects).

## Google Analytics 4

The site tracks with the official asynchronous Google tag (gtag.js,
measurement ID `G-LNS9G8HY0N`) via `src/lib/analytics.ts`, initialised once from
`src/main.tsx`.

- **Production only.** The tag is installed only when
  `window.location.hostname` is `adamzahraoui.me` (the legacy
  `adamzahraoui.github.io` host is still recognised for backwards
  compatibility). On `localhost`, `vite preview` or any other host the module is
  a no-op: gtag.js is never loaded and no request ever reaches Google.
- **One `page_view` per load.** `page_view` is fired automatically by gtag.js
  when the `config` command runs; the app never sends it manually and the init
  is idempotent, so React StrictMode cannot duplicate it.
- **One custom event:** `cv_download` with `{ language: "en" | "fr" }`, sent
  from the single `onClick` handler on each Download CV link in `Hero.tsx`.
  Nothing else is tracked — no terminal input, no forms, no personal data.
- **Consent (no banner yet).** Consent defaults are declared *denied* for
  `ad_storage`, `ad_user_data`, `ad_personalization` and `analytics_storage`
  before the `config` call, so no advertising features run and analytics runs
  cookieless. If a consent banner is added later, grant with
  `gtag('consent', 'update', { analytics_storage: 'granted', ... })`.
- **Resilient.** Every analytics call is wrapped so that a blocked, slow or
  broken script can never break the site.

### Verifying in Google Analytics → Realtime

1. Deploy and open `https://adamzahraoui.me/` in a browser where you are not
   logged into Analytics (or use a private/new window).
2. Open **Analytics (GA4) → Reports → Real-time** in the property for
   `G-LNS9G8HY0N`.
3. Reload the page: a `page_view` appears for the traffic source within a
   second or two.
4. Click **Download CV → English**: a `cv_download` event with
   `language = en` appears (same for Français → `fr`).
5. On the deployed site, open the browser network tab: the
   `googletagmanager.com/gtag/js` script and `google-analytics.com` beacon are
   only requested on the real domain, never on `localhost`.

## Search, sharing and static assets

A few static files in `public/` sit alongside the React bundle:

| File | Purpose |
| --- | --- |
| `robots.txt` | Allows crawling and points at the sitemap. |
| `sitemap.xml` | Canonical URL for `https://adamzahraoui.me/`, with lastmod dates for the CV pages. |
| `manifest.webmanifest` | Name, colours, locale and CV / Projects / Contact shortcuts. |
| `favicon.svg` | Site icon, declared scalable and required by the asset check. |
| `404.html` | Branded fallback that GitHub Pages serves for unknown paths; it follows the visitor's light/dark preference. |

`index.html` carries the canonical, Open Graph and Twitter tags, `robots` and
`strict-origin-when-cross-origin` referrer metadata, `rel="me"` identity links,
an `hreflang="fr"` alternate for the French CV, and a JSON-LD `Person` block
(including the public contact email). Keep the
absolute URLs in `index.html`, `robots.txt` and `sitemap.xml` in sync if the
custom domain ever changes.

`npm run check:assets` also requires `CNAME`, `robots.txt`, `sitemap.xml`,
`.well-known/security.txt` and `favicon.svg` to be present, so a deploy cannot
silently drop them.

## The project terminal

`src/components/Terminal.tsx` renders the “Explore my projects” section
(`src/components/TerminalSection.tsx` wraps it in the shared `Section`).

- **Logic vs. rendering:** parsing, command execution, project matching and tab
  completion are pure functions in `src/lib/terminal.ts`. The component only
  handles state (output lines, history, focus) and markup.
- **Data:** commands read the same `github-snapshot.json` repositories and the
  same `skills.groups`, `about.intro`, `education.entries` and `contact.links`
  used by the rest of the page, so `ls`, `ls -l`, `cd`, `about`, `education`
  and `skills` cannot drift from the visible content.
- **Safety:** it is a simulator. There is no `eval`, no shell, no filesystem —
  only a fixed command list (`help` / `?`, `ls` including `-l` and `-la`,
  `cd` / `open`, `pwd`, `whoami`, `about`, `education`, `skills`, `contact`,
  `history`, `echo`, `date`, `exit`, `clear`) matched against stored repository
  names, skill groups and contact links.
  Shell metacharacters are rejected, and `cd` (or its alias `open`) only ever
  navigates to a URL that exists in the snapshot.
- **Interaction:** Enter runs, Arrow Up / Arrow Down walk history, Tab completes
  commands and project names (and releases focus when nothing matches),
  Ctrl+L clears the output and Ctrl+U clears the current input while the input
  is focused. Quick-command buttons cover the common cases on touch devices,
  including `clear`.

To change the wording of a command's output, edit the relevant function in
`src/lib/terminal.ts` (`helpLines`, `NOT_FOUND_MESSAGE`, `cdLines`, …).

## Accessibility and behaviour notes

- Semantic landmarks (`header`, `nav`, `main`, `section`, `footer`), a skip link,
  keyboard-operable navigation, visible focus outlines, and `aria-expanded` /
  `Escape` handling on the mobile menu. Anchored sections get `scroll-padding-top`
  so they aren't hidden behind the fixed navigation.
- Persistent light/dark toggle (`localStorage`, defaults to the system preference,
  applied before first paint by an inline script in `index.html`, and keeps
  following system changes until the visitor picks a theme).
- Entrance animations respect `prefers-reduced-motion`.
- Colour pairs were checked against WCAG AA contrast in both themes, including
  the terminal body, links, hint and input in both themes. Visitors who request
  `prefers-contrast: more` get stronger borders and muted text automatically.
- The terminal input has a real `<label>`, its output is a `role="log"` /
  `aria-live="polite"` region (`aria-relevant="additions"`), keyboard focus is
  never trapped (Tab only completes when a match exists), and the input is not
  autofocused on load.
- Entrance-revealed sections are hidden from assistive technology until they
  scroll into view, and lists / skill groups / education entries carry
  accessible labels (key facts, coursework, learning goals).

## Browser support

The site targets current evergreen browsers (Chrome, Edge, Firefox and Safari).
It uses CSS custom properties, `color-mix`-free Tailwind v4 output, and
`Intl.DateTimeFormat` in the terminal. Graceful fallbacks cover the two places
that rely on newer APIs:

- Without `IntersectionObserver`, every `.reveal` block is shown immediately
  instead of staying hidden.
- Without `navigator.clipboard`, the copy-email button is inert but the
  `mailto:` link still works.

`<noscript>` content gives no-JavaScript visitors direct links to the CVs and
profiles. Internet Explorer is not supported.

## Content provenance

Only verifiable public information is used:

- GitHub profile fields (`name`, `bio`, `company`, `location`, contact field)
- The profile README (`adamzahraoui/adamzahraoui`)
- The README of each featured repository

The hero portrait is Adam's own profile photo, stored locally at
`public/images/adam-zahraoui.png` and referenced by `meta.avatarUrl` in
`src/data/portfolio.ts`. It is not hot-linked from any third-party CDN.

Social previews use an absolute URL built from the deployment origin
(`https://adamzahraoui.me/images/adam-zahraoui.png`) in the `og:image` and
`twitter:image` tags in `index.html`; update both lines if the site moves.

No experience, employers, dates, awards, statistics or proficiency percentages
were invented. There is no employment/experience section because no such
information exists in those sources. Repository languages are reported as
project evidence, not as skill claims. Projects are marked “Coursework” or
“Pair project” to distinguish them from independent work.

Feature ideas are welcome as well — open an issue using the
[feature request template](.github/ISSUE_TEMPLATE/feature_request.yml) and keep
suggestions small and verifiable.

## Troubleshooting

- **`npm ci` fails on an older Node.** The project targets Node 22 or newer;
  check `node --version` and upgrade before installing.
- **The build stops in `check-cv`.** A CV path declared in
  `src/data/portfolio.ts` is missing or is not a real PDF. Add the file under
  `public/cv/` or set `pdf: null` for that language.
- **The build stops in `check-assets`.** An image or document path in
  `src/data/portfolio.ts` or `index.html` does not exist under `public/`. Fix
  the path or add the file.
- **The GitHub data looks stale.** Run `npm run refresh:github` (public API, no
  token) and commit the refreshed `src/data/github-snapshot.json`.
- **GitHub Pages shows a 404 after deploying.** Confirm the
  `Deploy to GitHub Pages` workflow succeeded and that `public/CNAME` still
  contains the custom domain.
