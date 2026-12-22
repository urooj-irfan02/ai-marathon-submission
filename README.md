# AI Computing · Indus University AI Computing Society

The official events hub for the **AI Computing Society at Indus University**, styled with the **Creative Crimson** dark design system (`DESIGN.md`).

The site hosts society information and an **Events** tabbed directory featuring the completed **AI Marathon** hackathon archive with its two segments (**1. Prompt Engineering** and **2. AI Image Creation & Iteration**). Submissions are currently **closed** (`SUBMISSIONS_OPEN = false` in `src/lib/config.ts`).

**Stack:** Next.js 16 (App Router, Cache Components) · TypeScript · Tailwind CSS 4 ·
shadcn/ui · Neon PostgreSQL · Cloudinary · Sonner · React Hook Form + Zod

## What's in the box

| Route | What it does |
| --- | --- |
| `/` | Indus University AI Computing Society home page with embedded Events tabs |
| `/events` | Dedicated Events workspace with `All Events`, `AI Marathon`, and `Upcoming` tabs |
| `/submit/segment-2` | Prompt Engineering page (currently shows Submission Closed) |
| `/submit/segment-3` | AI Image Creation & Iteration page (currently shows Submission Closed) |
| `/admin/login` | Admin sign-in (credentials come from env vars) |
| `/admin` | Stats, segment filter, search, paginated table, **CSV export** |
| `/admin/submissions/[id]` | Full submission: participant, scenario, every prompt with its image, and a **Delete** button |
| `POST /api/uploads/sign` | Issues a signed Cloudinary upload ticket (returns 403 while submissions are closed) |

Submitting (when enabled) shows a confirmation screen with a unique reference ID such as `AIC-S2-7K3Q9X`.

## Setup

### 1. Environment variables

```bash
cp .env.example .env.local
```

| Variable | Where to get it |
| --- | --- |
| `DATABASE_URL` | Neon dashboard → *Connection Details* (use the **pooled** string) |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Cloudinary dashboard → *Settings → API Keys* |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | You choose these: they *are* the admin account (there is no user table) |
| `ADMIN_SESSION_SECRET` | Optional. `openssl rand -base64 32`. Defaults to a key derived from the admin credentials |

### 2. Run it

```bash
npm install
npm run dev        # http://localhost:3000
```

There is no migration step: the tables (`submissions`, `submission_items`) are
created automatically, and idempotently, on the first request. The SQL lives in
`src/lib/db/schema.ts`.

### 3. Deploy

Add the same variables in your host's environment settings (e.g. Vercel →
*Project → Settings → Environment Variables*) and deploy as a normal Next.js app.
Use a **long, random `ADMIN_PASSWORD`**: it is the only thing protecting the dashboard.

## How it works

### Image uploads (Cloudinary)

1. The participant picks or drops an image. The browser validates it immediately:
   JPG/JPEG/PNG/WEBP only, max 10 MB, and the file's real bytes are sniffed so a
   renamed file can't pass as an image.
2. The browser asks `POST /api/uploads/sign` for a ticket. The server chooses the
   `public_id` (inside `competition/segment-2/` or `competition/segment-3/`),
   restricts `allowed_formats`, and signs the request with the API secret, which
   **never leaves the server**.
3. The browser uploads **directly to Cloudinary** (so images don't pass through
   serverless functions or hit body-size limits) and shows live progress, with
   cancel, retry, replace and remove.
4. On submit, the server re-validates everything and verifies Cloudinary's
   signature on each uploaded asset, then **rebuilds the image URL itself**.
   Client-supplied URLs are never stored. Forged or cross-segment assets are rejected.

### Database (Neon)

Uses Neon's HTTP driver: stateless queries, so there is no connection pool to
exhaust on serverless. A submission and all its items are written in **one
transaction**. Prompts, Cloudinary `secure` URLs and `public_id`s are stored per item.

### Admin access

Login checks the env credentials (constant-time) and sets an **httpOnly,
SameSite=Lax, 8-hour** cookie holding an HMAC-signed, expiring token.
`src/proxy.ts` redirects unauthenticated visitors early, and **every** admin page,
route handler and action re-checks the session itself. If `ADMIN_EMAIL` /
`ADMIN_PASSWORD` are unset, login is disabled (an empty login can never match).

## Customising

- **Branding, copy, limits, folders:** `src/lib/config.ts` (competition name, segment
  text, max image size, field limits, minimum iterations).
- **Theme:** colour tokens and gradients at the top of `src/app/globals.css`.
- **Reference ID prefix:** `COMPETITION.referencePrefix` in `config.ts`.

## Good to know

- **Per-submission cap:** forms accept up to 50 prompt/image pairs. It is effectively
  unlimited for participants, and only exists to bound request size (`MAX_ITEMS`).
- **Orphaned uploads:** an image uploaded and then removed/replaced before submitting
  stays in Cloudinary (it's just never referenced). Clean up occasionally from the
  Cloudinary media library if storage matters.
- **Abuse protection:** the signing endpoint and form are public. For a large public
  event, add rate limiting (e.g. Vercel Firewall) in front of `/api/uploads/sign`.
- **One submission per email per segment.** An email can submit once to Segment 2 and
  once to Segment 3, but never twice to the same segment (case-insensitive). This is
  enforced twice: a friendly check in the app, and a unique index on
  `(segment, lower(email))` in Postgres as the race-proof backstop. If a database
  already holds duplicates, the index can't be created: the app logs a warning,
  keeps running, and still blocks new duplicates; remove the duplicates and restart.
- **Deleting a submission** (admin, with a confirmation dialog) permanently removes the
  row and its items, and best-effort deletes its images from Cloudinary. If Cloudinary
  can't be reached the submission is still deleted and the admin is warned that the
  images need removing manually. Deleting also frees the email to submit again.
- **`fetch failed` / `ETIMEDOUT` from the database:** this is a network problem, not a
  missing table (tables are created automatically). Far from the Neon region (e.g.
  South Asia → `us-east-2`) Node's default 250 ms per-address connect window is too
  short, so `src/lib/db/client.ts` raises it to 3 s and retries *connect-phase*
  failures only (never a request that may have been sent, so no duplicate writes).
  If it still happens, check VPN/firewall/IPv6 settings or pick a Neon region nearer
  your users when creating the project.
- **Local Neon:** if `DATABASE_URL` points at `localhost`, the driver talks plain
  HTTP to a local [Neon HTTP proxy](https://neon.com/guides/local-development-with-neon).

## Scripts

```bash
npm run dev     # development server
npm run build   # production build
npm run start   # run the production build
npm run lint    # ESLint
```
