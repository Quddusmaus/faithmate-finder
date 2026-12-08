-- Pre-launch notice for every new account, with a record of who got it.
--
-- Until the app officially launches, every member must receive the
-- "A note from the Uniting Hearts team" email (the app hasn't launched,
-- profiles aren't verified, use care with anyone you meet). It was sent by
-- hand in October 2026 to the members at the time; the automatic version for
-- later sign-ups was never built, so people who joined afterwards never got it.
--
-- This migration:
--   1. adds public.prelaunch_notices, one row per member per notice version,
--      written by the send-prelaunch-notice edge function after Resend accepts
--      the email. It is the record of who was told, and when.
--   2. sends the notice on every new account (auth.users INSERT), so people
--      who never finish their profile get it too.
--   3. stops the old profile-based welcome email, so new members get one email
--      (the notice) instead of two.
--
-- Like the other email triggers, the project URL is hardcoded to production.
-- On another project (the E2E one) the call is rejected for a wrong secret,
-- so nothing is sent from there.

CREATE TABLE IF NOT EXISTS public.prelaunch_notices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  email text NOT NULL,
  notice_version text NOT NULL,
  sent_at timestamptz NOT NULL DEFAULT now(),
  resend_id text,
  UNIQUE (user_id, notice_version)
);

COMMENT ON TABLE public.prelaunch_notices IS
  'Record of the pre-launch notice email sent to each member (written by the send-prelaunch-notice edge function). Kept as proof of notice.';

-- Only the service role (the edge function) and admins in the SQL editor use
-- this table. No member can read or change it.
ALTER TABLE public.prelaunch_notices ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.prelaunch_notices FROM anon, authenticated;

CREATE OR REPLACE FUNCTION public.send_prelaunch_notice()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  supabase_url text := 'https://nyhlwamvqjmaxpmqxzah.supabase.co';
  internal_secret text;
BEGIN
  BEGIN
    internal_secret := public.get_internal_webhook_secret();
  EXCEPTION WHEN OTHERS THEN
    internal_secret := NULL;
  END;

  -- Never block sign-up: any failure here is logged as a warning only.
  BEGIN
    PERFORM net.http_post(
      url := supabase_url || '/functions/v1/send-prelaunch-notice',
      body := jsonb_build_object('user_id', NEW.id),
      headers := jsonb_build_object(
        'Content-Type', 'application/json',
        'x-internal-secret', COALESCE(internal_secret, '')
      )
    );
  EXCEPTION WHEN OTHERS THEN
    RAISE WARNING 'Failed to send pre-launch notice: %', SQLERRM;
  END;

  RETURN NEW;
END;
$function$;

DROP TRIGGER IF EXISTS on_auth_user_prelaunch_notice ON auth.users;
CREATE TRIGGER on_auth_user_prelaunch_notice
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.send_prelaunch_notice();

-- One email per new member: the notice replaces the profile welcome email
-- until launch. The send_welcome_email() function is kept so the welcome
-- email can be switched back on after launch.
DROP TRIGGER IF EXISTS on_new_profile_welcome ON public.profiles;
