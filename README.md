# Anjana's Portfolio — Anjana T.H.

A Next.js App Router / TypeScript portfolio with a responsive scientific visual identity, PostgreSQL/Prisma data model, public content API, contact form persistence, and private owner sign-in. **This repository is a development foundation, not a fully production-ready CMS yet.** The workspace did not contain the referenced resume or photograph, database credentials, storage service configuration, or certificates. No personal assets or unsupported credentials were fabricated.

## Included now

- Responsive, accessible dark scientific portfolio interface, designed for mobile and reduced-motion preferences.
- Supplied education, interests, skills, projects and achievements; project case study details and honest placeholder states where files were absent.
- Prisma/PostgreSQL models and seed command for initial portfolio records.
- Public published-only data API at `/api/public`.
- Server-validated contact form that emails `anjanaharshan8@gmail.com` over SMTP, uses a honeypot and per-process rate limiting, and stores a database copy when PostgreSQL is available.
- Private owner login at `/admin`, server-signed HttpOnly session cookie, bcrypt password hashes, role check, login throttling, audit events, private overview counts, and authenticated text CRUD/publication management for projects, achievements, interests and skills.
- Initial owner creation command that refuses to overwrite an existing account.
- Metadata, Open Graph basics, robots and sitemap routes; response security headers.

## Not yet implemented; do not deploy as a finished CMS

The dashboard text manager supports create/edit/delete/publish for projects, achievements, interests and skills; it is not the full requested CMS. Certificate, education, profile, gallery, resume and message management pages and upload flows are not implemented. The public homepage currently renders supplied starter content rather than fetching all sections from the database. Private file storage, upload scanning, signed download URLs, session revocation/password management, CSRF tokens (login/logout/content changes enforce same-origin Origin checks), backup automation, and end-to-end workflows are not configured. Contact email delivery is implemented through Resend but requires a valid API key and verified sender address in `.env`; multi-instance production should use a shared rate limiter. Do not upload sensitive records or claim unfinished CMS features are complete. Before production, implement and test the full owner CMS and private/public storage boundary, configure trusted-proxy/shared rate limiting, add robust CSRF defenses, perform security review, and configure backups.

## Requirements

- Node.js 20.9 or newer and npm.
- PostgreSQL 14 or newer.
- Copy `.env.example` to `.env` and set `DATABASE_URL`, a random `SESSION_SECRET` of 32+ bytes, and site URL.
- Never commit `.env`. Never use the example placeholder secret in production.

## Local setup

1. Install packages: `npm install`.
2. Create a PostgreSQL database and set `DATABASE_URL` in `.env`.
3. Generate Prisma client and apply a development migration: `npm run db:generate` then `npm run db:migrate` (name the initial migration when prompted).
4. Populate supplied portfolio records: `npm run db:seed`.
5. Set temporary `INITIAL_ADMIN_EMAIL` and a unique `INITIAL_ADMIN_PASSWORD` (minimum 14 characters) in the private environment and run `npm run admin:create`. The command does not print or store the raw password. Remove both initialization variables afterwards.
6. Configure contact email delivery in `.env`: set `RESEND_API_KEY` to a private Resend API key and `CONTACT_FROM_EMAIL` to a sender address verified with Resend. The API key must stay server-side and must never use a `NEXT_PUBLIC_` prefix. The form sends to `anjanaharshan8@gmail.com` and sets the visitor's address as Reply-To. Without the provider key and verified sender, the endpoint responds with a clear setup error rather than pretending delivery succeeded.
7. Start the development server: `npm run dev`. Public site is at `http://localhost:3000`; owner sign-in at `http://localhost:3000/admin`. Available text management is at `/admin/content` after sign-in.
8. Check with `npm run lint` and `npm run build`.

Use a dedicated least-privilege database user. `npm run db:deploy` applies committed migrations in production; do not run `prisma migrate dev` against production.

## Database and seed data

The schema is in `prisma/schema.prisma`, with its initial PostgreSQL migration committed under `prisma/migrations/`. It includes users, profile, education, skills, interests, projects/media, achievements, certificates with soft-delete timestamp, research journey, gallery, resumes, contact messages, website settings, audit logs, and rate-limit attempts. Run `npm run db:seed` to add supplied factual content; the script is safe to rerun and does not invent additional certificate records, photos, resume, or internship experiences.

## Owner access and security notes

