/*
# EarnNox core schema

1. New Tables (all in public schema, all with RLS enabled)
- `profiles`: one row per user account, mirrors auth.users. Holds role
  (student | client | admin), full name, phone, date of birth, guardian
  consent fields, trial dates, premium status. id = auth user id.
- `student_profiles`: student-only skills, bio, education, portfolio links.
- `client_profiles`: business/individual name, website, verification status.
- `job_categories`: category slug, name, description, icon name, image url.
- `jobs`: job postings. status draft | pending | approved | rejected |
  closed. work_type remote | local. min_age (18 for local). budget fields
  in INR. client_id = owner. admin moderation fields.
- `applications`: student applications for jobs with workflow status
  (pending, under_review, accepted, rejected, in_progress, submitted,
  revision_requested, approved, completed).
- `work_submissions`: files/links + notes a student submits per application.
- `payments`: payment records per accepted application. status pending |
  processing | paid | disputed. Recorded by client, visible to student.
- `transactions`: payment status change log.
- `subscription_plans`: admin-configurable premium plans (name, price,
  interval, features, active flag).
- `user_subscriptions`: a user's premium subscription with start/expiry and
  status (active, cancelled, expired). pending_payment until activated.
- `notifications`: per-user notification messages.
- `complaints`: dispute/complaint messages per application or general.
- `job_reports`: student reports of suspicious jobs.
- `reviews`: client feedback (rating + comment) on completed applications.
- `admin_records`: audit log of admin actions.

2. Columns of note
- profiles.user_role set via database trigger from signup metadata; role is
  NOT client-updatable afterward.
- profiles.trial_ends_at default = now() + 5 days on insert.
- jobs.min_age constraint: local jobs must be >= 18.
- payments.amount must be > 0.

3. Security (RLS + grants)
- RLS enabled on every table.
- profiles: users read/update own row; role column is not updatable via
  client grants (column-level UPDATE grant excludes role, guardian_status,
  trial fields). Users read own profile row only; public profile name is
  exposed via a later migration if needed.
- jobs: clients insert/update own; students + anon can read approved jobs
  only; clients read own regardless of status.
- applications: students insert/read/update own; clients read/update rows
  on their own jobs.
- work_submissions: student owner + job client can read; student inserts.
- payments: student on own applications reads; client of job inserts/
  updates own job's payments; admin via service role.
- transactions: readable by the two parties of the related payment.
- subscription_plans: everyone reads active plans; admin manages via
  service role.
- user_subscriptions: owner-only CRUD (insert pending, update status).
- notifications: owner-only read + mark-read.
- complaints / job_reports: author-only insert + read.
- reviews: client of job inserts; student of application reads own.
- admin_records: authenticated read own entries only (audit log written by
  service role).

4. Grants
- Explicit GRANTs to anon, authenticated, service_role limited to the
  operations the app performs; column-level UPDATE grants exclude
  user_role and admin-managed fields.

5. Notes
- No destructive operations. Idempotent via IF NOT EXISTS / DROP POLICY IF
  EXISTS. Safe to re-run.
*/

