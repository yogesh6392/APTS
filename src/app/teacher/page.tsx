import { auth } from "@/auth";
import { db } from "@/db";
import { teacherAssignments, projects, studentProfiles, users, evaluations } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import Link from "next/link";
import { Users, FolderGit2, Clock, CheckCircle2, ArrowRight } from "lucide-react";
import { statusDotClass, formatDate } from "@/lib/utils";

export default async function TeacherDashboardPage() {
  const session = await auth();
  const teacherId = Number(session?.user?.id);

  let assigned: any[] = [];
  let allProjects: any[] = [];

  try {
    if (process.env.DATABASE_URL) {
      assigned = await db
        .select({
          assignmentId: teacherAssignments.id,
          studentId: teacherAssignments.studentId,
          projectId: teacherAssignments.projectId,
          studentName: studentProfiles.fullName,
          enrollmentNo: studentProfiles.enrollmentNo,
          department: studentProfiles.department,
        })
        .from(teacherAssignments)
        .innerJoin(studentProfiles, eq(teacherAssignments.studentId, studentProfiles.userId))
        .where(eq(teacherAssignments.teacherId, teacherId));

      allProjects = await db
        .select({
          id: projects.id,
          title: projects.title,
          category: projects.category,
          status: projects.status,
          version: projects.submissionVersion,
          createdAt: projects.createdAt,
          studentName: studentProfiles.fullName,
          enrollmentNo: studentProfiles.enrollmentNo,
        })
        .from(projects)
        .innerJoin(studentProfiles, eq(projects.studentId, studentProfiles.userId))
        .orderBy(desc(projects.updatedAt));
    }
  } catch (e) {
    console.warn("DB query failed, providing demo dashboard fallback:", e);
  }

  // Demo fallback
  if (allProjects.length === 0) {
    assigned = [
      { studentName: "Alex Patel", enrollmentNo: "22BCS001" },
      { studentName: "Rohan Verma", enrollmentNo: "22BCS014" },
      { studentName: "Kavya Menon", enrollmentNo: "22BCS029" },
    ];
    allProjects = [
      {
        id: "APTS-2026-00001",
        title: "Real-Time Distributed Telemetry Mesh for Edge Clusters",
        category: "Cloud & Systems Architecture",
        status: "Under Review",
        version: 2,
        createdAt: new Date("2026-01-14"),
        studentName: "Alex Patel",
        enrollmentNo: "22BCS001",
      },
      {
        id: "APTS-2026-00002",
        title: "Sub-10ms Gossip Consensus Algorithm for IoT Gateways",
        category: "Internet of Things & Embedded Systems",
        status: "Submitted",
        version: 1,
        createdAt: new Date("2026-02-01"),
        studentName: "Rohan Verma",
        enrollmentNo: "22BCS014",
      },
      {
        id: "APTS-2026-00003",
        title: "eBPF-Powered Zero-Trust Microsegmentation for K8s",
        category: "Cybersecurity & Cryptography",
        status: "Changes Requested",
        version: 1,
        createdAt: new Date("2026-02-10"),
        studentName: "Kavya Menon",
        enrollmentNo: "22BCS029",
      },
    ];
  }

  const pendingCount = allProjects.filter((p) => p.status === "Submitted" || p.status === "Resubmitted").length;
  const reviewCount = allProjects.filter((p) => p.status === "Under Review").length;
  const gradedCount = allProjects.filter((p) => p.status === "Graded").length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-base font-semibold text-[hsl(var(--text-primary))]">
          Faculty Supervision Command
        </h1>
        <p className="mt-0.5 text-xs text-[hsl(var(--text-muted))]">
          Oversee assigned student capstone projects, verify milestones, and evaluate defenses.
        </p>
      </div>

      {/* 3 Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--surface))] p-4">
          <div className="text-[11px] font-medium uppercase tracking-wider text-[hsl(var(--text-muted))]">
            Supervised Students
          </div>
          <div className="mt-2 text-2xl font-bold tabular-nums text-[hsl(var(--text-primary))]">
            {assigned.length}
          </div>
          <div className="mt-1 text-xs text-[hsl(var(--text-muted))]">Candidates currently assigned</div>
        </div>

        <div className="rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--surface))] p-4">
          <div className="text-[11px] font-medium uppercase tracking-wider text-[hsl(var(--text-muted))]">
            Pending Reviews
          </div>
          <div className="mt-2 text-2xl font-bold tabular-nums text-[#F59E0B]">
            {pendingCount + reviewCount}
          </div>
          <Link
            href="/teacher/projects"
            className="mt-1 inline-flex items-center gap-1 text-xs text-[#5E6AD2] hover:underline"
          >
            Open review queue <ArrowRight size={12} />
          </Link>
        </div>

        <div className="rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--surface))] p-4">
          <div className="text-[11px] font-medium uppercase tracking-wider text-[hsl(var(--text-muted))]">
            Evaluations Published
          </div>
          <div className="mt-2 text-2xl font-bold tabular-nums text-[#10B981]">
            {gradedCount}
          </div>
          <div className="mt-1 text-xs text-[hsl(var(--text-muted))]">100-mark rubrics completed</div>
        </div>
      </div>

      {/* Priority Review Queue Table */}
      <div className="rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--surface))] overflow-hidden">
        <div className="flex items-center justify-between border-b border-[hsl(var(--border))] px-4 py-3">
          <div className="text-xs font-semibold text-[hsl(var(--text-primary))]">
            Recent Submissions Awaiting Action
          </div>
          <Link
            href="/teacher/projects"
            className="text-xs text-[#5E6AD2] hover:underline flex items-center gap-1"
          >
            View all projects <ArrowRight size={12} />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left table-dense">
            <thead>
              <tr>
                <th>ID</th>
                <th>Project Title</th>
                <th>Candidate</th>
                <th>Version</th>
                <th>Status</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {allProjects.map((p) => (
                <tr key={p.id}>
                  <td className="font-mono text-xs text-[#5E6AD2]">{p.id}</td>
                  <td className="font-medium text-[hsl(var(--text-primary))] max-w-[260px] truncate">
                    {p.title}
                  </td>
                  <td className="text-[hsl(var(--text-secondary))]">
                    {p.studentName} ({p.enrollmentNo})
                  </td>
                  <td className="text-[hsl(var(--text-muted))]">v{p.version}</td>
                  <td>
                    <div className="flex items-center gap-1.5">
                      <span className={`status-dot ${statusDotClass(p.status)}`} />
                      <span className="text-xs text-[hsl(var(--text-secondary))]">{p.status}</span>
                    </div>
                  </td>
                  <td className="text-right">
                    <Link
                      href={`/teacher/evaluate/${p.id}`}
                      className="rounded bg-[#5E6AD2]/15 px-2.5 py-1 text-xs font-medium text-[#5E6AD2] hover:bg-[#5E6AD2]/25 transition"
                    >
                      Evaluate
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
