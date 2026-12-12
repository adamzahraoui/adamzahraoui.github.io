# Contributing

This repository is a personal portfolio. Small fixes (typos, broken links,
accessibility tweaks, dependency updates) are welcome; larger changes are
best discussed in an issue first so the content stays accurate.

## Getting started

```bash
nvm use            # reads .nvmrc (Node 22); or just use Node 22+
npm ci             # install from the committed lockfile
npm run dev        # local dev server with HMR
```

## Before opening a pull request

```bash
npm run check      # lint + type check + asset and CV checks
npm run build      # full production build (also repeats the build-time checks)
```

Both must pass. Pull requests run the same check and a production build in CI.

## Editing content

- Visitor-facing copy lives in [`src/data/portfolio.ts`](src/data/portfolio.ts).
  Do not hard-code new text in components.
- Terminal wording lives in [`src/lib/terminal.ts`](src/lib/terminal.ts).
- Images and CV files go under `public/`; never invent a URL — a project card
  only links somewhere when its repository is public.
- After editing content, run `npm run check` (or at least `npm run check:assets`
  and `npm run check:cv`) to confirm every referenced local file exists.

## Ground rules

- Keep the facts verifiable from the public GitHub profile and repositories;
  do not add employers, dates, awards or statistics that are not in those
  sources (see "Content provenance" in the README).
- Keep changes small and focused, with a clear commit message.
- Preserve accessibility: semantic landmarks, visible focus, keyboard
  support, and `prefers-reduced-motion` behaviour.
