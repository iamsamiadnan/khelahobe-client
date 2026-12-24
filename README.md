# KhelaHobe web

Next.js (App Router) + Tailwind CSS frontend for the KhelaHobe turf booking app.
It needs the [KhelaHobe API](https://github.com/iamsamiadnan/khelahobe-server) running, by default on port 5000.

## Run with Docker

```bash
docker compose up -d --build
```

Open `http://localhost:3000`.

The backend address is fixed when the image is built. For a different one, set `API_URL` and rebuild:

```bash
API_URL=https://api.example.com docker compose up -d --build
```

## Run without Docker

Needs Node.js 22 or newer.

```bash
cp .env.example .env.local
npm install
npm run dev
```

Production build: `npm run build`, then `npm start`.

Checks: `npm run lint` and `npx tsc --noEmit` (run `npx next typegen` first on a fresh clone).

## Environment variables

| Name | Default | Meaning |
|---|---|---|
| `API_URL` | `http://localhost:5000` (Docker: `http://host.docker.internal:5000`) | Backend address, without `/api` |

## Pages

| Route | Who |
|---|---|
| `/` | redirects to your dashboard or to login |
| `/login`, `/register` | logged out |
| `/dashboard/player` | player |
| `/dashboard/owner`, `/dashboard/owner/turfs` | owner |
| `/dashboard/admin`, `/dashboard/admin/users` | admin |

Seed accounts (password `password123`): `admin@turf.test`, `owner@turf.test`, `player@turf.test`.

## How access works

- The browser calls `/api/*` on this app, which forwards to the backend, so the login cookie stays on one origin and no CORS is needed.
- `src/proxy.ts` sends visitors without a login cookie from `/dashboard/*` to `/login?next=…`.
- `src/app/dashboard/layout.tsx` asks `/api/auth/me` who you are and sends a wrong role to its own dashboard.
- These only steer the screen. The API is what actually protects the data.

Roles have fixed routes. A role added to the database has no pages until code is written for it.
