import Image from "next/image";

export default function EmptyProductModal() {
  return (
    <>
      <header className="relative flex w-full items-center justify-between gap-2 px-3 py-4 sm:gap-4 sm:px-4">
        <nav
          aria-label="Product information"
          className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold sm:gap-4 sm:text-sm"
        >
          <span>Details</span>
          <span>Shipping</span>
          <span>Returns</span>
          <span>Returns refunds</span>
        </nav>
        <span className="absolute left-1/2 hidden -translate-x-1/2 sm:block">
          <Image
            src="/logo.jpg"
            alt="Supaside"
            width={24}
            height={24}
            className="h-6 w-6 object-contain"
          />
        </span>{" "}
        <nav
          aria-label="Product information"
          className="hidden items-center gap-4 text-sm font-semibold lg:flex"
        >
          <span>Details</span>
          <span>Shipping</span>
          <span>Returns</span>
        </nav>
      </header>
      <main className="min-h-full w-full" />
    </>
  );
}
