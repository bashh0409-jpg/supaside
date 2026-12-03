"use client";

import { useRef, useState } from "react";
import type { User } from "@supabase/supabase-js";
import gsap from "gsap";
import {
  HiOutlineCog,
  HiOutlineDatabase,
  HiOutlineLogout,
  HiOutlineQuestionMarkCircle,
  HiOutlineRefresh,
  HiOutlineShoppingBag,
  HiOutlineTruck,
  HiOutlineUser,
} from "react-icons/hi";
import { createSupabaseBrowserClient } from "../lib/supabase/browser";
import { useBottomSheetAnimation } from "../lib/useBottomSheetAnimation";
import { useDialogBehavior } from "../lib/useDialogBehavior";
import CloseButton from "./CloseButton";
import { PROFILE_TABS, type ProfileTab } from "./profile-modal/types";
import NotificationSettings from "./profile-modal/NotificationSettings";
import AccountTab from "./profile-modal/tabs/AccountTab";
import DataTab from "./profile-modal/tabs/DataTab";
import ShippingTab from "./profile-modal/tabs/ShippingTab";
import OrdersTab from "./profile-modal/tabs/OrdersTab";
import ReturnTab from "./profile-modal/tabs/ReturnTab";
import HelpCenterTab from "./profile-modal/tabs/HelpCenterTab";

type ProfileModalProps = {
  open: boolean;
  user: User;
  onClose: () => void;
};

function getTabId(tab: ProfileTab) {
  return `tab-${tab.toLowerCase().replace(/\s+/g, "-")}`;
}

function getPanelId(tab: ProfileTab) {
  return `${getTabId(tab)}-panel`;
}

const profileTabIcons = {
  Account: HiOutlineUser,
  Shipping: HiOutlineTruck,
  Orders: HiOutlineShoppingBag,
  Return: HiOutlineRefresh,
  "Help Center": HiOutlineQuestionMarkCircle,
} satisfies Record<ProfileTab, typeof HiOutlineUser>;

