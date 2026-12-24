# EterNova Website

> **Important:** Do not publish details of EterNova Platform.

A production-ready Next.js (App Router) + TypeScript + Tailwind CSS + Supabase + Resend website built for three visitor groups:
1. **Clients & Buyers**: Submit custom project requests or inquire/purchase ready-made projects.
2. **Institutions & Organizations**: Explore workshop highlights and request hands-on workshops.
3. **Builders & Engineers**: Explore open roles and apply via the Careers portal (`/careers`).

---

## 1. Local Setup

### Prerequisites
- **Node.js** 20+ (tested on Node v24) and **npm**
- A **Supabase** project (hobby tier works)
- A **Resend** API key for email notifications (optional during local UI testing)

### Install & Run
```bash
npm install
cp .env.example .env.local
# Edit .env.local with your Supabase and Resend credentials
npm run dev
```
Open [http://localhost:3000](http://localhost:3000).

### Customizing Brand & Copy
Company defaults, navigation labels, and About Us / Mission / Vision text live in **`src/config/site.ts`**:
- Default company name (`EterNova`), logo mark (`LogoMark.tsx`), two-tone Playfair Display wordmark (`BrandWordmark`), and tagline (`"Technology & Engineering Innovation"`)
- About story, Mission, and Vision blocks (`siteConfig.companyCopy`)
- **Company Name**, contact details (email, phone, WhatsApp, address, and LinkedIn/Instagram/YouTube URLs) are managed live in **Admin → Site Settings** (contact details stay hidden on the public site until populated).

---

## 2. Supabase Database, Auth & Storage Setup

1. Create a new project in [Supabase](https://supabase.com).
2. In the **Supabase SQL Editor**, run the files in order:
   1. `supabase/migrations/001_initial_schema.sql` (tables, enums, `CHECK` constraints, length limits)
   2. `supabase/migrations/002_rls_and_storage.sql` (Row Level Security policies + `project-media` and `workshop-media` buckets)
   3. `supabase/migrations/003_submission_workflow.sql` (submission status enum, audit timestamps, per-type extras, and admin-only `submission_notes` table with RLS)
   4. `supabase/migrations/004_careers_projects_requests.sql` (renames internship tables to `career_openings` & `career_applications`, makes project request budget/timeline nullable, adds project `keywords[]`, updates contact topic check)
   5. `supabase/migrations/005_site_settings_company_name.sql` (adds configurable `company_name` defaulting to `'EterNova'` in `site_settings`)
   6. `supabase/seed.sql` (initializes the default `site_settings` row and includes commented SQL to register your admin user; no demo projects, photos, quotes, or openings are seeded)
3. **Create your Admin Account**:
   - In Supabase Dashboard → **Authentication → Users → Add user**, create an email + password user (password must be at least 8 characters).
   - Copy that user's **UUID** (`id`) and insert it into `public.admin_users`:
     ```sql
     insert into public.admin_users (user_id, email)
     values ('YOUR-AUTH-USER-UUID', 'admin@yourcompany.com');
     ```
4. Copy **Project URL** and **Anon Key** from Supabase **Project Settings → API** into `.env.local`:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   ```

---

## 3. Email Notifications (Resend)

1. Sign up at [Resend](https://resend.com) and create an API key.
2. Add to `.env.local`:
   ```env
   RESEND_API_KEY=re_xxxxxxxxx
   RESEND_FROM_EMAIL=Notifications <onboarding@resend.dev>
   COMPANY_NOTIFICATION_EMAIL=your-team@yourdomain.com
   ```
   *(Verify your sending domain in Resend before going live so emails go to any recipient.)*

---

## 4. Deploy to Vercel

1. Push the repository to GitHub / GitLab / Bitbucket.
2. Import the repository in [Vercel](https://vercel.com).
3. Add all environment variables from `.env.example` in **Vercel → Project Settings → Environment Variables** (set `NEXT_PUBLIC_SITE_URL` to your production domain).
4. Deploy!

---

## 5. Scripts & Testing

- `npm run dev` — Start local development server
- `npm run build` — Production build
- `npm run lint` — Run ESLint
- `npm test` — Run Vitest unit tests covering all Zod form, admin, sanitization, and phone normalization schemas

---

## 6. How to Use the Admin Panel (Guide for Non-Technical Staff)

1. **Sign In**: Go to `yourwebsite.com/admin/login` and enter your Admin email and password.
2. **Submissions Inbox** (first tab):
   - Switch between the 6 tabs (**Contact Inquiries**, **Project Requests**, **Project Inquiries**, **Workshop Bookings**, **Career Applications**, **EterNova Platform Updates**).
   - Use **Contact**, **Close**, **Reopen**, internal notes, and **Export CSV** inside any submission.
3. **Projects**:
   - Click **Add New Project**, upload an image (JPG/PNG/WebP, auto-resized to 1600px) or short demo video (MP4/WebM), pick the engineering branch, write a short description (10–200 characters), add optional search keywords, and click **Create Project**.
   - Use the **↑ / ↓ arrows** to reorder projects, the sliding switch to publish/hide, or the **trash icon** to delete.
4. **Workshop Gallery**:
   - Upload a workshop photo (JPG/PNG/WebP), enter **Accessible Alt Text** (describing what is in the photo) and a **Caption**, then click **Add Photo**.
   - Scroll down to add, edit, or delete participant and coordinator feedback quotes (10–300 characters + institution or organization name).
5. **Careers**:
   - Click **Add Opening** to post a new role (`Internship`, `Full-time`, `Part-time`, or `Project-based`, with mode and future **Application Deadline**).
   - Toggle **Open / Closed** anytime to pause applications for a role without deleting it.
6. **Site Settings**:
   - Update your Company Name (default `EterNova`), company email, display phone, WhatsApp digits, office address, and LinkedIn/Instagram/YouTube `https://` links, then click **Save Site Settings**. Changes appear immediately in the website Header, Footer, metadata, and Contact page.
