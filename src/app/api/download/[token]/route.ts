import { NextRequest, NextResponse } from "next/server";
import { resolveDownload } from "@/lib/download";

export const runtime = "nodejs";

/**
 * GET /api/download/[token]
 * Validates the token (paid order, not expired) and 302-redirects to a
 * short-lived signed URL for the private file.
 */
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params;

  const result = await resolveDownload(token);
  if (!result) {
    return NextResponse.json(
      { error: "This download link is invalid or has expired." },
      { status: 404 }
    );
  }

  return NextResponse.redirect(result.url, 302);
}
