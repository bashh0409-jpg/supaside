import { NextRequest } from "next/server";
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
import { jsonError, jsonNoStore, jsonNoStoreError } from "./response";

export async function GET() {
  const config = getSupabaseConfig();
  const adminClient = createServiceRoleClient<AccountExportDatabase>();
  if (!config || !adminClient) {
    console.error("Account data export is not configured on the server.");
    return jsonNoStoreError(
      "Data export is unavailable. Please try again later.",
      503,
    );
  }

  const sessionClient = await createSupabaseServerClient(config);

  const {
    data: { user },
    error: userError,
  } = await sessionClient.auth.getUser();
  if (userError || !user) {
    return jsonNoStoreError("Sign in again before downloading your data.", 401);
  }

  try {
    const [exportResult, passkeyResult] = await Promise.all([
      adminClient.rpc("export_account_data", { p_user_id: user.id }),
      sessionClient.auth.passkey.list(),
    ]);

    const queryError = exportResult.error ?? passkeyResult.error;
    if (queryError) {
      console.error("Unable to load account data for export:", queryError);
      return jsonNoStoreError(
        "Unable to prepare your data export. Please try again.",
        500,
      );
    }

    if (!exportResult.data) {
      console.error("Account data export RPC returned no data.");
      return jsonNoStoreError(
        "Unable to prepare your data export. Please try again.",
        500,
      );
    }

    return jsonNoStore({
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
    });
  } catch (error) {
    console.error("Unable to prepare account data export:", error);
    return jsonNoStoreError(
      "Unable to prepare your data export. Please try again.",
      500,
    );
  }
}

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (!origin || origin !== request.nextUrl.origin) {
    return jsonError("Invalid request origin.", 403);
  }

  const config = getSupabaseConfig();
  if (!config) {
    return jsonError("Authentication is unavailable. Please try again later.", 503);
  }

  const sessionClient = await createSupabaseServerClient(config);

  const {
    data: { user },
    error: userError,
  } = await sessionClient.auth.getUser();
  if (userError || !user) {
    return jsonError("Sign in again before requesting account deletion.", 401);
  }

  if (!user.email) {
    return jsonError(
      "Your account does not have an email address for confirmation.",
      400,
    );
  }

  try {
    await createAccountDeletionConfirmation(
      user.id,
      user.email,
      request.nextUrl.origin,
    );
    return jsonNoStore({ email: user.email });
  } catch (error) {
    console.error("Unable to start account deletion confirmation:", error);
    return jsonNoStoreError(
      error instanceof AccountDeletionError
        ? error.message
        : "Unable to start account deletion. Please try again.",
      error instanceof AccountDeletionError ? error.status : 500,
    );
  }
}
