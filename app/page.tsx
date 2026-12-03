import { Suspense } from "react";
import Navbar from "@/frontend/components/Navbar";
import ProductCatalog from "@/frontend/components/ProductCatalog";
import Footer from "@/frontend/components/Footer";
import HeroVideo from "@/frontend/components/HeroVideo";
import { IoArrowUpOutline } from "react-icons/io5";
import AccountDeletedModal from "@/frontend/components/AccountDeletedModal";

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

const page = ({ searchParams }: { searchParams: HomePageSearchParams }) => {
  return (
    <div className="flex flex-col">
      <Navbar />
      <section className="relative flex h-[100svh] min-h-[32rem] w-full items-center justify-center overflow-hidden bg-black">
        <HeroVideo playbackId={process.env.NEXT_PUBLIC_MUX_PLAYBACK_ID} />

        <div aria-hidden="true" className="absolute inset-0 bg-black/25" />
        <a
          href="#products"
          className="relative z-10 w-fit cursor-pointer rounded-full bg-white px-4 p-2 text-sm font-semibold capitalize"
        >
          Shop now
        </a>
      </section>
      <div className="h-screen w-full"></div>
      <ProductCatalog />

      <button className="fixed hidden bottom-4 text-white right-4 z-10 rounded-full bg-[#999] p-2">
        <IoArrowUpOutline />
      </button>
      <div className="min-h-screen w-full grid grid-cols-1 md:grid-cols-2 gap-2 md:p-4 mb-4 ">
        <div className="relative aspect-square bg-black/20">
          {" "}
          <div className="absolute bottom-8 flex flex-col gap-2 left-8">

            <p className="text-lg font-semibold">Product Description</p>

         
            <a
              href="#products"
              className="relative  z-10 w-fit cursor-pointer rounded-full bg-white px-4 p-2 text-sm font-semibold capitalize"
            >
              Shop now
            </a>
          </div>
        </div>
        <div className="relative aspect-square bg-black/20">
          {" "}
          <div className="absolute bottom-8 flex flex-col gap-2 left-8">

            <p className="text-lg font-semibold">Product Description</p>

         
            <a
              href="#products"
              className="relative  z-10 w-fit cursor-pointer rounded-full bg-white px-4 p-2 text-sm font-semibold capitalize"
            >
              Shop now
            </a>
          </div>
        </div>
      </div>

      <Footer />
      <Suspense fallback={null}>
        <AccountDeletedNotice searchParams={searchParams} />
      </Suspense>
    </div>
  );
};

export default page;
