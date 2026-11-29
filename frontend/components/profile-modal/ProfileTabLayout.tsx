import type { ReactNode } from "react";

type ProfileTabLayoutProps = {
  children: ReactNode;
};

export default function ProfileTabLayout({
  children,
}: ProfileTabLayoutProps) {
  return (
    <div className="grid grid-cols-3 gap-4">
      <figure>
        <img
          src="/logo.jpg"
          className="w-50 aspect-[4/5] object-cover"
          alt="Profile Image"
        />
      </figure>
      <div className="col-span-2 w-full">{children}</div>
    </div>
  );
}
