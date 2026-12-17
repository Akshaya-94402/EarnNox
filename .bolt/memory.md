# Project memory

## Product intent & audience

- **EarnNox** — full-stack freelance/micro-job marketplace connecting students (workers) with clients (hirers), India-focused, may be used by minors (<18).
- Three roles: student, client, admin. Students browse jobs, apply, submit work, track earnings/payments. Clients post jobs (admin-moderated before live), approve work, record payments. Admin moderates jobs, verifies clients, configures plan prices, handles complaints/reports.
- 5-day free trial on signup with expiry notification and visible dates; Premium Membership page shown after trial. Plans (monthly/yearly) with admin-configurable prices — never invent prices. Premium optional: no auto-charge, explicit consent, easy cancellation, never block access to earned money or completed job records, never guarantee jobs/earnings.
- Safety/legal: age verification, guardian consent for minors, minors restricted to safe remote creative/educational tasks (no local/in-person jobs for minors, enforced at DB level), moderation, report/block, Indian data-protection compliance; legal review required before public launch.

## Brand personality & voice

- Professional, trustworthy, opportunity-focused SaaS tone; brand name "EarnNox".
- Original SVG logo set in `public/assets/logo/` (`earnnox-logo.svg` horizontal, `earnnox-icon.svg`, `favicon.svg`); navy blue + purple with subtle green accent; used consistently across header, auth pages, dashboards, footer.

## Visual design & UX direction

- Modern SaaS-style clean UI, professional typography, consistent palette, attractive job cards, category icons (Lucide React).
- Hero: "Turn Your Skills Into Opportunities." with Explore Jobs / Join as a Student / Hire Talent CTAs; homepage sections include categories, how-it-works, featured jobs, benefits, trial, premium, testimonials (marked sample until genuine), FAQs, footer.
- UX patterns: search/filter, clear CTAs, accessible contrast, loading indicators, empty states, success/error notifications; avoid heavy animation and clutter.
- Responsive mobile-first throughout: navbar collapses to a menu on phones, dashboard stat cards stack, job grids reflow 1→3 columns across breakpoints.

## Decisions, constraints & rationale

- Stack: React + Vite + Tailwind + React Router + Lucide icons; backend is Supabase (managed PostgreSQL + email/password auth + RLS + triggers) instead of Express/Prisma/bcrypt-JWT — chosen for security and simplicity.
- 17-table schema: profiles, student/client profiles, job_categories, jobs, applications (9-status workflow), work_submissions, payments, transactions, subscription_plans, user_subscriptions, notifications (trigger-created), complaints, job_reports, reviews, admin audit log, plus auth accounts.
- Safety enforced in database (RLS + guards), not just UI: no self-promotion to admin, no self-extended trial/premium, local jobs blocked for minors.
- All 58 individual services seeded under the 4 top categories (18 Creative, 10 Local, 12 Educational, 18 Additional Remote); every local service marked 18+ at DB level; Categories page shows services as tags with 18+ badges and links to filtered job browse.
- Dedicated "Report a Job" page built (footer link works): logged-in users pick job, reason (asking for money, fake job, phishing, academic cheating, etc.), details; reports flow to admin dashboard for close/dismiss.
- Portfolio items are URLs (no file storage yet); payments via Razorpay prepared but only admin-activated until keys configured; image storage (Cloudinary) deferred.
- Full 27-page spec implemented (public, auth, student/client/admin dashboards, legal/safety); role-aware login redirects; typecheck and production build both pass.
- Env vars for all secrets; no secrets in frontend/repo; no fake data simulating real payments/transactions. Admin account uses secure credential storage — never put admin passwords in chat or memory; instruct user to change defaults.

## Open questions & assumptions

- Razorpay test-mode checkout integration timing and admin authorization to enable payments.
- Whether portfolio file uploads (Cloudinary or similar) and email/phone verification are wanted next.
- Final subscription pricing pending admin configuration; genuine testimonials to replace sample content.
- Legal/compliance review (Indian law, minors) needed before public launch.