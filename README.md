# Khulasa Quran Attendance

A mobile-friendly attendance web app for Tanzeem Khulasa Quran classes. Built with Next.js, hosted free on Vercel, with a free Supabase Postgres database.

**Features:** admin/teacher login, manage classes, students and teachers, mark daily attendance (present / absent / late / leave), reports with date range and CSV download, English UI. Urdu labels exist but are switched off: set `URDU_ENABLED = true` in `lib/i18n.ts` to bring back the language toggle.

## Setup (about 10 minutes)

### 1. Create the Supabase database
1. Sign in at https://supabase.com and click **New project** (free plan). Pick a name and database password.
2. Open **SQL Editor → New query**, paste the contents of [`supabase/schema.sql`](supabase/schema.sql) and click **Run**.
3. Open **Project Settings → API** and copy the **Project URL** and the **service_role** key. Keep the service_role key secret. It is only used on the server.

### 2. Deploy on Vercel
1. Sign in at https://vercel.com with GitHub and click **Add New → Project**, then import this repository.
2. Under **Environment Variables** add:

| Name | Value |
|---|---|
| `SUPABASE_URL` | Project URL from step 1 |
| `SUPABASE_SERVICE_ROLE_KEY` | service_role key from step 1 |
| `ADMIN_USERNAME` | the admin login name you want |
| `ADMIN_PASSWORD` | a strong password |
| `SESSION_SECRET` | a long random string (`openssl rand -hex 32`) |

3. Click **Deploy**. Open the Vercel URL and log in with `ADMIN_USERNAME` / `ADMIN_PASSWORD`.

### 3. Start using it
1. **Teachers**: add teacher accounts (admins can also create more admins).
2. **Classes**: create classes and assign teachers.
3. **Students**: add students and assign a class.
4. **Attendance**: pick a class and date, mark, and save. Saving again for the same day updates it.
5. **Reports**: choose class and dates, then download CSV if needed.

## Local development
```bash
cp .env.example .env.local   # fill in values
npm install
npm run dev
```

## Notes
- All database access happens on the server with the service role key, and row level security blocks the public API.
- Teachers can mark attendance and add students. Only admins can delete records or manage classes and teachers.
- Urdu labels live in `lib/i18n.ts` (currently disabled via `URDU_ENABLED`).
