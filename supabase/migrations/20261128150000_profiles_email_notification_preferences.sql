ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS email_promotions boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS email_security_alerts boolean NOT NULL DEFAULT true;

GRANT INSERT (email_promotions, email_security_alerts)
  ON TABLE public.profiles TO authenticated;
GRANT UPDATE (email_promotions, email_security_alerts)
  ON TABLE public.profiles TO authenticated;
