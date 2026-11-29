import type { ReactNode } from "react";
import Link from "next/link";

type LegalPageLayoutProps = {
  children: ReactNode;
  navigation: ReactNode;
};

export const legalSectionClass = "space-y-2";
export const legalHeadingClass = "text-lg font-semibold";
export const legalParagraphClass = "text-xs leading-tight font-semibold mute";

export default function LegalPageLayout({
  children,
  navigation,
}: LegalPageLayoutProps) {
  return (
    <main className="min-h-screen bg-white px-5 pb-16 pt-8 text-zinc-950 sm:px-8">
      <div className="mx-auto max-w-3xl">
        <header className="mb-12 flex items-center justify-between">
          <Link href="/" className="text-lg font-semibold tracking-tight">
            <img src="/logo.jpg" className="w-10" alt="" />
          </Link>
        </header>
        <article className="space-y-8">
          {children}
          <nav className="flex gap-2 border-t border-zinc-200 pt-6">
            {navigation}
          </nav>
        </article>
      </div>
    </main>
  );
}
