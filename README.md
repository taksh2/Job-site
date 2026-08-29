# Job Search — Backend

A real Node.js + Express + SQLite backend for the Job Search platform, connected to the
same frontend you've already seen in chat. This replaces the browser-only version's
reliance on Claude's artifact storage with a standard, deployable web app.

## What's real here vs. what needs your input

**Works out of the box, no setup beyond `npm install`:**
- Email/password signup & login (bcrypt-hashed passwords, JWT sessions)
- Job posting, applying, hiding/removing listings, admin pin-to-top
- Resume upload + ATS scoring — parsed **server-side** with `pdf-parse` (more reliable
  than the browser-only PDF.js version, and works on any host without CORS issues)
- Live job aggregation from Arbeitnow + RemoteOK, fetched **server-side** — this is the
  piece that kept failing in the chat preview due to browser sandbox restrictions; a real
  Node server has no such restriction, so it just works
- Reviews
- The curated free-courses directory

**Needs credentials you'll have to obtain yourself (I don't have API keys to give you):**
- **Google Sign-In** — free to set up, needs a Google Cloud project. Get a Client ID/Secret
  at https://console.cloud.google.com/apis/credentials, add them to `.env`, done. The route
  is fully implemented in `routes/auth.js`.
- **Apple Sign-In** — needs a **paid** ($99/year) Apple Developer account, plus a signed
  JWT client secret. The route in `routes/auth.js` is scaffolded with a clear `TODO` for the
  JWT-signing step, since that step depends entirely on credentials only you can generate.

**Important — I could not run or test this code.** This sandbox has outbound network access
disabled, so I couldn't run `npm install` or actually start the server to verify it end to end.
Everything here follows standard, well-established patterns (Express, better-sqlite3, bcrypt,
JWT, multer, pdf-parse), but please run it locally and check the console before deploying.

## Local setup

```bash
cd job-search-backend
npm install
cp .env.example .env
# edit .env — at minimum, set JWT_SECRET (see the comment in .env.example for how to generate one)
npm start
```

Then open http://localhost:3000 — the frontend is served from `public/index.html`, wired to
the API via `public/backend-adapter.js`.

## Project structure

```
job-search-backend/
├── server.js              # Express app entrypoint
├── db/database.js         # SQLite connection + schema (creates tables on first run)
├── middleware/auth.js      # JWT verification middleware
├── routes/
│   ├── auth.js             # signup, login, /me, Google + Apple OAuth
│   ├── kv.js                # generic key-value store (jobs, applications, resumes metadata, reviews-adjacent data)
│   ├── jobs.js               # server-side external job feed aggregation
│   ├── resumes.js            # PDF parsing (pdf-parse) + ATS scoring
│   ├── reviews.js            # reviews table
│   └── courses.js            # curated free-course directory
├── public/
│   ├── index.html           # the frontend (same one shown in chat)
│   └── backend-adapter.js   # overrides the frontend's storage/auth functions to call this API
└── uploads/                  # (unused currently — resumes are parsed in-memory, not saved to disk)
```

### Why a generic key-value store for jobs/applications/reviews?

The frontend was originally built against a simple key-get/key-set storage interface. Rather
than rewrite the entire UI's data logic, `routes/kv.js` exposes that same shape
(`GET/PUT/DELETE /api/kv/:key`, `GET /api/kv?prefix=`) backed by a real SQLite table. This
means almost the entire frontend works unchanged against a real database. **Auth is the one
exception** — it needed a dedicated table and real password hashing, so `routes/auth.js` and
`public/backend-adapter.js` handle that separately instead of going through the generic store.

If this app grows, the natural next step is splitting `kv_store` into proper `jobs`,
`applications`, and `resumes` tables with foreign keys — the generic store is a pragmatic
starting point, not a permanent design.

## Deploying (modern hosting — no special config needed)

This is a standard Node app, so it runs on any Node host:

**Render.com (free tier available)**
1. Push this folder to a GitHub repo.
2. New → Web Service → connect the repo.
3. Build command: `npm install` · Start command: `npm start`
4. Add your `.env` values under Environment.
5. Note: Render's free tier disks are ephemeral — for production, use Render's persistent
   disk add-on or swap SQLite for a hosted Postgres (Render/Railway/Neon all offer free
   Postgres tiers) so job/user data survives redeploys.

**Railway.app** — similar: connect repo, it auto-detects Node, add env vars, deploy.

**Fly.io** — `fly launch` in this folder, then `fly deploy`.

Whichever host you pick, set `APP_BASE_URL` and the OAuth callback URLs in `.env` to your real
deployed URL before Google/Apple sign-in will work.

## Editing this later

This is a normal, framework-standard codebase — no Claude-specific tooling required. You (or
Claude in a future session, or Claude Code) can open it in any editor and modify it like any
other Express project. If you come back to this conversation, I can keep editing these same
files directly.
