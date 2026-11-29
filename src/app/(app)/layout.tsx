import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/server/db/prisma";
import { AppShell } from "@/components/layout/app-shell";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }
  const profile = await prisma.studentProfile.findUnique({
    where: { userId: session.user.id },
    select: { onboardingCompleted: true },
  });
  if (!profile?.onboardingCompleted) {
    redirect("/onboarding");
  }
  return <AppShell>{children}</AppShell>;
}