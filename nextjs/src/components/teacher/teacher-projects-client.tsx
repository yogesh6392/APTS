"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { Search, Download, CheckCircle2, Clock, AlertCircle } from "lucide-react";
import { statusDotClass, formatDate } from "@/lib/utils";
import { updateProjectStatusAction } from "@/lib/actions/evaluation";

type ProjectRow = {
  id: string;
  title: string;
  category: string;
  status: string;
  version: number;
  createdAt: Date;
  studentName: string;
  enrollmentNo: string;
  department: string;
  totalScore: number | null;
  grade: string | null;
  isPublished: boolean | null;
};

const TABS = [
  { key: "all", label: "All Projects" },
  { key: "Submitted", label: "Submitted" },
  { key: "Under Review", label: "Under Review" },
  { key: "Changes Requested", label: "Changes Requested" },
  { key: "Approved", label: "Approved" },
  { key: "Graded", label: "Graded" },
];

export default function TeacherProjectsClient({
  initialProjects,
}: {
  initialProjects: ProjectRow[];
}) {
  const [activeTab, setActiveTab] = useState("all");
  const [search, setSearch] = useState("");
  const [projectsList, setProjectsList] = useState(initialProjects);

  const filtered = useMemo(() => {
    return projectsList.filter((p) => {
      const matchesTab = activeTab === "all" || p.status.toLowerCase() === activeTab.toLowerCase();
      const q = search.toLowerCase();
      const matchesSearch =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.studentName.toLowerCase().includes(q) ||
        p.enrollmentNo.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q);
      return matchesTab && matchesSearch;
    });
  }, [projectsList, activeTab, search]);

  async function handleQuickStatus(id: string, newStatus: any) {
    await updateProjectStatusAction(id, newStatus);
    setProjectsList((prev) =>
      prev.map((p) => (p.id === id ? { ...p, status: newStatus } : p))
    );
  }

  function exportCSV() {
    const headers = ["ID", "Title", "Candidate", "Enrollment", "Category", "Status", "Version", "Score", "Grade"];
    const rows = filtered.map((p) => [
      p.id,
      `"${p.title.replace(/"/g, '""')}"`,
      `"${p.studentName}"`,
      p.enrollmentNo,
      `"${p.category}"`,
      p.status,
      p.version,
      p.totalScore ?? "",
      p.grade ?? "",
    ]);

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `apts_projects_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  return (
    <div className="space-y-4">
      {/* Controls: Search, Tabs & CSV Export */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        {/* Filter Tabs Bar */}
        <div className="flex items-center gap-1 rounded-md border border-[hsl(var(--border))] bg-[hsl(var(--surface))] p-1 overflow-x-auto scrollbar-none">
          {TABS.map((t) => (
            <button
              key={t.key}
              onClick={() => setActiveTab(t.key)}
              className={`rounded px-3 py-1 text-xs font-medium transition whitespace-nowrap ${
                activeTab === t.key
                  ? "bg-[#5E6AD2] text-white"
                  : "text-[hsl(var(--text-muted))] hover:text-[hsl(var(--text-primary))]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          {/* Search Box */}
          <div className="relative flex-1 md:w-64">
            <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[hsl(var(--text-muted))]" />
            <input
              type="text"
              placeholder="Search candidate, title, ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded border border-[hsl(var(--border))] bg-[hsl(var(--surface))] pl-8 pr-3 py-1.5 text-xs text-[hsl(var(--text-primary))] outline-none focus:border-[#5E6AD2]"
            />
          </div>

          {/* Export Button */}
          <button
            onClick={exportCSV}
            className="inline-flex items-center gap-1.5 rounded border border-[hsl(var(--border))] bg-[hsl(var(--surface))] px-3 py-1.5 text-xs text-[hsl(var(--text-secondary))] hover:bg-[hsl(var(--surface-overlay))] transition"
          >
            <Download size={13} />
            <span>CSV</span>
          </button>
        </div>
      </div>

      {/* Dense Table */}
      <div className="rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--surface))] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left table-dense">
            <thead>
              <tr>
                <th>ID</th>
                <th>Project Title</th>
                <th>Candidate</th>
                <th>Domain</th>
                <th>Status</th>
                <th>Score</th>
                <th className="text-right">Evaluation Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-xs text-[hsl(var(--text-muted))]">
                    No projects matching the current filter criteria.
                  </td>
                </tr>
              ) : (
                filtered.map((p) => (
                  <tr key={p.id}>
                    <td className="font-mono text-xs text-[#5E6AD2]">{p.id}</td>
                    <td className="font-medium text-[hsl(var(--text-primary))] max-w-[240px] truncate">
                      {p.title}
                    </td>
                    <td className="text-[hsl(var(--text-secondary))]">
                      {p.studentName} <span className="text-[10px] text-[hsl(var(--text-muted))]">({p.enrollmentNo})</span>
                    </td>
                    <td className="text-[hsl(var(--text-muted))] text-[11px] truncate max-w-[140px]">
                      {p.category}
                    </td>
                    <td>
                      <div className="flex items-center gap-1.5">
                        <span className={`status-dot ${statusDotClass(p.status)}`} />
                        <span className="text-xs text-[hsl(var(--text-secondary))]">{p.status}</span>
                      </div>
                    </td>
                    <td>
                      {p.isPublished && p.totalScore !== null ? (
                        <strong className="text-xs text-[#10B981] font-mono">
                          {p.totalScore} ({p.grade})
                        </strong>
                      ) : (
                        <span className="text-[11px] text-[hsl(var(--text-muted))]">Pending</span>
                      )}
                    </td>
                    <td className="text-right space-x-1.5">
                      {p.status === "Submitted" && (
                        <button
                          onClick={() => handleQuickStatus(p.id, "Under Review")}
                          className="rounded border border-[hsl(var(--border))] bg-[hsl(var(--background))] px-2 py-0.5 text-[11px] text-[hsl(var(--text-secondary))] hover:bg-[hsl(var(--surface-overlay))]"
                        >
                          Review
                        </button>
                      )}
                      {p.status === "Under Review" && (
                        <button
                          onClick={() => handleQuickStatus(p.id, "Approved")}
                          className="rounded border border-[#10B981]/30 bg-[#10B981]/10 px-2 py-0.5 text-[11px] text-[#10B981] hover:bg-[#10B981]/20"
                        >
                          Approve
                        </button>
                      )}
                      <Link
                        href={`/teacher/evaluate/${p.id}`}
                        className="rounded bg-[#5E6AD2] px-2.5 py-1 text-[11px] font-medium text-white hover:bg-[#6872D6] transition"
                      >
                        Rubric
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
