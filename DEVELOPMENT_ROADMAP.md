# RemoteBridge — Development Roadmap

Each phase is intentionally small and self-contained so it can be built, verified, and committed cleanly without rewriting working code.

---

## Phase 0: Project & Supabase Setup
**Goal:** Establish the minimal React + Vite + Tailwind workspace, Supabase backend, and Vercel configuration.

- [x] Initialize Vite (React, JavaScript) in `c:\Remote_Job_Website`
- [x] Install only essential packages: `react-router-dom`, `framer-motion`, `@supabase/supabase-js`, `lucide-react`, and Tailwind CSS
- [x] Create `.env.example` (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`) and `vercel.json` (SPA fallback rewrite)
- [ ] Create Supabase project and run SQL migrations from `DATABASE_PLAN.md` (tables, triggers, indexes, RLS policies)
- [ ] Create Supabase Storage buckets (`company-logos` public, `resumes` private) with storage RLS policies
- [x] Create `src/lib/supabase.js` client

**Verification:** `npm run dev` renders a clean starter screen and connects to Supabase without console errors.

---

## Phase 1: Core Layout, Auth & Design System
**Goal:** Set up the visual foundation, navigation shell, and role-based Supabase Auth.

- [x] Configure Tailwind theme tokens (white/slate surfaces, indigo/blue primary accent, crisp typography)
- [x] Build `AuthContext` (`src/context/AuthContext.jsx`) with session listener and `profiles` fetch (`role`, profile fields)
- [x] Build shared `Navbar` and `Footer` (responsive mobile menu, conditional Candidate/Admin links)
- [x] Build `/login` and `/register` pages (clean auth forms with redirect-back support, e.g., returning to a job after login)
- [x] Build `ProtectedRoute` (requires login) and `AdminRoute` (requires `profile.role === 'admin'`)

**Verification:** Candidate can register, log in, and log out; non-admins are blocked from `/admin`; admins can access `/admin`.

---

## Phase 2: Public Discovery Experience
**Goal:** Build the unauthenticated browsing experience with URL-synced search and multi-facet filtering.

- [x] **Homepage (`/`)**: Hero section with quick search bar, Featured Companies strip, Job Categories grid, and Latest Remote Roles preview
- [x] **Company Directory (`/companies`)**: Searchable grid of all 10–20 companies with logo, tagline, HQ, and open role count
- [x] **Company Detail (`/companies/:slug`)**: Company overview, website link, and list of its active remote jobs
- [x] **Remote Job Listings (`/jobs`)**:
  - Search input (title/company/keywords)
  - Filters: Country/Region, Skills, Job Category, Experience Level, Salary Range, Company
  - Sort options: Newest, A–Z, Salary (High–Low)
  - URL query-param sync (e.g. `?country=India&category=Engineering&sort=az`) so filtered views are shareable/bookmarkable
- [x] **Job Details (`/jobs/:slug`)**: Full description, requirements, salary range, skills tags, company card, **Save Job** button, and **Express Interest** button (prompting login if unauthenticated)

**Verification:** Unauthenticated users can browse all pages, filter jobs with URL persistence, and are prompted to log in only when clicking Save or Express Interest.

---

## Phase 3: Candidate Portal
**Goal:** Enable logged-in candidates to manage their profile, upload resumes, save jobs, express interest, and track applications.

- [x] **Candidate Profile (`/profile`)**: Edit full name, country, years of experience, skills, bio, LinkedIn/portfolio URLs; upload (unique `<uid>/<timestamp>_<uuid>.<ext>` path, PDF/DOCX, max 5 MB) / download / remove resume in private `resumes` bucket
- [x] **Saved Jobs (`/saved-jobs`)**: View and unsave bookmarked jobs
- [x] **Express Interest Modal/Drawer** (on `/jobs/:slug`):
  - Auto-fills candidate profile details and current resume
  - Inline resume upload if candidate has not uploaded one yet
  - Optional short note/message to the hiring team
  - Prevents duplicate submissions for the same job
- [x] **My Applications (`/applications`)**: List of submitted interest forms with 5-stage status badge (`Submitted`, `Under Review`, `Shortlisted`, `Interviewing`, `Closed`), `closure_outcome` (`Selected` / `Not Selected`) when closed, status history timeline, submission date, and link to job

**Verification:** Candidate can complete profile, upload resume, save/unsave jobs, submit Express Interest, and see live status updates in My Applications.

---

## Phase 4: Admin Dashboard
**Goal:** Provide a clean `/admin` workspace for managing companies, jobs, candidates, applications, and analytics.

- [x] **Admin Overview (`/admin`)**: Basic analytics cards (total companies, active jobs, registered candidates, total applications, breakdown by 5 statuses)
- [x] **Manage Companies (`/admin/companies`)**: Add, edit, and deactivate/reactivate companies (`is_active`, preferring deactivation over deletion to preserve history); toggle `is_featured`; upload/replace logos in `company-logos` bucket
- [x] **Manage Jobs (`/admin/jobs`)**: Add, edit, and deactivate/reactivate remote jobs (`is_active`, preferring deactivation over deletion)
- [x] **Applications & Candidates (`/admin/applications` & `/admin/candidates`)**:
  - Search and filter candidates by name, country, skills, experience, or application status
  - View full candidate profile and generate short-lived signed URL to view/download uploaded resume
  - Update application status across the 5 stages (`Submitted`, `Under Review`, `Shortlisted`, `Interviewing`, `Closed`) and require `closure_outcome` (`Selected` / `Not Selected`) when closing
  - View automatic `application_status_history` timeline (who changed status and when)
  - Add/edit private notes in `admin_application_notes` (admin-only table, inaccessible to candidates)
  - Export filtered candidate/application records to CSV (client-side CSV generation, zero extra packages)

**Verification:** Admin can perform full CRUD on companies/jobs, upload logos, review resumes, update statuses, save private notes, and download a valid CSV export.

---

## Phase 5: Polish, Verification & Vercel Deployment
**Goal:** Finalize UX polish, verify all flows end-to-end, and deploy to Vercel.

- [x] Add subtle Framer Motion page/card transitions (respecting reduced motion via `MotionConfig reducedMotion="user"`)
- [x] Audit empty states, loading skeletons, and error handling across all routes
- [x] Verify mobile responsiveness on all public, candidate, and admin views
- [x] Run production build (`npm run build`) and fix any warnings/errors (added route-level `React.lazy` + `manualChunks`, zero build warnings)
- [ ] Deploy to Vercel with `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` configured (prepared in `DEPLOYMENT_GUIDE.md`; awaiting user approval & live Supabase `.env.local`)
