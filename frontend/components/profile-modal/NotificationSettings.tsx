"use client";

import { useEffect, useState } from "react";
import { createSupabaseBrowserClient } from "../../lib/supabase/browser";
import PushNotificationSettings from "./PushNotificationSettings";

type NotificationPreferences = {
  promotions: boolean;
  securityAlerts: boolean;
  returnsRefunds: boolean;
  backInStock: boolean;
  newProductAnnouncements: boolean;
};

type NotificationSettingsProps = {
  userId: string;
};

const defaultPreferences: NotificationPreferences = {
  promotions: false,
  securityAlerts: true,
  returnsRefunds: false,
  backInStock: false,
  newProductAnnouncements: false,
};

export default function NotificationSettings({
  userId,
}: NotificationSettingsProps) {
  const [preferences, setPreferences] = useState(defaultPreferences);
  const [savedPreferences, setSavedPreferences] = useState(defaultPreferences);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function loadPreferences() {
      try {
        const supabase = createSupabaseBrowserClient();
        if (!supabase) {
          throw new Error("Supabase is not configured");
        }

        const { data, error } = await supabase
          .from("profiles")
          .select(
            "email_promotions, email_security_alerts, email_returns_refunds, email_back_in_stock, email_new_product_announcements",
          )
          .eq("id", userId)
          .maybeSingle();
        if (error) {
          throw error;
        }

        const loadedPreferences = {
          promotions: data?.email_promotions ?? false,
          securityAlerts: data?.email_security_alerts ?? true,
          returnsRefunds: data?.email_returns_refunds ?? false,
          backInStock: data?.email_back_in_stock ?? false,
          newProductAnnouncements:
            data?.email_new_product_announcements ?? false,
        };
        if (active) {
          setPreferences(loadedPreferences);
          setSavedPreferences(loadedPreferences);
        }
      } catch (error) {
        console.error("Unable to load notification preferences:", error);
        if (active) {
          setLoadFailed(true);
          setErrorMessage("Unable to load notification preferences.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadPreferences();
    return () => {
      active = false;
    };
  }, [userId]);

  function updatePreference(
    key: keyof NotificationPreferences,
    checked: boolean,
  ) {
    setPreferences((current) => ({ ...current, [key]: checked }));
    setErrorMessage(null);
    setSuccessMessage(null);
  }

  async function savePreferences() {
    setErrorMessage(null);
    setSuccessMessage(null);
    setSaving(true);

    try {
      const supabase = createSupabaseBrowserClient();
      if (!supabase) {
        throw new Error("Supabase is not configured");
      }

      const { error } = await supabase.from("profiles").upsert(
        {
          id: userId,
          email_promotions: preferences.promotions,
          email_security_alerts: preferences.securityAlerts,
          email_returns_refunds: preferences.returnsRefunds,
          email_back_in_stock: preferences.backInStock,
          email_new_product_announcements:
            preferences.newProductAnnouncements,
        },
        { onConflict: "id" },
      );
      if (error) {
        throw error;
      }

      setSavedPreferences(preferences);
      setSuccessMessage("Notification preferences saved.");
    } catch (error) {
      console.error("Unable to save notification preferences:", error);
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Unable to save notification preferences.",
      );
    } finally {
      setSaving(false);
    }
  }

  const hasChanges =
    preferences.promotions !== savedPreferences.promotions ||
    preferences.securityAlerts !== savedPreferences.securityAlerts ||
    preferences.returnsRefunds !== savedPreferences.returnsRefunds ||
    preferences.backInStock !== savedPreferences.backInStock ||
    preferences.newProductAnnouncements !==
      savedPreferences.newProductAnnouncements;

  return (
    <div className="grid grid-cols-3 gap-4">
      <figure>
        <img
          src="/logo.jpg"
          className="w-50 aspect-[4/5] object-cover"
          alt="Profile Image"
        />
      </figure>
      <section
        id="profile-notification-settings"
        aria-labelledby="notification-settings-title"
        className="col-span-2 w-full"
      >
        <h2 id="notification-settings-title" className="hidden">
          Email notifications
        </h2>

        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-[700px] border-collapse text-left text-xs">
            <caption className="sr-only">Email notification preferences</caption>
            <thead>
              <tr className="mute  text-xs uppercase">
                {["Notification", "Type", "Channel", "Enabled"].map(
                  (heading) => (
                    <th
                      key={heading}
                      scope="col"
                      className="pb-3 pr-4 font-semibold"
                    >
                      {heading}
                    </th>
                  ),
                )}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td
                    colSpan={4}
                    className="py-4 font-semibold mute"
                  >
                    
                  </td>
                </tr>
              ) : (
                <> <tr className="border-b border-gray-200 font-semibold">
                    <th
                      scope="row"
                      className="py-3 pr-4 text-left font-semibold"
                    >
                      Order and shipping updates
                    </th>
                    <td className="py-3 pr-4">Transactional</td>
                    <td className="py-3 pr-4">Email</td>
                    <td className="py-3 pr-4">
                      <input
                        type="checkbox"
                        aria-label="Order and shipping updates are always enabled by email"
                        checked
                        disabled
                        className="h-4 w-4 accent-black"
                      />
                    </td>
                  </tr>
                  <tr className="border-b border-gray-200 font-semibold">
                    <th
                      scope="row"
                      className="py-3 pr-4 text-left font-semibold"
                    >
                      Promotions and store news
                    </th>
                    <td className="py-3 pr-4">Marketing</td>
                    <td className="py-3 pr-4">Email</td>
                    <td className="py-3 pr-4">
                      <input
                        type="checkbox"
                        aria-label="Receive promotions and store news by email"
                        checked={preferences.promotions}
                        onChange={(event) =>
                          updatePreference("promotions", event.target.checked)
                        }
                        disabled={loading || loadFailed || saving}
                        className="h-4 w-4 accent-black"
                      />
                    </td>
                  </tr>
                  <tr className="border-b border-gray-200 font-semibold">
                    <th
                      scope="row"
                      className="py-3 pr-4 text-left font-semibold"
                    >
                      Account and security alerts
                    </th>
                    <td className="py-3 pr-4">Security</td>
                    <td className="py-3 pr-4">Email</td>
                    <td className="py-3 pr-4">
                      <input
                        type="checkbox"
                        aria-label="Receive account and security alerts by email"
                        checked={preferences.securityAlerts}
                        onChange={(event) =>
                          updatePreference(
                            "securityAlerts",
                            event.target.checked,
                          )
                        }
                        disabled={loading || loadFailed || saving}
                        className="h-4 w-4 accent-black"
                      />
                    </td>
                  </tr>
                 
                  <tr className="border-b border-gray-200 font-semibold">
                    <th
                      scope="row"
                      className="py-3 pr-4 text-left font-semibold"
                    >
                      Returns and refunds
                    </th>
                    <td className="py-3 pr-4">Transactional</td>
                    <td className="py-3 pr-4">Email</td>
                    <td className="py-3 pr-4">
                      <input
                        type="checkbox"
                        aria-label="Receive returns and refund updates by email"
                        checked={preferences.returnsRefunds}
                        onChange={(event) =>
                          updatePreference(
                            "returnsRefunds",
                            event.target.checked,
                          )
                        }
                        disabled={loading || loadFailed || saving}
                        className="h-4 w-4 accent-black"
                      />
                    </td>
                  </tr>
                  <tr className="border-b border-gray-200 font-semibold">
                    <th
                      scope="row"
                      className="py-3 pr-4 text-left font-semibold"
                    >
                      Back-in-stock alerts
                    </th>
                    <td className="py-3 pr-4">Product</td>
                    <td className="py-3 pr-4">Email</td>
                    <td className="py-3 pr-4">
                      <input
                        type="checkbox"
                        aria-label="Receive back-in-stock alerts by email"
                        checked={preferences.backInStock}
                        onChange={(event) =>
                          updatePreference("backInStock", event.target.checked)
                        }
                        disabled={loading || loadFailed || saving}
                        className="h-4 w-4 accent-black"
                      />
                    </td>
                  </tr>
                  <tr className="border-b border-gray-200 font-semibold">
                    <th
                      scope="row"
                      className="py-3 pr-4 text-left font-semibold"
                    >
                      New product announcements
                    </th>
                    <td className="py-3 pr-4">Marketing</td>
                    <td className="py-3 pr-4">Email</td>
                    <td className="py-3 pr-4">
                      <input
                        type="checkbox"
                        aria-label="Receive new product announcements by email"
                        checked={preferences.newProductAnnouncements}
                        onChange={(event) =>
                          updatePreference(
                            "newProductAnnouncements",
                            event.target.checked,
                          )
                        }
                        disabled={loading || loadFailed || saving}
                        className="h-4 w-4 accent-black"
                      />
                    </td>
                  </tr>
                </>
              )}
            </tbody>
          </table>
        </div>

        <div className="mt-3 flex items-center justify-between">
          {errorMessage ? (
            <p role="alert" className="text-xs font-medium text-red-600">
              {errorMessage}
            </p>
          ) : successMessage ? (
            <p role="status" className="text-xs font-medium text-green-700">
              {successMessage}
            </p>
          ) : (
            <span />
          )}
          <button
            type="button"
            onClick={() => void savePreferences()}
            disabled={loading || loadFailed || saving || !hasChanges}
            className="cursor-pointer border border-dashed p-1 px-2 text-xs font-semibold hover:opacity-60 disabled:cursor-wait disabled:opacity-50"
          >
            {saving ? "Saving…" : "Save"}
          </button>
        </div>
        <PushNotificationSettings />
      </section>
    </div>
  );
}
