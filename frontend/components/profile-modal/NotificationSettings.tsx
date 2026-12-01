"use client";

import { useEffect, useState } from "react";
import { requireSupabaseBrowserClient } from "../../lib/supabase/browser";
import {
  getCachedProfile,
  invalidateCachedProfile,
  type ProfileRecord,
} from "../../lib/profile-cache";
import ProfileTabLayout from "./ProfileTabLayout";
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

type PreferenceRow = {
  key: keyof NotificationPreferences;
  profileField:
    | "email_promotions"
    | "email_security_alerts"
    | "email_returns_refunds"
    | "email_back_in_stock"
    | "email_new_product_announcements";
  fallback: boolean;
  label: string;
  category: string;
  ariaLabel: string;
};

const preferenceRows: PreferenceRow[] = [
  {
    key: "promotions",
    profileField: "email_promotions",
    fallback: false,
    label: "Promotions and store news",
    category: "Marketing",
    ariaLabel: "Receive promotions and store news by email",
  },
  {
    key: "securityAlerts",
    profileField: "email_security_alerts",
    fallback: true,
    label: "Account and security alerts",
    category: "Security",
    ariaLabel: "Receive account and security alerts by email",
  },
  {
    key: "returnsRefunds",
    profileField: "email_returns_refunds",
    fallback: false,
    label: "Returns and refunds",
    category: "Transactional",
    ariaLabel: "Receive returns and refund updates by email",
  },
  {
    key: "backInStock",
    profileField: "email_back_in_stock",
    fallback: false,
    label: "Back-in-stock alerts",
    category: "Product",
    ariaLabel: "Receive back-in-stock alerts by email",
  },
  {
    key: "newProductAnnouncements",
    profileField: "email_new_product_announcements",
    fallback: false,
    label: "New product announcements",
    category: "Marketing",
    ariaLabel: "Receive new product announcements by email",
  },
];

function getPreferences(profile: ProfileRecord): NotificationPreferences {
  return preferenceRows.reduce<NotificationPreferences>((preferences, row) => {
    preferences[row.key] = profile[row.profileField] ?? row.fallback;
    return preferences;
  }, {} as NotificationPreferences);
}

const defaultPreferences = getPreferences({
  full_name: null,
  phone: null,
  last_data_export_at: null,
  email_promotions: null,
  email_security_alerts: null,
  email_returns_refunds: null,
  email_back_in_stock: null,
  email_new_product_announcements: null,
});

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
        const data = await getCachedProfile(userId);

        const loadedPreferences = getPreferences(data);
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
      const supabase = requireSupabaseBrowserClient();

      const { error } = await supabase.from("profiles").upsert(
        {
          id: userId,
          ...preferenceRows.reduce<Record<string, boolean>>((values, row) => {
            values[row.profileField] = preferences[row.key];
            return values;
          }, {}),
        },
        { onConflict: "id" },
      );
      if (error) {
        throw error;
      }

      invalidateCachedProfile(userId);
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

  const hasChanges = preferenceRows.some(
    ({ key }) => preferences[key] !== savedPreferences[key],
  );

  return (
    <ProfileTabLayout>
      <section
        id="profile-notification-settings"
        aria-labelledby="notification-settings-title"
        className="w-full"
      >
        <h2 id="notification-settings-title" className="hidden">
          Email notifications
        </h2>

        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-[700px] border-collapse text-left text-xs">
            <caption className="sr-only">
              Email notification preferences
            </caption>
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
                  <td colSpan={4} className="py-4 font-semibold mute" />
                </tr>
              ) : (
                <>
                  <tr className="border-b border-gray-200 font-semibold">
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
                        className="h-4 w-4 accent-[#036914]"
                      />
                    </td>
                  </tr>
                  {preferenceRows.map((row) => (
                    <tr
                      key={row.key}
                      className="border-b border-gray-200 font-semibold"
                    >
                      <th
                        scope="row"
                        className="py-3 pr-4 text-left font-semibold"
                      >
                        {row.label}
                      </th>
                      <td className="py-3 pr-4">{row.category}</td>
                      <td className="py-3 pr-4">Email</td>
                      <td className="py-3 pr-4">
                        <input
                          type="checkbox"
                          aria-label={row.ariaLabel}
                          checked={preferences[row.key]}
                          onChange={(event) =>
                            updatePreference(row.key, event.target.checked)
                          }
                          disabled={loadFailed || saving}
                          className="h-4 w-4 accent-[#036914]"
                        />
                      </td>
                    </tr>
                  ))}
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
    </ProfileTabLayout>
  );
}
