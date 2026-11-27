import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { AdminSidebar } from "@/components/admin/admin-sidebar";
import { CommandPalette } from "@/components/common/command-palette";

export const metadata = {
  title: "Admin Command Center — APTS",
  robots: "noindex",
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user || session.user.role !== "admin") {
    redirect("/login");
  }

  return (
    <div className="flex h-screen overflow-hidden bg-[hsl(var(--background))] text-[hsl(var(--text-primary))]">
      <AdminSidebar user={session.user} />

      <div className="flex flex-1 flex-col overflow-hidden">
        <header className="flex h-12 items-center justify-between border-b border-[hsl(var(--border))] bg-[hsl(var(--surface))] px-6">
          <div className="flex items-center gap-2 text-xs">
            <span className="text-[hsl(var(--text-muted))]">Admin Command</span>
            <span className="text-[hsl(var(--text-muted))]">/</span>
            <span className="font-medium text-[hsl(var(--text-primary))]">Cohort Management</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-[hsl(var(--text-muted))]">
            <span>{session.user.email}</span>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-6">{children}</main>
      </div>

      <CommandPalette role="admin" />
    </div>
  );
}
