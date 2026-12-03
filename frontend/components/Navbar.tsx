"use client";

import { useCallback, useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import Image from "next/image";
import Link from "next/link";
import { BiSearch } from "react-icons/bi";
import { HiOutlineShoppingBag, HiOutlineUser } from "react-icons/hi";
import {
  createSupabaseBrowserClient,
  getSupabaseConfig,
} from "../lib/supabase/browser";
import { useCart } from "../lib/cart-context";
import { ANNOUNCEMENT_MESSAGES, SHOW_ANNOUNCEMENT } from "../../shared/site";
import AnnouncementMarquee from "./AnnouncementMarquee";
import ProfileModal from "./ProfileModal";
import SearchModal from "./SearchModal";

const navIconButtonClass =
  "flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current";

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
    if (!SHOW_ANNOUNCEMENT) {
      return;
    }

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
  const announcementShown = SHOW_ANNOUNCEMENT && announcementVisible;
  const closeSearch = useCallback(() => setSearchOpen(false), []);
  const closeProfile = useCallback(() => setProfileOpen(false), []);

  return (
    <>
      {SHOW_ANNOUNCEMENT && (
        <AnnouncementMarquee
          messages={ANNOUNCEMENT_MESSAGES}
          duration={50}
          ariaHidden={!announcementVisible}
          className={`fixed left-0 top-0 z-[901] h-6 bg-[#036914] text-sm text-white/80 transition-transform duration-300 ${
            announcementVisible ? "translate-y-0" : "-translate-y-full"
          }`}
        />
      )}
      <div
        style={{ top: announcementShown ? "2rem" : 0 }}
        className="fixed left-0 z-[900] flex w-full items-center justify-between gap-2 p-1 px-3 capitalize text-white mix-blend-difference transition-[top] duration-300 sm:px-2"
      >
        <div className="flex items-center gap-2 p-2 sm:gap-8">
          <div className="shrink-0 cursor-pointer text-sm font-semibold">
            Supaside
          </div>
          <div className="hidden items-center gap-8 lg:flex">
            <p className="cursor-pointer text-sm font-semibold">
              Shop <span className="text-[10px] font-bold">[ 2430 ]</span>
            </p>
            <p className="cursor-pointer text-sm font-semibold">Men</p>
            <p className="cursor-pointer text-sm font-semibold">Woman</p>
          </div>
        </div>
        <div className="flex items-center gap-1 p-1 sm:gap-2 lg:hidden">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label="Open product search"
            aria-haspopup="dialog"
            aria-expanded={searchOpen}
            className={navIconButtonClass}
          >
            <BiSearch aria-hidden="true" size={21} />
          </button>
          <button
            type="button"
            onClick={openCart}
            aria-label={`Open cart, ${itemCount} ${
              itemCount === 1 ? "item" : "items"
            }`}
            aria-controls="cart-drawer"
            aria-expanded={cartOpen}
            className={`${navIconButtonClass} relative`}
          >
            <HiOutlineShoppingBag aria-hidden="true" size={21} />
            {itemCount > 0 && (
              <span
                aria-hidden="true"
                className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-white px-1 text-[9px] leading-none text-black"
              >
                {itemCount > 99 ? "99+" : itemCount}
              </span>
            )}
          </button>
          {authReady &&
            (user ? (
              <button
                type="button"
                onClick={() => setProfileOpen(true)}
                aria-label="Open profile"
                aria-haspopup="dialog"
                aria-expanded={profileOpen}
                className={`${navIconButtonClass} overflow-hidden bg-white text-black`}
              >
                {avatarUrl ? (
                  <Image
                    src={avatarUrl}
                    alt=""
                    width={36}
                    height={36}
                    unoptimized
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <HiOutlineUser aria-hidden="true" size={21} />
                )}
              </button>
            ) : (
              <Link
                href="/login?auth_flow=login"
                aria-label="Sign in"
                title="Sign in"
                className={navIconButtonClass}
              >
                <HiOutlineUser aria-hidden="true" size={21} />
              </Link>
            ))}
        </div>
        <div className="hidden items-center gap-8 p-2 lg:flex">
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
              <button
                type="button"
                onClick={() => setProfileOpen(true)}
                aria-label="Open profile"
                aria-haspopup="dialog"
                aria-expanded={profileOpen}
                className="flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-full bg-white text-xs font-semibold text-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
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
                  <HiOutlineUser aria-hidden="true" size={16} />
                )}
              </button>
            ) : (
              <Link
                href="/login?auth_flow=login"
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
        className={`fixed left-1/2 z-[1000] hidden min-w-70 -translate-x-1/2 cursor-text items-center gap-1 rounded-full bg-zinc-200 p-1 pr-2 text-left text-sm font-medium text-black transition-[top] duration-300 lg:flex ${
          announcementShown ? "top-10" : "top-2"
        }`}
      >
        <span className="items-center rounded-lg bg-black/10 p-1 font-medium text-black">
          <BiSearch aria-hidden="true" />
        </span>
        <span className="text-black/55">Search items...</span>
      </button>
      <SearchModal open={searchOpen} onClose={closeSearch} />
      {user && (
        <ProfileModal open={profileOpen} user={user} onClose={closeProfile} />
      )}
    </>
  );
}
