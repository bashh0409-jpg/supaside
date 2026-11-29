"use client";

import { useEffect, useState } from "react";

type PushStatus = "checking" | "unsupported" | "disabled" | "enabled";

function decodeVapidPublicKey(value: string) {
  const padding = "=".repeat((4 - (value.length % 4)) % 4);
  const base64 = (value + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  const output = new Uint8Array(rawData.length);

  for (let index = 0; index < rawData.length; index += 1) {
    output[index] = rawData.charCodeAt(index);
  }

  return output;
}

async function readResponseError(response: Response, fallback: string) {
  const data = (await response.json().catch(() => null)) as
    | { error?: unknown }
    | null;
  return typeof data?.error === "string" ? data.error : fallback;
}

export default function PushNotificationSettings() {
  const [status, setStatus] = useState<PushStatus>("checking");
  const [busy, setBusy] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function checkSubscription() {
      if (
        !("serviceWorker" in navigator) ||
        !("PushManager" in window) ||
        !("Notification" in window)
      ) {
        setStatus("unsupported");
        return;
      }

      try {
        const registration = await navigator.serviceWorker.getRegistration("/");
        const subscription = await registration?.pushManager.getSubscription();
        if (!subscription) {
          if (active) {
            setStatus("disabled");
          }
          return;
        }

        const response = await fetch(
          `/api/push/subscriptions?endpoint=${encodeURIComponent(subscription.endpoint)}`,
          { cache: "no-store" },
        );
        if (!response.ok) {
          throw new Error(
            await readResponseError(
              response,
              "Unable to check push notification status.",
            ),
          );
        }

        const data = (await response.json()) as { subscribed?: boolean };
        if (active) {
          setStatus(data.subscribed ? "enabled" : "disabled");
        }
      } catch (error) {
        console.error("Unable to check browser push settings:", error);
        if (active) {
          setStatus("disabled");
          setErrorMessage("Unable to check push notification status.");
        }
      }
    }

    void checkSubscription();
    return () => {
      active = false;
    };
  }, []);

  async function enablePush() {
    setBusy(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
      if (!publicKey) {
        throw new Error(
          "Push notifications are not configured. Please try again later.",
        );
      }

      if (Notification.permission === "denied") {
        throw new Error(
          "Notifications are blocked in your browser settings.",
        );
      }

      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        throw new Error("Allow notifications in your browser to continue.");
      }

      const registration = await navigator.serviceWorker.register("/sw.js", {
        scope: "/",
      });
      const readyRegistration = await navigator.serviceWorker.ready;
      const pushManager =
        readyRegistration.scope === registration.scope
          ? readyRegistration.pushManager
          : registration.pushManager;
      const subscription =
        (await pushManager.getSubscription()) ??
        (await pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: decodeVapidPublicKey(publicKey),
        }));

      const response = await fetch("/api/push/subscriptions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(subscription.toJSON()),
      });
      if (!response.ok) {
        throw new Error(
          await readResponseError(response, "Unable to enable push notifications."),
        );
      }

      setStatus("enabled");
      setSuccessMessage("Push notifications are enabled on this device.");
    } catch (error) {
      console.error("Unable to enable browser push notifications:", error);
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Unable to enable push notifications.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function disablePush() {
    setBusy(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      const registration = await navigator.serviceWorker.getRegistration("/");
      const subscription = await registration?.pushManager.getSubscription();
      if (subscription) {
        const response = await fetch("/api/push/subscriptions", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ endpoint: subscription.endpoint }),
        });
        if (!response.ok) {
          throw new Error(
            await readResponseError(
              response,
              "Unable to disable push notifications.",
            ),
          );
        }

        await subscription.unsubscribe();
      }

      setStatus("disabled");
      setSuccessMessage("Push notifications are disabled on this device.");
    } catch (error) {
      console.error("Unable to disable browser push notifications:", error);
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Unable to disable push notifications.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <section
      aria-labelledby="push-notification-settings-title"
      className="mt-8  pt-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3
            id="push-notification-settings-title"
            className="text-sm  font-semibold"
          >
            Browser push notifications
          </h3>
          <p className="mt-1 text-xs font-medium mute">
            Get Supaside updates in your browser, even when the site is closed.
          </p>
        </div>
        {status === "unsupported" ? (
          <p className="text-xs font-medium mute">
            This browser does not support push notifications.
          </p>
        ) : status === "enabled" ? (
          <button
            type="button"
            onClick={() => void disablePush()}
            disabled={busy}
            className="cursor-pointer border border-dashed p-1 px-2 text-xs font-semibold hover:opacity-60 disabled:cursor-wait disabled:opacity-50"
          >
            {busy ? "Working…" : "Turn off"}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => void enablePush()}
            disabled={busy || status === "checking"}
            className="cursor-pointer border border-dashed p-1 px-2 text-xs font-semibold hover:opacity-60 disabled:cursor-wait disabled:opacity-50"
          >
            {busy
              ? "Working…"
              : status === "checking"
                ? "Checking…"
                : "Enable push"}
          </button>
        )}
      </div>
      {errorMessage && (
        <p role="alert" className="mt-3 text-xs font-medium text-red-600">
          {errorMessage}
        </p>
      )}
      {successMessage && (
        <p role="status" className="mt-3 text-xs font-medium text-green-700">
          {successMessage}
        </p>
      )}
    </section>
  );
}
