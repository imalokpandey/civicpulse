# CivicPulse

**AI-triaged civic issue reporting for municipal wards.**

Built for the House of Edtech Fullstack Developer assignment. This is deliberately not a CRUD
to-do list wearing a civic-tech skin — the point of the project is the intelligence layer sitting
between "citizen submits a complaint" and "authority acts on it."

## The problem this solves

Municipal complaint systems drown in duplicates and can't tell a genuinely dangerous hazard from a
cosmetic annoyance. A ward officer facing 200 unsorted reports has no reliable way to know what to
fix first, and the same pothole gets reported forty times under forty different titles.

CivicPulse addresses this with three AI-driven stages, not just a form and a table:

1. **Classify** — every report is independently re-classified by an LLM for category and severity,
   catching cases where a citizen under- or over-states urgency.
2. **Deduplicate** — new reports are embedded and compared (cosine similarity, geo-scoped by
   haversine distance) against nearby open reports. Matches above the similarity threshold are
   merged into the original as a linked cluster instead of creating noise, and the cluster gets a
   fresh AI-written briefing for the authority.
3. **Prioritize** — a transparent, unit-tested scoring function (`src/lib/priority.ts`) combines AI
   severity, community support (diminishing returns via log scale), and report age (capped aging
   pressure) into the sort order authorities see.

## Tech stack

| Layer | Choice |
|---|---|
| Framework | Next.js 16 (App Router, Server Components, Route Handlers) |
| Language | TypeScript (strict mode) |
| UI | Tailwind CSS, custom component primitives (no black-box UI kit) |
| Database | PostgreSQL via Prisma ORM |
| Auth | Custom JWT (jose, edge-compatible) in httpOnly cookies, bcrypt password hashing |
| AI | Vercel AI SDK — Groq (`llama-3.3-70b-versatile`) for classification/summarization, OpenAI embeddings for dedup |
| Validation | Zod on every API boundary |
| Testing | Vitest (pure-function unit tests for the scoring and similarity algorithms) |
| CI | GitHub Actions (lint, typecheck, test, build against a real Postgres service container) |

## Getting started

```bash
npm install
cp .env.example .env   # fill in DATABASE_URL, JWT_SECRET, and an AI provider key
npx prisma migrate dev --name init
npm run db:seed         # optional demo data: citizen@example.com / authority@example.com, both Password123!
npm run dev
```

Without an AI provider key set, report submission still works — `classifyReport` falls back to the
citizen's own category and `MEDIUM` severity, and `embedReportText` returns an empty vector so
duplicate detection is skipped rather than blocking submission. This is deliberate: an AI provider
outage should degrade the feature, not take down the core product.

### Running tests

```bash
npm run test
```

