import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";

const API = process.env.BACKEND_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

async function getSession() {
  const cookieStore = cookies();
  const cookieHeader = cookieStore.toString();
  try {
    const res = await fetch(`${API}/api/auth/session`, { headers: { Cookie: cookieHeader }, cache: "no-store" });
    if (!res.ok) return null;
    const data = await res.json();
    return data;
  } catch {
    return null;
  }
}

async function getProfile(cookieHeader: string) {
  try {
    const res = await fetch(`${API}/api/profile`, { headers: { Cookie: cookieHeader }, cache: "no-store" });
    if (!res.ok) return null;
    const data = await res.json();
    return data.profile;
  } catch {
    return null;
  }
}

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const cookieStore = cookies();
  const cookieHeader = cookieStore.toString();
  const session = await getSession();
  if (!session?.user?.id) {
    redirect("/login");
  }
  const profile = await getProfile(cookieHeader);
  if (!profile?.onboardingCompleted) {
    redirect("/onboarding");
  }
  return <AppShell>{children}</AppShell>;
}