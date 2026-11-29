"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  User,
  Compass,
  ClipboardCheck,
  GitBranch,
  FolderKanban,
  BarChart3,
  MessageCircle,
  Bell,
  Settings,
} from "lucide-react";

const navItems = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/profile", label: "My Profile", icon: User },
  { href: "/careers", label: "Explore Careers", icon: Compass },
  { href: "/assessments", label: "Assessments", icon: ClipboardCheck },
  { href: "/roadmap", label: "Learning Roadmap", icon: GitBranch },
  { href: "/projects", label: "Projects", icon: FolderKanban },
  { href: "/analytics", label: "Progress", icon: BarChart3 },
  { href: "/companion", label: "AI Companion", icon: MessageCircle },
  { href: "/notifications", label: "Notifications", icon: Bell },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function AppSidebar() {
  const pathname = usePathname();
  return (
    <aside className="hidden w-64 shrink-0 border-r bg-muted/30 md:block">
      <div className="flex h-16 items-center border-b px-6 font-semibold">CareerPilot AI</div>
      <nav className="space-y-1 p-3">
        {navItems.map((item) => {
          const active = pathname === item.href || pathname?.startsWith(item.href + "/");
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                active
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
              )}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="px-4 py-3 text-xs text-muted-foreground">
        Placeholder navigation — features arrive in later phases.
      </div>
    </aside>
  );
}