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

## Google login (optional)

The button is on the login page and also signs up new people, with the role picked above the email field ("Book turfs" or "List my turf"). An existing account keeps its role. The button appears only when the four Firebase variables are set.

1. In the [Firebase console](https://console.firebase.google.com), create a project.
2. In Project settings, General, "Your apps", register a Web app. Its config object holds the four values: `apiKey`, `authDomain`, `projectId`, `appId`.
3. In Authentication, Sign-in method, enable the Google provider and choose a support email.
4. In Authentication, Settings, Authorized domains, check that `localhost` is listed and add it if not. Add your own domain when deploying.
5. Set the values, then build again, because they are written into the app at build time.
   - Docker: put the four `NEXT_PUBLIC_FIREBASE_*` lines in `.env`, then `docker compose up -d --build`.
   - Without Docker: put them in `.env.local`, then restart `npm run dev`.

The backend needs the same Firebase project ID to check the sign-in (see its README).

## Environment variables

| Name | Default | Meaning |
|---|---|---|
| `API_URL` | `http://localhost:5000` (Docker: `http://host.docker.internal:5000`) | Backend address, without `/api` |
| `NEXT_PUBLIC_FIREBASE_API_KEY`, `_AUTH_DOMAIN`, `_PROJECT_ID`, `_APP_ID` | empty | Firebase web app config, for Google login |

## Pages

| Route | Who |
|---|---|
| `/` | anyone: landing page (static) |
| `/turfs` | anyone: turf listing with search, filters and sort (rendered per request) |
| `/turfs/[id]` | anyone: turf details, players can book (static, refreshed every 60 s) |
| `/login`, `/register` | logged out |
| `/dashboard/player` | player |
| `/dashboard/owner`, `/dashboard/owner/turfs` | owner |
| `/dashboard/admin`, `/dashboard/admin/users` | admin |

Seed accounts (password `password123`): `admin@turf.test`, `owner@turf.test`, `player@turf.test`.

## How access works

- Uploaded turf images (`/uploads/*`) are forwarded to the backend too.
- The browser calls `/api/*` on this app, which forwards to the backend, so the login cookie stays on one origin and no CORS is needed.
- `src/proxy.ts` asks the backend `/api/auth/me` before a page is sent: logged-out visitors of `/dashboard/*` go to `/login?next=…`, a wrong role to its own dashboard, and logged-in visitors of `/login` and `/register` to their dashboard. This needs `API_URL` while the app runs, not only when it is built.
- `/login` and `/register` are static pages.
- `src/app/dashboard/layout.tsx` also handles a session that ends while a page is open.
- These only steer the screen. The API is what actually protects the data.

Roles have fixed routes. A role added to the database has no pages until code is written for it.
