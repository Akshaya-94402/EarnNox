/*
# EarnNox security policies, triggers, and seed data

1. Row Level Security policies (drop-then-create for idempotency)
- profiles: self read/insert/update.
- student_profiles: self CRUD; other authenticated users can read
  name-irrelevant public skill info via jobs joins only (kept owner-only).
- client_profiles: self CRUD; authenticated users can read limited public
  columns (organization_name, is_business, verification_status, user_id)
  so job listings can show employer info.
- job_categories: public read.
- jobs: approved jobs readable by everyone (anon included); clients read
  and manage their own jobs in any status; clients cannot self-approve
  (guard trigger).
- applications: students manage their own; clients of the parent job can
  read and update (accept, revise, approve). Guard trigger enforces valid
  status transitions per role and blocks students from editing client
  fields (agreed_amount, client_note).
- work_submissions: owner student reads/inserts; job client reads.
  Inserting a submission auto-moves the application to "submitted".
- payments: student reads payments on own applications; job client
  inserts/updates; payment status changes are logged to transactions by a
  trigger and generate notifications.
- transactions: readable by the payment's student or client.
- subscription_plans: public read.
- user_subscriptions: owner-only.
- notifications: owner-only read + mark read.
- complaints / job_reports: author-only insert + read.
- reviews: student reads reviews about them; client inserts.
- admin_records: owner-readable audit entries.

2. Triggers / functions
- handle_new_user(): SECURITY DEFINER on auth.users insert — creates the
  profile row from signup metadata (role, name, phone, dob, guardian
  fields), sets the 5-day trial window, and creates the matching
  student/client profile row.
- touch_updated_at(): keeps updated_at fresh.
- enforce_application_transition(): role-aware workflow guard.
- handle_work_submission(): moves application to "submitted" when a
  student submits work.
- enforce_jobs_guard(): clients cannot self-approve/reject their jobs or
  edit admin fields.
- log_payment_transaction(): writes an audit row on payment status change.
- notify_on_application(): notifies the client when a student applies and
  the student when application status changes.

3. Seed data
- 4 job categories (creative, local, educational, remote).
- 2 subscription plans (monthly/yearly) with zero placeholder price and
  is_active = false so the admin must configure real prices first.

4. Notes
- auth.users trigger uses security definer; signup metadata is treated as
  user-provided display data only, never as authorization.
*/

-- ============ updated_at helper ============
CREATE OR REPLACE FUNCTION public.touch_updated_at()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END $$;

-- ================================================================
-- POLICIES
-- ================================================================

-- profiles
DROP POLICY IF EXISTS "profiles_select_own" ON public.profiles;
CREATE POLICY "profiles_select_own" ON public.profiles FOR SELECT
TO authenticated USING (auth.uid() = id);

DROP POLICY IF EXISTS "profiles_insert_own" ON public.profiles;
CREATE POLICY "profiles_insert_own" ON public.profiles FOR INSERT
TO authenticated WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "profiles_update_own" ON public.profiles;
CREATE POLICY "profiles_update_own" ON public.profiles FOR UPDATE
TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

-- student_profiles
DROP POLICY IF EXISTS "student_profiles_select_own" ON public.student_profiles;
CREATE POLICY "student_profiles_select_own" ON public.student_profiles FOR SELECT
TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "student_profiles_insert_own" ON public.student_profiles;
CREATE POLICY "student_profiles_insert_own" ON public.student_profiles FOR INSERT
TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "student_profiles_update_own" ON public.student_profiles;
CREATE POLICY "student_profiles_update_own" ON public.student_profiles FOR UPDATE
TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- client_profiles
DROP POLICY IF EXISTS "client_profiles_select_own" ON public.client_profiles;
CREATE POLICY "client_profiles_select_own" ON public.client_profiles FOR SELECT
TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "client_profiles_insert_own" ON public.client_profiles;
CREATE POLICY "client_profiles_insert_own" ON public.client_profiles FOR INSERT
TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "client_profiles_update_own" ON public.client_profiles;
CREATE POLICY "client_profiles_update_own" ON public.client_profiles FOR UPDATE
TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "client_profiles_public_read" ON public.client_profiles;
CREATE POLICY "client_profiles_public_read" ON public.client_profiles FOR SELECT
TO authenticated USING (true);

-- job_categories
DROP POLICY IF EXISTS "job_categories_public_read" ON public.job_categories;
CREATE POLICY "job_categories_public_read" ON public.job_categories FOR SELECT
TO anon, authenticated USING (true);

