import { Suspense } from "react";
import Navbar from "@/frontend/components/Navbar";
import ProductCard from "@/frontend/components/ProductCard";
import Footer from "@/frontend/components/Footer";
import HeroVideo from "@/frontend/components/HeroVideo";
import { IoArrowUpOutline } from "react-icons/io5";
import { sampleProducts } from "@/frontend/lib/products";
import Link from "next/link";
import Image from "next/image";
import { MdOutlineClose } from "react-icons/md";

type HomePageSearchParams = Promise<{
  account_deleted?: string | string[];
  deletion_email?: string | string[];
}>;

async function AccountDeletedModal({
  searchParams,
}: {
  searchParams: HomePageSearchParams;
}) {
  const { account_deleted: accountDeleted, deletion_email: deletionEmail } =
    await searchParams;

  if (accountDeleted !== "1") {
    return null;
  }

  return (
    <div className="fixed inset-0 z-[1200] flex items-end justify-center">
      <Link
        href="/"
        aria-label="Close account deletion notice"
        className="absolute inset-0 bg-black/10 backdrop-blur-md"
      />
      <Link
        href="/"
        aria-label="Close account deletion notice"
        className="absolute bottom-8 right-8 z-[100] flex items-center justify-center rounded-lg bg-black p-4 text-2xl text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
      >
        <MdOutlineClose aria-hidden="true" />
      </Link>
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="account-deleted-title"
        data-lenis-prevent
        className="relative z-10 flex h-[95vh] max-h-[95vh] w-full flex-col overflow-y-auto rounded-t-md bg-white px-4 pb-10 text-zinc-950 shadow-2xl sm:px-6"
      >
        <h1 id="account-deleted-title" className="sr-only">
          Account deleted
        </h1>
        <nav
          aria-label="Main navigation"
          className="relative flex w-full p-2 items-center justify-center"
        >
          <Link href="/" aria-label="Supaside home">
            <Image
              src="/logo.jpg"
              alt="Supaside"
              width={512}
              height={512}
              priority
              className="ml-2 h-6 w-auto"
            />
          </Link>
        </nav>
        <div className="mt-20 flex flex-1 items-center justify-center px-2 text-center">
          <div className="w-full max-w-xs  space-y-4">
            <p className="text-sm mute font-mono uppercase leading-tight font-medium">
              Your Supaside account has been permanently deleted.
            </p>
            {deletionEmail === "failed" && (
              <p role="status" className="text-xs font-semibold text-red-600">
                We couldn&apos;t send the confirmation email. Contact
                info@supaside.store if you need help.
              </p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

const page = ({
  searchParams,
}: {
  searchParams: HomePageSearchParams;
}) => {
  return (
    <div className="flex flex-col">
      <Navbar />
      <section className="relative flex h-screen w-full items-center justify-center overflow-hidden bg-black">
        <HeroVideo playbackId={process.env.NEXT_PUBLIC_MUX_PLAYBACK_ID} />
        
        <div aria-hidden="true" className="absolute inset-0 bg-black/25" />
        <Link
          href="/shop"
          className="relative z-10 w-fit cursor-pointer rounded-full bg-white px-4 p-2 text-sm font-semibold capitalize"
        >
          Shop now
        </Link>
      </section>
      <div className="h-screen w-full"></div>
      <div className="min-h-screen w-full grid p-4 gap-3 grid-cols-5">
        {sampleProducts.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>

      <button className="fixed hidden bottom-4 text-white right-4 z-10 rounded-full bg-[#999] p-2">
        <IoArrowUpOutline />
      </button>
      <div className="h-screen w-full "></div>
      <Footer />
      <Suspense fallback={null}>
        <AccountDeletedModal searchParams={searchParams} />
      </Suspense>
    </div>
  );
};

export default page;
