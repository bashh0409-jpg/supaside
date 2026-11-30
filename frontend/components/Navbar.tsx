"use client";

import { useCallback, useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import Image from "next/image";
import Link from "next/link";
import { BiSearch } from "react-icons/bi";
import {
  createSupabaseBrowserClient,
  getSupabaseConfig,
} from "../lib/supabase/browser";
import { useCart } from "../lib/cart-context";
import AnnouncementMarquee from "./AnnouncementMarquee";
import ProfileModal from "./ProfileModal";
import SearchModal from "./SearchModal";

const announcementMessages = [
  "Shop Black Friday deals and get it delivered for free.",
  "New arrivals are here, shop while stock last.",
  "Free shipping on selected orders.",
] as const;

function getAvatarUrl(user: User) {
  const image = [
    user.user_metadata.avatar_url,
    user.user_metadata.picture,
  ].find((value): value is string => typeof value === "string");
  if (!image) {
    return null;
  }

  try {
    const url = new URL(image);
    return url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}

export default function Navbar() {
  const config = getSupabaseConfig();
  const supabaseUrl = config?.url;
  const supabaseKey = config?.key;
  const [user, setUser] = useState<User | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [announcementVisible, setAnnouncementVisible] = useState(true);
  const [authReady, setAuthReady] = useState(
    () => !supabaseUrl || !supabaseKey,
  );
  const { itemCount, open: cartOpen, openCart } = useCart();

  useEffect(() => {
    if (!supabaseUrl || !supabaseKey) {
      return;
    }

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      return;
    }
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setAuthReady(true);
    });

    return () => subscription.unsubscribe();
  }, [supabaseUrl, supabaseKey]);

  useEffect(() => {
    let previousScrollY = window.scrollY;

    const handleScroll = () => {
      const currentScrollY = window.scrollY;

      if (currentScrollY === 0) {
        setAnnouncementVisible(true);
      } else if (currentScrollY > previousScrollY) {
        setAnnouncementVisible(false);
      }

      previousScrollY = currentScrollY;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const avatarUrl = user ? getAvatarUrl(user) : null;
  const closeSearch = useCallback(() => setSearchOpen(false), []);
  const closeProfile = useCallback(() => setProfileOpen(false), []);

  return (
    <>
      <AnnouncementMarquee
        messages={announcementMessages}
        duration={50}
        ariaHidden={!announcementVisible}
        className={`fixed left-0 top-0 z-[901] h-6 bg-[#036914] text-sm text-white/80 transition-transform duration-300 ${
          announcementVisible ? "translate-y-0" : "-translate-y-full"
        }`}
      />
      <div
        style={{ top: announcementVisible ? "2rem" : 0 }}
        className="fixed left-0 z-[900] flex w-full items-center justify-between gap-2 p-1 px-2 capitalize text-white mix-blend-difference transition-[top] duration-300"
      >
        <div className="flex gap-8 items-center p-2">
          <div className="text-sm cursor-pointer font-semibold">Supaside</div>
          <p className="text-sm cursor-pointer font-semibold">
            Shop <span className="text-[10px] font-bold">[ 2430 ]</span>
          </p>
          <p className="text-sm cursor-pointer font-semibold">Men</p>
          <p className="text-sm cursor-pointer font-semibold">Woman</p>
          <p className="hidden cursor-pointer text-sm font-semibold">Sports</p>
        </div>
        <div className="flex items-center  p-2 gap-8">
          <button
            type="button"
            onClick={openCart}
            aria-controls="cart-drawer"
            aria-expanded={cartOpen}
            className="cursor-pointer text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current"
          >
            Cart <span className="text-[10px] font-bold">[ {itemCount} ]</span>
          </button>
          {authReady &&
            (user ? (
              <span aria-hidden="true" className="h-6 w-6 shrink-0" />
            ) : (
              <Link
                href="/login"
                onClick={(event) => {
                  if (
                    event.button !== 0 ||
                    event.metaKey ||
                    event.ctrlKey ||
                    event.shiftKey ||
                    event.altKey
                  ) {
                    return;
                  }

                  event.preventDefault();
                  window.location.assign(event.currentTarget.href);
                }}
                className="text-sm font-semibold capitalize"
              >
                Sign in
              </Link>
            ))}
        </div>
      </div>
      <button
        type="button"
        onClick={() => setSearchOpen(true)}
        aria-label="Open product search"
        aria-haspopup="dialog"
        aria-expanded={searchOpen}
        style={{ top: announcementVisible ? "2.5rem" : "0.5rem" }}
        className="fixed left-1/2 z-1000 flex min-w-70 -translate-x-1/2 cursor-text items-center gap-1 rounded-full bg-zinc-200 p-1 pr-2 text-left text-sm font-medium text-black transition-[top] duration-300"
      >
        <span className="items-center rounded-lg bg-black/10 p-1 font-medium text-black">
          <BiSearch />
        </span>
        <span className="text-black/55">Search items...</span>
      </button>
      <SearchModal open={searchOpen} onClose={closeSearch} />
      {user && (
        <ProfileModal open={profileOpen} user={user} onClose={closeProfile} />
      )}
      {authReady && user && (
        <button
          type="button"
          onClick={() => setProfileOpen(true)}
          aria-label="Open profile"
          aria-haspopup="dialog"
          aria-expanded={profileOpen}
          style={{ top: announcementVisible ? "2.75rem" : "0.75rem" }}
          className="fixed right-2 z-[1001] flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-full bg-white text-xs font-semibold text-black ring-2 ring-transparent transition-[top,box-shadow] duration-300 hover:ring-zinc-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
        >
          {avatarUrl ? (
            <Image
              src={avatarUrl}
              alt=""
              width={32}
              height={32}
              unoptimized
              className="h-full w-full object-cover"
            />
          ) : (
            user.email?.trim().charAt(0).toUpperCase() || "U"
          )}
        </button>
      )}
    </>
  );
}
