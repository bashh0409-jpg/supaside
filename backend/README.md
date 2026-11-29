# Backend

This folder contains server-only behavior:

- `http/` contains the implementations for Next.js route handlers.
- `email/` contains server-side email delivery.
- `supabase/` contains server-side Supabase client helpers.

The account data export uses the `public.export_account_data` RPC defined in
`../supabase/migrations/20261129110000_account_export_rpc.sql`. Apply database
migrations before deploying the export endpoint.

Expose a handler through a minimal file in `app/api/` or `app/auth/` so URLs
remain owned by the Next.js router. Database schema and migrations live in the
root `supabase/` directory. Never import backend modules from `frontend/`.
