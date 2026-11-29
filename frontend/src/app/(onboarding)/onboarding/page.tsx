import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { OnboardingForm } from "@/components/features/onboarding-form";

const API = process.env.BACKEND_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export default async function OnboardingPage() {
  const cookieStore = cookies();
  const cookieHeader = cookieStore.toString();
  try {
    const res = await fetch(`${API}/api/profile`, { headers: { Cookie: cookieHeader }, cache: "no-store" });
    if (res.ok) {
      const { profile } = await res.json();
      if (profile?.onboardingCompleted) redirect("/dashboard");
    }
  } catch {}
  return <OnboardingForm />;
}