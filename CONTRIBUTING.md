# Contributing

Small fixes to links, accessibility, content and dependencies are welcome. Discuss larger changes in an issue so the portfolio keeps a consistent scope and voice.

## Getting started

```sh
nvm use
npm ci
npx playwright install chromium
npm run dev
```

## Verification

```sh
npm run check
npm run build
npm test
```

CI runs the same checks and Chromium suite. The local development server starts Vite and Express together. See [README.md](README.md) for provider configuration and production testing.

Edit profile, skills, case studies and milestones in [src/data/portfolio.ts](src/data/portfolio.ts). Edit translated interface copy in [src/locales/messages.ts](src/locales/messages.ts). Keep local assistant responses consistent with verified public content. Store images and CV files under `public/` and verify portfolio links against the actual repositories.

Preserve semantic landmarks, keyboard navigation, visible focus and reduced-motion support.
