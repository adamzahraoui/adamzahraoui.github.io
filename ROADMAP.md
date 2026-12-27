# AKIRA V2 implementation roadmap

The redesign was already substantially implemented in the existing worktree. This roadmap records its current state and the remaining validation/refinement work; it is not a restart plan.

## Preserved project requirements

- [x] Continue from the existing portfolio and retain existing uncommitted work.
- [x] Create and work on `feat/akira-portfolio-v2`; do not commit, push, or deploy.
- [x] Preserve the custom domain (`CNAME`), existing CV downloads, portfolio data, SEO assets, and GitHub Pages workflow.
- [x] Read the full supplied specification and inspect the current and live production sites before editing.

## Implemented in the existing worktree

- [x] AKIRA dark/electric-blue identity, custom brand mark, portrait artwork and responsive hero.
- [x] Cinematic intro, reduced-motion handling, scroll reveals, optional desktop cursor and lazy WebGL portrait/orbit.
- [x] About, technical skills explorer, featured TalentFit case study, five additional projects, detail routes, journey, GitHub activity, assistant, contact, terminal and footer.
- [x] Centralized English/French content and translations; English/French CV links.
- [x] Server-side assistant/contact/GitHub integrations with local/static fallbacks and `.env.example`.
- [x] Static route generation, metadata, sitemap, robots file and GitHub Pages deployment configuration.
- [x] Existing browser coverage for navigation, all case studies, language switching, assistant fallback, contact fallback, terminal, viewport overflow and accessibility.

## Remaining work

- [x] Complete a second visual review of the actual desktop and mobile renders; retain the already-refined visual treatment where review found no further visual changes necessary.
- [x] Exercise the production build, including GitHub Pages static-only mode, direct project URLs, local assistant and CV links.
- [x] Investigate the production build warning for the lazily loaded WebGL chunk (883 kB uncompressed / 235.58 kB gzip). It is code-split and only loaded for the desktop portrait/orbit; mobile and reduced-motion modes avoid WebGL. The warning does not justify a risky visual or runtime change.
- [x] Capture reproducible original-versus-redesign desktop and mobile screenshots without replacing the existing preview artifacts.
- [x] Repeat browser checks after the route refinement; check screenshots, console errors, network failures and image decoding.

## Review findings and refinement

- The production baseline confirms the original page’s light grid, narrow content treatment and current information hierarchy. AKIRA V2 preserves verified content while replacing that presentation with the dark-blue identity, contour portrait and project-led layout.
- Static preview testing found that a root-page fallback could leave the server-rendered homepage preview in place when loading a nested project URL without a trailing slash. The preview is now cleared on non-home routes in the shared layout, so the application route is visible in both preview and static hosting fallback cases.
- The AKIRA V2 desktop and mobile captures have no horizontal overflow, broken images, console errors or failed network requests. All eight home sections render in the final captures.
- Existing Lighthouse snapshots dated 2026-12-25 report desktop scores of 100/100/100/100 and mobile scores of 98/100/100/100 for performance/accessibility/best-practices/SEO. These are existing audit artifacts, not a new Lighthouse run.

## Premium visual refinement

- [x] Capture and review the existing desktop section baselines before changing the visual system.
- [x] Give the hero more editorial scale, atmospheric lighting and a stronger contour-relief portrait. The effect uses the supplied real portrait-derived contour data; it is not presented as a photorealistic 3D scan.
- [x] Recompose About around the existing real photograph, verified story and background details.
- [x] Open up the Technical Universe, deepen its orbital scene, and animate category changes while retaining technology icons, keyboard controls and reduced-motion behavior.
- [x] Replace small secondary-project rows with varied showcases using only existing project screenshots and documented architecture diagrams.
- [x] Add accessible, reduced-motion-aware screenshot selectors to TalentFit and the existing two-view Zahraoui Cover showcase.
- [x] Refine Ask AKIRA, GitHub activity and Contact without changing data sources or fallback behavior.
- [x] Review desktop, tablet and mobile captures; verify project imagery, console output and horizontal overflow.
- [x] Add regression coverage for both project screenshot selectors and case-study navigation.

