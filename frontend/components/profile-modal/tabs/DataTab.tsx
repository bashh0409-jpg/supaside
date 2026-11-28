"use client";

import { useEffect, useState } from "react";
import { useCart } from "../../../lib/cart-context";
import { createSupabaseBrowserClient } from "../../../lib/supabase/browser";

type DataTabProps = {
  userId: string;
};

function getResponseError(value: unknown) {
  if (
    typeof value === "object" &&
    value !== null &&
    "error" in value &&
    typeof value.error === "string"
  ) {
    return value.error;
  }
  return null;
}

function getLastExportAt(value: unknown) {
  if (
    typeof value === "object" &&
    value !== null &&
    "last_data_export_at" in value &&
    typeof value.last_data_export_at === "string"
  ) {
    return value.last_data_export_at;
  }
  return null;
}

function formatDate(value: string | null) {
  if (!value) {
    return "—";
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat("en-ZA", { dateStyle: "medium" }).format(date);
}

export default function DataTab({ userId }: DataTabProps) {
  const { lines: cartLines, ready: cartReady } = useCart();
  const [exportPending, setExportPending] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);
  const [lastExportAt, setLastExportAt] = useState<string | null>(null);
  const [exportDateLoading, setExportDateLoading] = useState(true);
  const [deletePending, setDeletePending] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deleteClicks, setDeleteClicks] = useState(0);
  const [deleteConfirmationEmail, setDeleteConfirmationEmail] = useState<
    string | null
  >(null);

  useEffect(() => {
    let active = true;

    async function loadLastExportAt() {
      try {
        const supabase = createSupabaseBrowserClient();
        if (!supabase) {
          throw new Error("Supabase is not configured");
        }

        const { data, error } = await supabase
          .from("profiles")
          .select("last_data_export_at")
          .eq("id", userId)
          .maybeSingle();
        if (error) {
          throw error;
        }

        if (active) {
          setLastExportAt(data?.last_data_export_at ?? null);
        }
      } catch (error) {
        console.error("Unable to load the last data export date:", error);
        if (active) {
          setExportError("Unable to load the last data export date.");
        }
      } finally {
        if (active) {
          setExportDateLoading(false);
        }
      }
    }

    void loadLastExportAt();
    return () => {
      active = false;
    };
  }, [userId]);

  async function downloadAccountData() {
    setExportError(null);
    setExportPending(true);
    try {
      const response = await fetch("/api/account", {
        credentials: "same-origin",
        cache: "no-store",
      });
      const accountData: unknown = await response.json();
      if (!response.ok) {
        throw new Error(
          getResponseError(accountData) ??
            "Unable to download your data. Please try again.",
        );
      }
      const exportedAt = getLastExportAt(accountData);
      if (!exportedAt) {
        throw new Error("The export date was not returned. Please try again.");
      }

      const file = new Blob(
        [JSON.stringify({ accountData, localCart: cartLines }, null, 2)],
        { type: "application/json" },
      );
      const url = window.URL.createObjectURL(file);
      const link = document.createElement("a");
      link.href = url;
      link.download = `supaside-account-data-${new Date()
        .toISOString()
        .slice(0, 10)}.json`;
      link.click();
      setLastExportAt(exportedAt);
      window.setTimeout(() => window.URL.revokeObjectURL(url), 1000);
    } catch (error) {
      console.error("Unable to download account data:", error);
      setExportError(
        error instanceof Error
          ? error.message
          : "Unable to download your data. Please try again.",
      );
    } finally {
      setExportPending(false);
    }
  }

  async function sendDeletionConfirmationLink() {
    setDeleteError(null);
    setDeleteConfirmationEmail(null);
    setDeletePending(true);
    try {
      const response = await fetch("/api/account/deletion-confirmation", {
        method: "POST",
        credentials: "same-origin",
        cache: "no-store",
      });
      const result: unknown = await response.json();
      if (!response.ok) {
        throw new Error(
          getResponseError(result) ??
            "Unable to send a confirmation link. Please try again.",
        );
      }

      if (
        typeof result !== "object" ||
        result === null ||
        !("email" in result) ||
        typeof result.email !== "string"
      ) {
        throw new Error("The confirmation email could not be sent.");
      }

      setDeleteConfirmationEmail(result.email);
    } catch (error) {
      console.error("Unable to send account deletion confirmation:", error);
      setDeleteClicks(0);
      setDeleteError(
        error instanceof Error
          ? error.message
          : "Unable to send a confirmation link. Please try again.",
      );
    } finally {
      setDeletePending(false);
    }
  }

  function handleDeleteClick() {
    if (deletePending || deleteClicks >= 3) {
      return;
    }

    const nextClickCount = deleteClicks + 1;
    setDeleteClicks(nextClickCount);
    if (nextClickCount === 3) {
      void sendDeletionConfirmationLink();
    }
  }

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
        <section className="flex h-full flex-col">
          <div className="w-full overflow-x-auto">
            <table className="w-full min-w-[760px] border-collapse text-left text-xs">
              <caption className="sr-only">Account data actions</caption>
              <thead>
                <tr className="mute text-xs uppercase">
                  <th scope="col" className="pb-8 pr-4 font-semibold">
                    Data
                  </th>
                  <th scope="col" className="pb-8 pr-4 font-semibold">
                    Details
                  </th>
                  <th scope="col" className="pb-8 pr-4 font-semibold">
                    Date
                  </th>
                  <th scope="col" className="pb-8 pr-4 font-semibold">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-gray-200">
                  <th scope="row" className="py-2 pr-4 font-semibold">
                    Download your data
                  </th>
                  <td className="py-2 pr-4 font-semibold">
                    Profile, addresses, orders, carts, wishlist, reviews,
                    passkeys and browser cart
                  </td>
                  <td className="py-2 pr-4 font-semibold">
                    {exportDateLoading ? "Loading…" : formatDate(lastExportAt)}
                  </td>
                  <td className="py-2 pr-4">
                    <button
                      type="button"
                      onClick={() => void downloadAccountData()}
                      disabled={exportPending || deletePending || !cartReady}
                      className="cursor-pointer border border-black px-3 py-1 border-dashed text-xs font-semibold disabled:cursor-wait disabled:opacity-60"
                    >
                      {exportPending ? "Preparing…" : "Download"}
                    </button>
                  </td>
                </tr>
                <tr className="border-b border-gray-200">
                  <th scope="row" className="py-1 pr-4 font-semibold">
                    Delete account
                  </th>
                  <td className="py-1 pr-4 font-semibold">
                    Permanently deletes after email confirmation
                  </td>
                  <td className="py-1 pr-4 font-semibold">
                    —
                  </td>
                  <td className="py-1 pr-4">
                    <button
                      type="button"
                      onClick={handleDeleteClick}
                      disabled={deletePending || exportPending}
                      style={{
                        background:
                          deleteClicks === 3
                            ? "#dc2626"
                            : `linear-gradient(to right, #fecaca ${
                                (deleteClicks / 3) * 100
                              }%, transparent ${(deleteClicks / 3) * 100}%)`,
                        color: deleteClicks === 3 ? "#fff" : "#dc2626",
                      }}
                      className="cursor-pointer border border-dashed border-red-600 px-3 py-1 text-xs font-semibold transition-colors disabled:cursor-wait disabled:opacity-60"
                    >
                      {deletePending
                        ? "Sending link…"
                        : deleteConfirmationEmail
                          ? "Link sent"
                        : deleteClicks
                          ? `Tap again`
                          : "Delete"}
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          {exportError && (
            <p role="alert" className="mt-2 text-xs font-medium text-red-600">
              {exportError}
            </p>
          )}
          {deleteError && (
            <p role="alert" className="mt-2 text-xs font-medium text-red-600">
              {deleteError}
            </p>
          )}
          {deleteConfirmationEmail && (
            <p role="status" className="mt-2 text-xs max-w-xs font-semibold text-red-600">
              Confirmation link sent to {deleteConfirmationEmail}. Open it
              within 15 minutes to permanently delete your account.
            </p>
          )}
        </section>
      </div>
    </div>
  );
}
