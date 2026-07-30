import { NextResponse } from "next/server";
import { __capturedEmails } from "@/lib/resend";

export async function GET(request: Request): Promise<NextResponse> {
  if (process.env.CAPTURE_EMAILS !== "1") {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }
  const url = new URL(request.url);
  const to = url.searchParams.get("to");
  const match = [...__capturedEmails].reverse().find((e) => e.to === to);
  return NextResponse.json({ link: match?.link ?? null });
}
