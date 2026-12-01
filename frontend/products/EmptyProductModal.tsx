import Image from "next/image";

export default function EmptyProductModal() {
  return (
    <>
      <header className="relative flex w-full items-center justify-between gap-4 px-4 py-4">
        <nav
          aria-label="Product information"
          className="flex items-center gap-4 text-sm font-semibold"
        >
          <span>Details</span>
          <span>Shipping</span>
          <span>Returns</span>
          <span>Returns refunds</span>
        </nav>
        <span className="absolute left-1/2 -translate-x-1/2">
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
          className="flex items-center gap-4 text-sm font-semibold"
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
