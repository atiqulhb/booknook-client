# BookNook — Client

**BookNook** is a small online library where readers browse a shared shelf,
borrow a copy for a week, return it when they are done, and add books of their
own so the collection keeps growing.

This repository contains the Next.js client. The Express + MongoDB API lives in
a separate repository.

- **Live site:** https://booknook-client-i3lq.vercel.app
- **Live API:** https://booknook-server-s51y.onrender.com
- **Client repository:** https://github.com/atiqulhb/booknook-client
- **Server repository:** https://github.com/atiqulhb/booknook-server

> For deployment steps, see [Deployment](#deployment).

---

## Features

- **Shared catalog** with debounced title/author search, category filters, and
  newest-first sorting. Filters live in the URL, so views are shareable and
  survive reloads.
- **Member accounts** with email/password and Google sign-in through Better
  Auth, plus protected routes that stay signed in across reloads.
- **Book details** with a real server-rendered 404 for missing IDs, owner
  information, copy availability, and one-click borrow/return.
- **Add and manage books** with a validated form, optional ImgBB cover upload,
  and owner-only editing and deletion.
- **My Books dashboard** showing per-book totals, active loans, and guarded
  removal so a book on loan cannot be deleted by accident.
- **My Borrows** listing active loans with due dates and a return action.
- **Responsive, themeable UI** with shadcn/ui primitives, a mobile navigation
  sheet, a Swiper hero carousel, light/dark mode, and Sonner toasts instead of
  browser alerts.
- **Accessible by default** — semantic landmarks, keyboard-operable menus and
  carousel controls, visible focus states, and branded loading/error/404 pages.

---

## Tech stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router, React 19, Turbopack) |
| Language | TypeScript (strict) |
| Styling | Tailwind CSS 4, design tokens, light/dark themes |
| Components | shadcn/ui on Radix primitives, Lucide icons |
| Auth | Better Auth with the MongoDB adapter and JWT plugin |
| Forms | React Hook Form + Zod |
| Carousel | Swiper |
| Notifications | Sonner |
| API client | Typed `fetch` wrapper with a small `useApiQuery` hook |

---

## Routes

| Route | Access | Purpose |
| --- | --- | --- |
| `/` | Public | Landing page with hero carousel, new arrivals, categories, how it works |
| `/books` | Public | Catalog with search, category filter, and sorting |
| `/books/[id]` | Private | Book details with borrow/return actions |
| `/login` | Public | Email/password and Google sign-in |
| `/register` | Public | Account creation |
| `/add-book` | Private | Add a book with optional cover upload |
| `/my-books` | Private | Books you added, with edit and delete |
| `/my-borrows` | Private | Your active loans with return actions |
| `*` | Public | Branded 404 page |

Private routes redirect logged-out visitors to `/login` with a safe return path
and never bounce a valid session back to login on reload.

---

## Getting started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure the environment

```bash
cp .env.example .env.local
```

Fill in the values described in [Environment variables](#environment-variables).
You need the API server running (see the
[server repository](https://github.com/atiqulhb/booknook-server)) and the same
`MONGODB_URI` database.

### 3. Run the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 4. Production build

```bash
npm run build
npm start
```

---

## Environment variables

| Variable | Required | Description |
| --- | --- | --- |
| `BETTER_AUTH_SECRET` | yes | Signing secret. Generate with `npx auth secret`. |
| `BETTER_AUTH_URL` | yes | Origin of this app. Must match the API's `BETTER_AUTH_URL`. |
| `MONGODB_URI` | yes | MongoDB connection string (shared with the API). |
| `MONGODB_DB` | no | Database name (defaults to `booknook`). |
| `BETTER_AUTH_GOOGLE_CLIENT_ID` | no | Google OAuth client ID; omit to hide Google sign-in. |
| `BETTER_AUTH_GOOGLE_SECRET` | no | Google OAuth client secret. |
| `IMGBB_API_KEY` | no | ImgBB key for cover uploads; direct image URLs work without it. |
| `NEXT_PUBLIC_API_URL` | yes | Public origin of the Express API. |
| `NEXT_PUBLIC_SITE_URL` | no | Public origin of this site, used for metadata. |
| `NEXT_PUBLIC_CONTACT_EMAIL` | no | Contact email shown in the footer. Shows a labelled placeholder when unset. |
| `NEXT_PUBLIC_GITHUB_URL` | no | GitHub profile or repository linked in the footer. Defaults to the project owner's GitHub profile. |
| `NEXT_PUBLIC_X_URL` | no | X profile linked in the footer. Shows a labelled placeholder when unset. |

`IMGBB_API_KEY` is read only in a server route, so the key never reaches the
browser. Auth tokens are requested on demand and kept in memory — they are never
written to `localStorage`.

---

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the dev server on port 3000 |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint |

---

## Deployment

1. Deploy the API first and note its public URL.
2. Create a Vercel project from this repository.
3. Add every variable from [Environment variables](#environment-variables) in
   the Vercel dashboard. Set `BETTER_AUTH_URL` and `NEXT_PUBLIC_SITE_URL` to the
   deployed origin and `NEXT_PUBLIC_API_URL` to the deployed API URL.
4. In MongoDB Atlas, add Vercel to **Network Access** (the free tier allows
   `0.0.0.0/0`; Vercel functions do not have fixed outbound IPs). Use the same
   Atlas database and connection string as the API.
5. Set the API's `BETTER_AUTH_URL` to the same deployed origin and its
   `CLIENT_ORIGIN` to that origin as well.
6. In Google Cloud, add
   `https://<your-domain>/api/auth/callback/google` as an authorized redirect
   URI if you use Google sign-in.
7. Redeploy the Vercel project after changing environment variables. Values
   prefixed with `NEXT_PUBLIC_` are baked in at build time.

If `/api/auth/*` returns `500`, check the Vercel function logs first. A fast
`500` on every auth route that touches MongoDB usually means `MONGODB_URI`,
`BETTER_AUTH_SECRET`, or Atlas network access is wrong in Vercel — not a client
routing problem. `GET` on `/api/auth/sign-up/email` returns `404` by design
because sign-up is `POST` only.

---

## Notes

- Book covers use plain `<img>` because members can supply images from any host;
  covers are rendered with `object-contain` so full artwork stays visible.
- The catalog treats the URL as the source of truth for search and filters,
  which keeps back/forward navigation and shared links predictable.
