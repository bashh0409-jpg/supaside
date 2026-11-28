ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS email_returns_refunds boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS email_back_in_stock boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS email_new_product_announcements boolean NOT NULL DEFAULT false;

GRANT INSERT (
  email_returns_refunds,
  email_back_in_stock,
  email_new_product_announcements
) ON TABLE public.profiles TO authenticated;
GRANT UPDATE (
  email_returns_refunds,
  email_back_in_stock,
  email_new_product_announcements
) ON TABLE public.profiles TO authenticated;
