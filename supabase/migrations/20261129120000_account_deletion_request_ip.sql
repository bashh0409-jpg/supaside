ALTER TABLE public.account_deletion_requests
  ADD COLUMN IF NOT EXISTS request_ip inet;
