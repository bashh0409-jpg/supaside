import type { Metadata } from "next";
import Link from "next/link";
import LegalPageLayout, {
  legalHeadingClass,
  legalParagraphClass,
  legalSectionClass,
} from "@/frontend/components/LegalPageLayout";

export const metadata: Metadata = {
  title: "Terms of Service | Supaside",
  description: "Read the terms for using the Supaside website.",
};

export default function TermsPage() {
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
            href="/privacy"
            className="border border-dashed p-1 text-sm font-semibold"
          >
            Privacy
          </Link>
        </>
      }
    >
      <header className="space-y-3">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Terms of Service
        </h1>
        <p className={legalParagraphClass}>Last updated: November 26, 2026</p>
        <p className={legalParagraphClass}>
          These terms apply when you access or use the Supaside website. By
          using the site, you agree to these terms.
        </p>
      </header>

      <section className={legalSectionClass}>
        <h2 className={legalHeadingClass}>Using Supaside</h2>
        <p className={legalParagraphClass}>
          You may use the site to browse products, manage a browser-based cart,
          and access account features. You agree to provide accurate information
          when signing in, keep your sign-in links private, and not misuse,
          disrupt, or attempt to gain unauthorized access to the site or its
          services.
        </p>
      </section>

      <section className={legalSectionClass}>
        <h2 className={legalHeadingClass}>Accounts</h2>
        <p className={legalParagraphClass}>
          Sign-in links are sent to the email address you provide. You are
          responsible for access to that email account and for activity carried
          out through your Supaside session. Contact us if you believe your
          account has been used without permission.
        </p>
      </section>

      <section className={legalSectionClass}>
        <h2 className={legalHeadingClass}>Products and checkout</h2>
        <p className={legalParagraphClass}>
          Product descriptions, prices, images, sizes, and availability are
          provided for browsing and may change or contain errors. The current
          site does not provide checkout or accept orders or payments. Adding an
          item to the cart does not create a purchase or reserve stock.
        </p>
      </section>

      <section className={legalSectionClass}>
        <h2 className={legalHeadingClass}>Site content and availability</h2>
        <p className={legalParagraphClass}>
          Site content and branding belong to Supaside or their respective
          owners and may not be copied or used in a way that infringes their
          rights. We may update, suspend, or remove site features or content. We
          work to keep the site available but cannot guarantee uninterrupted
          access.
        </p>
      </section>

      <section className={legalSectionClass}>
        <h2 className={legalHeadingClass}>Changes and contact</h2>
        <p className={legalParagraphClass}>
          We may update these terms as the site changes. The latest version will
          be published on this page with its updated date. Questions about
          these terms can be sent to{" "}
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
