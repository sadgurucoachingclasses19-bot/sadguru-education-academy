# Sadguru Educational Academy: Management App

Phase 1 (this folder): the database and security rules.

## Set up the database (about 10 minutes)

1. Create a free account at supabase.com and click **New project**. Name it "sadguru", choose a region close to Pune (Mumbai), and save the database password.
2. Open **SQL Editor**, click **New query**, paste all of `supabase/schema.sql`, and press **Run**. You should see "Success".
3. Open **Authentication > Users > Add user**. Create your own login with your email and a strong password.
4. In the SQL Editor run this once, with your email, to make yourself the director:
   `update profiles set role = 'admin' where id = (select id from auth.users where email = 'YOUR_EMAIL');`

## What the database already enforces

- **Roles:** admin (director), teacher and student. A student sees only their own attendance, fees, receipts and marks. Teachers can mark attendance and enter marks. Only the admin can change anything else.
- **Student IDs and receipt numbers:** generated automatically (SEA-26-0001, R-1001).
- **Timetable conflicts:** the database refuses a slot that double-books a teacher, a classroom or a batch at the same time.
- **Files:** three private storage buckets (student photos, study materials, homework).

## Next phases

| Phase | What gets built |
|---|---|
| 2 | Next.js and Tailwind project, branding, login, English / Marathi, admin dashboard |
| 3 | Student management, photo upload, search, Excel / PDF export |
| 4 | Attendance and absence alerts |
| 5 | Fees, receipts (PDF), reminders |
| 6 | Exams, rankings, report cards |
| 7 | Homework and study materials |
| 8 | Teachers, salaries, timetable screens |
| 9 | Student portal, notifications, WhatsApp (needs a WhatsApp Business provider) |
| 10 | Deploy to Vercel |

Absence alerts and fee reminders are scheduled jobs, so they come in phases 4 and 5.

## Phase 2: run the app

1. Install Node.js (nodejs.org, the LTS version).
2. In Supabase run `supabase/schema.sql`, then `supabase/002_spec_additions.sql`.
3. In Supabase go to **Project Settings > API**, copy the Project URL and the `anon` key. Copy `.env.local.example` to `.env.local` and paste them in.
4. In this folder run `npm install`, then `npm run dev`, and open http://localhost:3000.
5. Log in with the director email and password you created in Phase 1.

### Test a student login (until Phase 3 builds the "Add student" screen)
1. Supabase > Authentication > Users > Add user: email `SEA-26-0001@students.sadguru.app` with a password.
2. In the SQL Editor, add a student and link it:
   `insert into students (name, profile_id) select 'Test Student', id from auth.users where email = 'sea-26-0001@students.sadguru.app';`
3. Log in with `SEA-26-0001` and that password.

Creating student logins from the app needs a server route that uses the secret service key. That comes in Phase 3, and the key stays on the server only.

## Advanced features addendum: database layer (004)

Run `supabase/004_advanced_features.sql` after the earlier files. **Run it before using the updated dashboard**, because the dashboard now ignores cancelled receipts and needs the new `status` column on payments.

Covered in the database: admission CRM (enquiries, follow-ups, history, duplicate-mobile view, one-call conversion to a student), academic alerts, teacher leave and substitutes (blocks clashes, leave and wrong subject), parent communication and meetings, fee adjustments, refunds and receipt cancellation (two different people must approve a refund), promotion and branch-transfer history, classroom capacity, calendar, workflow rules, message logs with duplicate prevention, consent, settings, and an audit log nobody can edit or delete.

Not built yet: every screen, the automatic reminders, WhatsApp sending, Excel/PDF exports, the branch comparison dashboard, and automated tests.

## Public website preview

The public academy website and interactive dashboard prototype are published at:

- Website: https://sadgurucoachingclasses19-bot.github.io/sadguru-education-academy/
- Admin preview: https://sadgurucoachingclasses19-bot.github.io/sadguru-education-academy/admin.html
- Assistant preview: https://sadgurucoachingclasses19-bot.github.io/sadguru-education-academy/assistant.html

These are static previews. They do not authenticate users or connect to Supabase, and all sample dashboard changes stay in the local browser. Do not enter real student information. The existing `Sadguru Admin.html` prototype remains available separately.

### Connect admissions enquiries to Google Sheets

The public website can send admissions enquiries to a private Google Sheet through Google Apps Script:

1. Create a Google Sheet and open **Extensions > Apps Script**.
2. Replace the editor contents with `google-apps-script/Code.gs`, save, select `setup`, and click **Run**. Approve access to the sheet. This creates the `Enquiries` tab.
3. In Apps Script, choose **Deploy > New deployment > Web app**. Set **Execute as** to your account and **Who has access** to **Anyone**, then deploy and authorize it.
4. Copy the web app URL ending in `/exec`. In `app.js`, set `inquiryEndpoint` to that URL, then publish the updated site.
5. Keep the spreadsheet private and share it only with academy staff who should see parent/student contact details.

The web app URL is public in the website source, so anyone can submit to it. The script validates fields and prevents duplicate enquiry IDs, but it does not provide user authentication. Until the endpoint is configured, the form only saves a local browser copy and does not send enquiries to the academy.

The browser uses a no-CORS request to submit to Apps Script, so it cannot read the server's response. Verify the first test enquiry in the spreadsheet after setup.
