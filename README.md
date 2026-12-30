# Khulasa Quran Attendance

A mobile-friendly attendance web app for Tanzeem Khulasa Quran classes. Built with Next.js, hosted free on Vercel, with a free Supabase Postgres database.

**Features:** several admins at once, New registration for Ahbab, events with dates/timings/location/notes, assigning Ahbab to events, one-tap daily attendance per event, search by name or mobile number. Each mobile number can be registered only once; someone without a phone is registered with their complete address instead.

## Setup (about 10 minutes)

### 1. Create the Supabase database
1. Sign in at https://supabase.com and click **New project** (free plan). Pick a name and database password.
2. Open **SQL Editor → New query**, paste the contents of [`supabase/schema.sql`](supabase/schema.sql) and click **Run**.
3. Open **Project Settings → API** and copy the **Project URL** and the secret key (`sb_secret_...`, or the older **service_role** key). Keep it secret. It is only used on the server.

### 2. Deploy on Vercel
1. Sign in at https://vercel.com with GitHub and click **Add New → Project**, then import this repository.
2. Under **Environment Variables** add:

| Name | Value |
|---|---|
| `SUPABASE_URL` | Project URL from step 1 |
| `SUPABASE_SERVICE_ROLE_KEY` | secret key from step 1 |
| `ADMINS` | all admin logins, like `ali:pass1,bilal:pass2` (no commas in passwords) |
| `APP_TIMEZONE` | optional, decides what "today" is. Default `Asia/Karachi` |
| `SESSION_SECRET` | a long random string (`openssl rand -hex 32`) |

3. Click **Deploy**. Open the Vercel URL and log in with one of the `ADMINS` logins.

### 3. Start using it
1. **Events → + Create Event**: name, start and end date, and optional details.
2. **+ New registration**: register an Ahbab and tick their event(s), or add people from the event page. Opened from an event, the registration date is limited to the event's days and the person is marked Present for that day.
3. **Attendance**: pick the event and day, then tap Present. The event page exports it to Excel or CSV, with a column for each day.
4. **Ahbab**: search and filter by event, gender, age, registration date or address, then export the result to Excel or CSV.

### Updating an older database
Run the ones you have not run yet from `supabase/`, in this order: `migration_ahbab.sql`, `migration_events.sql`, `migration_event_dates.sql`, `migration_unique_mobile.sql`, `migration_settings.sql`. `migration_unique_mobile.sql` stops if two Ahbab already share a number; `check_duplicate_mobiles.sql` lists them.

## Local development
```bash
cp .env.example .env.local   # fill in values
npm install
npm run dev
```

## Notes
- All database access happens on the server with the secret key, and row level security blocks the public API.
- All admins have the same access.
- On an event's page, the WhatsApp button next to each Ahbab in the event opens WhatsApp on the admin's own device with a message ready to send. The wording is in `lib/whatsapp.ts`; **Settings** turns it on or off for all admins.
- Registration questions live in `lib/fields.ts`. The highlighted name, mobile number and address part of the form is `app/ahbab/ContactFields.tsx`.
- "Coming regularly" (present on every day the event was held so far) is defined in `lib/stats.ts`.
