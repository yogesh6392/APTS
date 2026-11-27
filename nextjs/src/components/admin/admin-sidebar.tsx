"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  FolderGit2,
  Users,
  GraduationCap,
  Settings,
  History,
  ChevronLeft,
  ChevronRight,
  LogOut,
} from "lucide-react";
import { useState } from "react";
import { logoutAction } from "@/lib/actions/auth";

const NAV_ITEMS = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/projects", label: "All Projects", icon: FolderGit2 },
  { href: "/admin/students", label: "Students", icon: GraduationCap },
  { href: "/admin/faculty", label: "Faculty Guides", icon: Users },
  { href: "/admin/settings", label: "Institution Settings", icon: Settings },
  { href: "/admin/audit", label: "Audit Logs", icon: History },
];

export function AdminSidebar({ user }: { user: { email?: string | null } }) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      className={`relative flex flex-col border-r border-[hsl(var(--border))] bg-[hsl(var(--surface))] transition-all duration-120 ${
        collapsed ? "w-16" : "w-[220px]"
      }`}
    >
      <div className="flex h-12 items-center justify-between border-b border-[hsl(var(--border))] px-3">
        {!collapsed && (
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold tracking-tight text-[hsl(var(--text-primary))]">
              APTS
            </span>
            <span className="rounded bg-[#5E6AD2]/15 px-1.5 py-0.5 text-[10px] font-medium text-[#5E6AD2]">
              Admin
            </span>
          </div>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="rounded p-1 text-[hsl(var(--text-muted))] hover:bg-[hsl(var(--surface-overlay))] hover:text-[hsl(var(--text-primary))]"
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
        </button>
      </div>

      <nav className="flex-1 space-y-0.5 p-2">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-2.5 rounded px-2.5 py-2 text-xs font-medium transition ${
                isActive
                  ? "bg-[#5E6AD2]/15 text-[#5E6AD2]"
                  : "text-[hsl(var(--text-secondary))] hover:bg-[hsl(var(--surface-overlay))] hover:text-[hsl(var(--text-primary))]"
              }`}
              title={collapsed ? item.label : undefined}
            >
              <Icon size={16} className="flex-shrink-0" />
              {!collapsed && <span>{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-[hsl(var(--border))] p-2">
        {!collapsed && (
          <div className="mb-2 px-2">
            <div className="truncate text-xs font-medium text-[hsl(var(--text-primary))]">
              Administrator
            </div>
            <div className="truncate text-[10px] text-[hsl(var(--text-muted))]">{user.email}</div>
          </div>
        )}
        <button
          onClick={() => logoutAction()}
          className="flex w-full items-center gap-2.5 rounded px-2.5 py-1.5 text-xs text-[hsl(var(--text-muted))] hover:bg-[hsl(var(--surface-overlay))] hover:text-red-400 transition"
          title="Sign out"
        >
          <LogOut size={15} className="flex-shrink-0" />
          {!collapsed && <span>Sign out</span>}
        </button>
      </div>
    </aside>
  );
}
