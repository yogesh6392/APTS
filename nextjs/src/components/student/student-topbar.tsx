"use client";

import { useTheme } from "next-themes";
import { Moon, Sun, Command } from "lucide-react";
import { usePathname } from "next/navigation";

export function StudentTopBar({ user }: { user: { name?: string | null } }) {
  const { theme, setTheme } = useTheme();
  const pathname = usePathname();

  const getBreadcrumb = () => {
    if (pathname === "/student") return "Dashboard";
    if (pathname.includes("/submit")) return "Submit Project Proposal";
    if (pathname.includes("/projects")) return "My Capstone Projects";
    if (pathname.includes("/logs")) return "Weekly Progress Logs";
    if (pathname.includes("/team")) return "Team & Guide Request";
    return "Workspace";
  };

  return (
    <header className="flex h-12 items-center justify-between border-b border-[hsl(var(--border))] bg-[hsl(var(--surface))] px-6">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs">
        <span className="text-[hsl(var(--text-muted))]">Workspace</span>
        <span className="text-[hsl(var(--text-muted))]">/</span>
        <span className="font-medium text-[hsl(var(--text-primary))]">{getBreadcrumb()}</span>
      </div>

      {/* Quick Action Pill & Theme Toggle */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1.5 rounded border border-[hsl(var(--border))] bg-[hsl(var(--background))] px-2 py-1 text-[11px] text-[hsl(var(--text-muted))]">
          <Command size={12} />
          <span>K for Command Palette</span>
        </div>

        <button
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          className="rounded p-1.5 text-[hsl(var(--text-muted))] hover:bg-[hsl(var(--surface-overlay))] hover:text-[hsl(var(--text-primary))] transition"
          title="Toggle theme"
          aria-label="Toggle theme"
        >
          {theme === "dark" ? <Sun size={15} /> : <Moon size={15} />}
        </button>
      </div>
    </header>
  );
}
