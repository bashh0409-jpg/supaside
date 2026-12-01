import type { SupabaseClient } from "@supabase/supabase-js";
import { NextRequest, NextResponse } from "next/server";
import { getSupabaseConfig } from "@/shared/supabase/config";
import {
  createServiceRoleClient,
  createSupabaseServerClient,
} from "@/backend/supabase/server";
import type { PushDatabase } from "@/backend/push/database";
import { jsonNoStore, jsonNoStoreError } from "./response";
const allowedPushHosts = [
  "fcm.googleapis.com",
  "updates.push.services.mozilla.com",
  "web.push.apple.com",
  "notify.windows.com",
];

type PushContext = {
  userId: string;
  adminClient: SupabaseClient<PushDatabase>;
};

type PushContextResult =
  | { context: PushContext; response?: never }
  | { context?: never; response: NextResponse };

function hasSameOrigin(request: NextRequest) {
  return request.headers.get("origin") === request.nextUrl.origin;
}

async function getPushContext(
  request: NextRequest,
  requireSameOrigin: boolean,
): Promise<PushContextResult> {
  if (requireSameOrigin && !hasSameOrigin(request)) {
    return { response: jsonNoStoreError("Invalid request origin.", 403) };
  }

  const config = getSupabaseConfig();
  const adminClient = createServiceRoleClient<PushDatabase>();
  if (!config || !adminClient) {
    console.error("Push notifications are not configured on the server.");
    return {
      response: jsonNoStoreError(
        "Push notifications are unavailable. Please try again later.",
        503,
      ),
    };
  }

  const sessionClient = await createSupabaseServerClient(config);
  const {
    data: { user },
    error: userError,
  } = await sessionClient.auth.getUser();

  if (userError || !user) {
    return {
      response: jsonNoStoreError("Sign in to manage push notifications.", 401),
    };
  }

  return {
    context: {
      userId: user.id,
      adminClient,
    },
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isAllowedPushEndpoint(endpoint: string) {
  try {
    const url = new URL(endpoint);
    return (
      url.protocol === "https:" &&
      !url.username &&
      !url.password &&
      !url.port &&
      allowedPushHosts.some(
        (host) => url.hostname === host || url.hostname.endsWith(`.${host}`),
      )
    );
  } catch {
    return false;
  }
}

function parseSubscription(value: unknown) {
  if (!isRecord(value) || !isRecord(value.keys)) {
    return null;
  }

  const { endpoint, keys } = value;
  if (
    typeof endpoint !== "string" ||
    endpoint.length > 4096 ||
    !isAllowedPushEndpoint(endpoint) ||
    typeof keys.p256dh !== "string" ||
    typeof keys.auth !== "string" ||
    !/^[A-Za-z0-9_-]{16,512}$/.test(keys.p256dh) ||
    !/^[A-Za-z0-9_-]{16,512}$/.test(keys.auth)
  ) {
    return null;
  }

  return { endpoint, p256dh: keys.p256dh, auth: keys.auth };
}

async function readJson(request: NextRequest): Promise<unknown> {
  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > 8192) {
    return null;
  }

  try {
    return await request.json();
  } catch {
    return null;
  }
}

export async function GET(request: NextRequest) {
  const result = await getPushContext(request, false);
  if (result.response) {
    return result.response;
  }

  const endpoint = request.nextUrl.searchParams.get("endpoint");
  if (!endpoint || !isAllowedPushEndpoint(endpoint)) {
    return jsonNoStoreError("A valid push endpoint is required.", 400);
  }

  const { data, error } = await result.context.adminClient
    .from("push_subscriptions")
    .select("endpoint")
    .eq("user_id", result.context.userId)
    .eq("endpoint", endpoint)
    .maybeSingle();

  if (error) {
    console.error("Unable to check push subscription:", error);
    return jsonNoStoreError("Unable to check push subscription.", 500);
  }

  return jsonNoStore({ subscribed: Boolean(data) });
}

export async function POST(request: NextRequest) {
  const result = await getPushContext(request, true);
  if (result.response) {
    return result.response;
  }

  const subscription = parseSubscription(await readJson(request));
  if (!subscription) {
    return jsonNoStoreError("Invalid push subscription.", 400);
  }

  const { error } = await result.context.adminClient
    .from("push_subscriptions")
    .upsert(
      {
        ...subscription,
        user_id: result.context.userId,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "endpoint" },
    );

  if (error) {
    console.error("Unable to save push subscription:", error);
    return jsonNoStoreError("Unable to save push subscription.", 500);
  }

  return jsonNoStore({ subscribed: true });
}

export async function DELETE(request: NextRequest) {
  const result = await getPushContext(request, true);
  if (result.response) {
    return result.response;
  }

  const body = await readJson(request);
  const endpoint =
    isRecord(body) && typeof body.endpoint === "string" ? body.endpoint : null;
  if (!endpoint || !isAllowedPushEndpoint(endpoint)) {
    return jsonNoStoreError("A valid push endpoint is required.", 400);
  }

  const { error } = await result.context.adminClient
    .from("push_subscriptions")
    .delete()
    .eq("user_id", result.context.userId)
    .eq("endpoint", endpoint);

  if (error) {
    console.error("Unable to remove push subscription:", error);
    return jsonNoStoreError("Unable to remove push subscription.", 500);
  }

  return jsonNoStore({ subscribed: false });
}

