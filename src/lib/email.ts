import nodemailer from "nodemailer";

const globalForSmtp = globalThis as unknown as {
  smtpTransporter: nodemailer.Transporter | undefined;
};

function getTransporter(): nodemailer.Transporter {
  if (!globalForSmtp.smtpTransporter) {
    globalForSmtp.smtpTransporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || "smtp-relay.brevo.com",
      port: Number(process.env.SMTP_PORT || 587),
      secure: false,
      requireTLS: true,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }
  return globalForSmtp.smtpTransporter;
}

function assertSmtpConfig() {
  if (
    !process.env.SMTP_HOST ||
    !process.env.SMTP_USER ||
    !process.env.SMTP_PASS ||
    !process.env.SMTP_FROM_EMAIL
  ) {
    throw new Error("SMTP configuration is incomplete");
  }
}

export async function sendEmail({
  to,
  subject,
  html,
  text,
}: {
  to: string;
  subject: string;
  html: string;
  text?: string;
}) {
  assertSmtpConfig();
  const transporter = getTransporter();

  try {
    return await transporter.sendMail({
      from: {
        name: process.env.SMTP_FROM_NAME || "ETHCONX.AI",
        address: process.env.SMTP_FROM_EMAIL!,
      },
      to,
      subject,
      html,
      text,
    });
  } catch (error) {
    console.error("[SMTP] Email delivery failed:", {
      message: error instanceof Error ? error.message : "Unknown SMTP error",
      code: typeof error === "object" && error !== null && "code" in error ? (error as { code?: unknown }).code : undefined,
    });
    throw new Error("Email delivery failed");
  }
}

export async function verifySmtpConnection(): Promise<{ ok: boolean; message: string }> {
  assertSmtpConfig();
  const transporter = getTransporter();
  await transporter.verify();
  return { ok: true, message: "SMTP connection and authentication verified" };
}
