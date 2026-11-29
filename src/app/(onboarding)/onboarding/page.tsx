import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/server/db/prisma";
import { OnboardingForm } from "@/components/features/onboarding-form";

export default async function OnboardingPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const profile = await prisma.studentProfile.findUnique({
    where: { userId: session.user.id },
    select: { onboardingCompleted: true },
  });
  if (profile?.onboardingCompleted) {
    redirect("/dashboard");
  }
  return <OnboardingForm />;
}