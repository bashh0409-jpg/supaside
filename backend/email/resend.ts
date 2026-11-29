import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { Resend } from "resend";

const SITE_URL = "https://www.supaside.store";
const FROM_EMAIL = "info@supaside.store";
const SUPPORT_EMAIL = "support@supaside.store";
const LOGO_CONTENT_ID = "supaside-logo";
const LOGO_PATH = join(process.cwd(), "public", "logo.jpg");

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function sendWelcomeEmail(
  to: string,
  userId: string,
  name?: string | null,
) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    throw new Error("RESEND_API_KEY is not configured");
  }

  const firstName = name?.trim().split(/\s+/)[0];
  const greeting = firstName ? `Hi ${firstName},` : "Hi there,";

  const text = [
    greeting,
    "",
    "Welcome to Supaside. Your email is verified and your account is ready.",
    "",
    "Here's what you can do with your account:",
    "- Browse products across all categories",
    "- Track your orders and manage returns",
    "- Save your shipping details for faster checkout",
    "- Update your name and contact number any time from your profile",
    "",
    `Discover your next favourite at ${SITE_URL}.`,
    "",
    `Questions? Just reply to this email or write to ${SUPPORT_EMAIL}.`,
    "",
    "The Supaside team",
  ].join("\n");

  const html =
    `<p><img src="cid:${LOGO_CONTENT_ID}" alt="Supaside" width="40" height="40" /></p>` +
    `<p>${escapeHtml(greeting)}</p>` +
    "<p>Welcome to Supaside.</p>" +
    "<p>Your email is verified and your account is ready.</p>" +
    "<p>Here's what you can do with your account:</p>" +
    "<ul>" +
    "<li>Browse products across all categories</li>" +
    "<li>Track your orders and manage returns</li>" +
    "<li>Save your shipping details for faster checkout</li>" +
    "<li>Update your name and contact number any time from your profile</li>" +
    "</ul>" +
    `<p>Discover your next favourite at <a href="${SITE_URL}">supaside.store</a>.</p>` +
    `<p>Questions? Just reply to this email or write to <a href="mailto:${SUPPORT_EMAIL}">${SUPPORT_EMAIL}</a>.</p>` +
    "<p>The Supaside team</p>";

  const resend = new Resend(apiKey);
  const logo = await readFile(LOGO_PATH);
  const { error } = await resend.emails.send(
    {
      from: `Supaside <${FROM_EMAIL}>`,
      to,
      replyTo: SUPPORT_EMAIL,
      subject: "Welcome to Supaside",
      text,
      html,
      attachments: [
        {
          content: logo,
          filename: "supaside-logo.jpg",
          contentType: "image/jpeg",
          contentId: LOGO_CONTENT_ID,
        },
      ],
    },
    { idempotencyKey: `welcome-user/${userId}` },
  );

  if (error) {
    throw new Error(
      `Resend could not send the welcome email: ${error.message}`,
    );
  }
}

