# AKIRA deployment

The development preview runs at **http://localhost:5173** on Node.js 24. Use `npm ci` and `npm run dev` to start Vite and Express. Vite forwards same-origin `/api` traffic to Express on port 8787. For a local production check, run `npm run build` and `API_PORT=4184 npm start`.

## Choose a hosting mode

| Mode | Frontend build | Runtime |
| --- | --- | --- |
| Local development | Vite with no frontend API environment variables | Vite proxies to local Express |
| GitHub Pages standalone | `VITE_STATIC_ONLY=1 npm run build` | Local portfolio answers, email drafts and a timestamped GitHub snapshot |
| GitHub Pages plus a hosted API | Set the GitHub Actions repository variable `VITE_API_BASE_URL` to the API’s HTTPS origin | Pages serves the frontend. The separate Express service streams chat, handles delivery and serves cached public GitHub activity |
| Full stack on Docker or Render | `npm run build` with no frontend API environment variables | Express serves the frontend and API on the same origin |

`VITE_API_BASE_URL` is public build configuration. Set it to an origin such as `https://api.example.com`. The client appends `/api`. For a separate hosted API, set `API_CORS_ORIGINS=https://adamzahraoui.me` on Express and set `API_ONLY=1` if the service should serve API routes exclusively. Origins are exact. If there are multiple approved origins, separate them by commas.

Keep the Pages repository CNAME set to `adamzahraoui.me`. Akidoro has its own Pages deployment and serves assets under `/Akidoro/` on that domain. The build reserves that top-level path. To enable the full-stack features while preserving Akidoro, keep Pages on the existing domain and use a separate API origin. Before any future DNS cutover to an alternate full-stack frontend, arrange and verify an independent Akidoro origin and routing for its existing URL and asset paths. [GitHub Pages site types](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages) · [GitHub Pages custom domains](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/about-custom-domains-and-github-pages)

The Pages workflow requires a manual run on `main`. It attempts a public snapshot refresh and uses the existing snapshot if GitHub is unavailable. To refresh the checked-in fallback locally, use `npm run refresh:github`.

## Hosted services

| Server variable | Required when |
| --- | --- |
| `OPENAI_API_KEY` | Enabling live Ask AKIRA. Use the key for the configured provider. |
| `OPENAI_BASE_URL`, `OPENAI_MODEL` | Overriding the default OpenAI Chat Completions origin/path and model. Use a compatible streaming endpoint. |
| `RESEND_API_KEY`, `CONTACT_FROM_EMAIL` | Enabling email delivery. Verify the sender domain with Resend and use an authorized sender address. Messages go to the email in `src/data/portfolio.ts`. |
| `API_CORS_ORIGINS`, `API_ONLY` | Hosting the API on a separate origin as described above. |
| `API_HOST`, `PORT` or `API_PORT` | Binding Express. A hosted container uses `0.0.0.0`. `PORT` takes precedence when present. |
| `TRUST_PROXY_HOPS` | Matching the deployed reverse proxy topology. Use 0 for direct access and 1 for the included Nginx topology. Validate the trusted client IP on Render before supplying credentials. |

GitHub data uses unauthenticated public endpoints and the contribution calendar visible on the public profile. The build and the browser require zero provider secrets. Settings prefixed with `VITE_` are public. Keep provider settings in the host’s secret environment or in the ignored local `.env`.

**Docker.** Run `docker compose up --build --wait` for Nginx and Express at **http://127.0.0.1:8080**. The proxy forwards SSE with buffering disabled and overwrites the forwarded client address. For public access, terminate HTTPS at your edge, verify forwarding behavior and retain same-origin routing between the frontend and API.

**Render.** The Docker Blueprint in `render.yaml` disables automatic deployments. Review the service plan, enter the server-side credentials, and use `/api/status` for health checks. Keep the existing Pages custom domain and use the service’s HTTPS origin for the split mode. [Render web services](https://render.com/docs/web-services) · [Express proxy settings](https://expressjs.com/en/guide/behind-proxies/)

After owner approval, check `/api/status`, provider streaming, a consented email submission, the six case-study URLs, both CVs, `/robots.txt`, `/sitemap.xml`, an actual 404 and `/Akidoro/` in the chosen deployment. The local audit used provider fixtures.
