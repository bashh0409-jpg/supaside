This is a [Next.js](https://nextjs.org) storefront with a Supabase backend.

## Project structure

The repository is organised by responsibility so frontend and backend work can
be managed independently without changing the public URLs.

```text
app/       Next.js route entry points only
frontend/  React UI, client-side state, product presentation, browser Supabase client
backend/   Server-only HTTP handlers and email service
shared/    Safe configuration shared by the browser and server
supabase/  Database schema and migrations
```

`app/api/account/route.ts` and `app/auth/callback/route.ts` are deliberately
thin adapters. The account-deletion and auth-callback implementations live in
`backend/http/`, so server behavior is not mixed into UI code. Keep secrets
such as `RESEND_API_KEY` and `SUPABASE_SECRET_KEY` in the backend only.

For day-to-day work:

- Build UI in `frontend/`; use `app/` only when adding or changing a URL.
- Build API behavior in `backend/`, then expose it through a small route
  adapter in `app/api/` or `app/auth/`.
- Change database tables and policies through `supabase/migrations/`.

## Getting Started

First, run the development server:

```bash
npm run dev:frontend
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Supabase authentication

The `/login` and `/signup` routes use the same email form and magic-link flow.
Supabase signs in existing users or creates new accounts automatically. Both
routes also support Google, Apple, and X OAuth 2.0. Add the Supabase project
URL and public key to `.env.local`:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-public-key
RESEND_API_KEY=re_your_server_side_key
SUPABASE_SECRET_KEY=sb_secret_your_server_side_key
```

`NEXT_PUBLIC_SUPABASE_ANON_KEY` is also accepted as a key name. Never use a
Supabase secret or service-role key in a `NEXT_PUBLIC_` variable. Keep
`RESEND_API_KEY` server-side; add it to your deployment's environment variables
as well.

### Profile data

The account form stores names and phone numbers in `public.profiles`; email
preferences for promotions, account/security alerts, returns, restocks, and new
products are stored there too. Order and shipping notifications are always on.
The Shipping tab stores the user's default address in `public.addresses`.
Apply the profile, notification, address-access, and account-deletion
migrations to your Supabase project with `supabase db push` after linking the
project. Account deletion
also requires `SUPABASE_SECRET_KEY` in the server environment. Keep it secret
and never prefix it with `NEXT_PUBLIC_`. Account deletion uses a
three-tap confirmation followed by a one-time email link; apply the account
deletion email confirmation migration before enabling this flow.

### Browser push notifications

Apply the push subscription migration with `supabase db push`. Generate one
VAPID key pair with `npx web-push generate-vapid-keys`, then add the public key
as `NEXT_PUBLIC_VAPID_PUBLIC_KEY` and the private key as `VAPID_PRIVATE_KEY`
in `.env.local` and your deployment environment. Set
`VAPID_SUBJECT=mailto:info@supaside.store`. Keep the private key server-side;
never commit it or use a `NEXT_PUBLIC_` prefix.

Signed-in users can enable or disable browser push notifications from their
profile settings. Push subscriptions are stored server-side and included
in account data exports. The server-side sender is ready for future event
handlers; the current storefront has no checkout or order-status event flow to
send real order updates yet.

Enable the Email, Google, Apple, and X / Twitter (OAuth 2.0) providers under
**Authentication → Sign In / Providers** in Supabase. Configure each OAuth
provider's credentials there. For X, use its OAuth 2.0 client ID and client
secret. Then add
`http://localhost:3000/auth/callback` and your deployed
`https://your-domain/auth/callback` URL to Supabase's allowed redirect URLs.
Use the Supabase OAuth callback URL shown in the provider settings as the
authorized redirect URL in the Google, Apple, and X developer consoles.
Configure email delivery in Supabase for magic links, especially before
production.

The Supabase SSR clients use the SDK's PKCE flow and browser-bound verifier
cookies; do not add a separate OAuth `state` implementation. In **Authentication
→ URL Configuration**, allow only the exact trusted local and deployed
`/auth/callback` URLs (avoid wildcard or arbitrary external redirect entries).
Auth cookies use `SameSite=Lax` and are `Secure` in production; the browser SDK
must be able to access them, so they cannot be `HttpOnly` in this client-side
authentication setup.

### Send auth and welcome emails with Resend

1. Verify `supaside.store` in Resend and configure the DNS records Resend
   provides.
2. In Supabase, open **Authentication → SMTP Settings**, enable custom SMTP,
   and use:
   - Host: `smtp.resend.com`
   - Port: `465`
   - Username: `resend`
   - Password: a Resend API key
   - Sender email: `info@supaside.store`
   - Sender name: `Supaside`
3. In **Authentication → Email Templates**, use
   `supabase/templates/magic_link.html` for the Magic Link template and
   `supabase/templates/confirmation.html` for Confirm signup. Set their
   subjects to match the subjects in `supabase/config.toml`. The config and
   template files also configure local Supabase; update the dashboard templates
   separately for production.
4. Sign-in emails use Supabase's rate-limited magic-link flow. Account-deletion
   confirmation emails are sent by the server through Resend with a
   Supabase-generated, one-use link. The sign-up callback sends a separate
   welcome email after the email link is verified.
5. Add `RESEND_API_KEY` to `.env.local` and your deployment environment. It is
   used only by server-side email senders. Do not commit the actual key.

`orders@supaside.store` can be used as the sender for future order emails; the
store does not yet have an implemented checkout/order-email flow.

## Mux hero video

Set `NEXT_PUBLIC_MUX_PLAYBACK_ID` in `.env.local` to the public playback ID of
your Mux asset. The hero plays that HLS stream; until it is set, it uses
`public/hero.mp4`.

You can start editing the home route in `app/page.tsx` and the UI it composes
in `frontend/`. The page auto-updates as you edit the files.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
