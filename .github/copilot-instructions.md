# BIOGENESIS repository guidance

- This is a Next.js App Router TypeScript application using PostgreSQL and Prisma.
- Keep public pages responsive, keyboard accessible, and compatible with reduced-motion settings.
- Never invent biography, credentials, awards, projects, media, resume content, social links, or measurements. The owner supplied project facts are seed inputs only.
- Protect all private data and every mutation on the server. Never use client state/localStorage as authorization.
- Do not expose secrets, private file keys, contact messages, unpublished records, or administrator data to public endpoints.
- Validate all untrusted inputs with schemas; use generated storage keys and strict file allowlists for future uploads.
- Use Prisma migrations for schema changes and update the seed/documentation as needed.
- Run lint and build checks after meaningful changes. README lists known implementation gaps; do not describe unfinished CMS features as production-ready.
