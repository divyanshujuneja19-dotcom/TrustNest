# TrustNest Cloudflare backend migration plan

## Safety and rollout

This work is isolated on branch `cloudflare-backend-migration`. The existing production branch and live Worker are not changed by this preparation.

**Do not deploy this scaffold as the production API.** It intentionally returns HTTP 503 for unported API routes so it cannot silently pretend that authentication, listings, leads, messages, payments, or document handling are working.

## Verified current implementation

- Frontend: React 19 + Vite 8 + TypeScript.
- Backend: Express 5, TypeScript, synchronous `node:sqlite` database access.
- Authentication: JWT plus persisted, revocable sessions; bcryptjs password hashes.
- Data: relational SQLite schema defined in `server/src/db/schema.ts`.
- Uploads: Multer writes to a local filesystem directory.
- Existing business modules: auth, listings, categories, leads, messages, admin, documents, subscriptions, saved searches, CMS pages and SEO.
- The repository's `data/` and `uploads/` directories contain only `.gitkeep` in Git. This does **not** prove that no production database or uploads exist on a separately deployed host.

## Cloudflare target

- Workers: API and static asset delivery.
- D1: relational application data, using the existing SQLite table design as the starting point.
- R2 `PROPERTY_MEDIA`: public property photos, served through an authenticated/validated upload flow and a controlled public image route.
- R2 `PRIVATE_DOCUMENTS`: private verification documents; never expose this bucket directly or return public object URLs.
- Secrets: Worker secrets for JWT signing, payment provider secrets, SMTP credentials and any other private credentials. Never place secrets in `VITE_*` variables.

## Compatibility work required

D1 is asynchronous. The existing code uses synchronous calls such as `db.prepare(...).get()`, `.all()`, `.run()`, `db.exec()` and synchronous transaction boundaries. These must be converted to awaited D1 prepared statements and D1 batch/transaction-safe patterns. The existing Node-only dependencies and APIs also need review: `node:sqlite`, `node:fs`, `node:path`, Multer disk storage, `process`, `nodemailer`, and `pg` cannot simply be carried into a Worker unchanged.

Preserve route paths, response contracts, authorization checks, validation, rate limits, audit records, state transitions, payment signature checks and session revocation. Add tests for each converted route before switching traffic.

## Data migration — required before cutover

1. Identify where the current production SQLite database and uploaded files actually live.
2. Create a read-only, encrypted backup of the database and uploads. Do not paste credentials or database contents into chat.
3. Inventory row counts and foreign-key integrity for every table.
4. Export the source DB into a D1-compatible migration/import format; preserve IDs, password hashes, timestamps, foreign-key relationships and audit history.
5. Copy property media to the property-media bucket and verification documents to the private bucket; rewrite stored object keys/URLs in a controlled migration.
6. Import into a **new** D1 database, compare row counts and representative records, then run auth/listing/lead/message/document integration tests.
7. Keep the original database and host untouched until rollback criteria and a verified backup are in place.

No production data has been copied by this preparation. The Git repository does not contain the live SQLite database.

## Phases

- [x] Create an isolated migration branch.
- [x] Preserve the current schema as a first D1 SQL migration.
- [x] Add a non-production Worker scaffold with D1/R2 bindings and explicit unported-route responses.
- [ ] Create D1 and R2 resources in the user's Cloudflare account and bind their real IDs/names.
- [ ] Port shared data access and authentication, with parity tests.
- [ ] Port listings/categories/favorites/contact reveals and transactional writes.
- [ ] Port leads/messages/saved searches/CMS/admin/subscriptions.
- [ ] Replace disk uploads with R2; enforce private document access.
- [ ] Configure Worker secrets, CORS, rate limits, observability and backups.
- [ ] Run migration rehearsal and data reconciliation.
- [ ] Canary test, then cut over frontend API base; retain rollback path.

## Required owner input

Before data migration, identify the current production database location (Render disk, local-only, or another host) and confirm whether it contains real users/listings/uploads. Never share passwords, JWT secrets, payment keys or private documents in chat.

## Follow-up source discovery (2026-12-12)

