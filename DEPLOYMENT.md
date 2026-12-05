# Cloudflare Workers deployment

This project uses **Cloudflare Workers** (not Cloudflare Pages) with the existing TanStack Start app. Supabase remains the database, authentication provider, and private media store.

## GitHub repository secrets

Add these under **Settings → Secrets and variables → Actions → New repository secret**:

- `CLOUDFLARE_API_TOKEN` — API token with permission to deploy Workers.
- `CLOUDFLARE_ACCOUNT_ID` — Cloudflare account ID.
- `VITE_SUPABASE_URL` — the existing Supabase project URL.
- `VITE_SUPABASE_PUBLISHABLE_KEY` — the existing Supabase publishable key.
- `SUPABASE_URL` — the same Supabase project URL, for server-side runtime.
- `SUPABASE_PUBLISHABLE_KEY` — the same publishable key, for server-side runtime.

Do not put a Supabase service-role key in any `VITE_*` variable or browser code. The app's current client uses the publishable key and database RLS policies.

## Supabase checks

The existing SQL migrations are in `drizzle/migrations/`:

- `0000_migration.sql` — roles, modules, lessons, and admin-only write policies.
- `0001_migration.sql` — published-media read policy.
- `0002_shared_academy_content_atomic_save.sql` — materials, quizzes, announcements, and atomic content save.
- `0003_create_lesson_media_bucket.sql` — private `lesson-media` bucket (50 MB per file).

Do not rerun migrations that have already been applied. Confirm the private `lesson-media` bucket exists and the policies are present.

### Grant the admin role to the intended account

The first account created after the role trigger is installed is automatically assigned the admin role. If a test account was created first, the intended admin account may need this one-time SQL in the Supabase SQL Editor. Replace the email placeholder with the exact email used to sign in:

```sql
insert into public.user_roles (user_id, role)
select id, 'admin'::public.app_role
from auth.users
where lower(email) = lower('YOUR_ADMIN_EMAIL')
on conflict (user_id, role) do nothing;
```

This grants admin access only to that matching account. Never make the `user_roles` table publicly writable.

## Deploy

After the secrets are configured, pushing to `main` runs the GitHub Actions workflow at `.github/workflows/deploy.yml`. It builds the existing app and deploys it to Cloudflare Workers. No Cloudflare Pages project is created.

The existing design, routes, modules, lessons, tests, and announcements remain in the repository. The deployment workflow does not run database migrations or delete existing Supabase content.
