import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { profileUpdateSchema } from "@/lib/validations/profile";
import { getProfile, upsertProfile } from "@/server/services/profile-service";
import { rateLimit } from "@/server/guards/rate-limit";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: { code: "UNAUTHORIZED", message: "Not authenticated." } }, { status: 401 });
  }
  const profile = await getProfile(session.user.id);
  if (!profile) {
    return NextResponse.json({ error: { code: "NOT_FOUND", message: "User not found." } }, { status: 404 });
  }
  return NextResponse.json({ profile });
}

export async function PUT(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: { code: "UNAUTHORIZED", message: "Not authenticated." } }, { status: 401 });
  }

  const ip = (req.headers.get("x-forwarded-for") ?? "unknown") + ":" + session.user.id;
  const rl = rateLimit(`profile:${ip}`, 30, 60_000);
  if (!rl.ok) {
    return NextResponse.json({ error: { code: "RATE_LIMITED", message: "Too many requests." } }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: { code: "INVALID_JSON", message: "Invalid request body." } }, { status: 400 });
  }

  const parsed = profileUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: { code: "VALIDATION_ERROR", message: "Invalid input.", details: parsed.error.flatten().fieldErrors } },
      { status: 400 },
    );
  }

  try {
    const profile = await upsertProfile(session.user.id, parsed.data);
    return NextResponse.json({ profile });
  } catch (err) {
    console.error("Profile update error", err);
    return NextResponse.json({ error: { code: "SERVER_ERROR", message: "Failed to update profile." } }, { status: 500 });
  }
}