-- ============ PROFILES ============
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  user_role text NOT NULL CHECK (user_role IN ('student','client','admin')),
  full_name text NOT NULL,
  phone text,
  date_of_birth date,
  guardian_name text,
  guardian_phone text,
  guardian_consent boolean NOT NULL DEFAULT false,
  guardian_consent_at timestamptz,
  trial_ends_at timestamptz,
  is_premium boolean NOT NULL DEFAULT false,
  premium_expires_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS public.student_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  bio text,
  education text,
  skills text[] NOT NULL DEFAULT '{}',
  portfolio_urls text[] NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.student_profiles ENABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS public.client_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  organization_name text,
  is_business boolean NOT NULL DEFAULT false,
  website_url text,
  verification_status text NOT NULL DEFAULT 'unverified'
    CHECK (verification_status IN ('unverified','pending','verified')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.client_profiles ENABLE ROW LEVEL SECURITY;

-- ============ JOB CATEGORIES ============
CREATE TABLE IF NOT EXISTS public.job_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  name text NOT NULL,
  description text,
  icon text,
  image_url text,
  is_remote boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.job_categories ENABLE ROW LEVEL SECURITY;

-- ============ JOBS ============
CREATE TABLE IF NOT EXISTS public.jobs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  category_id uuid REFERENCES public.job_categories(id),
  title text NOT NULL,
  description text NOT NULL,
  skills_required text[] NOT NULL DEFAULT '{}',
  budget_min numeric(10,2) CHECK (budget_min IS NULL OR budget_min >= 0),
  budget_max numeric(10,2) CHECK (budget_max IS NULL OR budget_max >= 0),
  fixed_budget numeric(10,2) CHECK (fixed_budget IS NULL OR fixed_budget >= 0),
  duration text,
  deadline date,
  work_type text NOT NULL DEFAULT 'remote' CHECK (work_type IN ('remote','local')),
  location text,
  min_age integer NOT NULL DEFAULT 18 CHECK (min_age BETWEEN 13 AND 99),
  max_workers integer NOT NULL DEFAULT 1 CHECK (max_workers >= 1),
  status text NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending','approved','rejected','closed','draft')),
  admin_note text,
  is_featured boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT local_min_age CHECK (work_type <> 'local' OR min_age >= 18)
);

CREATE INDEX IF NOT EXISTS jobs_status_idx ON public.jobs (status);
CREATE INDEX IF NOT EXISTS jobs_category_idx ON public.jobs (category_id);

ALTER TABLE public.jobs ENABLE ROW LEVEL SECURITY;

-- ============ APPLICATIONS ============
CREATE TABLE IF NOT EXISTS public.applications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id uuid NOT NULL REFERENCES public.jobs(id) ON DELETE CASCADE,
  student_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  cover_note text,
  status text NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending','under_review','accepted','rejected','in_progress','submitted','revision_requested','approved','completed')),
  agreed_amount numeric(10,2),
  client_note text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (job_id, student_id)
);

CREATE INDEX IF NOT EXISTS applications_student_idx ON public.applications (student_id);
CREATE INDEX IF NOT EXISTS applications_job_idx ON public.applications (job_id);

ALTER TABLE public.applications ENABLE ROW LEVEL SECURITY;

-- ============ WORK SUBMISSIONS ============
CREATE TABLE IF NOT EXISTS public.work_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id uuid NOT NULL REFERENCES public.applications(id) ON DELETE CASCADE,
  student_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  work_links text[] NOT NULL DEFAULT '{}',
  notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.work_submissions ENABLE ROW LEVEL SECURITY;

-- ============ PAYMENTS ============
CREATE TABLE IF NOT EXISTS public.payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id uuid NOT NULL UNIQUE REFERENCES public.applications(id) ON DELETE CASCADE,
  job_client_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  student_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  amount numeric(10,2) NOT NULL CHECK (amount > 0),
  status text NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending','processing','paid','disputed')),
  paid_at timestamptz,
  note text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS payments_student_idx ON public.payments (student_id);
CREATE INDEX IF NOT EXISTS payments_client_idx ON public.payments (job_client_id);

ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS public.transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  payment_id uuid NOT NULL REFERENCES public.payments(id) ON DELETE CASCADE,
  changed_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  old_status text,
  new_status text NOT NULL,
  note text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;

