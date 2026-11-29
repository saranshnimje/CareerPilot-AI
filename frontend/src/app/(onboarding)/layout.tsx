import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";

const API = process.env.BACKEND_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export default async function OnboardingLayout({ children }: { children: React.ReactNode }) {
  const cookieStore = cookies();
  const cookieHeader = cookieStore.toString();
  try {
    const res = await fetch(`${API}/api/auth/session`, { headers: { Cookie: cookieHeader }, cache: "no-store" });
    if (!res.ok) redirect("/login");
    const data = await res.json();
    if (!data?.user?.id) redirect("/login");
  } catch {
    redirect("/login");
  }
  return <AppShell>{children}</AppShell>;
}