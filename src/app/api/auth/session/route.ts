import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth-server";

export async function GET() {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ session: null, user: null, role: null });
  }

  const user = {
    id: session.userId,
    email: session.email,
    user_metadata: {
      full_name: session.fullName,
      organization: session.organization ?? undefined,
      role: session.role,
    },
  };

  return NextResponse.json({
    session: { access_token: "http-only-cookie", user },
    user,
    role: session.role,
  });
}