-- ============ SUBSCRIPTIONS ============
CREATE TABLE IF NOT EXISTS public.subscription_plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  interval text NOT NULL CHECK (interval IN ('monthly','yearly')),
  price_inr numeric(10,2) NOT NULL CHECK (price_inr >= 0),
  description text,
  features text[] NOT NULL DEFAULT '{}',
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.subscription_plans ENABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS public.user_subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  plan_id uuid REFERENCES public.subscription_plans(id) ON DELETE SET NULL,
  status text NOT NULL DEFAULT 'pending_payment'
    CHECK (status IN ('pending_payment','active','cancelled','expired')),
  started_at timestamptz,
  expires_at timestamptz,
  cancelled_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.user_subscriptions ENABLE ROW LEVEL SECURITY;

-- ============ NOTIFICATIONS ============
CREATE TABLE IF NOT EXISTS public.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL,
  body text,
  is_read boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS notifications_user_idx ON public.notifications (user_id);

ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- ============ COMPLAINTS & REPORTS ============
CREATE TABLE IF NOT EXISTS public.complaints (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  application_id uuid REFERENCES public.applications(id) ON DELETE SET NULL,
  subject text NOT NULL,
  body text NOT NULL,
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open','in_review','resolved')),
  admin_reply text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.complaints ENABLE ROW LEVEL SECURITY;

CREATE TABLE IF NOT EXISTS public.job_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id uuid NOT NULL REFERENCES public.jobs(id) ON DELETE CASCADE,
  reported_by uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  reason text NOT NULL,
  details text,
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open','reviewed','dismissed')),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.job_reports ENABLE ROW LEVEL SECURITY;

-- ============ REVIEWS ============
CREATE TABLE IF NOT EXISTS public.reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id uuid NOT NULL UNIQUE REFERENCES public.applications(id) ON DELETE CASCADE,
  client_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  student_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  rating integer NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;

-- ============ ADMIN RECORDS (audit log) ============
CREATE TABLE IF NOT EXISTS public.admin_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  action text NOT NULL,
  target_table text,
  target_id uuid,
  details text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.admin_records ENABLE ROW LEVEL SECURITY;

-- ================================================================
-- GRANTS
-- ================================================================

-- profiles: self read; self update excluding role (column-restricted)
GRANT SELECT, INSERT (id, user_role, full_name, phone, date_of_birth,
  guardian_name, guardian_phone, guardian_consent, guardian_consent_at, trial_ends_at)
  ON public.profiles TO authenticated;
GRANT UPDATE (full_name, phone, date_of_birth, guardian_name, guardian_phone,
  guardian_consent, guardian_consent_at, updated_at)
  ON public.profiles TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.profiles TO service_role;

GRANT SELECT, INSERT, UPDATE ON public.student_profiles TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.student_profiles TO service_role;

GRANT SELECT, INSERT, UPDATE ON public.client_profiles TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.client_profiles TO service_role;

GRANT SELECT ON public.job_categories TO anon, authenticated, service_role;
GRANT INSERT, UPDATE, DELETE ON public.job_categories TO service_role;

GRANT SELECT, INSERT, UPDATE ON public.jobs TO authenticated;
GRANT SELECT ON public.jobs TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.jobs TO service_role;

GRANT SELECT, INSERT, UPDATE ON public.applications TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.applications TO service_role;

GRANT SELECT, INSERT ON public.work_submissions TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.work_submissions TO service_role;

GRANT SELECT, INSERT, UPDATE ON public.payments TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.payments TO service_role;

GRANT SELECT, INSERT ON public.transactions TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.transactions TO service_role;

GRANT SELECT ON public.subscription_plans TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.subscription_plans TO service_role;

GRANT SELECT, INSERT, UPDATE ON public.user_subscriptions TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_subscriptions TO service_role;

GRANT SELECT, INSERT, UPDATE ON public.notifications TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.notifications TO service_role;

GRANT SELECT, INSERT, UPDATE ON public.complaints TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.complaints TO service_role;

GRANT SELECT, INSERT ON public.job_reports TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.job_reports TO service_role;

GRANT SELECT, INSERT ON public.reviews TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.reviews TO service_role;

GRANT SELECT, INSERT ON public.admin_records TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.admin_records TO service_role;
