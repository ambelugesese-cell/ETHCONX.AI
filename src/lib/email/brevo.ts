import { createHash } from "node:crypto";

export interface SendEmailOptions {
  to: {
    email: string;
    name?: string;
  };
  subject: string;
  htmlContent: string;
  textContent?: string;
}

export interface SendEmailResult {
  success: boolean;
  messageId?: string;
}

const BREVO_API_URL = "https://api.brevo.com/v3/smtp/email";
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const REQUEST_TIMEOUT_MS = 10_000;

export async function sendEmail(options: SendEmailOptions): Promise<SendEmailResult> {
  const apiKey = process.env.BREVO_API_KEY?.trim();
  const senderEmail = process.env.BREVO_SENDER_EMAIL?.trim();
  const senderName = process.env.BREVO_SENDER_NAME?.trim() || "ETHCONX.AI";

  const fingerprint = apiKey
    ? createHash("sha256").update(apiKey).digest("hex").slice(0, 16)
    : null;

  console.info("[Brevo configuration diagnostic]", {
    keyPresent: Boolean(apiKey),
    keyLength: apiKey?.length ?? 0,
    keyFingerprint: fingerprint,
    senderEmailPresent: Boolean(senderEmail),
    senderNamePresent: Boolean(process.env.BREVO_SENDER_NAME?.trim()),
    vercelEnv: process.env.VERCEL_ENV || process.env.NODE_ENV,
  });

  if (!apiKey) {
    console.error("[Brevo] Missing BREVO_API_KEY environment variable");
    throw new Error("Email service configuration is incomplete");
  }

  if (!senderEmail || !EMAIL_REGEX.test(senderEmail)) {
    console.error("[Brevo] Missing or invalid BREVO_SENDER_EMAIL environment variable");
    throw new Error("Email service configuration is incomplete");
  }

  const recipientEmail = options.to?.email?.trim();
  if (!recipientEmail || !EMAIL_REGEX.test(recipientEmail)) {
    throw new Error("Invalid recipient email address");
  }

  if (!options.subject?.trim() || !options.htmlContent?.trim()) {
    throw new Error("Email subject and HTML content are required");
  }

  const payload: Record<string, unknown> = {
    sender: {
      name: senderName,
      email: senderEmail,
    },
    to: [
      {
        email: recipientEmail,
        ...(options.to.name ? { name: options.to.name } : {}),
      },
    ],
    subject: options.subject,
    htmlContent: options.htmlContent,
  };

  if (options.textContent) {
    payload.textContent = options.textContent;
  }

  let response: Response;
  try {
    response = await fetch(BREVO_API_URL, {
      method: "POST",
      headers: {
        accept: "application/json",
        "api-key": apiKey,
        "content-type": "application/json",
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  } catch (error) {
    const isTimeout =
      error instanceof Error && (error.name === "TimeoutError" || error.name === "AbortError");
    console.error("[Brevo] Network error during email delivery:", {
      type: isTimeout ? "timeout" : "network_error",
      message: error instanceof Error ? error.message : "Unknown network error",
    });
    throw new Error("Email delivery failed");
  }

  if (!response.ok) {
    let errorCode: string | undefined;
    let errorMessage: string | undefined;
    try {
      const errBody = (await response.json()) as { code?: string; message?: string };
      errorCode = errBody?.code;
      errorMessage = errBody?.message;
    } catch {
      // ignore non-JSON error body
    }

    console.error("[Brevo] API rejected email request:", {
      status: response.status,
      code: errorCode,
      message: errorMessage,
    });
    throw new Error("Email delivery failed");
  }

  try {
    const data = (await response.json()) as { messageId?: string };
    console.info("[Brevo] Email accepted:", { messageId: data?.messageId });
    return {
      success: true,
      messageId: data?.messageId,
    };
  } catch {
    return { success: true };
  }
}

export function getEmailDiagnostics() {
  const apiKeyPresent = Boolean(process.env.BREVO_API_KEY?.trim());
  const senderEmailPresent = Boolean(process.env.BREVO_SENDER_EMAIL?.trim());
  const senderNamePresent = Boolean(process.env.BREVO_SENDER_NAME?.trim());

  return {
    configured: apiKeyPresent && senderEmailPresent,
    provider: "Brevo" as const,
    apiKeyPresent,
    senderEmailPresent,
    senderNamePresent,
  };
}
