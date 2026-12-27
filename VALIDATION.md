# Local release verification

23 December 2026 · Gastronomist International · Next.js 15.5.31

**Result** — local build and automated checks passed. Live Supabase, SMTP, actual devices, real financial transactions and Vercel production were not used. This report is evidence for a staging release. Production acceptance remains open.

## Inputs and environment

- Supplied 134-file ZIP, local HEAD reported as 1ced376 plus working changes. ZIP SHA-256 c55c6e95f1b883cb157716ffed66e8ee6bff8335cbfa31e596805688ff65e1d6.
- Supabase schema-only CSV, SHA-256 3e6d60fb5e72307dcbdd91e581b14a798a1390f0980b4b216a04fea74b5513ca. Public certificates have a UUID primary key, unique serial and five required fields matched by the original lookup. RLS was enabled. The export masked check literals and excluded authentication settings and user data.
- Isolated Linux environment, Node 24.24.0, npm 11.21.3, TypeScript 5.5.4. Chromium 133 headless with software rendering. Browser tests use the provided local fixture. PGlite provides PostgreSQL behavior without a live hosted instance.
- Original production build passed before integration. Original archive contained 29 directory entries, 7 leadership entries, 20 journal posts and 2 magazine features. These are public editorial records, not a count of issued memberships.

## Completed checks

| Check | Result |
| --- | --- |
| npm ci | Passed clean lockfile install, 501 packages. Existing deprecated dependency notices remain. |
| npm run typecheck | Passed on the installed working copy using the project TypeScript configuration. Existing source-level exemptions are retained. |
| npm run lint | Passed with 0 errors. 26 image-element warnings in pre-existing code. |
| npm run build | Completed 35 static pages and generated protected dynamic routes. Browserslist and baseline data freshness notices remain. |
| npm test | Passed. Synthetic original certificate snapshot unchanged after migration, direct anonymous access denied, MFA and administrator role checked, certificate reuse and unpaid issuance rejected. Covered private drafts, moderation, protected media, public consent, messaging isolation, reporting, notifications, delayed visibility, suspension, replacement, limiting, owner setup, verification and containment rollback. |
| npm run test:browser | 6 of 6 passed. Public navigation and RU/EN persistence, application receipt, protected member navigation and photo upload, private draft and support message, MFA control and all administrator sections, manual evidence and certificate issuance, announcement and audit, legacy identity review, offline fallback with three allowlisted assets. Browser tests verify simulated provider responses via a loopback-only fixture. |
| Local integration | Preview, backup and copy ran in a temporary Git checkout. The changes-only package stages just its new and modified files. It leaves the local directory and photo additions alone. No changes were pushed to the owner's GitHub. |
| Preserved content | All original images, member records, journal data, editorial entries and Read About Us files retained byte for byte. The historical devlog is excluded. |

## Outstanding release checks

- Run the SQL scripts against a backed-up staging project matching the actual Supabase defaults, triggers, settings and policy environment. Use only an owner-controlled verified account for first-admin setup.
- Confirm delivery of email codes, TOTP enrollment and challenge, application emails, official issuer identity checks and HTTPS cookies. Verify the approved one-time fee procedure separately. The new portal performs no payment collection.
- Test physical installation on target iOS, Android and desktop browsers, actual device accessibility and local network conditions. Test production-scale database and media loads. No independent security certification is implied.
- Follow README.md and docs/operations.md before promoting. The public website's existing browser-visible Stripe identifiers remain in the original fee page. No private server secrets, environment values, Git history, node_modules or build output are included.
