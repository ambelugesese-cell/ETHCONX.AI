import { NextResponse } from "next/server";
import { getEmailDiagnostics } from "@/lib/email/brevo";

export async function GET() {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const diagnostics = getEmailDiagnostics();
  return NextResponse.json(diagnostics, {
    status: diagnostics.configured ? 200 : 500,
  });
}