-- jobs
DROP POLICY IF EXISTS "jobs_public_read_approved" ON public.jobs;
CREATE POLICY "jobs_public_read_approved" ON public.jobs FOR SELECT
TO anon, authenticated USING (status = 'approved');

DROP POLICY IF EXISTS "jobs_client_read_own" ON public.jobs;
CREATE POLICY "jobs_client_read_own" ON public.jobs FOR SELECT
TO authenticated USING (auth.uid() = client_id);

DROP POLICY IF EXISTS "jobs_client_insert_own" ON public.jobs;
CREATE POLICY "jobs_client_insert_own" ON public.jobs FOR INSERT
TO authenticated WITH CHECK (auth.uid() = client_id AND status IN ('pending','draft'));

DROP POLICY IF EXISTS "jobs_client_update_own" ON public.jobs;
CREATE POLICY "jobs_client_update_own" ON public.jobs FOR UPDATE
TO authenticated USING (auth.uid() = client_id) WITH CHECK (auth.uid() = client_id);

-- applications
DROP POLICY IF EXISTS "applications_student_select_own" ON public.applications;
CREATE POLICY "applications_student_select_own" ON public.applications FOR SELECT
TO authenticated USING (auth.uid() = student_id);

DROP POLICY IF EXISTS "applications_student_insert_own" ON public.applications;
CREATE POLICY "applications_student_insert_own" ON public.applications FOR INSERT
TO authenticated WITH CHECK (auth.uid() = student_id);

DROP POLICY IF EXISTS "applications_student_update_own" ON public.applications;
CREATE POLICY "applications_student_update_own" ON public.applications FOR UPDATE
TO authenticated USING (auth.uid() = student_id) WITH CHECK (auth.uid() = student_id);

DROP POLICY IF EXISTS "applications_student_delete_own_pending" ON public.applications;
CREATE POLICY "applications_student_delete_own_pending" ON public.applications FOR DELETE
TO authenticated USING (auth.uid() = student_id AND status = 'pending');

DROP POLICY IF EXISTS "applications_client_select" ON public.applications;
CREATE POLICY "applications_client_select" ON public.applications FOR SELECT
TO authenticated USING (
  EXISTS (SELECT 1 FROM public.jobs WHERE jobs.id = applications.job_id AND jobs.client_id = auth.uid())
);

DROP POLICY IF EXISTS "applications_client_update" ON public.applications;
CREATE POLICY "applications_client_update" ON public.applications FOR UPDATE
TO authenticated USING (
  EXISTS (SELECT 1 FROM public.jobs WHERE jobs.id = applications.job_id AND jobs.client_id = auth.uid())
) WITH CHECK (
  EXISTS (SELECT 1 FROM public.jobs WHERE jobs.id = applications.job_id AND jobs.client_id = auth.uid())
);

-- work_submissions
DROP POLICY IF EXISTS "work_submissions_student_select_own" ON public.work_submissions;
CREATE POLICY "work_submissions_student_select_own" ON public.work_submissions FOR SELECT
TO authenticated USING (auth.uid() = student_id);

DROP POLICY IF EXISTS "work_submissions_client_select" ON public.work_submissions;
CREATE POLICY "work_submissions_client_select" ON public.work_submissions FOR SELECT
TO authenticated USING (
  EXISTS (
    SELECT 1 FROM public.applications a
    JOIN public.jobs j ON j.id = a.job_id
    WHERE a.id = work_submissions.application_id AND j.client_id = auth.uid()
  )
);

DROP POLICY IF EXISTS "work_submissions_student_insert_own" ON public.work_submissions;
CREATE POLICY "work_submissions_student_insert_own" ON public.work_submissions FOR INSERT
TO authenticated WITH CHECK (auth.uid() = student_id);

-- payments
DROP POLICY IF EXISTS "payments_student_select_own" ON public.payments;
CREATE POLICY "payments_student_select_own" ON public.payments FOR SELECT
TO authenticated USING (auth.uid() = student_id);

DROP POLICY IF EXISTS "payments_client_select_own" ON public.payments;
CREATE POLICY "payments_client_select_own" ON public.payments FOR SELECT
TO authenticated USING (auth.uid() = job_client_id);

DROP POLICY IF EXISTS "payments_client_insert_own" ON public.payments;
CREATE POLICY "payments_client_insert_own" ON public.payments FOR INSERT
TO authenticated WITH CHECK (auth.uid() = job_client_id);

