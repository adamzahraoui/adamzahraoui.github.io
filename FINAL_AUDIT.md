# AKIRA V2 production audit

Reviewed December 26, 2026 on `feat/akira-portfolio-v2` with Node.js 24.22.3. The worktree preserves the prior Codex and Copilot edits. Local preview is **http://localhost:5173**.

## Starting point

The existing V2 already supplied the electric-blue design, portrait relief, skills scene, six project case studies, English and French content, CVs, terminal, assistant, contact, GitHub activity, Express, deployment files and a Playwright suite. Those features remain. TalentFit still leads the work section. Its responsibilities identify Adam as Frontend Developer and distinguish the rest of the team’s contributions.

I re-read the original About and Knowledge Sharing implementation on `main`. The wider presentation photo and its context are available again through an expandable item in About. All six public project repositories responded over HTTPS, and the portfolio still links to the original Akidoro Pages release.

## Findings and fixes

| Finding | Change |
| --- | --- |
| Pages always disabled the API. Moving the apex site could break the separate Akidoro project path. | Added one API transport for same-origin and approved separate-origin builds. Preserved the CNAME and reserved `/Akidoro/` in the artifact. Pages publication requires a manual run on `main`. |
| Availability checks could hang. Mail failures could leave an ambiguous result. | Bounded availability and provider requests. Preserved the contact fields and added a user-initiated draft when delivery could not be confirmed. |
| Truncated provider streams could look complete, and the browser did not have a dedicated stop action. | Added a shared SSE decoder, explicit end/interruption frames, upstream cancellation, contextual answers and per-message AI/local labels. |
| The standalone GitHub snapshot omitted public events and the calendar. Authenticated calendar retrieval could expand data visibility. | Share one unauthenticated public-data collector between the API and atomic snapshot refresh. Honor rate-limit backoff, label dated fallbacks and render available verified activity. |
| Static case studies presented only short noscript summaries. Some sharing metadata carried over during SPA navigation. | Generate complete crawlable case-study HTML, synchronize canonical, social and structured metadata, and move focus to the main region on route changes. |
| Desktop scene callbacks lacked explicit cleanup. The orbit loaded a general-purpose camera controller. | Probe WebGL once, clean up listeners, retain accessible fallbacks, replace the controller with demand-driven Three.js rotation, and correct shader falloff. |
| At the tablet width the hero buttons stacked early. The About redesign hid part of the verified presentation material. | Tightened tablet CTA spacing and restored the event context and second photo within the existing editorial layout. |

## Files changed in this pass

- Deployment and server behavior in `.github/workflows/deploy.yml`, `.env.example`, `compose.yaml`, `Dockerfile`, `render.yaml`, `deploy/nginx.conf`, `vite.config.ts` and `server/src/`.
- Client integration in `src/lib/`, `src/features/Assistant.tsx`, `src/features/ContactForm.tsx`, `src/sections/Github.tsx`, `src/locales/messages.ts` and `src/data/knowledge.ts`.
- Public GitHub snapshot and refresh in `src/data/github-snapshot.json` and `scripts/refresh-github.mjs`.
- Presentation, metadata and WebGL in `src/entry-static.tsx`, `src/App.tsx`, `src/pages/ProjectPage.tsx`, `src/components/ProjectVisual.tsx`, `src/sections/Editorial.tsx`, `src/index.css`, `src/experiences/` and `scripts/generate-pages.ts`.
- Regression coverage in `tests/`. Owner instructions and audit results in [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md), [TEST_REPORT.md](TEST_REPORT.md), [ROADMAP.md](ROADMAP.md) and [README.md](README.md).

## Remaining items

| Priority | Item |
| --- | --- |
| P0 | For launch, preserve the Pages custom domain and Akidoro mount. A future apex DNS migration needs an independently verified route for Akidoro first. |
| P1 | Owner credentials are required for real OpenAI-compatible streaming and Resend delivery. Review the hosted proxy and run live acceptance checks before using those services. Provider behavior was exercised with local fixtures. |
| P2 | The deferred Three.js core remains a large optional desktop payload. Hardware GPU utilization, Safari and real screen-reader behavior were not measured in this Chromium audit. |
| P2 | Limits and GitHub caching are process-local. CORS restricts browser origins and does not authenticate direct API callers. Configured generative responses can still be inaccurate. The assistant restricts retrieval to portfolio facts and keeps actions in application code. |

## Visual review

| Viewport | Before | After |
| --- | --- | --- |
| Desktop, 1440 × 900 | [Baseline](artifacts/preview/audit/before-desktop-full.jpg) | [Final](artifacts/preview/audit/after-desktop-full.jpg) |
| Tablet, 768 × 1024 | [Baseline](artifacts/preview/audit/before-tablet-full.jpg) | [Final](artifacts/preview/audit/after-tablet-full.jpg) |
| Mobile, 390 × 844 | [Baseline](artifacts/preview/audit/before-mobile-full.jpg) | [Final](artifacts/preview/audit/after-mobile-full.jpg) |

These December 26 captures document the portrait relief from that audit. The verification report records the browser runs, performance measurements and remaining test limits for that version. [TEST_REPORT.md](TEST_REPORT.md)