The owner could not locate a Render `trustnest-api` service. Therefore the Render disk described by `render.yaml` is only a deployment template and is not confirmed to exist. Do not attempt to export a database from Render unless the service/disk is independently found.

Repository inspection found:

- `.env.example` configures a local SQLite database at `data/trustnest.db` by default and local uploads at `uploads`.
- Git tracks only `.gitkeep` in `data/` and `uploads/`; the real database and uploaded files are not present in the repository. This does not prove whether a local or remote copy exists elsewhere.
- The frontend has a `LocalStore` implementation that persists listings, favorites, saved searches, leads and other demo state under `trustnest_*_v3` browser localStorage keys.
- The frontend also includes mock/seed data. Browser-local data is per browser profile/device and is not a central multi-user database. It cannot be collected from GitHub or Cloudflare automatically.
- The Express backend's bootstrap creates a SQLite database at its configured path and can seed categories; demo account/listing seeding is controlled separately. The presence of this source code is not evidence that a server has ever run or that a production DB exists.

### Revised migration decision

No central source database has been identified. **Do not import mock data or browser-local demo data as real customer records. Do not create production D1/R2 resources or switch API traffic yet.** First determine whether the owner has any actual user-created data on a development computer, another hosting provider, or browser localStorage. If no such data exists, establish a clean new D1 database and R2 buckets, then seed only approved public categories/demo fixtures clearly labelled as demo. If data exists, export it locally and perform a reviewed backup/import with record counts before cutover.

The next implementation milestone is a real Worker-compatible API port with route parity and tests. The current Worker scaffold is intentionally incomplete and returns 503 for unported API routes; it is not production-ready.


## Clean development environment setup (no legacy data import)

The owner confirmed that TrustNest currently contains mostly demonstration data. Treat the new D1 database as a clean environment; do not import browser localStorage, mock leads, sample users, or mock listings as real customer records.

### Create Cloudflare resources

Run these commands locally from the repository root after installing Wrangler and authenticating with the correct Cloudflare account:

```sh
npx wrangler login
npx wrangler d1 create trustnest-production
npx wrangler r2 bucket create trustnest-property-media
npx wrangler r2 bucket create trustnest-private-documents
```

Copy the D1 `database_id` returned by Cloudflare into `cloudflare/wrangler.toml` in the `database_id` field. Do not commit account tokens or secrets.

Apply the initial schema to the new, empty D1 database:

```sh
npx wrangler d1 migrations apply trustnest-production --remote --config cloudflare/wrangler.toml
```

Check that the expected tables exist:

```sh
npx wrangler d1 execute trustnest-production --remote --config cloudflare/wrangler.toml --command "SELECT name FROM sqlite_master WHERE type='table' ORDER BY name;"
```

### Development safety

- First create a separate development database and test bucket names (for example `trustnest-dev`, `trustnest-property-media-dev`, `trustnest-private-documents-dev`). Do not test against production resources.
- The checked-in Wrangler file is a template: replace `REPLACE_WITH_D1_DATABASE_ID` only after creating the database. Keep production and development resource bindings separate.
- D1 schema creation alone does not port the Express API. The current Worker intentionally returns 503 for all unported `/api/v1/*` routes. Do not route the live frontend to it yet.
- Do not run demo account/listing seeds in production. If sample listings are desired for a public demo, create a separate explicitly labelled demo dataset with non-real contact details and no default admin credentials.
- For R2, keep `PRIVATE_DOCUMENTS` private. Add authenticated upload/download handlers, file size/type validation, random object keys, and authorization checks before enabling document workflows. Do not enable public bucket access for private documents.
- Store JWT signing keys and provider credentials as Worker secrets using `npx wrangler secret put SECRET_NAME --config cloudflare/wrangler.toml`; never commit secret values or expose them as `VITE_*` variables.

### What is not complete yet

This repository preparation does not create resources in the owner's Cloudflare account, populate the database, migrate the Express routes, or deploy a production API. Those steps require the owner's authenticated Cloudflare CLI/dashboard and further route-by-route implementation and testing.
