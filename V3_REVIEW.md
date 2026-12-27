# AKIRA V3 — Beyond the Interface

V3 starts from the existing portfolio and the local photographic portrait redesign. The work lives on `feat/akira-portfolio-v3`. Run `npm run dev` and open `http://localhost:5173/` for interactive review.

## Creative studies

I compared a ribbon passing behind the original photograph with a concentric iris, and a woven neural emblem with a circular core. The ribbon creates depth around the shoulders and draws the eye toward the photograph. The woven core gives the assistant its own silhouette and makes changes in energy visible at small sizes. The study images are in `artifacts/preview/v3/study-*`.

I reviewed [Awwwards](https://www.awwwards.com/), [The FWA](https://thefwa.com/), [Bruno Simon](https://bruno-simon.com/) and the [Three.js examples](https://threejs.org/examples/) in Chromium. The references informed the use of a continuous environment, sparse procedural motion and clear navigation. Godly did not resolve from the test environment. Codrops blocked the browser session, so I used its articles on [cinematic scroll choreography](https://tympanus.net/codrops/2025/11/19/how-to-build-cinematic-3d-scroll-experiences-with-gsap/) and [WebGL portfolio development](https://tympanus.net/codrops/2025/11/27/letting-the-creative-process-shape-a-webgl-portfolio/).

## Experience

- One desktop WebGL field follows native scroll from the photographic hero through the skills constellation, exhibition, AI core and contact horizon. The foreground remains readable and interactive when graphics are unavailable. Touch devices use a responsive SVG and CSS composition.
- The skills graph rotates through six categories. Edges reflect technologies shared by the published case studies. The list view exposes the same project links and technology notes.
- TalentFit opens the exhibition with a large projection. Zahraoui Cover, Akidoro and the systems studies each have a different presentation using the original project material.
- Ask AKIRA responds visually to input focus, request time and streamed reply text. Its actions route through explicit portfolio destinations, including the relevant skills category for frontend and DevOps questions. `Ctrl/Cmd + K` opens the terminal. The hidden `phase` command shifts the field palette.

## Browser captures

| View | Before | V3 |
| --- | --- | --- |
| Desktop | `artifacts/preview/v3/before-desktop.jpg` | `artifacts/preview/v3/after-desktop.jpg` · `artifacts/preview/v3/desktop-skills.jpg` · `artifacts/preview/v3/desktop-work.jpg` · `artifacts/preview/v3/desktop-assistant.jpg` · `artifacts/preview/v3/desktop-talentfit.jpg` |
| Tablet | | `artifacts/preview/v3/after-tablet.jpg` · `artifacts/preview/v3/tablet-skills.jpg` · `artifacts/preview/v3/tablet-work.jpg` · `artifacts/preview/v3/tablet-assistant.jpg` |
| Mobile | `artifacts/preview/v3/before-mobile.jpg` | `artifacts/preview/v3/after-mobile.jpg` · `artifacts/preview/v3/mobile-skills.jpg` · `artifacts/preview/v3/mobile-work.jpg` · `artifacts/preview/v3/mobile-assistant.jpg` |

Capture and report paths refer to the local review workspace. Screenshots and raw browser reports are gitignored under `artifacts/`.

## Runtime measurements

Chromium's software renderer used one 768 × 480 drawing buffer in a 1280 × 800 desktop viewport. After the lower render tier was applied, the browser measured 26.7 rAF callbacks per second, 104 ms of main-thread task time over 1.28 seconds and 9.9 MiB of JavaScript heap. The first full-resolution software run measured 17.5 callbacks per second. Both are short lab samples using SwiftShader. Hardware GPU frame time and memory remain unmeasured. The case-study navigation released the canvas, and the context-loss test exercised the fallback during the same home session.

A 390 × 844 emulated phone with 4× CPU slowdown, 480 ms latency and 90 KB/s download speed opened the assistant from a deep link and returned a local answer without allocating a canvas. The desktop field is a deferred 238.2 kB gzip chunk. The portrait files are approximately 13, 26 and 44 KiB, with `srcset` choosing an appropriate resolution.

The local preview uses the labeled knowledge base and email-draft flow. SSE and email delivery were checked with controlled provider fixtures. Optional sound and voice were omitted.

## Production verification

Lint, strict type checking, local asset and CV validation, dependency audit and both production builds passed. The production browser suite passed 27 tests with one static-only case skipped. The standalone static suite passed 24 tests with four connected-build cases skipped. Playwright checked case-study navigation, contact and CV behavior, English and French pages, local Darija answers, keyboard interaction, motion preferences and WebGL failure. The visual pass checked desktop at 1440 × 900, tablet at 768 × 1024 and touch mobile at 390 × 844. No page errors, failed HTTP responses or horizontal overflow appeared in that pass.

| Lighthouse 13.9.1 | Performance | Accessibility | Best Practices | SEO | LCP | TBT | CLS |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Desktop | 100 | 100 | 100 | 100 | 0.6 s | 0 ms | 0.038 |
| Mobile | 99 | 100 | 100 | 100 | 2.1 s | 50 ms | 0.005 |

`artifacts/audits/v3-desktop.json` · `artifacts/audits/v3-mobile.json` · `artifacts/audits/v3-runtime.log`
