import nodemailer from "nodemailer";

/**
 * Password-reset email delivery.
 * Configured via SMTP_URL (single URL) or SMTP_HOST/SMTP_PORT/SMTP_SECURE/
 * SMTP_USER/SMTP_PASS, with SMTP_FROM and APP_BASE_URL (default
 * http://localhost:8080) for the link. Returns false when no transport is
 * configured so callers can fall back to dev logging.
 */
export async function sendPasswordResetEmail(to: string, token: string): Promise<boolean> {
  const url = process.env["SMTP_URL"];
  const host = process.env["SMTP_HOST"];
  if (!url && !host) return false;
  try {
    const transporter = url
      ? nodemailer.createTransport(url)
      : nodemailer.createTransport({
          host,
          port: Number(process.env["SMTP_PORT"] ?? 587),
          secure: process.env["SMTP_SECURE"] === "true",
          auth: process.env["SMTP_USER"]
            ? { user: process.env["SMTP_USER"], pass: process.env["SMTP_PASS"] ?? "" }
            : undefined,
        });
    const base = (process.env["APP_BASE_URL"] ?? "http://localhost:8080").replace(/\/$/, "");
    const from = process.env["SMTP_FROM"] ?? "dsa-trace <no-reply@dsa-trace.local>";
    await transporter.sendMail({
      from,
      to,
      subject: "Reset your dsa-trace password",
      text: [
        "We received a request to reset your dsa-trace password.",
        "",
        `Reset link (valid for 1 hour): ${base}/?reset_token=${token}`,
        "",
        "If you did not request this, ignore this email — your password stays the same.",
      ].join("\n"),
    });
    return true;
  } catch {
    return false;
  }
}
