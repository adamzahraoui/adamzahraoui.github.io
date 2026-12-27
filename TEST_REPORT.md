# AKIRA V2 test report

December 26, 2026 · Node.js 24.22.3 · Chromium · `feat/akira-portfolio-v2`

## Build and verification

| Check | Result |
| --- | --- |
| `npm ci` | Installed from the lockfile. |
| `npm run lint` | Passed. |
| `npm run typecheck` | Passed for the app and server. |
| `npm run check` | Passed lint, types, assets, both CV checks and dependency audit. The audit reported 0 vulnerabilities. |
| `npm run build` | Passed. Vite retained a size advisory for the deferred WebGL core. |
| Standalone and split-origin builds | Both production variants built successfully. |

The first baseline Playwright invocation terminated during development-server discovery after the reinstall. This did not establish a baseline pass. Subsequent independent runs used the healthy local services and the updated test suite.

## Browser and API runs

| Environment | Passed | Skipped | Evidence |
| --- | ---: | ---: | --- |
| Development at 5173 | 22 | 1 | [Log](artifacts/audits/v2-dev-test.log) |
| Express production at 4184 | 22 | 1 | [Log](artifacts/audits/v2-prod-test.log) |
| Pure static production at 4186 | 20 | 3 | [Log](artifacts/audits/v2-static-test.log) |

The full-stack runs skip the standalone-only test. The static run skips three end-to-end tests that require an API. Its static server returned 404 at `/api/status`, and the browser requested zero API URLs while exercising the assistant, contribution calendar and contact fallback. A JavaScript-disabled browser read the TalentFit responsibilities, architecture and structured metadata from the generated HTML.

The split-origin Chromium smoke served the frontend from port 4187 with Express on 4188. The browser reached the separate API for status, chat and GitHub, with the exact frontend origin in the CORS response. A different origin received 403. Local Docker Compose built successfully and became healthy, with the Nginx endpoint returning 200 for status and TalentFit and 404 for an unknown route.

Browser coverage includes both CVs, all six case studies, screenshot selectors, back and forward navigation, French persistence, keyboard controls, terminal, intro skip, contact failure, assistant cancellation, normal-motion rendering and real WebGL context loss. Scroll width was checked at 320, 375, 390, 430, 768, 1024, 1280, 1440, 1920 and 2560 pixels in English and French. Automated accessibility checks found zero axe violations on the tested home and TalentFit views.

Provider fixtures exercised complete and fragmented SSE, malformed and interrupted streams, missing credentials, a timeout that closed the upstream connection, and positive and negative Resend responses. The draft-only contact endpoint returned HTTP 429 on the sixth request after five accepted requests. Live provider credentials and real email delivery were outside these tests. The browser also opened the assistant deep link under Chromium network throttling with 500 ms latency and 90 KB/s download and rendered local answers when chat was unavailable.

## Lighthouse

Lighthouse 13.9.1 against the local Express production homepage. These are individual lab runs.

| Preset | Performance | Accessibility | Best practices | SEO | LCP |
| --- | ---: | ---: | ---: | ---: | --- |
| [Desktop](artifacts/audits/v2-desktop.json) | 100 | 100 | 100 | 100 | 0.5 s |
| [Mobile](artifacts/audits/v2-mobile.json) | 99 | 100 | 100 | 100 | 2.1 s |

The orbit-specific chunk fell from 67.64 kB to 21.14 kB before compression. The common deferred WebGL chunk measured 883.66 kB raw and 235.73 kB gzip, compared with 883.28 kB and 235.58 kB at baseline. Normal-motion Chromium confirmed the desktop canvases. Touch and reduced-motion paths use the static presentation. Lab timing and software WebGL do not establish hardware GPU utilization or performance in other browsers.

## Visual checks

The homepage was reviewed and captured before and after the work at 1440 × 900, 768 × 1024 and 390 × 844. Both passes covered the hero, About, Skills, Work, Journey, Ask AKIRA, GitHub and Contact. No broken images, page errors or failed HTTP responses were recorded in those captures.

[Before and after screenshots by viewport](FINAL_AUDIT.md#visual-review)