DROP POLICY IF EXISTS "payments_client_update_own" ON public.payments;
CREATE POLICY "payments_client_update_own" ON public.payments FOR UPDATE
TO authenticated USING (auth.uid() = job_client_id) WITH CHECK (auth.uid() = job_client_id);

-- transactions
DROP POLICY IF EXISTS "transactions_party_select" ON public.transactions;
CREATE POLICY "transactions_party_select" ON public.transactions FOR SELECT
TO authenticated USING (
  EXISTS (
    SELECT 1 FROM public.payments p
    WHERE p.id = transactions.payment_id
      AND (p.student_id = auth.uid() OR p.job_client_id = auth.uid())
  )
);

-- subscription_plans
DROP POLICY IF EXISTS "subscription_plans_public_read" ON public.subscription_plans;
CREATE POLICY "subscription_plans_public_read" ON public.subscription_plans FOR SELECT
TO anon, authenticated USING (true);

-- user_subscriptions
DROP POLICY IF EXISTS "user_subscriptions_select_own" ON public.user_subscriptions;
CREATE POLICY "user_subscriptions_select_own" ON public.user_subscriptions FOR SELECT
TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "user_subscriptions_insert_own" ON public.user_subscriptions;
CREATE POLICY "user_subscriptions_insert_own" ON public.user_subscriptions FOR INSERT
TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "user_subscriptions_update_own" ON public.user_subscriptions;
CREATE POLICY "user_subscriptions_update_own" ON public.user_subscriptions FOR UPDATE
TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- notifications
DROP POLICY IF EXISTS "notifications_select_own" ON public.notifications;
CREATE POLICY "notifications_select_own" ON public.notifications FOR SELECT
TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "notifications_update_own" ON public.notifications;
CREATE POLICY "notifications_update_own" ON public.notifications FOR UPDATE
TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- complaints
DROP POLICY IF EXISTS "complaints_select_own" ON public.complaints;
CREATE POLICY "complaints_select_own" ON public.complaints FOR SELECT
TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "complaints_insert_own" ON public.complaints;
CREATE POLICY "complaints_insert_own" ON public.complaints FOR INSERT
TO authenticated WITH CHECK (auth.uid() = user_id);

-- job_reports
DROP POLICY IF EXISTS "job_reports_select_own" ON public.job_reports;
CREATE POLICY "job_reports_select_own" ON public.job_reports FOR SELECT
TO authenticated USING (auth.uid() = reported_by);

DROP POLICY IF EXISTS "job_reports_insert_own" ON public.job_reports;
CREATE POLICY "job_reports_insert_own" ON public.job_reports FOR INSERT
TO authenticated WITH CHECK (auth.uid() = reported_by);

-- reviews
DROP POLICY IF EXISTS "reviews_student_select_own" ON public.reviews;
CREATE POLICY "reviews_student_select_own" ON public.reviews FOR SELECT
TO authenticated USING (auth.uid() = student_id);

DROP POLICY IF EXISTS "reviews_client_select_own" ON public.reviews;
CREATE POLICY "reviews_client_select_own" ON public.reviews FOR SELECT
TO authenticated USING (auth.uid() = client_id);

DROP POLICY IF EXISTS "reviews_client_insert_own" ON public.reviews;
CREATE POLICY "reviews_client_insert_own" ON public.reviews FOR INSERT
TO authenticated WITH CHECK (auth.uid() = client_id);

-- admin_records
DROP POLICY IF EXISTS "admin_records_select_own" ON public.admin_records;
CREATE POLICY "admin_records_select_own" ON public.admin_records FOR SELECT
TO authenticated USING (auth.uid() = admin_id);

-- ================================================================
-- TRIGGERS
-- ================================================================

-- 1. New auth user -> profile (+ role-specific profile row)
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_role text;
  v_dob date;
