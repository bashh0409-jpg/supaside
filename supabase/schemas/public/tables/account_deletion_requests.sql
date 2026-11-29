CREATE TABLE public.account_deletion_requests (
  user_id uuid NOT NULL,
  token_hash text NOT NULL,
  request_ip inet,
  expires_at timestamp with time zone NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT account_deletion_requests_pkey PRIMARY KEY (token_hash),
  CONSTRAINT account_deletion_requests_user_id_fkey
    FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE
);

CREATE INDEX account_deletion_requests_user_id_idx
  ON public.account_deletion_requests USING btree (user_id);

ALTER TABLE public.account_deletion_requests ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.account_deletion_requests
  FROM PUBLIC, anon, authenticated;
GRANT ALL ON TABLE public.account_deletion_requests TO service_role;
