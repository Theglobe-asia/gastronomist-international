# Gastronomist International · Membership release

**Start here.** This update contains only new and modified files. Apply it to the existing checkout. Your original images, member data and editorial articles remain in place. The reference is the uploaded Windows working tree at local HEAD 1ced376 including its uncommitted member and image changes. The app has no production database connection until you configure it. Keep a copy of the original upload.

| Entry | Purpose |
| --- | --- |
| /portal | Installable bilingual welcome, applications and sign-in |
| /portal/home | Approved members only |
| /admin | Super Admin sign-in and MFA, followed by the Command Center |
| /showcase/[id] | Individual moderated public works, only when enabled by both administrator and author |
| / | Existing public site including certificate lookup |

**Payments.** The new portal has no gateway or recurring billing. Applications remain pending until an administrator checks external evidence and records it. Write instructions later under **Configuration → Manual payment instructions**. Leaving them empty displays a contact confirmation. The existing website's separate /membership-fee route retains its original public Stripe Buy Buttons and publishable identifiers. The public registration widget and About magazine still link there. Neither checkout nor an email can activate a member. No Stripe secret or webhook is required for this package.

## 1. Integrate locally

Use Node.js 22.14+ or 24 LTS and Git. Extract the ZIP outside your checkout. The following Windows Command Prompt examples assume the extracted folder is C:\Users\black\GI-Changes. Run one line at a time. Keep .env.local private. Do not put the downloaded archive in the repository.

```bat
cd /d C:\Users\black\gastronomist-project
git status --short --branch
git switch -c feature/gi-membership
cd /d C:\Users\black\GI-Changes
node scripts\integrate.mjs "C:\Users\black\gastronomist-project"
node scripts\integrate.mjs "C:\Users\black\gastronomist-project" --apply
cd /d C:\Users\black\gastronomist-project
npm ci
if not exist .env.local copy .env.example .env.local
notepad .env.local
```

The preview checks hashes against change-manifest.json. The installer copies only the required additions and changes. It stops before writing on baseline conflicts. Preserve new work and reconcile differences if it stops. The backup is a sibling directory named GI-backup-*. Do not commit this directory. Run installation, tests and builds from the updated project folder. This update alone is not a standalone checkout.

## 2. Configure a separate test environment first

Use an isolated Supabase project with matching certificate definitions and synthetic data. A new empty project needs the certificate schema first. Do not invent a second registry. Use the actual database's schema-only export, including its original status check. The supplied CSV masked the three allowed status literals. Check that they agree with verified, expired and revoked in your website code. In Supabase SQL Editor inspect the following without exporting holder data.

```sql
select pg_get_constraintdef(oid) from pg_constraint
where conrelid='public.certificates'::regclass and conname='certificates_status_check';
select count(*) as before_count from public.certificates;
```

Take a database backup and rehearse restoring it. Check whether any other application uses direct anon or authenticated grants on certificates. Installation removes those broad grants. Existing server verification continues to use the service role. Confirm other integrations before migrating production.

Add missing variables from .env.example to the checkout's .env.local, preserving existing values. Copy the intended environment's settings into Vercel separately.

| Name | Value or source |
| --- | --- |
| GI_ORIGIN | Exact browser origin, with scheme and no trailing slash. For local use http://localhost:3000. Set a separate trusted HTTPS origin for staging and production. |
| GI_ENABLED | true to save public applications and enforce shared rate limits. Required for this release. |
| SUPABASE_URL | The matching Supabase project URL. NEXT_PUBLIC_SUPABASE_URL is also recognized. |
| SUPABASE_ANON_KEY | Supabase project's public anon or publishable key, consumed on the server for Auth. |
| SUPABASE_SERVICE_ROLE_KEY | Server-only service-role key of the same project. Never use a NEXT_PUBLIC prefix. |
| RESEND_API_KEY and EMAIL_FROM | Preserve your existing Resend configuration for application emails. Use a verified sender. Applications are retained even when email is unavailable. |

