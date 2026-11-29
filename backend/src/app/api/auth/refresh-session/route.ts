import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/server/db/prisma";

export async function POST() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: { code: "UNAUTHORIZED", message: "Not authenticated." } }, { status: 401 });
  }

  // Fetch the latest onboarding status from the database
  const profile = await prisma.studentProfile.findUnique({
    where: { userId: session.user.id },
    select: { onboardingCompleted: true },
  });

  // The JWT callback will pick up this change on the next request
  // We just need to trigger a session update by returning the current status
  return NextResponse.json({ onboardingCompleted: profile?.onboardingCompleted ?? false });
}