import { NextRequest, NextResponse } from "next/server";
import { isAdmin } from "@/lib/require-admin";
import {
  getSocialOverrides,
  saveSocialOverrides,
  type SocialOverrides,
} from "@/lib/site-settings";

export const runtime = "nodejs";

/** GET /api/admin/settings — current social overrides. */
export async function GET() {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }
  const socials = await getSocialOverrides();
  return NextResponse.json({ socials });
}

/**
 * PUT /api/admin/settings — replace social overrides.
 * Body: { socials: { [key]: { href, enabled } } }
 */
export async function PUT(req: NextRequest) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  let body: { socials?: SocialOverrides };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Expected JSON body." }, { status: 400 });
  }

  try {
    const socials = await saveSocialOverrides(body.socials ?? {});
    return NextResponse.json({ socials });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Could not save settings.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
