# RemoteBridge — Project Status

**Last Updated:** 2026-12-06  
**Current Phase:** Phase 5 Complete (Polish, Verification & Deployment Preparation)  
**Build Status:** Production build verified with zero warnings (`vite build` passing; 2086 modules transformed; all chunks < 300 kB)

---

## 1. Locked-In Product & Architecture Decisions

| Decision Area | Choice |
| :--- | :--- |
| **Platform Name** | RemoteBridge |
| **Scope** | Curated remote job discovery platform showcasing ~10–20 companies |
| **Tech Stack** | React + Vite (JavaScript), Tailwind CSS, Framer Motion, React Router, Supabase (PostgreSQL, Auth, Storage), Vercel |
| **Visual Aesthetic** | Clean light-mode editorial/SaaS (white/slate surfaces, deep indigo/blue accent, high-contrast typography) |
| **Design Inspiration** | Original UI inspired by the filtering UX of `joinkeywork.com` and `annotation.academy/jobs` (no copied branding, content, or exact layouts) |
| **Public Access Rule** | Anyone can browse companies and jobs without logging in; login is required only to **Save a Job** or **Express Interest** |
| **Admin Auth** | Same Supabase Auth login page; `role = 'admin'` in `profiles` table unlocks `/admin` (protected by column-level `UPDATE` grants and RLS; assigned via trusted SQL Editor) |
| **Express Interest Flow** | Auto-fills from Candidate Profile (name, country, skills, resume) + optional short note, with inline PDF/DOCX resume upload if missing |
| **Application Statuses** | 5 stages: `Submitted` → `Under Review` → `Shortlisted` → `Interviewing` → `Closed` (with `closure_outcome`: `Selected` / `Not Selected`, plus `application_status_history` audit log) |
| **Admin Notes & History** | Private notes stored in separate admin-only `admin_application_notes` table; companies/jobs use `is_active` deactivation + `ON DELETE RESTRICT` to preserve application history |
| **Setup Starting Point** | Starting fresh (includes Supabase project, Storage buckets, and Vercel setup) |

---

## 2. Strict Exclusions (Out of Scope)

- No referral links, referral tracking, or external referral redirects
- No automated job applications
- No email automation, Resend, or SMTP
- No automated messaging
- No paid third-party APIs or unnecessary npm packages

---

## 3. Free-Model Engineering Constraints

- Keep implementation tasks small and incremental.
- Avoid unnecessary packages and subagents.
- Never regenerate existing working code.
- Prefer simple, direct solutions without overengineering.

---

## 4. Milestone Checklist

- [x] Requirements & Q&A completed
- [x] Planning documents created (`PROJECT_STATUS.md`, `DEVELOPMENT_ROADMAP.md`, `DATABASE_PLAN.md`)
- [x] Final database & security review completed
- [x] User approval of the plan
- [x] Phase 0: Project & Supabase Setup (local workspace & migration SQL ready; run SQL + add `.env.local` in Supabase)
- [x] Phase 1: Core Layout, Auth & Design System
- [x] Phase 2: Public Discovery Experience
- [x] Phase 3: Candidate Portal
- [x] Phase 4: Admin Dashboard
- [x] Phase 5: Polish, Verification & Vercel Deployment Prep (code-split, security-audited, `DEPLOYMENT_GUIDE.md` ready; live E2E test & Vercel deploy pending `.env.local` + user approval)
