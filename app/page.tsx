import { Suspense } from "react";
import Navbar from "@/frontend/components/Navbar";
import ProductCatalog from "@/frontend/components/ProductCatalog";
import Footer from "@/frontend/components/Footer";
import HeroVideo from "@/frontend/components/HeroVideo";
import { IoArrowUpOutline } from "react-icons/io5";
import AccountDeletedModal from "@/frontend/components/AccountDeletedModal";
import AnnouncementMarquee from "../frontend/components/AnnouncementMarquee";


type HomePageSearchParams = Promise<{
  account_deleted?: string | string[];
  deletion_email?: string | string[];
}>;

async function AccountDeletedNotice({
  searchParams,
}: {
  searchParams: HomePageSearchParams;
}) {
  const { account_deleted: accountDeleted, deletion_email: deletionEmail } =
    await searchParams;

  if (accountDeleted !== "1") {
    return null;
  }

  return <AccountDeletedModal emailFailed={deletionEmail === "failed"} />;
}

const page = ({
  searchParams,
}: {
  searchParams: HomePageSearchParams;
  }) => {
   const announcementMessages = [
     "Shop Black Friday deals and get it delivered for free.",
     "New arrivals are here, shop while stock last.",
     "Free shipping on selected orders.",
   ] as const;
  
  return (
    <div className="flex flex-col">
      <Navbar />
      <section className="relative flex h-screen w-full items-center justify-center overflow-hidden bg-black">
        <HeroVideo playbackId={process.env.NEXT_PUBLIC_MUX_PLAYBACK_ID} />

        <div aria-hidden="true" className="absolute inset-0 bg-black/25" />
        <a
          href="#products"
          className="relative z-10 w-fit cursor-pointer rounded-full bg-white px-4 p-2 text-sm font-semibold capitalize"
        >
          Shop now
        </a>
      </section>
      <AnnouncementMarquee
        messages={announcementMessages}
        duration={50}
        ariaHidden={false}
        className="h-6 hidden bg-[#036914]  text-sm text-white/80"
      />
      <div className="h-screen w-full"></div>
      <ProductCatalog />

      <button className="fixed hidden bottom-4 text-white right-4 z-10 rounded-full bg-[#999] p-2">
        <IoArrowUpOutline />
      </button>
      <div className="h-screen w-full "></div>

      <Footer />
      <Suspense fallback={null}>
        <AccountDeletedNotice searchParams={searchParams} />
      </Suspense>
    </div>
  );
};

export default page;