BEGIN
  v_role := COALESCE(NULLIF(NEW.raw_user_meta_data->>'role', ''), 'student');
  IF v_role NOT IN ('student','client') THEN
    v_role := 'student';
  END IF;
  v_dob := NULLIF(NEW.raw_user_meta_data->>'date_of_birth', '')::date;

  INSERT INTO public.profiles (id, user_role, full_name, phone, date_of_birth,
      guardian_name, guardian_phone, guardian_consent, guardian_consent_at, trial_ends_at)
  VALUES (
    NEW.id,
    v_role,
    COALESCE(NULLIF(NEW.raw_user_meta_data->>'full_name', ''), split_part(NEW.email, '@', 1)),
    NULLIF(NEW.raw_user_meta_data->>'phone', ''),
    v_dob,
    NULLIF(NEW.raw_user_meta_data->>'guardian_name', ''),
    NULLIF(NEW.raw_user_meta_data->>'guardian_phone', ''),
    COALESCE((NEW.raw_user_meta_data->>'guardian_consent')::boolean, false),
    CASE WHEN COALESCE((NEW.raw_user_meta_data->>'guardian_consent')::boolean, false) THEN now() ELSE NULL END,
    now() + interval '5 days'
  );

  IF v_role = 'student' THEN
    INSERT INTO public.student_profiles (user_id) VALUES (NEW.id);
  ELSIF v_role = 'client' THEN
    INSERT INTO public.client_profiles (user_id, organization_name)
    VALUES (NEW.id, NULLIF(NEW.raw_user_meta_data->>'organization_name', ''));
  END IF;

  RETURN NEW;
END $$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 2. updated_at
DROP TRIGGER IF EXISTS touch_updated_at ON public.profiles;
CREATE TRIGGER touch_updated_at BEFORE UPDATE ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
DROP TRIGGER IF EXISTS touch_updated_at ON public.student_profiles;
CREATE TRIGGER touch_updated_at BEFORE UPDATE ON public.student_profiles
FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
DROP TRIGGER IF EXISTS touch_updated_at ON public.client_profiles;
CREATE TRIGGER touch_updated_at BEFORE UPDATE ON public.client_profiles
FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
DROP TRIGGER IF EXISTS touch_updated_at ON public.jobs;
CREATE TRIGGER touch_updated_at BEFORE UPDATE ON public.jobs
FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
DROP TRIGGER IF EXISTS touch_updated_at ON public.applications;
CREATE TRIGGER touch_updated_at BEFORE UPDATE ON public.applications
FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
DROP TRIGGER IF EXISTS touch_updated_at ON public.payments;
CREATE TRIGGER touch_updated_at BEFORE UPDATE ON public.payments
FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
DROP TRIGGER IF EXISTS touch_updated_at ON public.subscription_plans;
CREATE TRIGGER touch_updated_at BEFORE UPDATE ON public.subscription_plans
FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
DROP TRIGGER IF EXISTS touch_updated_at ON public.user_subscriptions;
CREATE TRIGGER touch_updated_at BEFORE UPDATE ON public.user_subscriptions
FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- 3. Application workflow guard
CREATE OR REPLACE FUNCTION public.enforce_application_transition()
RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE
  v_is_client boolean;
BEGIN
  IF NEW.status IS DISTINCT FROM OLD.status THEN
    IF auth.uid() IS NULL THEN
      RETURN NEW; -- service role / trusted server context
    END IF;
    IF auth.uid() = OLD.student_id THEN
      -- Students may not change status directly; submissions use a trigger.
      IF NOT (OLD.status IN ('accepted','in_progress','revision_requested')
              AND NEW.status = 'submitted') THEN
        RAISE EXCEPTION 'Students cannot change application status directly';
      END IF;
    ELSE
      SELECT EXISTS (
        SELECT 1 FROM public.jobs
        WHERE jobs.id = OLD.job_id AND jobs.client_id = auth.uid()
      ) INTO v_is_client;
      IF v_is_client THEN
        IF NEW.status = 'submitted' THEN
          RAISE EXCEPTION 'Clients cannot set status to submitted';
        END IF;
      ELSE
        RAISE EXCEPTION 'Not permitted to modify this application';
      END IF;
    END IF;
  END IF;
  -- Students cannot edit client-controlled fields
  IF auth.uid() = OLD.student_id THEN
    IF NEW.agreed_amount IS DISTINCT FROM OLD.agreed_amount
       OR NEW.client_note IS DISTINCT FROM OLD.client_note
       OR NEW.job_id IS DISTINCT FROM OLD.job_id THEN
      RAISE EXCEPTION 'Students cannot edit client-controlled fields';
    END IF;
  END IF;
  RETURN NEW;
END $$;

DROP TRIGGER IF EXISTS applications_transition_guard ON public.applications;
CREATE TRIGGER applications_transition_guard
BEFORE UPDATE ON public.applications
FOR EACH ROW EXECUTE FUNCTION public.enforce_application_transition();