export async function sendAccountDeletionEmail(
  to: string,
  actionLink: string,
  userId: string,
  confirmationId: string,
) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    throw new Error("RESEND_API_KEY is not configured");
  }

  const greeting = "Hi there,";
  const text = [
    greeting,
    "",
    "We received a request to permanently delete your Supaside account.",
    "Use the secure link below to confirm. This link expires in 15 minutes and can only be used once.",
    "",
    `Confirm account deletion: ${actionLink}`,
    "",
    "If you did not request this, you can ignore this email. Your account will remain active.",
    "",
    `Questions? Reply to this email or write to ${SUPPORT_EMAIL}.`,
    "",
    "The Supaside team",
  ].join("\n");

  const html =
    '<div style="background:#f5f5f5;padding:32px 16px;font-family:Arial,sans-serif;color:#18181b">' +
    '<div style="max-width:520px;margin:0 auto;background:#ffffff;padding:32px">' +
    `<p style="margin:0 0 24px"><img src="cid:${LOGO_CONTENT_ID}" alt="Supaside" width="40" height="40" /></p>` +
    `<p style="margin:0 0 16px">${escapeHtml(greeting)}</p>` +
    '<p style="margin:0 0 12px;font-size:20px;font-weight:700">Confirm your account deletion</p>' +
    '<p style="margin:0 0 24px;line-height:1.6">We received a request to permanently delete your Supaside account. This link expires in 15 minutes and can only be used once.</p>' +
    `<p style="margin:0 0 24px"><a href="${escapeHtml(actionLink)}" style="display:inline-block;background:#18181b;color:#ffffff;padding:12px 20px;text-decoration:none;font-weight:700">Confirm account deletion</a></p>` +
    '<p style="margin:0 0 20px;line-height:1.6">If you did not request this, you can ignore this email. Your account will remain active.</p>' +
    `<p style="margin:0;line-height:1.6">Questions? Reply to this email or write to <a href="mailto:${SUPPORT_EMAIL}" style="color:#18181b">${SUPPORT_EMAIL}</a>.</p>` +
    '<p style="margin:24px 0 0">The Supaside team</p>' +
    "</div></div>";

  const resend = new Resend(apiKey);
  const logo = await readFile(LOGO_PATH);
  const { error } = await resend.emails.send(
    {
      from: `Supaside <${FROM_EMAIL}>`,
      to,
      replyTo: SUPPORT_EMAIL,
      subject: "Confirm your Supaside account deletion",
      text,
      html,
      attachments: [
        {
          content: logo,
          filename: "supaside-logo.jpg",
          contentType: "image/jpeg",
          contentId: LOGO_CONTENT_ID,
        },
      ],
    },
    { idempotencyKey: `account-deletion/${userId}/${confirmationId}` },
  );

  if (error) {
    throw new Error(
      `Resend could not send the account deletion email: ${error.message}`,
    );
  }
}

export async function sendAccountDeletionCompletedEmail(
  to: string,
  userId: string,
  confirmationId: string,
  requestedAt: string,
  requestIp: string | null,
) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    throw new Error("RESEND_API_KEY is not configured");
  }

  const requestDate = new Date(requestedAt);
  if (Number.isNaN(requestDate.getTime())) {
    throw new Error("Account deletion request time is invalid");
  }

  const requestTime = new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone: "UTC",
  }).format(requestDate);
  const sourceDetails = requestIp
    ? `originating from IP address ${requestIp} `
    : "";
  const confirmationMessage =
    `Your request for account deletion ${sourceDetails}at ${requestTime} UTC ` +
    "has been confirmed, and all account data has been deleted.";
  const text = [
    "Hello,",
    "",
    confirmationMessage,
    "",
    "We are sad to see you leave.",
    "",
    "If you have any feedback for us, so that we can improve our services in the future for you and others to use, we would love to hear it. Just reply to this email to send us a message.",
    "",
    "The Supaside team",
  ].join("\n");

  const html =
    '<div style="background:#f5f5f5;padding:32px 16px;font-family:Arial,sans-serif;color:#18181b">' +
    '<div style="max-width:520px;margin:0 auto;background:#ffffff;padding:32px">' +
    `<p style="margin:0 0 24px"><img src="cid:${LOGO_CONTENT_ID}" alt="Supaside" width="40" height="40" /></p>` +
    '<p style="margin:0 0 16px">Hello,</p>' +
    '<p style="margin:0 0 12px;font-size:20px;font-weight:700">Account deletion confirmed</p>' +
    `<p style="margin:0 0 24px;line-height:1.6">${escapeHtml(confirmationMessage)}</p>` +
    '<p style="margin:0 0 16px;line-height:1.6">We are sad to see you leave.</p>' +
    '<p style="margin:0;line-height:1.6">If you have any feedback for us, so that we can improve our services in the future for you and others to use, we would love to hear it. Just reply to this email to send us a message.</p>' +
    '<p style="margin:24px 0 0">The Supaside team</p>' +
    "</div></div>";

  const resend = new Resend(apiKey);
  const logo = await readFile(LOGO_PATH);
  const { error } = await resend.emails.send(
    {
      from: `Supaside <${FROM_EMAIL}>`,
      to,
      replyTo: SUPPORT_EMAIL,
      subject: "Your Supaside account has been deleted",
      text,
      html,
      attachments: [
        {
          content: logo,
          filename: "supaside-logo.jpg",
          contentType: "image/jpeg",
          contentId: LOGO_CONTENT_ID,
        },
      ],
    },
    {
      idempotencyKey: `account-deletion-completed/${userId}/${confirmationId}`,
    },
  );

  if (error) {
    throw new Error(
      `Resend could not send the account deletion completion email: ${error.message}`,
    );
  }
}
