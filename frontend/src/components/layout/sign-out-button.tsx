"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

export function SignOutButton() {
  const router = useRouter();
  const handle = async () => {
    try {
      const csrfRes = await fetch("/api/auth/csrf");
      const { csrfToken } = await csrfRes.json();
      await fetch("/api/auth/signout", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ csrfToken, callbackUrl: "/", json: "true" }).toString(),
        credentials: "include",
        redirect: "manual",
      });
    } finally {
      router.push("/");
      router.refresh();
    }
  };
  return (
    <Button variant="ghost" size="sm" onClick={handle}>
      Sign out
    </Button>
  );
}