Enable email sign-ups and email verification in Supabase Auth. Configure the site URL, SMTP sender, suitable email rate limits and authenticator app (TOTP) enrollment and verification. Put the one-time code variable **{{ .Token }}** in both Confirm signup and Magic Link or OTP email templates, rather than requiring a link callback. See the [email OTP guide](https://supabase.com/docs/guides/auth/auth-email-passwordless) and [TOTP guide](https://supabase.com/docs/guides/auth/auth-mfa/totp). Verify delivery to a real staging inbox. Configure the reverse proxy to supply a trusted client IP. The server falls back to a shared limit when proxy headers are absent.

## 3. Install the database and the first administrator

Run database/01-install.sql once in the intended project's SQL Editor as database owner. It runs in a transaction. It creates the gi schema, RLS-protected tables and two service-only RPCs. Existing certificate rows are untouched. It will fail on a pre-existing gi schema or ambiguous normalized serials. Investigate the conflict before proceeding.

An alternative from Command Prompt uses PostgreSQL psql and a preconfigured PG service named gi-staging. Configure credentials outside the project using your password manager or pgpass. Never include a password in version control.

```bat
psql "service=gi-staging" -X -v ON_ERROR_STOP=1 -f database\01-install.sql
npm run dev
```

1. At http://localhost:3000/portal select **Already activated? Sign in**. Verify the owner's email with the one-time code. Stop at activation. A certificate is unnecessary for the administrator role.
2. In Supabase Authentication → Users, identify that verified owner and copy the account UUID. In SQL Editor paste database/02-owner.sql, replace REPLACE_WITH_VERIFIED_AUTH_UUID only in the editor, then execute. The bootstrap refuses to run a second time. Keep the template in Git unchanged.
3. Open http://localhost:3000/admin. Enroll the displayed private setup key in your authenticator and confirm a six-digit code. Keep account recovery information offline. Grant additional admins only to verified accounts. A second verified administrator can provide recovery. For lost TOTP access follow the provider's verified recovery procedure.
4. Run database/03-verify.sql in SQL Editor. Expect all flags true, broken_links zero and the original certificate count unchanged before issuing any new certificates.
5. Stop the development server with Ctrl+C before a production build. Configure the production origin and keys independently. Run the same database sequence in production after staging verification. For first-owner access before cutover, create and verify the production account in Supabase Auth first, bootstrap it in SQL Editor, then complete MFA on the deployed site.

## 4. Validate

```bat
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run test:browser
```

The database test uses a disposable PGlite database. Browser tests start a loopback fixture and a local production server on ports 3414 and 3415. They use synthetic accounts and simulated Auth responses with real application code and PostgreSQL logic. No production account or real checkout is used. The tests directory is excluded from the Vercel upload. Do not serve the fixture outside the test command.

Use the [validation record](VALIDATION.md) and [operations checklist](docs/operations.md) for live integration checks. Run them against staging with two independent members, an applicant and a Super Admin. A passing local build does not establish live identity delivery, real device installation or hosting readiness.

## 5. Stage the release and deploy

Review the exact file changes before committing. The staging helper selects only files included in this ZIP. Before deploying, check that the image files and public member directory in your existing checkout are already committed. Earlier local changes to those files remain outside this update. It ignores the Windows shortcut, backup ZIPs and unrelated working files. It refuses unrelated staged changes.

```bat
node scripts\stage.mjs
git diff --cached --stat
git commit -m "Integrate bilingual member portal, administration, certificate activation and PWA"
git push -u origin feature/gi-membership
npx vercel link
npx vercel
```

Select the existing Gastronomist International project. Do not overwrite .env.local. Configure preview settings with a stable staging domain matching GI_ORIGIN and the staging database. The first preview may need a second deployment once the preview origin is known. Use Node 24, the Next.js preset, npm ci and npm run build. Existing Git integration may already create a preview.

After staging passes, the production database is prepared and production variables are configured, use your normal reviewed merge or the following fast-forward workflow.

```bat
git switch main
git pull --ff-only origin main
git merge --ff-only feature/gi-membership
git push origin main
```

If Git deployment is configured, monitor that build. If deploying manually instead, verify the linked project and run:

```bat
npx vercel --prod
```

Verify the production domain, the previous public pages, membership application, administrator login, certificate lookups, notification reads and PWA installation. Save the deployment URL, previous production deployment ID, backup timestamp and release commit for rollback.

## Rollback

Promote the previous verified Vercel deployment using the dashboard. Suspend new submissions during rollback. If the new server is still accessible, database/rollback.sql disables its portal RPCs without deleting any data. The old public verifier still uses the original table. Preserve new payments, history and certificate assignments. Never drop the schema or restore stale rows over later issuances. For a redeploy after containment, review and restore the two service_role EXECUTE grants at the end of 01-install.sql, then run 03-verify.sql. Do not rerun the installation.

If the release was merged as a single commit on main, use git revert with the actual release commit hash and push the reviewed revert. Keep the standalone backup outside the checkout. The original website README is retained in docs/previous-site-readme.md.
