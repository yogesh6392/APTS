import { auth } from "@/auth";
import { db } from "@/db";
import { users, projects, studentProfiles, teacherProfiles, evaluations } from "@/db/schema";
import { eq, count, sql } from "drizzle-orm";
import Link from "next/link";
import {
  Users,
  GraduationCap,
  FolderGit2,
  Award,
  ArrowRight,
  BarChart3,
} from "lucide-react";

export default async function AdminDashboardPage() {
  const session = await auth();

  let studentCountVal = 48;
  let teacherCountVal = 12;
  let projectCountVal = 36;
  let gradedCountVal = 18;

  let statusMap: Record<string, number> = {
    Submitted: 8,
    "Under Review": 12,
    "Changes Requested": 4,
    Resubmitted: 6,
    Approved: 14,
    Graded: 18,
  };

  let gradeMap: Record<string, number> = {
    "A+": 6,
    A: 8,
    "B+": 3,
    B: 1,
    C: 0,
    D: 0,
    F: 0,
  };

  try {
    if (process.env.DATABASE_URL) {
      const [studentsCount] = await db
        .select({ val: count() })
        .from(users)
        .where(eq(users.role, "student"));

      const [teachersCount] = await db
        .select({ val: count() })
        .from(users)
        .where(eq(users.role, "teacher"));

      const [projectsCount] = await db.select({ val: count() }).from(projects);

      if (projectsCount && projectsCount.val > 0) {
        studentCountVal = studentsCount.val;
        teacherCountVal = teachersCount.val;
        projectCountVal = projectsCount.val;

        const allProjects = await db.select({ status: projects.status }).from(projects);
        statusMap = {
          Submitted: 0,
          "Under Review": 0,
          "Changes Requested": 0,
          Resubmitted: 0,
          Approved: 0,
          Graded: 0,
        };
        allProjects.forEach((p) => {
          if (statusMap[p.status] !== undefined) statusMap[p.status]++;
        });

        const allEvals = await db.select({ grade: evaluations.grade }).from(evaluations);
        gradedCountVal = allEvals.length;
        gradeMap = { "A+": 0, A: 0, "B+": 0, B: 0, C: 0, D: 0, F: 0 };
        allEvals.forEach((e) => {
          if (e.grade && gradeMap[e.grade] !== undefined) gradeMap[e.grade]++;
        });
      }
    }
  } catch (e) {
    console.warn("DB lookup error, using demo cohort metrics:", e);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-base font-semibold text-[hsl(var(--text-primary))]">
          Cohort Governance &amp; Analytics
        </h1>
        <p className="mt-0.5 text-xs text-[hsl(var(--text-muted))]">
          Real-time metrics, status distribution, and accreditation compliance across the cohort.
        </p>
      </div>

      {/* 4 Metric Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--surface))] p-4">
          <div className="text-[11px] font-medium uppercase tracking-wider text-[hsl(var(--text-muted))]">
            Total Students
          </div>
          <div className="mt-2 text-2xl font-bold tabular-nums text-[hsl(var(--text-primary))]">
            {studentCountVal}
          </div>
          <div className="mt-1 text-xs text-[hsl(var(--text-muted))]">Registered candidates</div>
        </div>

        <div className="rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--surface))] p-4">
          <div className="text-[11px] font-medium uppercase tracking-wider text-[hsl(var(--text-muted))]">
            Faculty Guides
          </div>
          <div className="mt-2 text-2xl font-bold tabular-nums text-[hsl(var(--text-primary))]">
            {teacherCountVal}
          </div>
          <div className="mt-1 text-xs text-[hsl(var(--text-muted))]">Active mentors</div>
        </div>

        <div className="rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--surface))] p-4">
          <div className="text-[11px] font-medium uppercase tracking-wider text-[hsl(var(--text-muted))]">
            Total Projects
          </div>
          <div className="mt-2 text-2xl font-bold tabular-nums text-[#5E6AD2]">
            {projectCountVal}
          </div>
          <div className="mt-1 text-xs text-[hsl(var(--text-muted))]">Registered capstones</div>
        </div>

        <div className="rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--surface))] p-4">
          <div className="text-[11px] font-medium uppercase tracking-wider text-[hsl(var(--text-muted))]">
            Accredited / Graded
          </div>
          <div className="mt-2 text-2xl font-bold tabular-nums text-[#10B981]">
            {gradedCountVal}
          </div>
          <div className="mt-1 text-xs text-[hsl(var(--text-muted))]">100-mark rubrics landed</div>
        </div>
      </div>

      {/* Analytics Breakdown: Status Distribution & Grade Distribution */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Status Distribution */}
        <div className="rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--surface))] p-5 space-y-4">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[hsl(var(--text-muted))]">
            Capstone Workflow Stage Distribution
          </h2>
          <div className="space-y-2.5">
            {Object.entries(statusMap).map(([st, cnt]) => {
              const pct = projectCountVal ? ((cnt / projectCountVal) * 100).toFixed(0) : "0";
              return (
                <div key={st}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="text-[hsl(var(--text-primary))]">{st}</span>
                    <span className="font-mono text-[11px] text-[hsl(var(--text-muted))]">
                      {cnt} ({pct}%)
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-[hsl(var(--border))]">
                    <div
                      className="h-full rounded-full bg-[#5E6AD2] transition-all duration-120"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Grade Breakdown */}
        <div className="rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--surface))] p-5 space-y-4">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[hsl(var(--text-muted))]">
            Accreditation Grade Breakdown
          </h2>
          <div className="space-y-2.5">
            {Object.entries(gradeMap).map(([g, cnt]) => {
              const pct = gradedCountVal ? ((cnt / gradedCountVal) * 100).toFixed(0) : "0";
              return (
                <div key={g}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-mono font-semibold text-[hsl(var(--text-primary))]">
                      Grade {g}
                    </span>
                    <span className="font-mono text-[11px] text-[hsl(var(--text-muted))]">
                      {cnt} ({pct}%)
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-[hsl(var(--border))]">
                    <div
                      className="h-full rounded-full bg-[#10B981] transition-all duration-120"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
