import { NextResponse } from "next/server";
import { verifySmtpConnection } from "@/lib/email";

export async function GET() {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  try {
    const result = await verifySmtpConnection();
    return NextResponse.json(result);
  } catch (error) {
    console.error("[SMTP] Verification failed:", {
      message: error instanceof Error ? error.message : "Unknown SMTP error",
    });
    return NextResponse.json(
      { ok: false, error: "SMTP verification failed. Check server logs and SMTP_* env vars." },
      { status: 500 },
    );
  }
}
