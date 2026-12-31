# Project rules (apply to every task, new feature, change and bug fix)

Follow `NEXTJS_MYSQL_MASTER.md`. These rules always apply, even if the request does not mention them.

## Before coding
1. Read the requirement and the existing code. Ask about anything unclear.
2. Give a short plan: tables, pages, APIs, and the effect on SEO and performance.
3. Wait for approval for a new feature or a database change.

## While coding
- One feature at a time. Reuse existing components and helpers.
- Database changes go in a new numbered migration file.

## Structure and reuse
- Create the folder structure from section 2 of the master file before the first feature. Feature folder names come from the requirement.
- Search for existing code before writing new code.
- Move code to `components/shared/` or `lib/` when it is needed a second or third time, not before.
- Price, date, format and validation logic each live in one place.

## Done means
1. `npm run check` passes (lint, build, tests, Lighthouse).
2. Every new public page is added to `lighthouserc.cjs`, `sitemap.ts` and has its own metadata.
3. Report the real Lighthouse scores. Never claim a pass that was not run.

## Never
- Never lower a score limit, remove a URL from `lighthouserc.cjs`, or skip a test to make the check pass.
- If a request will push Performance or SEO below 95, say so with the reason and an alternative before building it.
- Never deploy when `npm run check` fails. Never deploy to production without approval.