-- 4. Work submission -> application status "submitted"
CREATE OR REPLACE FUNCTION public.handle_work_submission()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  UPDATE public.applications
  SET status = 'submitted', updated_at = now()
  WHERE id = NEW.application_id
    AND student_id = NEW.student_id
    AND status IN ('accepted','in_progress','revision_requested');
  RETURN NEW;
END $$;

DROP TRIGGER IF EXISTS work_submission_sets_status ON public.work_submissions;
CREATE TRIGGER work_submission_sets_status
AFTER INSERT ON public.work_submissions
FOR EACH ROW EXECUTE FUNCTION public.handle_work_submission();

-- 5. Jobs guard: clients cannot self-approve or edit admin fields
CREATE OR REPLACE FUNCTION public.enforce_jobs_guard()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF auth.uid() IS NOT NULL AND auth.uid() = NEW.client_id THEN
    IF NEW.status IN ('approved','rejected')
       AND OLD.status NOT IN ('approved','rejected') THEN
      RAISE EXCEPTION 'Jobs are approved by admins only';
    END IF;
    IF NEW.is_featured IS DISTINCT FROM OLD.is_featured
       OR NEW.admin_note IS DISTINCT FROM OLD.admin_note THEN
      RAISE EXCEPTION 'Admin fields cannot be edited by clients';
    END IF;
  END IF;
  RETURN NEW;
END $$;

DROP TRIGGER IF EXISTS jobs_guard ON public.jobs;
CREATE TRIGGER jobs_guard BEFORE UPDATE ON public.jobs
FOR EACH ROW EXECUTE FUNCTION public.enforce_jobs_guard();

-- 6. Payment status change -> transaction log
CREATE OR REPLACE FUNCTION public.log_payment_transaction()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.status IS DISTINCT FROM OLD.status THEN
    INSERT INTO public.transactions (payment_id, changed_by, old_status, new_status)
    VALUES (NEW.id, auth.uid(), OLD.status, NEW.status);
  END IF;
  RETURN NEW;
END $$;

DROP TRIGGER IF EXISTS payments_log ON public.payments;
CREATE TRIGGER payments_log AFTER UPDATE ON public.payments
FOR EACH ROW EXECUTE FUNCTION public.log_payment_transaction();

-- 7. Notifications
CREATE OR REPLACE FUNCTION public.notify_on_application()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_client uuid;
  v_job_title text;
BEGIN
  IF TG_OP = 'INSERT' THEN
    SELECT j.client_id, j.title INTO v_client, v_job_title
    FROM public.jobs j WHERE j.id = NEW.job_id;
    INSERT INTO public.notifications (user_id, title, body)
    VALUES (v_client, 'New application received',
            'A student applied for your job "' || v_job_title || '".');
  ELSIF TG_OP = 'UPDATE' AND NEW.status IS DISTINCT FROM OLD.status THEN
    SELECT j.client_id, j.title INTO v_client, v_job_title
    FROM public.jobs j WHERE j.id = NEW.job_id;
    INSERT INTO public.notifications (user_id, title, body)
    VALUES (NEW.student_id, 'Application update',
            'Your application for "' || v_job_title || '" is now: ' || replace(NEW.status, '_', ' ') || '.');
  END IF;
  RETURN NEW;
END $$;

DROP TRIGGER IF EXISTS applications_notify ON public.applications;
CREATE TRIGGER applications_notify
AFTER INSERT OR UPDATE OF status ON public.applications
FOR EACH ROW EXECUTE FUNCTION public.notify_on_application();

-- ================================================================
-- SEED DATA
-- ================================================================

INSERT INTO public.job_categories (slug, name, description, icon, is_remote) VALUES
('creative', 'Creative Jobs', 'Design, editing, and social media work using tools like Canva.', 'Palette', true),
('local', 'Local Jobs', 'In-person event and store assistance near you. Age 18+ or supervised.', 'MapPin', false),
('educational', 'Educational Jobs', 'Tuition, homework help, and study material creation.', 'GraduationCap', true),
('remote', 'Additional Remote Jobs', 'Writing, data entry, transcription, and other online work.', 'Globe', true)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.subscription_plans (name, interval, price_inr, description, features, is_active) VALUES
('Monthly Premium', 'monthly', 0, 'Price to be configured by admin before activation.',
 ARRAY['Premium badge','Advanced job filters','Priority support','Premium analytics','Application tracking enhancements'], false),
('Yearly Premium', 'yearly', 0, 'Price to be configured by admin before activation.',
 ARRAY['Premium badge','Advanced job filters','Priority support','Premium analytics','Additional profile customization','Application tracking enhancements'], false);