## Review captures

The current desktop, tablet and mobile comparisons are linked in [FINAL_AUDIT.md](FINAL_AUDIT.md#visual-review).

## Latest validation

- [x] `npm run check` — passed after the visual refinement (ESLint, TypeScript, local assets, CVs and dependency audit; 0 vulnerabilities).
- [x] `npm test` — 13/13 browser/API tests passed, including both project screenshot selectors, assistant/contact fallbacks, accessibility and overflow checks.
- [x] Playwright visual pass — 1440×900 desktop, 768×1024 tablet and 390×844 mobile; all project images loaded, no page/console errors or horizontal overflow.
- [x] `npm run build` — passed on the refined source.
- [x] `VITE_STATIC_ONLY=1 npm run build` — passed on the refined source.
- [x] `PLAYWRIGHT_BASE_URL=http://127.0.0.1:4175 npm test` — 13/13 passed against the rebuilt Pages-style output.
- [x] Static HTTP smoke checks — root, TalentFit direct routes with and without trailing slash, both CV PDFs, CNAME, sitemap and 404 all returned HTTP 200; CNAME remains `adamzahraoui.me`.
- [x] Static-preview browser check — 1184×559 viewport; 51 ms DOMContentLoaded, 77 ms load, 120 ms first contentful paint, 34 resources, 1,010,730 transferred bytes and 5/5 images loaded. These are local-preview observations, not a Lighthouse score.
- [x] The build still reports the existing deferred WebGL chunk at 883.28 kB uncompressed / 235.58 kB gzip. The initial page remains split from it; it is lazy-loaded for the optional desktop portrait/orbit and avoided on mobile/reduced-motion paths.

## Configuration that requires owner credentials

- [ ] Optional hosted AI responses require `OPENAI_API_KEY` (and optionally a compatible base URL/model); local knowledge-base answers remain available without it.
- [ ] Optional email delivery requires a verified Resend sender plus `RESEND_API_KEY`; without those values the contact form intentionally opens an email draft.
- [ ] GitHub contribution calendar authentication is optional; the public-data/cache and checked-in static snapshot paths remain available.

## Initial validation

- [x] `npm run check` — passed (lint, TypeScript, asset/CV checks, dependency audit).
- [x] `npm run build` — passed; Vite reported the deferred WebGL chunk noted above.
- [x] `npm test` — passed, 12 browser/API tests against the existing local development setup.
- [x] `VITE_STATIC_ONLY=1 npm run build` — passed and generated static project pages, sitemap, SEO metadata and asset files.
- [x] `PLAYWRIGHT_BASE_URL=http://127.0.0.1:4175 npm test` — passed, 12 browser/API tests against the Pages-style production build.
- [x] Static HTTP smoke checks — root, project pages, both PDFs, CNAME, sitemap and 404 document all served successfully.
- [x] Final production-build screenshots — desktop `1440×900`, mobile `390×844`; overflow and browser asset/console checks passed.
- [x] `http://localhost:5173/` and `http://localhost:8787/api/status` — responded successfully using the already-running development processes.

## December 26 production audit

The follow-up audit kept the existing V2 branch and design. It added split-origin API support, a public activity snapshot suitable for standalone Pages, verified assistant and contact degradation paths, real crawlable case-study HTML, restoration of the wider community presentation photo and WebGL lifecycle regression tests.

Use [FINAL_AUDIT.md](FINAL_AUDIT.md) for the findings and remaining priorities, [TEST_REPORT.md](TEST_REPORT.md) for current measurements and [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md) for owner setup. The historical notes above record earlier checks. The current GitHub collector uses exclusively public, unauthenticated requests.
