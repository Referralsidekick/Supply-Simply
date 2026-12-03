"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  LayoutDashboard,
  Users,
  GitBranchPlus,
  Megaphone,
  Trophy,
  Wallet,
  Settings,
  LogOut,
} from "lucide-react";
import { BrandMark } from "@/components/ui/BrandMark";
import { cn } from "@/lib/utils";
import type { Role } from "@/lib/types";

const links: {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
  roles: Role[];
}[] = [
  {
    href: "/dashboard",
    label: "CRM",
    icon: LayoutDashboard,
    roles: ["owner", "tech", "customer"],
  },
  {
    href: "/referrals",
    label: "Referrals",
    icon: GitBranchPlus,
    roles: ["owner", "tech", "customer"],
  },
  {
    href: "/customers",
    label: "Customers",
    icon: Users,
    roles: ["owner", "tech"],
  },
  {
    href: "/campaigns",
    label: "Campaigns",
    icon: Megaphone,
    roles: ["owner"],
  },
  {
    href: "/leaderboard",
    label: "Leaderboard",
    icon: Trophy,
    roles: ["owner", "tech"],
  },
  {
    href: "/payouts",
    label: "Payouts",
    icon: Wallet,
    roles: ["owner", "tech", "customer"],
  },
  {
    href: "/settings",
    label: "Settings",
    icon: Settings,
    roles: ["owner"],
  },
];

export function AppShell({
  children,
  user,
}: {
  children: React.ReactNode;
  user: { name: string; email: string; role: Role };
}) {
  const pathname = usePathname();
  const visible = links.filter((l) => l.roles.includes(user.role));

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[240px_1fr]">
      <aside className="border-b border-white/10 bg-ink-soft/80 lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between px-5 py-5 lg:block">
          <BrandMark />
          <button
            className="btn btn-ghost px-3 py-2 text-sm lg:mt-8 lg:w-full"
            onClick={() => signOut({ callbackUrl: "/" })}
          >
            <LogOut className="h-4 w-4" />
            Sign out
          </button>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-4 lg:flex-col lg:overflow-visible">
          {visible.map((link) => {
            const Icon = link.icon;
            const active =
              pathname === link.href || pathname.startsWith(`${link.href}/`);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "flex items-center gap-2 whitespace-nowrap rounded-xl px-3 py-2.5 text-sm transition",
                  active
                    ? "bg-signal/15 text-paper-bright"
                    : "text-steel hover:bg-white/5 hover:text-paper",
                )}
              >
                <Icon className="h-4 w-4" />
                {link.label}
              </Link>
            );
          })}
        </nav>
        <div className="hidden border-t border-white/10 px-5 py-4 lg:block">
          <div className="text-sm text-paper">{user.name}</div>
          <div className="text-xs capitalize text-steel">
            {user.role} · {user.email}
          </div>
        </div>
      </aside>
      <main className="px-5 py-6 sm:px-8 sm:py-8">{children}</main>
    </div>
  );
}
