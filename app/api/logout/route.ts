import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { assertSameOrigin, CsrfError } from "@/lib/csrf";
import { deleteDatabaseSession, getSessionCookieName } from "@/lib/session";

export async function POST(request: Request): Promise<NextResponse> {
  try {
    assertSameOrigin(request.headers);
  } catch (err) {
    if (err instanceof CsrfError) {
      return NextResponse.json({ error: err.message }, { status: 403 });
    }
    throw err;
  }

  const cookieStore = await cookies();
  const cookieName = getSessionCookieName();
  const sessionToken = cookieStore.get(cookieName)?.value;

  if (sessionToken) {
    await deleteDatabaseSession(sessionToken);
  }

  cookieStore.delete(cookieName);
  return NextResponse.json({ success: true });
}
