# RemoteBridge — Deployment & Setup Guide

## 1. Supabase Setup

1. Create a new project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** and run the full contents of [supabase/migrations/001_initial_schema.sql](file:///c:/Remote_Job_Website/supabase/migrations/001_initial_schema.sql).
   - Creates all 7 tables (`profiles`, `companies`, `jobs`, `saved_jobs`, `applications`, `application_status_history`, `admin_application_notes`).
   - Configures indexes, `SECURITY DEFINER` triggers/functions, least-privilege `REVOKE`/`GRANT` rules, RLS policies, and the `company-logos` & `resumes` Storage buckets.
3. In **Authentication → URL Configuration**:
   - Set **Site URL** to your production Vercel URL (or `http://localhost:5173` for local dev).
   - Add Redirect URLs:
     - `http://localhost:5173/**`
     - `https://your-vercel-domain.vercel.app/**`
4. Register your first user account via `/register`, then promote that user to `admin` in **Supabase SQL Editor**:
   ```sql
   update public.profiles
   set role = 'admin'
   where email = 'your-admin-email@example.com';
   ```

---

## 2. Local Development

1. Copy `.env.example` to `.env.local`:
   ```
   VITE_SUPABASE_URL=https://your-project-ref.supabase.co
   VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
   ```
   *(Never put `service_role` in `.env.local` or any `VITE_*` variable.)*
2. Install and run:
   ```bash
   npm install
   npm run dev
   ```

---

## 3. Vercel Deployment

1. Push the repository to GitHub/GitLab/Bitbucket (`.env.local` is excluded by `.gitignore`).
2. Import the repository in **Vercel** (`Framework Preset: Vite`, `Build Command: npm run build`, `Output Directory: dist`).
3. Add Environment Variables in Vercel Project Settings:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Deploy. `vercel.json` handles SPA client-side routing (`/(.*) -> /index.html`).
