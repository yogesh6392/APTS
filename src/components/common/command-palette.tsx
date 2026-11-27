"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  FilePlus,
  LayoutDashboard,
  Clock,
  BookOpen,
  Users,
  Moon,
  Sun,
  LogOut,
  FolderGit2,
} from "lucide-react";
import { useTheme } from "next-themes";
import { logoutAction } from "@/lib/actions/auth";

interface CommandItem {
  id: string;
  title: string;
  desc: string;
  shortcut?: string;
  action: () => void;
}

export function CommandPalette({ role }: { role: string }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const router = useRouter();
  const { theme, setTheme } = useTheme();

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
      if (e.key === "Escape") {
        setOpen(false);
      }
      // 'c' shortcut for new project if not typing
      const target = e.target as HTMLElement;
      const isInput = target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable;
      if (!isInput && e.key.toLowerCase() === "c" && role === "student" && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        router.push("/student/submit");
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [role, router]);

  const commands: CommandItem[] = [
    {
      id: "dash",
      title: "Go to Dashboard",
      desc: "View current status, deadlines, and metrics",
      shortcut: "G D",
      action: () => router.push(`/${role}`),
    },
    ...(role === "student"
      ? [
          {
            id: "new-proj",
            title: "New Project Proposal",
            desc: "Draft and submit a capstone proposal",
            shortcut: "C",
            action: () => router.push("/student/submit"),
          },
          {
            id: "projects",
            title: "My Projects",
            desc: "View all project submissions and version logs",
            action: () => router.push("/student/projects"),
          },
          {
            id: "logs",
            title: "Weekly Progress Logs",
            desc: "Submit work done, hours, and blockers",
            action: () => router.push("/student/logs"),
          },
          {
            id: "team",
            title: "Team & Guide Request",
            desc: "Manage team invites and mentor requests",
            action: () => router.push("/student/team"),
          },
        ]
      : []),
    ...(role === "teacher"
      ? [
          {
            id: "t-projects",
            title: "Projects Review Queue",
            desc: "Review submitted student capstones",
            action: () => router.push("/teacher/projects"),
          },
          {
            id: "t-students",
            title: "Supervised Students",
            desc: "View assigned student roster",
            action: () => router.push("/teacher/students"),
          },
        ]
      : []),
    ...(role === "admin"
      ? [
          {
            id: "a-projects",
            title: "All Projects Directory",
            desc: "Filter, audit, and export CSV",
            action: () => router.push("/admin/projects"),
          },
          {
            id: "a-students",
            title: "Student Accounts",
            desc: "Manage candidate registrations",
            action: () => router.push("/admin/students"),
          },
          {
            id: "a-faculty",
            title: "Faculty Accounts",
            desc: "Manage teachers and guide assignments",
            action: () => router.push("/admin/faculty"),
          },
          {
            id: "a-settings",
            title: "Institution Settings",
            desc: "Configure 100-mark rubric and deadlines",
            action: () => router.push("/admin/settings"),
          },
        ]
      : []),
    {
      id: "toggle-theme",
      title: "Toggle Theme",
      desc: "Switch between dark and light appearance",
      action: () => setTheme(theme === "dark" ? "light" : "dark"),
    },
    {
      id: "logout",
      title: "Sign Out",
      desc: "End active workspace session",
      action: async () => {
        await logoutAction();
      },
    },
  ];

  const filtered = commands.filter(
    (c) =>
      c.title.toLowerCase().includes(query.toLowerCase()) ||
      c.desc.toLowerCase().includes(query.toLowerCase())
  );

  if (!open) return null;

  return (
    <div
      className="command-palette-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) setOpen(false);
      }}
    >
      <div className="command-palette-box">
        <div className="flex items-center gap-2 border-b border-[hsl(var(--border))] px-3 py-2.5">
          <Search size={15} className="text-[hsl(var(--text-muted))]" />
          <input
            autoFocus
            type="text"
            placeholder="Type a command or search..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="flex-1 bg-transparent text-xs text-[hsl(var(--text-primary))] placeholder-[hsl(var(--text-muted))] outline-none"
          />
          <kbd className="rounded border border-[hsl(var(--border))] px-1.5 py-0.5 text-[10px] text-[hsl(var(--text-muted))]">
            ESC
          </kbd>
        </div>

        <div className="max-h-72 overflow-y-auto py-1">
          {filtered.length === 0 ? (
            <div className="px-4 py-6 text-center text-xs text-[hsl(var(--text-muted))]">
              No matching commands
            </div>
          ) : (
            filtered.map((cmd) => (
              <div
                key={cmd.id}
                onClick={() => {
                  setOpen(false);
                  cmd.action();
                }}
                className="command-palette-item justify-between"
              >
                <div>
                  <div className="font-medium text-[hsl(var(--text-primary))]">{cmd.title}</div>
                  <div className="text-[11px] text-[hsl(var(--text-muted))]">{cmd.desc}</div>
                </div>
                {cmd.shortcut && (
                  <kbd className="rounded border border-[hsl(var(--border))] px-1.5 py-0.5 text-[10px] text-[hsl(var(--text-muted))]">
                    {cmd.shortcut}
                  </kbd>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
