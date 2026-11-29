import { createClient } from "@supabase/supabase-js";
import {
  sendNotification,
  setVapidDetails,
  type PushSubscription,
} from "web-push";
import { getSupabaseConfig } from "@/shared/supabase/config";
import type { PushDatabase } from "./database";

type PushPayload = {
  title: string;
  body: string;
  url?: string;
  tag?: string;
};

export class PushConfigurationError extends Error {}

function getAdminClient() {
  const config = getSupabaseConfig();
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!config || !serviceRoleKey) {
    throw new PushConfigurationError(
      "Push delivery is not configured on the server.",
    );
  }

  return createClient<PushDatabase>(config.url, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

function configureVapid() {
  const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;
  if (!publicKey || !privateKey) {
    throw new PushConfigurationError(
      "Push delivery is not configured on the server.",
    );
  }

  setVapidDetails(
    process.env.VAPID_SUBJECT ?? "mailto:info@supaside.store",
    publicKey,
    privateKey,
  );
}

function isExpiredSubscription(error: unknown): error is { statusCode: number } {
  return (
    typeof error === "object" &&
    error !== null &&
    "statusCode" in error &&
    (error.statusCode === 404 || error.statusCode === 410)
  );
}

function isValidPayload(payload: PushPayload) {
  return (
    payload.title.trim().length > 0 &&
    payload.title.length <= 80 &&
    payload.body.length <= 180 &&
    (!payload.url || (payload.url.startsWith("/") && !payload.url.startsWith("//"))) &&
    (!payload.tag || payload.tag.length <= 32)
  );
}

export async function sendPushNotificationToUser(
  userId: string,
  payload: PushPayload,
) {
  if (!userId || !isValidPayload(payload)) {
    throw new Error("Invalid push notification details.");
  }

  configureVapid();
  const adminClient = getAdminClient();
  const { data, error } = await adminClient
    .from("push_subscriptions")
    .select("endpoint, p256dh, auth")
    .eq("user_id", userId);

  if (error) {
    console.error("Unable to load push subscriptions:", error);
    throw new Error("Unable to load push subscriptions.");
  }

  const subscriptions = data ?? [];
  const notification = JSON.stringify({
    title: payload.title.trim(),
    body: payload.body,
    url: payload.url ?? "/",
    tag: payload.tag,
  });

  const results = await Promise.all(
    subscriptions.map(async (subscription) => {
      const pushSubscription: PushSubscription = {
        endpoint: subscription.endpoint,
        keys: {
          p256dh: subscription.p256dh,
          auth: subscription.auth,
        },
      };

      try {
        await sendNotification(pushSubscription, notification, {
          TTL: 60,
          urgency: "normal",
        });
        return { status: "sent" as const };
      } catch (sendError) {
        if (isExpiredSubscription(sendError)) {
          const { error: deleteError } = await adminClient
            .from("push_subscriptions")
            .delete()
            .eq("user_id", userId)
            .eq("endpoint", subscription.endpoint);

          if (deleteError) {
            return { status: "failed" as const, error: deleteError };
          }

          return { status: "expired" as const };
        }

        return { status: "failed" as const, error: sendError };
      }
    }),
  );

  const failures = results.filter((result) => result.status === "failed");
  if (failures.length > 0) {
    failures.forEach((failure) => {
      if (failure.status === "failed") {
        console.error("Unable to send a push notification:", failure.error);
      }
    });
    throw new Error("Unable to send one or more push notifications.");
  }

  return results.filter((result) => result.status === "sent").length;
}
