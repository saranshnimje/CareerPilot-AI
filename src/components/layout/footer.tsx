import Link from "next/link";
import { APP_NAME, APP_TAGLINE } from "@/lib/constants";

export function SiteFooter() {
  return (
    <footer className="border-t bg-muted/40">
      <div className="container px-4 py-10">
        <div className="grid gap-8 md:grid-cols-4">
          <div>
            <h3 className="font-semibold">{APP_NAME}</h3>
            <p className="mt-2 text-sm text-muted-foreground">{APP_TAGLINE}</p>
          </div>
          <div>
            <h4 className="text-sm font-semibold">Product</h4>
            <ul className="mt-2 space-y-2 text-sm text-muted-foreground">
              <li><Link href="/#features">Features</Link></li>
              <li><Link href="/#how-it-works">How it works</Link></li>
              <li><Link href="/careers">Careers</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-semibold">Account</h4>
            <ul className="mt-2 space-y-2 text-sm text-muted-foreground">
              <li><Link href="/login">Log in</Link></li>
              <li><Link href="/register">Register</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-semibold">Legal</h4>
            <ul className="mt-2 space-y-2 text-sm text-muted-foreground">
              <li><Link href="#">Privacy</Link></li>
              <li><Link href="#">Terms</Link></li>
            </ul>
          </div>
        </div>
        <div className="mt-8 border-t pt-6 text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} {APP_NAME}. All rights reserved.
        </div>
      </div>
    </footer>
  );
}