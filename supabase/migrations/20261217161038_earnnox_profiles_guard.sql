/*
# Profiles guard trigger: block self-escalation of protected fields

1. Changes
- Adds BEFORE UPDATE trigger on public.profiles.
- When the updater is the row owner (auth.uid() = id), the following
  columns may not be changed: user_role, is_premium, premium_expires_at,
  trial_ends_at. These fields are managed by the platform (triggers and
  admin/service actions only).
- Service-role updates (auth.uid() IS NULL) remain fully allowed.
- Admins updating their own row are also blocked from changing their own
  role (defense in depth).

2. Security
- Prevents privilege escalation (a student promoting themselves to admin)
  and trial/premium self-extension through the Data API.

3. Notes
- Idempotent (drop-then-create). No data changes.
*/

CREATE OR REPLACE FUNCTION public.enforce_profile_guard()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF auth.uid() IS NOT NULL AND auth.uid() = NEW.id THEN
    IF NEW.user_role IS DISTINCT FROM OLD.user_role
       OR NEW.is_premium IS DISTINCT FROM OLD.is_premium
       OR NEW.premium_expires_at IS DISTINCT FROM OLD.premium_expires_at
       OR NEW.trial_ends_at IS DISTINCT FROM OLD.trial_ends_at THEN
      RAISE EXCEPTION 'Protected profile fields cannot be changed by the account owner';
    END IF;
  END IF;
  RETURN NEW;
END $$;

DROP TRIGGER IF EXISTS profiles_guard ON public.profiles;
CREATE TRIGGER profiles_guard
BEFORE UPDATE ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.enforce_profile_guard();
