"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Flag,
  Users,
  ChartNoAxesCombined,
  Settings,
  ArrowLeft,
  Image,
  Menu,
  X,
} from "lucide-react";

const navItems = [
  { name: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { name: "Reports", href: "/admin/reports", icon: Flag },
  { name: "Users", href: "/admin/users", icon: Users },
  { name: "Analytics", href: "/admin/analytics", icon: ChartNoAxesCombined },
  { name: "Settings", href: "/admin/settings", icon: Settings },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#09090B] text-white">
      <header className="fixed left-0 top-0 z-40 flex h-16 w-full items-center justify-between border-b border-zinc-800 bg-[#111113] px-5 md:hidden">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-purple-600">
            <Image className="h-5 w-5 text-white" />
          </div>
          <h1 className="font-bold">
            WallVerse <span className="text-purple-500">Admin</span>
          </h1>
        </div>

        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="rounded-lg p-2 text-zinc-300 hover:bg-zinc-800"
          aria-label="Toggle navigation"
          aria-expanded={sidebarOpen}
        >
          {sidebarOpen ? (
            <X className="h-6 w-6" />
          ) : (
            <Menu className="h-6 w-6" />
          )}
        </button>
      </header>

      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/60 md:hidden"
        />
      )}

      <aside
        className={`fixed left-0 top-0 z-50 flex h-screen w-64 flex-col border-r border-zinc-800 bg-[#111113] px-4 py-6 transition-transform duration-300 md:translate-x-0 lg:w-64 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="mb-10 flex items-center justify-between px-2">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-purple-600">
              <Image className="h-5 w-5 text-white" />
            </div>

            <h1 className="text-lg font-bold">
              WallVerse <span className="text-purple-500">Admin</span>
            </h1>
          </div>

          <button
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1 text-zinc-400 hover:bg-zinc-800 md:hidden"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

 
        <div className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-zinc-500">
          Main Menu
        </div>

        <nav className="flex flex-col gap-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition ${
                  isActive
                    ? "bg-purple-600/15 text-purple-400"
                    : "text-zinc-400 hover:bg-zinc-800 hover:text-white"
                }`}
              >
                <Icon className="h-5 w-5" />
                {item.name}

                {item.name === "Reports" && (
                  <span className="ml-auto rounded-full bg-red-500/15 px-2 py-0.5 text-xs text-red-400">
                    12
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto border-t border-zinc-800 pt-5">
          <button
            onClick={() => {
              setSidebarOpen(false);
              router.push("/");
            }}
            className="flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-3 text-sm text-zinc-400 transition hover:bg-zinc-800 hover:text-white"
          >
            <ArrowLeft className="h-5 w-5" />
            Back to Website
          </button>
        </div>
      </aside>

      <main className="min-h-screen px-5 pb-8 pt-24 md:ml-64 md:px-8 md:py-8">
        {children}
      </main>
    </div>
  );
}
