"use client";

import { useEffect, useRef, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { createSupabaseBrowserClient } from "../../../lib/supabase/browser";
import PasskeyDetails from "./PasskeyDetails";
import ShippingDetails from "./ShippingDetails";

type AccountTabProps = {
  user: User;
};

function getMetadataString(user: User, key: string) {
  const value = user.user_metadata[key];
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

function formatDate(value: string | null | undefined) {
  if (!value) {
    return "Not available";
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return new Intl.DateTimeFormat("en-ZA", {
    dateStyle: "medium",
    timeZone: "UTC",
  }).format(date);
}

function isValidPhoneNumber(value: string) {
  const compact = value.trim().replace(/[\s().-]/g, "");
  const international = compact.startsWith("00")
    ? `+${compact.slice(2)}`
    : compact;

  return (
    /^0[1-9]\d{8}$/.test(compact) ||
    /^\+?[1-9]\d{6,14}$/.test(international)
  );
}

export default function AccountTab({ user }: AccountTabProps) {
  const fallbackName =
    getMetadataString(user, "full_name") ??
    getMetadataString(user, "name") ??
    user.email?.split("@")[0] ??
    "Not provided";
  const fallbackPhone =
    user.phone?.trim() ||
    getMetadataString(user, "phone") ||
    "Not provided";
  const [profile, setProfile] = useState({
    name: fallbackName,
    phone: fallbackPhone,
  });
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileLoadError, setProfileLoadError] = useState<string | null>(null);
  const [phoneEditing, setPhoneEditing] = useState(false);
  const [phoneDraft, setPhoneDraft] = useState("");
  const [phoneSaving, setPhoneSaving] = useState(false);
  const [phoneSaved, setPhoneSaved] = useState(false);
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const phoneInputRef = useRef<HTMLInputElement>(null);
  const cancelPhoneBlur = useRef(false);
  const email = user.email ?? "Not provided";
  const providerValue =
    typeof user.app_metadata.provider === "string"
      ? user.app_metadata.provider
      : "Unknown";
  const provider =
    providerValue === "x"
      ? "X"
      : providerValue.charAt(0).toUpperCase() + providerValue.slice(1);
  const createdAt = formatDate(user.created_at);
  const lastSignIn = formatDate(user.last_sign_in_at);

  useEffect(() => {
    let active = true;

    async function loadProfile() {
      try {
        const supabase = createSupabaseBrowserClient();
        if (!supabase) {
          throw new Error("Supabase is not configured");
        }

        const { data, error } = await supabase
          .from("profiles")
          .select("full_name, phone")
          .eq("id", user.id)
          .maybeSingle();
        if (error) {
          throw error;
        }

        if (active) {
          setProfile({
            name:
              typeof data?.full_name === "string" && data.full_name.trim()
                ? data.full_name.trim()
                : fallbackName,
            phone:
              typeof data?.phone === "string" && data.phone.trim()
                ? data.phone.trim()
                : "Not provided",
          });
          setProfileLoadError(null);
        }
      } catch (error) {
        console.error("Unable to load account profile details:", error);
        if (active) {
          setProfileLoadError(
            "Saved profile details are unavailable; showing sign-in details.",
          );
        }
      } finally {
        if (active) {
          setProfileLoading(false);
        }
      }
    }

    void loadProfile();
    return () => {
      active = false;
    };
  }, [fallbackName, fallbackPhone, user.id]);

  useEffect(() => {
    if (phoneEditing) {
      phoneInputRef.current?.focus();
    }
  }, [phoneEditing]);

  function openPhoneEditor() {
    setPhoneDraft(profile.phone === "Not provided" ? "" : profile.phone);
    setPhoneError(null);
    setPhoneEditing(true);
  }

  function cancelPhoneEdit() {
    cancelPhoneBlur.current = true;
    setPhoneEditing(false);
    setPhoneDraft(profile.phone === "Not provided" ? "" : profile.phone);
    setPhoneError(null);
    phoneInputRef.current?.blur();
  }

  async function savePhoneNumber() {
    const phone = phoneDraft.trim();
    if (!phone) {
      if (profile.phone === "Not provided") {
        setPhoneEditing(false);
        return;
      }
      setPhoneError("Enter a phone number.");
      return;
    }
    if (phone === profile.phone) {
      setPhoneEditing(false);
      return;
    }
    if (!isValidPhoneNumber(phone)) {
      setPhoneError(
        "Enter a valid phone number with a country code where needed.",
      );
      return;
    }

    setPhoneSaving(true);
    setPhoneError(null);
    try {
      const supabase = createSupabaseBrowserClient();
      if (!supabase) {
        throw new Error("Supabase is not configured");
      }

      const { error } = await supabase
        .from("profiles")
        .upsert({ id: user.id, phone }, { onConflict: "id" });
      if (error) {
        throw error;
      }

      setProfile((current) => ({ ...current, phone }));
      setPhoneSaved(true);
      setPhoneEditing(false);
    } catch (error) {
      console.error("Unable to save account phone number:", error);
      setPhoneError(
        error instanceof Error
          ? error.message
          : "Unable to save phone number.",
      );
    } finally {
      setPhoneSaving(false);
    }
  }

  const details = [
    {
      label: "Name",
      value: profileLoading
        ? "Loading…"
        : `${profile.name}${
            profileLoadError ? " (using sign-in details)" : ""
          }`,
    },
    { label: "Email", value: email },
    {
      label: "Phone",
      value: profileLoading
        ? "Loading…"
        : `${profile.phone}${
            profileLoadError && !phoneSaved
              ? " (using sign-in details)"
              : ""
          }`,
    },
    { label: "Sign-in method", value: provider },
    { label: "Joined", value: createdAt },
    { label: "Last sign-in", value: lastSignIn },
  ];

  return (
    <div className="grid grid-cols-3 gap-4">
      <figure>
        <img
          src="/logo.jpg"
          className="w-50 aspect-[4/5] object-cover"
          alt="Profile Image"
        />
      </figure>
      <div className="col-span-2 w-full">
        <section>
          <h2 className="mb-3 text-sm  hidden font-semibold">
            Personal details
          </h2>
          <table className="w-full border-collapse text-left text-sm">
            <caption className="sr-only">Your personal details</caption>
            <tbody>
              {details.map((detail) => (
                <tr className="border-b border-gray-200" key={detail.label}>
                  <th
                    scope="row"
                    className="w-1/3 pb-3 pt-1 pr-4 font-semibold"
                  >
                    {detail.label}
                  </th>
                  <td className="  font-semibold">
                    {detail.label === "Phone" && !profileLoading ? (
                      <div className="flex items-center gap-1">
                        <span aria-hidden="true">:</span>
                        {phoneEditing ? (
                          <>
                            <label
                              htmlFor="account-phone-number"
                              className="sr-only"
                            >
                              Phone number
                            </label>
                            <input
                              ref={phoneInputRef}
                              autoFocus
                              id="account-phone-number"
                              type="tel"
                              autoComplete="tel"
                              inputMode="tel"
                              maxLength={32}
                              placeholder="+27 123 456 7890"
                              value={phoneDraft}
                              aria-invalid={Boolean(phoneError)}
                              aria-describedby={
                                phoneError
                                  ? "account-phone-number-error"
                                  : undefined
                              }
                              onChange={(event) => {
                                setPhoneDraft(event.target.value);
                                setPhoneError(null);
                              }}
                              onBlur={() => {
                                if (cancelPhoneBlur.current) {
                                  cancelPhoneBlur.current = false;
                                } else {
                                  void savePhoneNumber();
                                }
                              }}
                              onKeyDown={(event) => {
                                if (event.key === "Enter") {
                                  event.preventDefault();
                                  event.currentTarget.blur();
                                } else if (event.key === "Escape") {
                                  event.preventDefault();
                                  cancelPhoneEdit();
                                }
                              }}
                              disabled={phoneSaving}
                              className="min-w-0 flex-1 bg-transparent text-sm font-semibold outline-none focus:border-black"
                            />
                          </>
                        ) : (
                          <button
                            type="button"
                            onClick={openPhoneEditor}
                            aria-expanded={phoneEditing}
                            aria-label={
                              profile.phone === "Not provided"
                                ? "Add phone number"
                                : "Edit phone number"
                            }
                            className={
                              profile.phone === "Not provided"
                                ? "px-2 mute border-dashed border min-h-full h-full cursor-pointer text-left font-semibold hover:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2"
                                : "cursor-pointer text-left font-semibold hover:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2"
                            }
                          >
                            {profile.phone === "Not provided"
                              ? "Add phone"
                              : profile.phone}
                          </button>
                        )}
                        {phoneSaving && (
                          <span role="status" className="text-xs">
                            Saving…
                          </span>
                        )}{" "}
                        {detail.label === "Phone" && phoneError && (
                          <p
                            id="account-phone-number-error"
                            role="alert"
                            className="mt-1 text-xs font-medium text-red-600"
                          >
                            {phoneError}
                          </p>
                        )}
                      </div>
                    ) : (
                      <>: {detail.value}</>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
        <div className="mt-12">
          <ShippingDetails userId={user.id} showControls={false} />
        </div>
        <div className="mt-12">
          <PasskeyDetails />
        </div>
      </div>
    </div>
  );
}
