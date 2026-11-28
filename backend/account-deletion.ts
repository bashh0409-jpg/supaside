import { createHash, randomBytes } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { getSupabaseConfig } from "@/shared/supabase/config";
import { sendAccountDeletionEmail } from "@/backend/email/resend";

const CONFIRMATION_LIFETIME_MS = 15 * 60 * 1000;

export class AccountDeletionError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = "AccountDeletionError";
  }
}

function getAdminClient() {
  const config = getSupabaseConfig();
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!config || !serviceRoleKey) {
    throw new AccountDeletionError(
      "Account deletion is unavailable. Please try again later.",
      503,
    );
  }

  return createClient(config.url, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

function hashConfirmationToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

function subtractSixCalendarMonths(date: Date) {
  const result = new Date(date);
  const day = result.getUTCDate();
  result.setUTCDate(1);
  result.setUTCMonth(result.getUTCMonth() - 6);
  const lastDay = new Date(
    Date.UTC(result.getUTCFullYear(), result.getUTCMonth() + 1, 0),
  ).getUTCDate();
  result.setUTCDate(Math.min(day, lastDay));
  return result.toISOString();
}

export async function createAccountDeletionConfirmation(
  userId: string,
  email: string,
  origin: string,
) {
  const adminClient = getAdminClient();
  const { data: recentRequest, error: recentRequestError } = await adminClient
    .from("account_deletion_requests")
    .select("created_at")
    .eq("user_id", userId)
    .gt("created_at", new Date(Date.now() - 60_000).toISOString())
    .limit(1)
    .maybeSingle();
  if (recentRequestError) {
    console.error("Unable to check account deletion request rate:", recentRequestError);
    throw new AccountDeletionError(
      "Unable to start account deletion. Please try again.",
      500,
    );
  }
  if (recentRequest) {
    throw new AccountDeletionError(
      "A confirmation link was sent recently. Wait a minute before requesting another.",
      429,
    );
  }

  const token = randomBytes(32).toString("base64url");
  const { error: clearError } = await adminClient
    .from("account_deletion_requests")
    .delete()
    .eq("user_id", userId);
  if (clearError) {
    console.error("Unable to replace pending account deletion confirmation:", clearError);
    throw new AccountDeletionError(
      "Unable to start account deletion. Please try again.",
      500,
    );
  }

  const { error } = await adminClient.from("account_deletion_requests").insert({
    user_id: userId,
    token_hash: hashConfirmationToken(token),
    expires_at: new Date(Date.now() + CONFIRMATION_LIFETIME_MS).toISOString(),
  });
  if (error) {
    console.error("Unable to create account deletion confirmation:", error);
    throw new AccountDeletionError(
      "Unable to start account deletion. Please try again.",
      500,
    );
  }

  const callbackUrl = new URL("/auth/callback", origin);
  callbackUrl.searchParams.set("delete_request", token);
  const { data: linkData, error: linkError } =
    await adminClient.auth.admin.generateLink({
      type: "magiclink",
      email,
      options: { redirectTo: callbackUrl.toString() },
    });

  if (
    linkError ||
    !linkData ||
    linkData.user.id !== userId ||
    !linkData.properties.action_link
  ) {
    console.error(
      "Unable to generate account deletion email link:",
      linkError ?? "Generated link did not match the authenticated account.",
    );
    const { error: cleanupError } = await adminClient
      .from("account_deletion_requests")
      .delete()
      .eq("token_hash", hashConfirmationToken(token));
    if (cleanupError) {
      console.error("Unable to clear an unsent deletion confirmation:", cleanupError);
    }
    throw new AccountDeletionError(
      "Unable to prepare the confirmation email. Please try again.",
      500,
    );
  }

  const confirmationId = hashConfirmationToken(token);
  try {
    await sendAccountDeletionEmail(
      email,
      linkData.properties.action_link,
      userId,
      confirmationId,
    );
  } catch (sendError) {
    console.error("Unable to send account deletion confirmation email:", sendError);
    const { error: cleanupError } = await adminClient
      .from("account_deletion_requests")
      .delete()
      .eq("token_hash", confirmationId);
    if (cleanupError) {
      console.error("Unable to clear an unsent deletion confirmation:", cleanupError);
    }
    throw new AccountDeletionError(
      "Unable to send the confirmation email. Please try again.",
      502,
    );
  }
}

export async function consumeAccountDeletionConfirmation(
  userId: string,
  token: string,
) {
  const adminClient = getAdminClient();
  const { data, error } = await adminClient
    .from("account_deletion_requests")
    .delete()
    .eq("user_id", userId)
    .eq("token_hash", hashConfirmationToken(token))
    .gt("expires_at", new Date().toISOString())
    .select("user_id")
    .maybeSingle();

  if (error) {
    console.error("Unable to verify account deletion confirmation:", error);
    throw new AccountDeletionError(
      "Unable to verify the deletion link. Please try again.",
      500,
    );
  }

  return Boolean(data);
}

export async function deleteAccountForUser(userId: string) {
  const adminClient = getAdminClient();
  const { data: recentOrder, error: orderError } = await adminClient
    .from("orders")
    .select("id")
    .eq("user_id", userId)
    .gte("created_at", subtractSixCalendarMonths(new Date()))
    .limit(1)
    .maybeSingle();

  if (orderError) {
    console.error("Unable to check order retention before account deletion:", orderError);
    throw new AccountDeletionError(
      "Unable to verify your order history. Please try again.",
      500,
    );
  }
  if (recentOrder) {
    throw new AccountDeletionError(
      "Your account cannot be deleted until six months have passed since your latest order.",
      409,
    );
  }

  const { error: deleteError } =
    await adminClient.auth.admin.deleteUser(userId);
  if (deleteError) {
    console.error("Unable to delete the Supabase account:", deleteError);
    if (deleteError.code === "23503") {
      throw new AccountDeletionError(
        "Your account has records that need to be retained. Please contact support to complete deletion.",
        409,
      );
    }

    throw new AccountDeletionError(
      "Unable to delete your account. Please try again.",
      500,
    );
  }
}
