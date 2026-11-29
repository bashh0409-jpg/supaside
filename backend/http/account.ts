import { isIP } from "node:net";
import { NextRequest, NextResponse } from "next/server";
import { getSupabaseConfig } from "@/shared/supabase/config";
import {
  createServiceRoleClient,
  createSupabaseServerClient,
} from "@/backend/supabase/server";
import type { AccountExportDatabase } from "@/backend/account-export";
import {
  AccountDeletionError,
  createAccountDeletionConfirmation,
} from "@/backend/account-deletion";

function getRequestIp(request: NextRequest) {
  const candidates = [
    request.headers.get("x-real-ip"),
    request.headers.get("x-forwarded-for")?.split(",")[0],
  ];

  for (const candidate of candidates) {
    const ip = candidate?.trim();
    if (ip && isIP(ip)) {
      return ip;
    }
  }

  return null;
}

export async function GET() {
  const config = getSupabaseConfig();
  const adminClient = createServiceRoleClient<AccountExportDatabase>();
  if (!config || !adminClient) {
    console.error("Account data export is not configured on the server.");
    return NextResponse.json(
      { error: "Data export is unavailable. Please try again later." },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }

  const sessionClient = await createSupabaseServerClient(config);

  const {
    data: { user },
    error: userError,
  } = await sessionClient.auth.getUser();
  if (userError || !user) {
    return NextResponse.json(
      { error: "Sign in again before downloading your data." },
      { status: 401, headers: { "Cache-Control": "no-store" } },
    );
  }

  try {
    const [exportResult, passkeyResult] = await Promise.all([
      adminClient.rpc("export_account_data", { p_user_id: user.id }),
      sessionClient.auth.passkey.list(),
    ]);

    const queryError = exportResult.error ?? passkeyResult.error;
    if (queryError) {
      console.error("Unable to load account data for export:", queryError);
      return NextResponse.json(
        { error: "Unable to prepare your data export. Please try again." },
        { status: 500, headers: { "Cache-Control": "no-store" } },
      );
    }

    if (!exportResult.data) {
      console.error("Account data export RPC returned no data.");
      return NextResponse.json(
        { error: "Unable to prepare your data export. Please try again." },
        { status: 500, headers: { "Cache-Control": "no-store" } },
      );
    }

    return NextResponse.json(
      {
        ...exportResult.data,
        account: {
          id: user.id,
          email: user.email ?? null,
          phone: user.phone ?? null,
          createdAt: user.created_at,
          lastSignInAt: user.last_sign_in_at ?? null,
          metadata: user.user_metadata,
        },
        passkeys: passkeyResult.data ?? [],
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("Unable to prepare account data export:", error);
    return NextResponse.json(
      { error: "Unable to prepare your data export. Please try again." },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }
}

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (!origin || origin !== request.nextUrl.origin) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  const config = getSupabaseConfig();
  if (!config) {
    return NextResponse.json(
      { error: "Authentication is unavailable. Please try again later." },
      { status: 503 },
    );
  }

  const sessionClient = await createSupabaseServerClient(config);

  const {
    data: { user },
    error: userError,
  } = await sessionClient.auth.getUser();
  if (userError || !user) {
    return NextResponse.json(
      { error: "Sign in again before requesting account deletion." },
      { status: 401 },
    );
  }

  if (!user.email) {
    return NextResponse.json(
      { error: "Your account does not have an email address for confirmation." },
      { status: 400 },
    );
  }

  try {
    await createAccountDeletionConfirmation(
      user.id,
      user.email,
      request.nextUrl.origin,
      getRequestIp(request),
    );
    return NextResponse.json(
      { email: user.email },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("Unable to start account deletion confirmation:", error);
    return NextResponse.json(
      {
        error:
          error instanceof AccountDeletionError
            ? error.message
            : "Unable to start account deletion. Please try again.",
      },
      {
        status:
          error instanceof AccountDeletionError ? error.status : 500,
        headers: { "Cache-Control": "no-store" },
      },
    );
  }
}
