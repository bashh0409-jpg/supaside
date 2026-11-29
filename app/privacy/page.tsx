import type { Metadata } from "next";
import Link from "next/link";
import LegalPageLayout, {
  legalHeadingClass,
  legalParagraphClass,
  legalSectionClass,
} from "@/frontend/components/LegalPageLayout";

export const metadata: Metadata = {
  title: "Privacy Policy | Supaside",
  description: "Learn how Supaside handles account and cart information.",
};

export default function PrivacyPage() {
  return (
    <LegalPageLayout
      navigation={
        <>
          <Link
            href="/"
            className="border border-dashed p-1 text-sm font-semibold"
          >
            Supaside
          </Link>
          <Link
            href="/terms"
            className="border border-dashed p-1 text-sm font-semibold"
          >
            Terms
          </Link>
        </>
      }
    >
      <header className="space-y-3">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Privacy Policy
        </h1>
        <p className={legalParagraphClass}>Last updated: November 29, 2026</p>
        <p className={legalParagraphClass}>
          This policy explains what information Supaside processes when you
          visit our website or use its account features.
        </p>
      </header>

      <section className={legalSectionClass}>
        <h2 className={legalHeadingClass}>Information we process</h2>
        <p className={legalParagraphClass}>
          If you sign in or create an account, we process your email address and
          account details needed to authenticate you. If you choose Google or
          another social sign-in provider, that provider shares the basic
          profile information needed for sign-in, such as your email address
          and, when available, your name or profile image.
        </p>
        <p className={legalParagraphClass}>
          Products you add to your cart, including their sizes and quantities,
          are saved in local storage in your browser so the cart remains
          available on that device. The current cart is not connected to an
          order or checkout system.
        </p>
        <p className={legalParagraphClass}>
          If you enable browser push notifications, we store that browser&apos;s
          push subscription and encryption keys so we can deliver notifications
          to it. You can turn push notifications off in your account settings or
          revoke permission in your browser.
        </p>
        <p className={legalParagraphClass}>
          When you request account deletion, we record the request time and
          source IP address with the confirmation request. If the deletion is
          completed, these details appear in the confirmation email.
        </p>
      </section>

      <section className={legalSectionClass}>
        <h2 className={legalHeadingClass}>How we use information</h2>
        <p className={legalParagraphClass}>
          We use account information to provide sign-in, maintain your session,
          and help protect the service. We use cart information only to display
          and update your cart in the browser. We send account verification
          links and, after a new account is verified, a welcome email. If you
          opt in to browser push, we use the subscription only to deliver
          Supaside notifications.
        </p>
      </section>

      <section className={legalSectionClass}>
        <h2 className={legalHeadingClass}>Service providers and sharing</h2>
        <p className={legalParagraphClass}>
          Supabase provides authentication, account storage, and push
          subscription storage. Google or another provider processes sign-in
          when you choose that option. Resend delivers authentication and
          welcome emails. Your browser&apos;s push delivery service (such as
          Apple, Google, or Mozilla) processes push subscriptions and messages
          to deliver notifications. These providers process information under
          their own privacy terms. We do not sell personal information or use
          Google sign-in information for advertising.
        </p>
      </section>

      <section className={legalSectionClass}>
        <h2 className={legalHeadingClass}>Storage and retention</h2>
        <p className={legalParagraphClass}>
          Authentication uses browser session storage, such as cookies, to keep
          you signed in. Cart data stays in your browser until you remove it or
          clear the browser&apos;s site data. Account information is retained
          while needed to provide your account and meet operational or legal
          requirements. You can contact us to request access to or deletion of
          your account information.
        </p>
      </section>

      <section className={legalSectionClass}>
        <h2 className={legalHeadingClass}>Your choices and contact</h2>
        <p className={legalParagraphClass}>
          You can choose not to use social sign-in, clear cart data through your
          browser settings, or ask us about your personal information by
          emailing{" "}
          <a
            className="underline underline-offset-4"
            href="mailto:info@supaside.store"
          >
            info@supaside.store
          </a>
          .
        </p>
      </section>
    </LegalPageLayout>
  );
}
