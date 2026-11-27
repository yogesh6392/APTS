import { auth } from "@/auth";
import { db } from "@/db";
import { projectStatusHistory, projects, users } from "@/db/schema";
import { desc, eq } from "drizzle-orm";
import { formatDate } from "@/lib/utils";

export default async function AdminAuditPage() {
  const session = await auth();

  const logs = await db
    .select({
      id: projectStatusHistory.id,
      projectId: projectStatusHistory.projectId,
      fromStatus: projectStatusHistory.fromStatus,
      toStatus: projectStatusHistory.toStatus,
      notes: projectStatusHistory.notes,
      createdAt: projectStatusHistory.createdAt,
      userEmail: users.email,
      userRole: users.role,
    })
    .from(projectStatusHistory)
    .innerJoin(users, eq(projectStatusHistory.changedByUserId, users.id))
    .orderBy(desc(projectStatusHistory.createdAt));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-base font-semibold text-[hsl(var(--text-primary))]">
          System Status Change Audit Trail
        </h1>
        <p className="mt-0.5 text-xs text-[hsl(var(--text-muted))]">
          Immutable log of all capstone status transitions, who performed them, timestamps, and directive notes.
        </p>
      </div>

      <div className="rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--surface))] overflow-hidden">
        <table className="w-full text-left table-dense">
          <thead>
            <tr>
              <th>Timestamp</th>
              <th>Project ID</th>
              <th>Transition</th>
              <th>Authorized Actor</th>
              <th>Directive Notes</th>
            </tr>
          </thead>
          <tbody>
            {logs.map((l) => (
              <tr key={l.id}>
                <td className="text-[11px] text-[hsl(var(--text-muted))] whitespace-nowrap">
                  {formatDate(l.createdAt)}
                </td>
                <td className="font-mono text-xs text-[#5E6AD2]">{l.projectId}</td>
                <td className="font-medium text-[hsl(var(--text-primary))]">
                  {l.fromStatus ? `${l.fromStatus} → ` : ""}{l.toStatus}
                </td>
                <td className="text-xs text-[hsl(var(--text-secondary))]">
                  {l.userEmail} <span className="text-[10px] text-[hsl(var(--text-muted))]">({l.userRole})</span>
                </td>
                <td className="text-xs text-[hsl(var(--text-secondary))] max-w-[300px] truncate">
                  {l.notes || "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
