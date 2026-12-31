import { NextResponse } from "next/server";

export async function GET() {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const hasApiKey = Boolean(process.env.BREVO_API_KEY?.trim());
  const senderEmail = process.env.BREVO_SENDER_EMAIL?.trim() || null;

  if (!hasApiKey || !senderEmail) {
    return NextResponse.json(
      { ok: false, error: "BREVO_API_KEY or BREVO_SENDER_EMAIL is not configured" },
      { status: 500 },
    );
  }

  return NextResponse.json({
    ok: true,
    provider: "brevo-rest-api",
    senderEmail,
  });
}