There is no public registration. The first owner is initialized out-of-band. Use TLS in production; the session cookie is Secure in production and HttpOnly/SameSite=Lax. The server verifies the database user and role on each session read. Login validates payloads and stores hashed client identifiers for basic throttling. Contact submissions are validated, limited to three per hour per server-observed client key, sent through Resend to the fixed owner address, and stored in PostgreSQL best-effort. The contact throttle is in-memory and per process; use a shared rate limiter for multiple production instances. Configure a trusted reverse proxy. Audit records include login attempts. Password reset and administrator account editing are intentionally not exposed yet.

## Uploads / resume / profile photograph

The supplied portrait is installed at `public/images/anjana-profile.jpg` and displayed in the hero with a responsive crop and frame; the source photo itself is unchanged. The supplied resume PDF is available publicly at `public/resume/Anjana-T-H-Resume.pdf` and previewed/downloadable in the Resume section. The supplied certificate PDF is available in the Certificate Vault at `public/certificates/lechuu-certificate.pdf`, with view/download links. These public files are intended for portfolio visitors; do not put unpublished or private uploads in `public/`. Dynamic resume and certificate management through the owner console remain unimplemented. Upload safety must include content-type/signature validation, size bounds, safe generated keys, malware scanning as appropriate, private storage for unpublished records, and authorized downloads.

## Deployment handover checklist

- [ ] Configure production PostgreSQL, TLS, `SESSION_SECRET`, and `NEXT_PUBLIC_SITE_URL`.
- [ ] Build/test migration pipeline; enable encrypted off-site backups and verify restore.
- [ ] Add and security-test full admin CRUD, CSRF protection, private object storage, signed links, and deletion cleanup.
- [ ] Add public data hydration/revalidation so admin changes update without deployment.
- [ ] Add file upload progress/validation and generate previews.
- [x] Add the supplied public portrait at `public/images/anjana-profile.jpg` (manual static asset; owner-console image management is not implemented).
- [x] Add the supplied resume PDF as a public portfolio document with preview and download.
- [x] Add the supplied certificate PDF to the public Certificate Vault with view/download actions.
- [ ] Implement owner-console resume replacement and certificate uploads using secure storage.
- [ ] Run authorization, session expiry/logout, upload abuse, contact privacy, and mobile/a11y testing.
- [ ] Deploy with `npm run build` then `npm run start`; keep initialization credentials out of production runtime.

## Deploying on Vercel (recommended for this Next.js app)

1. Push the latest project commit, including `prisma/migrations/`, to the connected GitHub repository. In Vercel choose **Add New → Project**, import that repository, and keep the detected Next.js build settings.
2. Create a hosted PostgreSQL database (for example Neon or Supabase). Keep its credentials private. Set `DATABASE_URL` to the production connection string in Vercel Project → Settings → Environment Variables, for Production and Preview only where appropriate.
3. Add `SESSION_SECRET` (unique random value of at least 32 bytes) and `NEXT_PUBLIC_SITE_URL` (the final HTTPS domain). Add `RESEND_API_KEY` and a Resend-verified `CONTACT_FROM_EMAIL` if contact email delivery should be enabled.
4. Before relying on the admin, apply migrations to the production database from a trusted local machine with its production `DATABASE_URL` set in a private `.env`: run `npm run db:deploy`, then `npm run db:seed`. Create the first owner with `INITIAL_ADMIN_EMAIL` and a unique password in the private environment and run `npm run admin:create`; remove those initialization variables afterwards. Never put secrets in Git or a `NEXT_PUBLIC_` variable.
5. Deploy from Vercel. Verify the public domain, PDF/photo assets, and contact form. Admin login requires the production database and owner account. The current public homepage still uses the supplied presentation content; content-management areas are not a complete CMS yet.

Do not run `npm run db:migrate` against production; it is for development migrations. The Vercel deployment does not automatically seed content or create an admin. Review Vercel logs and database connectivity after the first deploy. Use a shared rate limiter before scaling contact traffic across multiple serverless instances.

## Routes

- `/` — public portfolio.
- `/admin` — private owner login (not listed in public navigation; disallowed by robots).
- `/admin/overview` — protected counts and account overview.
- `/admin/content` — protected text CRUD/publication for projects, achievements, research interests and skills.
- `POST /api/contact` — validated contact submission.
- `POST /api/admin/login`, `POST /api/admin/logout` — owner session actions.
- `GET /api/public` — published database content only.
