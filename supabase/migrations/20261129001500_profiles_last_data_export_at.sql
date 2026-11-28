ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS last_data_export_at timestamptz;