export default function ProfileModal({
  open,
  user,
  onClose,
}: ProfileModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const [activeTab, setActiveTab] = useState<ProfileTab>("Account");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [dataOpen, setDataOpen] = useState(false);
  const [signOutPending, setSignOutPending] = useState(false);
  const [signOutError, setSignOutError] = useState<string | null>(null);

  async function handleSignOut() {
    setSignOutError(null);
    setSignOutPending(true);
    try {
      const supabase = createSupabaseBrowserClient();
      if (!supabase) {
        setSignOutError("Sign out is unavailable. Please try again later.");
        return;
      }

      const { error } = await supabase.auth.signOut();
      if (error) {
        throw error;
      }
      onClose();
    } catch (error) {
      console.error("Unable to sign out:", error);
      setSignOutError("Unable to sign out. Please try again.");
    } finally {
      setSignOutPending(false);
    }
  }

  useBottomSheetAnimation({
    open,
    scope: modalRef,
    modalRef,
    backdropRef,
    panelRef,
    closeButtonRef,
    onReverseComplete: () => {
      gsap.set(modalRef.current, { autoAlpha: 0 });
      setActiveTab("Account");
      setSettingsOpen(false);
      setDataOpen(false);
      setSignOutError(null);
    },
  });

  useDialogBehavior(open, onClose, closeButtonRef);

  return (
    <div
      ref={modalRef}
      aria-hidden={!open}
      className="invisible fixed inset-0 z-[1200] flex items-end justify-center"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <button
        ref={backdropRef}
        type="button"
        tabIndex={-1}
        aria-label="Close profile"
        onClick={onClose}
        className="absolute inset-0 cursor-default bg-black/10 p-0 backdrop-blur-md"
      />
      <CloseButton
        onClose={onClose}
        buttonRef={closeButtonRef}
        ariaLabel="Close profile"
      />

      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="profile-dialog-title"
        data-lenis-prevent
        ref={panelRef}
        className="relative  z-10 h-[95vh] max-h-[95vh] w-full overflow-y-auto lg:overflow-y-hidden rounded-t-md bg-white px-4 pb-10 text-zinc-950 shadow-2xl sm:px-6"
      >
        <h1 id="profile-dialog-title" className="sr-only">
          Profile
        </h1>
        <div className="flex w-full items-center justify-between gap-4 ">
          <div
            role="tablist"
            aria-label="Profile sections"
            className="flex min-w-0 items-center justify-start gap-1 overflow-x-auto capitalize sm:gap-4"
          >
            {PROFILE_TABS.map((tab) => {
              const Icon = profileTabIcons[tab];

              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  id={getTabId(tab)}
                  aria-selected={
                    !settingsOpen && !dataOpen && activeTab === tab
                  }
                  aria-controls={getPanelId(tab)}
                  onClick={() => {
                    setActiveTab(tab);
                    setSettingsOpen(false);
                    setDataOpen(false);
                  }}
                  aria-label={tab}
                  title={tab}
                  className={`flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full hover:text-[#999] sm:h-8 sm:w-8 lg:h-auto lg:w-auto lg:rounded-none ${
                    !settingsOpen && !dataOpen && activeTab === tab
                      ? "mute"
                      : ""
                  }`}
                >
                  <Icon aria-hidden="true" size={18} className="lg:hidden" />
                  <span className="hidden whitespace-nowrap text-sm font-semibold lg:inline">
                    {tab}
                  </span>
                </button>
              );
            })}
          </div>
          <span className="shrink-0 text-sm  absolute left-1/2 -translate-x-1/2 font-semibold">
            <img src="/logo.jpg" alt="Logo" className="ml-2 h-6 w-auto" />
          </span>
          <div className="flex shrink-0 items-center gap-1 p-1 sm:gap-2 lg:gap-8 lg:p-2">
            <button
              type="button"
              onClick={() => {
                setSettingsOpen((current) => !current);
                setDataOpen(false);
              }}
              aria-label="Settings"
              title="Settings"
              aria-expanded={settingsOpen}
              aria-controls={
                settingsOpen ? "profile-notification-settings" : undefined
              }
              className={`flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full hover:text-[#999] sm:h-8 sm:w-8 lg:h-auto lg:w-auto lg:rounded-none ${
                settingsOpen ? "mute" : ""
              }`}
            >
              <HiOutlineCog aria-hidden="true" size={18} className="lg:hidden" />
              <span className="hidden whitespace-nowrap text-sm font-semibold lg:inline">
                Settings
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                setDataOpen((current) => !current);
                setSettingsOpen(false);
              }}
              aria-label="Data"
              title="Data"
              aria-expanded={dataOpen}
              aria-controls={dataOpen ? "profile-data" : undefined}
              className={`flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full hover:text-[#999] sm:h-8 sm:w-8 lg:h-auto lg:w-auto lg:rounded-none ${
                dataOpen ? "mute" : ""
              }`}
            >
              <HiOutlineDatabase
                aria-hidden="true"
                size={18}
                className="lg:hidden"
              />
              <span className="hidden whitespace-nowrap text-sm font-semibold lg:inline">
                Data
              </span>
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              disabled={signOutPending}
              aria-label={signOutPending ? "Signing out" : "Sign out"}
              title={signOutPending ? "Signing out" : "Sign out"}
              className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full hover:text-[#999] disabled:cursor-wait disabled:opacity-60 sm:h-8 sm:w-8 lg:h-auto lg:w-auto lg:rounded-none"
            >
              <HiOutlineLogout
                aria-hidden="true"
                size={18}
                className="lg:hidden"
              />
              <span className="hidden whitespace-nowrap text-sm font-semibold lg:inline">
                {signOutPending ? "Signing Out…" : "Sign Out"}
              </span>
            </button>
          </div>
        </div>

        {signOutError && (
          <p role="alert" className="mt-2 text-sm font-medium text-red-600">
            {signOutError}
          </p>
        )}

        {PROFILE_TABS.map((tab) => (
          <div
            key={tab}
            role="tabpanel"
            id={getPanelId(tab)}
            aria-labelledby={getTabId(tab)}
            hidden={settingsOpen || dataOpen || activeTab !== tab}
            className="mt-20 flex w-full flex-col gap-2"
          >
            {tab === "Account" && <AccountTab user={user} />}
            {tab === "Shipping" && <ShippingTab userId={user.id} />}
            {tab === "Orders" && <OrdersTab />}
            {tab === "Return" && <ReturnTab />}
            {tab === "Help Center" && <HelpCenterTab />}
          </div>
        ))}
        {settingsOpen && (
          <div className="mt-20 w-full">
            <NotificationSettings userId={user.id} />
          </div>
        )}
        {dataOpen && (
          <div
            id="profile-data"
            role="region"
            aria-label="Data"
            className="mt-20 w-full"
          >
            <DataTab userId={user.id} />
          </div>
        )}
      </section>
    </div>
  );
}
