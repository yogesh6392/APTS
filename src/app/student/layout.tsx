import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { StudentSidebar } from "@/components/student/student-sidebar";
import { StudentTopBar } from "@/components/student/student-topbar";
import { CommandPalette } from "@/components/common/command-palette";

export const metadata = {
  title: "Student Workspace — APTS",
  robots: "noindex",
};

export default async function StudentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user || session.user.role !== "student") {
    redirect("/login");
  }

  return (
    <div className="flex h-screen overflow-hidden bg-[hsl(var(--background))] text-[hsl(var(--text-primary))]">
      {/* 220px Collapsible Sidebar */}
      <StudentSidebar user={session.user} />

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col overflow-hidden">
        <StudentTopBar user={session.user} />
        <main className="flex-1 overflow-y-auto p-6">{children}</main>
      </div>

      {/* Global Command Palette */}
      <CommandPalette role="student" />
    </div>
  );
}
