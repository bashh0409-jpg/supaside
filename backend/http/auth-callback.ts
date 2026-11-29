import { NextRequest, NextResponse } from "next/server";
import { getSupabaseConfig } from "@/shared/supabase/config";
import { createSupabaseServerClient } from "@/backend/supabase/server";
import {
  sendAccountDeletionCompletedEmail,
  sendWelcomeEmail,
} from "@/backend/email/resend";
import {
  AccountDeletionError,
  consumeAccountDeletionConfirmation,
  deleteAccountForUser,
  type AccountDeletionConfirmation,
} from "@/backend/account-deletion";

function redirectToLogin(request: NextRequest, query: string) {
  const response = NextResponse.redirect(
    new URL(`/login?${query}`, request.url),
  );
  response.headers.set("Cache-Control", "no-store");
  response.headers.set("Referrer-Policy", "no-referrer");
  return response;
}

function redirectToHomeWithDeletionNotice(
  request: NextRequest,
  completionEmailFailed: boolean,
) {
  const url = new URL("/", request.url);
  url.searchParams.set("account_deleted", "1");
  if (completionEmailFailed) {
    url.searchParams.set("deletion_email", "failed");
  }

  const response = NextResponse.redirect(url);
  response.headers.set("Cache-Control", "no-store");
  response.headers.set("Referrer-Policy", "no-referrer");
  return response;
}

async function completeAccountDeletion(
  confirmation: AccountDeletionConfirmation,
  knownEmail?: string | null,
) {
  const email = await deleteAccountForUser(confirmation.userId, knownEmail);
  if (!email) {
    console.error(
      "Account deleted, but no email address was available for the confirmation email.",
    );
    return true;
  }

  try {
    await sendAccountDeletionCompletedEmail(
      email,
      confirmation.userId,
      confirmation.confirmationId,
    );
    return false;
  } catch (emailError) {
    console.error(
      "Account deleted, but the completion email could not be sent:",
      emailError,
    );
    return true;
  }
}

function accountDeletionErrorRedirect(request: NextRequest, error: unknown) {
  console.error("Unable to complete account deletion from email link:", error);
  if (
    error instanceof AccountDeletionError &&
    error.status === 409 &&
    error.message.includes("six months")
  ) {
    return redirectToLogin(request, "error=account_deletion_order_retention");
  }
  return redirectToLogin(request, "error=account_deletion_failed");
}

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const deletionToken = request.nextUrl.searchParams.get("delete_request");

  if (!code && deletionToken) {
    if (!/^[A-Za-z0-9_-]{40,60}$/.test(deletionToken)) {
      return redirectToLogin(request, "error=account_deletion_link_invalid");
    }

    try {
      const confirmation =
        await consumeAccountDeletionConfirmation(deletionToken);
      if (!confirmation) {
        return redirectToLogin(
          request,
          "error=account_deletion_link_invalid",
        );
      }

      const completionEmailFailed =
        await completeAccountDeletion(confirmation);
      return redirectToHomeWithDeletionNotice(request, completionEmailFailed);
    } catch (error) {
      return accountDeletionErrorRedirect(request, error);
    }
  }

  if (!code) {
    return NextResponse.redirect(
      new URL("/login?error=callback_failed", request.url),
    );
  }

  const config = getSupabaseConfig();
  if (!config) {
    if (deletionToken) {
      return redirectToLogin(request, "error=auth_not_configured");
    }
    return NextResponse.redirect(
      new URL("/login?error=auth_not_configured", request.url),
    );
  }

  const supabase = await createSupabaseServerClient(config);

  const { data, error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) {
    console.error("Supabase auth callback failed:", error.message);
    if (deletionToken) {
      return redirectToLogin(request, "error=account_deletion_link_invalid");
    }
    return NextResponse.redirect(
      new URL("/login?error=callback_failed", request.url),
    );
  }

  if (deletionToken) {
    if (!data.user || !/^[A-Za-z0-9_-]{40,60}$/.test(deletionToken)) {
      return redirectToLogin(request, "error=account_deletion_link_invalid");
    }

    try {
      const deletionConfirmation = await consumeAccountDeletionConfirmation(
        deletionToken,
        data.user.id,
      );
      if (!deletionConfirmation) {
        return redirectToLogin(request, "error=account_deletion_link_invalid");
      }

      const completionEmailFailed = await completeAccountDeletion(
        deletionConfirmation,
        data.user.email,
      );

      const { error: signOutError } = await supabase.auth.signOut({
        scope: "local",
      });
      if (signOutError) {
        console.error(
          "Account deleted, but clearing the local auth session failed:",
          signOutError,
        );
      }
      return redirectToHomeWithDeletionNotice(request, completionEmailFailed);
    } catch (error) {
      return accountDeletionErrorRedirect(request, error);
    }
  }

  const shouldSendWelcomeEmail =
    data.user?.user_metadata.signup_flow === "email" ||
    request.nextUrl.searchParams.get("welcome") === "1";
  if (shouldSendWelcomeEmail) {
    if (!data.user?.email) {
      console.error("Verified signup has no email address for welcome email.");
      return NextResponse.redirect(
        new URL("/login?error=welcome_email_failed", request.url),
      );
    }

    try {
      await sendWelcomeEmail(data.user.email, data.user.id);
    } catch (error) {
      console.error("Unable to send the Supaside welcome email:", error);
      return NextResponse.redirect(
        new URL("/login?error=welcome_email_failed", request.url),
      );
    }

    const { error: metadataError } = await supabase.auth.updateUser({
      data: { signup_flow: null },
    });
    if (metadataError) {
      console.error(
        "Unable to clear the welcome-email signup marker:",
        metadataError.message,
      );
    }
  }

  return NextResponse.redirect(new URL("/", request.url));
}
