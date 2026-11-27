"use client";

import { useState } from "react";
import { toggleUserStatusAction, adminResetPasswordAction } from "@/lib/actions/admin";
import { UserCheck, UserX, KeyRound, Search, CheckCircle2 } from "lucide-react";
import { formatDate } from "@/lib/utils";

export default function AdminStudentsClient({
  initialStudents,
}: {
  initialStudents: any[];
}) {
  const [students, setStudents] = useState(initialStudents);
  const [search, setSearch] = useState("");
  const [resettingId, setResettingId] = useState<number | null>(null);
  const [newPass, setNewPass] = useState("");
  const [msg, setMsg] = useState<string | null>(null);

  const filtered = students.filter((s) => {
    const q = search.toLowerCase();
    return (
      !q ||
      s.fullName.toLowerCase().includes(q) ||
      s.email.toLowerCase().includes(q) ||
      s.enrollmentNo.toLowerCase().includes(q)
    );
  });

  async function handleToggle(id: number, current: boolean) {
    await toggleUserStatusAction(id, current);
    setStudents((prev) =>
      prev.map((s) => (s.id === id ? { ...s, isActive: !current } : s))
    );
  }

  async function handleResetPassword(id: number) {
    if (newPass.length < 8) {
      setMsg("Password must be at least 8 characters.");
      return;
    }
    const res = await adminResetPasswordAction(id, newPass);
    if (res?.error) setMsg(res.error);
    else {
      setMsg("Password reset successfully!");
      setResettingId(null);
      setNewPass("");
      setTimeout(() => setMsg(null), 3000);
    }
  }

  return (
    <div className="space-y-4">
      {/* Search Bar */}
      <div className="flex items-center justify-between gap-4">
        <div className="relative flex-1 md:w-72">
          <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[hsl(var(--text-muted))]" />
          <input
            type="text"
            placeholder="Search student by name, PRN, email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded border border-[hsl(var(--border))] bg-[hsl(var(--surface))] pl-8 pr-3 py-1.5 text-xs text-[hsl(var(--text-primary))] outline-none focus:border-[#5E6AD2]"
          />
        </div>
      </div>

      {msg && (
        <div className="rounded border border-[#10B981]/30 bg-[#10B981]/10 px-3 py-2 text-xs text-[#10B981]">
          {msg}
        </div>
      )}

      {/* Table */}
      <div className="rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--surface))] overflow-hidden">
        <table className="w-full text-left table-dense">
          <thead>
            <tr>
              <th>PRN / Enrollment</th>
              <th>Full Name</th>
              <th>Email</th>
              <th>Department</th>
              <th>Semester</th>
              <th>Status</th>
              <th className="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((s) => (
              <tr key={s.id}>
                <td className="font-mono text-xs text-[#5E6AD2]">{s.enrollmentNo}</td>
                <td className="font-medium text-[hsl(var(--text-primary))]">{s.fullName}</td>
                <td className="text-[hsl(var(--text-secondary))]">{s.email}</td>
                <td className="text-[hsl(var(--text-muted))]">{s.department}</td>
                <td className="text-[hsl(var(--text-muted))]">Sem {s.semester}</td>
                <td>
                  <span
                    className={`rounded px-2 py-0.5 text-[10px] font-medium ${
                      s.isActive
                        ? "bg-[#10B981]/10 text-[#10B981]"
                        : "bg-[#EF4444]/10 text-[#EF4444]"
                    }`}
                  >
                    {s.isActive ? "Active" : "Suspended"}
                  </span>
                </td>
                <td className="text-right space-x-1.5">
                  <button
                    onClick={() => handleToggle(s.id, s.isActive)}
                    className="rounded border border-[hsl(var(--border))] bg-[hsl(var(--background))] px-2 py-0.5 text-[11px] text-[hsl(var(--text-secondary))] hover:bg-[hsl(var(--surface-overlay))]"
                    title={s.isActive ? "Deactivate Account" : "Activate Account"}
                  >
                    {s.isActive ? "Deactivate" : "Activate"}
                  </button>

                  <button
                    onClick={() => setResettingId(resettingId === s.id ? null : s.id)}
                    className="rounded border border-[hsl(var(--border))] bg-[hsl(var(--background))] px-2 py-0.5 text-[11px] text-[hsl(var(--text-secondary))] hover:bg-[hsl(var(--surface-overlay))]"
                    title="Reset Password"
                  >
                    Reset Pass
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Password Reset Modal/Dialog */}
      {resettingId && (
        <div className="rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--surface))] p-4 space-y-3">
          <div className="text-xs font-semibold text-[hsl(var(--text-primary))]">
            Set New Password for Candidate
          </div>
          <div className="flex gap-2">
            <input
              type="password"
              placeholder="Min 8 characters"
              value={newPass}
              onChange={(e) => setNewPass(e.target.value)}
              className="flex-1 rounded border border-[hsl(var(--border))] bg-[hsl(var(--background))] px-3 py-1.5 text-xs text-[hsl(var(--text-primary))] outline-none focus:border-[#5E6AD2]"
            />
            <button
              onClick={() => handleResetPassword(resettingId)}
              className="rounded bg-[#5E6AD2] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-[#6872D6]"
            >
              Update Password
            </button>
            <button
              onClick={() => setResettingId(null)}
              className="rounded border border-[hsl(var(--border))] px-3 py-1.5 text-xs text-[hsl(var(--text-muted))]"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
