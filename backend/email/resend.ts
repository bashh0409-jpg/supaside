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
    "Click the secure link below to confirm account deletion. This link expires in 15 minutes and can only be used once.",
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
    `<p><img src="cid:${LOGO_CONTENT_ID}" alt="Supaside" width="40" height="40" /></p>` +
    `<p>${escapeHtml(greeting)}</p>` +
    "<p>We received a request to permanently delete your Supaside account.</p>" +
    "<p>Click the secure link below to confirm account deletion. This link expires in 15 minutes and can only be used once.</p>" +
    `<p><a href="${escapeHtml(actionLink)}">Confirm account deletion</a></p>` +
    "<p>If you did not request this, you can ignore this email. Your account will remain active.</p>" +
    `<p>Questions? Reply to this email or write to <a href="mailto:${SUPPORT_EMAIL}">${SUPPORT_EMAIL}</a>.</p>` +
    "<p>The Supaside team</p>";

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
) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    throw new Error("RESEND_API_KEY is not configured");
  }

  const text = [
    "Hi there,",
    "",
    "Your account deletion has been completed. All account data has been deleted.",
    "",
    "We are sad to see you leave.",
    "",
    "If you have any feedback, just reply to this email. We would love to hear from you.",
    "",
    "The Supaside team",
  ].join("\n");

  const html =
    `<p><img src="cid:${LOGO_CONTENT_ID}" alt="Supaside" width="40" height="40" /></p>` +
    "<p>Hi there,</p>" +
    "<p>Your account deletion has been completed. All account data has been deleted.</p>" +
    "<p>We are sad to see you leave.</p>" +
    "<p>If you have any feedback, just reply to this email. We would love to hear from you.</p>" +
    `<p>Questions? Just reply to this email or write to <a href="mailto:${SUPPORT_EMAIL}">${SUPPORT_EMAIL}</a>.</p>` +
    
    "<p>The Supaside team</p>";
  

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