The test suite targets the two algorithms most worth trusting without reading the code every time:
`computePriorityScore` (severity/support/age weighting, including the "CRITICAL always outranks an
ancient LOW report" invariant) and `cosineSimilarity` / `haversineMeters` (the dedup math).

## Architecture notes

- **Route Handlers over a separate backend.** Next.js API routes double as the backend; Server
  Components query Prisma directly for read paths (report listings, dashboards) to avoid an
  unnecessary internal HTTP round-trip, while mutations go through `/api/**` route handlers so the
  same validation/auth path is shared by any future non-browser client.
- **RBAC is enforced twice.** `src/middleware.ts` redirects unauthenticated or wrong-role requests
  away from protected pages at the edge, and every mutating route handler independently re-checks
  the session server-side (`requireRole` in `src/lib/session.ts`). Middleware alone is not treated
  as sufficient — a route handler must never trust that middleware already ran.
- **Duplicate detection is geo-scoped before it's semantically scoped.** Comparing embeddings
  against every open report in the same category would be both slow and wrong (a pothole 40km away
  is not a duplicate). The haversine check runs first and cheaply prunes candidates before the more
  expensive cosine similarity comparison.

## Security — mitigation strategies and contingency plans

| Risk | Mitigation |
|---|---|
| Password compromise | bcrypt with cost factor 12; passwords never logged; login/register return a generic error so account existence isn't leaked via response differences |
| Session theft (XSS) | JWT stored in an `httpOnly`, `SameSite=Lax` cookie — never accessible to client-side JS, so a successful XSS can't exfiltrate the session token directly |
| CSRF | `SameSite=Lax` cookies plus the fact that all mutating routes require `Content-Type: application/json`, which simple cross-site form submissions cannot forge |
| Privilege escalation | Role is only ever set server-side from the verified JWT payload, never trusted from a request body; `requireRole` re-verifies on every mutating route regardless of what the UI already gated |
| Stored XSS via report text | `sanitizeText` strips tags/control characters server-side before persistence, in addition to React's default output escaping — defense in depth rather than relying on one layer |
| SQL injection | All queries go through Prisma's parameterized query builder; no raw string-concatenated SQL exists in the codebase |
| Input validation gaps | Every API route validates its body against a Zod schema before touching the database; malformed requests fail closed with a 400, not a best-effort parse |
| AI provider outage | Classification and embedding calls are wrapped in try/catch with safe fallbacks (see "Getting started") so a third-party outage degrades a feature instead of breaking report submission |
| Denial of service via duplicate-check cost | The candidate set for similarity comparison is capped (`take: 200`) and pre-filtered by geography before the O(n) cosine similarity pass, bounding worst-case cost per submission |
| Secrets in source control | `.env` is gitignored; `.env.example` documents required variables without values; `JWT_SECRET` is a hard failure at boot in production if unset |

**Contingency if the AI provider is fully unavailable:** the platform still functions as a
validated, authenticated, role-gated reporting and triage tool — duplicates simply aren't
auto-merged and severity defaults to `MEDIUM` until classification is retried (a background job to
retroactively re-classify unclassified reports once a provider recovers would be a natural next
addition, noted below).

## Real-world considerations & what's intentionally out of scope for this submission

- **Scalability:** priority score is denormalized onto the `Report` row and recomputed on write
  (new support, status change) rather than at read time, so the authority queue is a single indexed
  `ORDER BY` instead of a per-request aggregation. `vectorEmbedding` is stored as `Json` for
  portability across any Postgres host; enabling the `pgvector` extension and switching to a native
  `vector` column with an ANN index is the natural next step once report volume makes the linear
  scan in `POST /api/reports` a bottleneck.
- **Image evidence:** the schema has an `imageUrl` field but this submission doesn't include object
  storage upload plumbing (S3/R2/Cloudinary) to keep the assignment's scope focused on the AI triage
  pipeline; wiring a signed-upload endpoint would be additive, not a redesign.
- **Notifications:** citizens aren't currently notified when their report's status changes; the
  `StatusHistory` table already captures everything needed to add email/push notifications later.
- **Testing depth:** the required "Good to Have" testing is implemented as focused unit tests on the
  two algorithms that most need a regression safety net (scoring and similarity math). Route-level
  integration tests and Playwright end-to-end coverage are the logical next layer given more time.

## Deployment

1. Provision a Postgres database (Neon, Supabase, or Railway all work with zero config changes).
2. Push to GitHub and import the repo in Vercel.
3. Set `DATABASE_URL`, `JWT_SECRET`, and `GROQ_API_KEY`/`OPENAI_API_KEY` as Vercel environment
   variables.
4. Add `npx prisma migrate deploy` as a Vercel build step (or run it once manually against the
   production database).
5. Vercel's GitHub integration handles CI/CD on push automatically; `.github/workflows/ci.yml`
   additionally gates merges to `main` on lint/typecheck/test/build passing against a real Postgres
   service container.

## Submission

- GitHub repository: _add your repo URL here_
- Live deployment: _add your Vercel URL here_
- Name, GitHub, and LinkedIn are in the site footer as required — update the placeholder links in
  `src/components/footer.tsx` before submitting.
