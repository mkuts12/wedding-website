# Wedding RSVP

Guests open a personal link (`?code=…`), see the wedding details, and RSVP.

```
web/  (GitHub Pages)  ──HTTPS──▶  rsvp-api.ilanlevmethod.org  ──▶  api/ (Hono, pm2)  ──▶  Postgres db "wedding"
```

- `web/` — static Hebrew (RTL) site, Vite + React + Tailwind. Names and date: `web/src/content.ts` (public). Venue and times: `api/event.json` on the server, sent only to valid invite links.
- `api/` — invite lookup, RSVP save, admin CSV export. Prisma 7 + Postgres.
- `deploy/` — nginx config and the one-time server setup (`deploy/SETUP.md`).

## Local dev

```bash
docker compose up -d                                  # Postgres on 127.0.0.1:5434
cd api && cp .env.example .env && npm ci && npx prisma migrate dev && npm run dev
npm run import -- guests.csv links.csv                # prints invite links
cd ../web && npm ci && npm run dev                    # http://localhost:5173/wedding-website/?code=…
```

Tests: `cd api && npm test`.

## Deploy

- Frontend: push to `main`; the Pages workflow builds `web/`.
- API: see `deploy/SETUP.md`.
