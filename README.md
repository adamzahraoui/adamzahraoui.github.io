# AKIRA — Adam Zahraoui

An interactive developer portfolio in English and French. TalentFit leads six documented projects. The homepage also includes the 1337 timeline, an interactive skills explorer, public GitHub activity, downloadable CVs, a portfolio guide and a simulated terminal.

## Local development

Use Node.js 24 LTS and npm. Node.js 22.18 or later in the 22 line also works.

```sh
npm install
npm run dev
```

Open **http://localhost:5173**. Vite starts alongside Express, which listens on port 8787 by default. Open the terminal with Ctrl+K or Cmd+K.

```sh
npx playwright install chromium
npm run lint
npm run typecheck
npm run build
npm test
```

To serve the production build and API from one origin, run `API_PORT=4173 npm start` and open **http://localhost:4173**. To run the same browser suite against it, use `PLAYWRIGHT_BASE_URL=http://127.0.0.1:4173 npm test`.

## Configuration

The site starts with local knowledge-base answers and an email draft fallback. To configure services, copy `.env.example` to `.env`. Keep provider credentials on the server.

| Setting | Purpose |
| --- | --- |
| `OPENAI_API_KEY` | Enables streaming assistant responses. |
| `OPENAI_BASE_URL` and `OPENAI_MODEL` | Select an OpenAI-compatible streaming Chat Completions endpoint and model. |
| `RESEND_API_KEY` and `CONTACT_FROM_EMAIL` | Enable delivery through a verified Resend sender. The contact address in the portfolio receives messages. |
| `VITE_API_BASE_URL` | Public HTTPS origin for a separately hosted portfolio API. |
| `API_CORS_ORIGINS` | Exact portfolio origins allowed to use that API from the browser. |
| `API_HOST` and `API_PORT` | Configure Express binding. Vite forwards same-origin `/api` requests in development. |
| `TRUST_PROXY_HOPS` | Configure the trusted reverse-proxy hop count. Use 0 when connecting directly or 1 for the included Compose topology. |

Ask AKIRA uses the published profile and project data. It supports English, French and Moroccan Darija and keeps the conversation in the current page. An enabled AI provider receives the conversation to answer it. Links and downloads come from portfolio records selected by the app. If the provider fails before streaming, the interface identifies its local knowledge-base answer.

GitHub profile, repository and event data are read publicly and cached for 30 minutes. The standalone build includes dated public events and contribution data. Live fetch failures can use the same snapshot. Language totals count each original public repository by its primary language. Contribution counts reflect the calendar visible on GitHub. Refresh the static hosting snapshot with `npm run refresh:github`.

Express validates request bodies, limits chat and contact traffic per IP, and bounds provider requests. The contact form rejects filled honeypot fields, reports delivery after Resend accepts the submission, and opens a mail draft in fallback mode. The included limits and GitHub cache live in each server process. A deployment with multiple replicas can use a shared limiter and cache if it needs cross-replica limits.

## Content and visuals

- Edit profile details, skills, projects, images, links and milestones in [src/data/portfolio.ts](src/data/portfolio.ts). Each project generates a direct route, sharing metadata and a sitemap entry during the build.
- Edit interface translations in [src/locales/messages.ts](src/locales/messages.ts) and local assistant responses in [src/data/knowledge.ts](src/data/knowledge.ts).
- Keep the CV PDFs and printable HTML editions together in [public/cv](public/cv). The checked-in PDFs were printed from the corresponding A4 HTML files.
- The contour portrait comes from the [source headshot](assets/portrait-source.png). [scripts/generate-portrait.py](scripts/generate-portrait.py) generates the WebP portrait, mobile variant, depth map and vector fallback using Pillow, NumPy and OpenCV. The frontend layers sparse WebGL points over the static contour image. Touch and reduced-motion layouts use the static portrait.
- TalentFit’s landing and sign-in images come from the public team repository. The landing page labels its own illustrative dashboard. The existing Zahraoui Cover staging captures use fictitious records. The Akidoro capture is from the live app. Diagrams identify the systems projects.
- Update `profile.origin`, the canonical defaults in `index.html`, `public/robots.txt` and the CNAME when changing domains.

### Visual references

I used a skip-first approach to the introduction after reviewing the interaction and exit path in [Farhad Mojirsheibani’s portfolio](https://portfolio.sheibanihq.com/). [Paul Wilshaw’s portfolio](https://paulwilshaw.com/) and [MeroBot](https://merobot.ismailbenalla52.workers.dev/) informed how optional interactive elements sit alongside direct navigation. The case-study hierarchy and concise assistant entry reflect patterns reviewed in [Ismail Ben Alla’s portfolio](https://ben-alla-ismail.vercel.app/) and [Abdulkarim Mohammed’s portfolio](https://www.abdulkarimg.com/). [Aaron Butler](https://aaronbutler.com/) and [Hover States](https://www.hoverstat.es/) informed the typography and spacing exploration.

Project sourcing for [TalentFit](https://github.com/M-elhouary/Talentfit), [Zahraoui Cover](https://github.com/adamzahraoui/zahraoui-cover), [Akidoro](https://github.com/adamzahraoui/Akidoro), [ft_IRC](https://github.com/adamzahraoui/ft_IRC_server), [Inception](https://github.com/adamzahraoui/42-Inception) and [Minishell](https://github.com/adamzahraoui/42-minishell).

## Deployment

See [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md) for Docker, Render, standalone Pages, and Pages with a separate API. The guide covers owner credentials, CORS and how the existing Akidoro Pages path is preserved.

See [FINAL_AUDIT.md](FINAL_AUDIT.md) and [TEST_REPORT.md](TEST_REPORT.md) for the V2 review and verification results.
