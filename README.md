# KhelaHobe web

Next.js (App Router) + Tailwind CSS frontend for the KhelaHobe turf booking app.
It needs the [KhelaHobe API](https://github.com/iamsamiadnan/khelahobe-server) running, by default on port 5000.

## The problem

Booking a sports turf usually means phoning around to ask who is free. Players cannot see open hours or prices in one place, and owners track bookings by hand, which leads to double bookings. KhelaHobe lists turfs, shows the free hours, takes payment online and lets the owner approve each booking.

## Roles

| Role | Can do |
|---|---|
| Player | browse turfs, book hours, pay, cancel unpaid bookings, manage their profile |
| Turf owner | add, edit and delete their turfs; approve, complete or cancel bookings on them |
| Admin | manage users (add, edit, change role, block, delete); see all bookings and payments |

## Features

- Email and password login, plus Google login
- JWT in an httpOnly cookie, with role checks on every private API
- A dashboard per role with its own menu and figures from the database
- Turf listing with server-side search, filters, sort and pagination
- Hourly booking with a time range slider and live price
- No double booking, enforced by the database
- SSLCommerz sandbox payment, verified on the server before a booking is marked paid
- Booking status flow: pending, paid, approved, completed or cancelled
- Turf image upload
- Payments page for owners (their turfs) and admin (all)
- Invoice download as PDF for paid bookings
- Bookings-per-month chart on every dashboard
- Booking notifications for owners; real-time push with Socket.IO when run locally (the Vercel deployment shows them on page load)
- Uploaded images are temporary on the live site

## Tech stack

| Part | Used |
|---|---|
| Frontend | Next.js (App Router), React, TypeScript, Tailwind CSS, Zod |
| Backend | Node.js, Express, TypeScript, Zod |
| Database | PostgreSQL with plain SQL (`pg`) |
| Auth | JWT, bcrypt, Firebase Authentication (Google) |
| Payment | SSLCommerz sandbox |
| Tooling | Docker Compose |

## Links

| | |
|---|---|
| Live site | https://khelahobe-client.vercel.app |
| Live API | https://khelahobe-server.vercel.app/api |
| Frontend code | https://github.com/iamsamiadnan/khelahobe-client |
| Backend code | https://github.com/iamsamiadnan/khelahobe-server |

## Login credentials

| Role | Email | Password |
|---|---|---|
| Admin | `admin@turf.test` | `password123` |
| Turf owner | `owner@turf.test` | `password123` |
| Player | `player@turf.test` | `password123` |

## Test payment cards (SSLCommerz sandbox)

Sandbox only; no real money moves. Start a payment with **Pay** on a pending booking.

| Field | Value |
|---|---|
| VISA | `4111 1111 1111 1111` |
| Mastercard | `5111 1111 1111 1111` |
| Expiry | `12/26` |
| CVV | `111` |
| OTP | `111111` or `123456` |

Source: https://developer.sslcommerz.com/docs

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
| `NEXT_PUBLIC_SOCKET_URL` | empty (Docker: `http://localhost:5000`) | Backend address for live owner notifications, read at build time. Not available on the Vercel deployment |

## Pages

| Route | Who |
|---|---|
| `/` | anyone: landing page (static) |
| `/turfs` | anyone: turf listing with search, filters and sort (rendered per request) |
| `/turfs/[id]` | anyone: turf details, players can book (static, refreshed every 60 s) |
| `/login`, `/register` | logged out |
| `/dashboard/player` | player |
| `/dashboard/owner`, `/dashboard/owner/turfs` (+ `new`, `[id]/edit`) | owner |
| `/dashboard/admin`, `/dashboard/admin/users` (+ `new`, `[id]/edit`), `/dashboard/admin/payments` | admin |
| `/dashboard/profile` (+ `/edit`) | logged in |
| `/about` | anyone |

## How access works

- Uploaded turf images (`/uploads/*`) are forwarded to the backend too.
- The browser calls `/api/*` on this app, which forwards to the backend, so the login cookie stays on one origin and no CORS is needed.
- `src/proxy.ts` asks the backend `/api/auth/me` before a page is sent: logged-out visitors of `/dashboard/*` go to `/login?next=…`, a wrong role to its own dashboard, and logged-in visitors of `/login` and `/register` to their dashboard. This needs `API_URL` while the app runs, not only when it is built.
- `/login` and `/register` are static pages.
- `src/app/dashboard/layout.tsx` also handles a session that ends while a page is open.
- These only steer the screen. The API is what actually protects the data.

Roles have fixed routes. A role added to the database has no pages until code is written for it.
