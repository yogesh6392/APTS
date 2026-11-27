import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { TeacherSidebar } from "@/components/teacher/teacher-sidebar";
import { CommandPalette } from "@/components/common/command-palette";

export const metadata = {
  title: "Faculty Guide Workspace — APTS",
  robots: "noindex",
};

export default async function TeacherLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user || session.user.role !== "teacher") {
    redirect("/login");
  }

  return (
    <div className="flex h-screen overflow-hidden bg-[hsl(var(--background))] text-[hsl(var(--text-primary))]">
      <TeacherSidebar user={session.user} />

      <div className="flex flex-1 flex-col overflow-hidden">
        <header className="flex h-12 items-center justify-between border-b border-[hsl(var(--border))] bg-[hsl(var(--surface))] px-6">
          <div className="flex items-center gap-2 text-xs">
            <span className="text-[hsl(var(--text-muted))]">Faculty Portal</span>
            <span className="text-[hsl(var(--text-muted))]">/</span>
            <span className="font-medium text-[hsl(var(--text-primary))]">Workspace</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-[hsl(var(--text-muted))]">
            <span>{session.user.name}</span>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-6">{children}</main>
      </div>

      <CommandPalette role="teacher" />
    </div>
  );
}
