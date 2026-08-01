import { Resend } from "resend";

// Populated only when CAPTURE_EMAILS=1 (dev/test). Read by the dev-only
// /api/__dev/last-email route so E2E (which runs against a production build)
// can retrieve the verification/reset link without a real inbox.
//
// Backed by `globalThis` rather than a plain module-level array: Next.js's
// production build compiles this module into separate webpack chunks per
// route/action entry point (e.g. the signup Server Action and the
// /api/__dev/last-email Route Handler each get their own compiled copy), so
// a plain `export const __capturedEmails = []` would give each entry point
// its own isolated array. `globalThis` is a true process-wide singleton that
// every compiled copy of this module reads and writes through, so all
// entry points share one underlying list.
declare global {
  var __capturedEmailsStore: { to: string; link: string }[] | undefined;
}

export const __capturedEmails: { to: string; link: string }[] = (globalThis.__capturedEmailsStore ??= []);

// Construct lazily so the module loads even when RESEND_API_KEY is unset
// (e.g. build time, or MOCK_EMAIL_SEND=1 E2E runs).
function getClient(): Resend {
  return new Resend(process.env.RESEND_API_KEY ?? "");
}

export async function sendVerificationEmail(to: string, token: string): Promise<void> {
  const link = `${process.env.APP_URL}/verify-email?token=${encodeURIComponent(token)}`;
  if (process.env.CAPTURE_EMAILS === "1") __capturedEmails.push({ to, link });
  if (process.env.MOCK_EMAIL_SEND === "1") return;
  await getClient().emails.send({
    from: process.env.RESEND_FROM_EMAIL as string,
    to,
    subject: "Verify your CustomerETA email",
    html: `<p>Click to verify your email: <a href="${link}">${link}</a></p>`,
  });
}

export async function sendPasswordResetEmail(to: string, token: string): Promise<void> {
  const link = `${process.env.APP_URL}/reset-password?token=${encodeURIComponent(token)}`;
  if (process.env.CAPTURE_EMAILS === "1") __capturedEmails.push({ to, link });
  if (process.env.MOCK_EMAIL_SEND === "1") return;
  await getClient().emails.send({
    from: process.env.RESEND_FROM_EMAIL as string,
    to,
    subject: "Reset your CustomerETA password",
    html: `<p>Click to reset your password: <a href="${link}">${link}</a></p>`,
  });
}
