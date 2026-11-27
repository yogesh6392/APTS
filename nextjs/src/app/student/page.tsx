import { auth } from "@/auth";
import { db } from "@/db";
import {
  projects,
  milestones,
  vivaSchedules,
  evaluations,
  projectStatusHistory,
  weeklyLogs,
} from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import Link from "next/link";
import {
  Clock,
  Calendar,
  AlertCircle,
  CheckCircle2,
  FilePlus,
  BookOpen,
  ArrowRight,
  Award,
} from "lucide-react";
import { statusDotClass, formatDate, deadlineLabel } from "@/lib/utils";

export default async function StudentDashboardPage() {
  const session = await auth();
  const userId = Number(session?.user?.id);

  let currentProject: any = null;
  let upcomingMilestone: any = null;
  let viva: any = null;
  let evaluation: any = null;
  let latestFeedback: string | null = null;
  let totalHours = 0;

  // Try fetching from database
  try {
    if (process.env.DATABASE_URL) {
      const userProjects = await db
        .select()
        .from(projects)
        .where(eq(projects.studentId, userId))
        .orderBy(desc(projects.createdAt));

      currentProject = userProjects[0] || null;

      if (currentProject) {
        const projectMilestones = await db
          .select()
          .from(milestones)
          .where(eq(milestones.projectId, currentProject.id))
          .orderBy(milestones.deadline);

        upcomingMilestone = projectMilestones.find((m) => m.status !== "Completed") || null;

        const [vivaRecord] = await db
          .select()
          .from(vivaSchedules)
          .where(eq(vivaSchedules.projectId, currentProject.id))
          .limit(1);
        viva = vivaRecord || null;

        const [evalRecord] = await db
          .select()
          .from(evaluations)
          .where(eq(evaluations.projectId, currentProject.id))
          .limit(1);
        evaluation = evalRecord || null;

        const [lastHistory] = await db
          .select()
          .from(projectStatusHistory)
          .where(eq(projectStatusHistory.projectId, currentProject.id))
          .orderBy(desc(projectStatusHistory.createdAt))
          .limit(1);
        latestFeedback = lastHistory?.notes || null;

        const logs = await db
          .select({ hours: weeklyLogs.hoursSpent })
          .from(weeklyLogs)
          .where(eq(weeklyLogs.projectId, currentProject.id));

        totalHours = logs.reduce((acc, curr) => acc + (curr.hours || 0), 0);
      }
    }
  } catch (err) {
    console.warn("DB query failed, checking demo fallback:", err);
  }

  // Demo Fallback for demo student evaluation access
  if (!currentProject && (userId === 9001 || !process.env.DATABASE_URL)) {
    currentProject = {
      id: "APTS-2026-00001",
      title: "Real-Time Distributed Telemetry Mesh for Edge Clusters",
      category: "Cloud & Systems Architecture",
      status: "Under Review",
      submissionVersion: 2,
    };

    upcomingMilestone = {
      name: "Mid-Term Technical Review",
      deadline: new Date(Date.now() + 14 * 86400000),
      status: "In Progress",
    };

    viva = {
      scheduledDate: "April 24, 2026",
      scheduledTime: "10:30 AM",
      venue: "Systems Engineering Lab 4",
      evaluatorNotes: "Prepare slide deck and live testbench demonstration.",
    };

    latestFeedback = "Faculty Guide approved synopsis v1. Verify telemetry testbench throughput before mid-term defense.";
    totalHours = 24.5;
  }

  // Empty State if a newly registered student has no projects
  if (!currentProject) {
    return (
      <div className="mx-auto max-w-2xl pt-16 text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-white/10 bg-white/5 text-[hsl(var(--text-muted))]">
          <FilePlus size={22} />
        </div>
        <h2 className="text-base font-semibold text-[hsl(var(--text-primary))]">
          No project proposal submitted yet
        </h2>
        <p className="mx-auto mt-2 max-w-md text-xs text-[hsl(var(--text-muted))]">
          Start your capstone journey by drafting and submitting your initial synopsis proposal. Your
          designated faculty guide will review it.
        </p>
        <div className="mt-6">
          <Link
            href="/student/submit"
            className="inline-flex items-center gap-2 rounded bg-[#5E6AD2] px-4 py-2 text-xs font-medium text-white hover:bg-[#6872D6] transition"
          >
            Draft project proposal <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Banner: Next Deadline Countdown */}
      {upcomingMilestone && (
        <div className="flex items-center justify-between rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--surface))] px-4 py-3">
          <div className="flex items-center gap-3">
            <Clock size={16} className="text-[#F59E0B]" />
            <div>
              <div className="text-xs font-semibold text-[hsl(var(--text-primary))]">
                Next Milestone: {upcomingMilestone.name}
              </div>
              <div className="text-[11px] text-[hsl(var(--text-muted))]">
                Deadline: {formatDate(upcomingMilestone.deadline)} &bull;{" "}
                <span className="text-[#F59E0B] font-medium">
                  {deadlineLabel(upcomingMilestone.deadline)}
                </span>
              </div>
            </div>
          </div>
          <Link
            href="/student/projects"
            className="text-xs text-[#5E6AD2] hover:underline flex items-center gap-1"
          >
            View milestones <ArrowRight size={12} />
          </Link>
        </div>
      )}

      {/* Max 3 KPI Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Card 1: Current Project & Status */}
        <div className="rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--surface))] p-4">
          <div className="text-[11px] font-medium uppercase tracking-wider text-[hsl(var(--text-muted))]">
            Current Capstone
          </div>
          <div className="mt-2 truncate text-sm font-semibold text-[hsl(var(--text-primary))]">
            {currentProject.title}
          </div>
          <div className="mt-2 flex items-center gap-2">
            <span className={`status-dot ${statusDotClass(currentProject.status)}`} />
            <span className="text-xs font-medium text-[hsl(var(--text-secondary))]">
              {currentProject.status} (v{currentProject.submissionVersion})
            </span>
          </div>
        </div>

        {/* Card 2: Progress Logged */}
        <div className="rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--surface))] p-4">
          <div className="text-[11px] font-medium uppercase tracking-wider text-[hsl(var(--text-muted))]">
            Recorded Effort
          </div>
          <div className="mt-2 text-2xl font-bold tabular-nums text-[hsl(var(--text-primary))]">
            {totalHours.toFixed(1)} <span className="text-xs font-normal text-[hsl(var(--text-muted))]">hours</span>
          </div>
          <Link
            href="/student/logs"
            className="mt-2 inline-flex items-center gap-1 text-xs text-[#5E6AD2] hover:underline"
          >
            Submit weekly log <ArrowRight size={12} />
          </Link>
        </div>

        {/* Card 3: Grade / Evaluation */}
        <div className="rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--surface))] p-4">
          <div className="text-[11px] font-medium uppercase tracking-wider text-[hsl(var(--text-muted))]">
            Evaluation Result
          </div>
          {evaluation && evaluation.isPublished ? (
            <div>
              <div className="mt-2 text-2xl font-bold text-[#10B981]">
                {evaluation.totalScore} <span className="text-xs font-normal text-[hsl(var(--text-muted))]">/ 100</span>
              </div>
              <div className="mt-1 text-xs text-[hsl(var(--text-muted))]">
                Official Grade: <strong className="text-[#10B981]">{evaluation.grade}</strong>
              </div>
            </div>
          ) : (
            <div>
              <div className="mt-2 text-sm font-medium text-[hsl(var(--text-muted))]">
                Pending Final Viva
              </div>
              <div className="mt-1 text-xs text-[hsl(var(--text-muted))]">
                Rubric releases after oral defense
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Two Column Layout: Latest Feedback & Upcoming Viva */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Latest Faculty Directive */}
        <div className="rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--surface))] p-5">
          <div className="flex items-center gap-2 text-xs font-semibold text-[hsl(var(--text-primary))]">
            <AlertCircle size={15} className="text-[#5E6AD2]" />
            Latest Faculty Directive & Feedback
          </div>
          <div className="mt-3 rounded border border-[hsl(var(--border))] bg-[hsl(var(--background))] p-3 text-xs leading-relaxed text-[hsl(var(--text-secondary))]">
            {latestFeedback || "No review feedback recorded yet. Awaiting guide review."}
          </div>
        </div>

        {/* Viva Voce Schedule Card */}
        <div className="rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--surface))] p-5">
          <div className="flex items-center gap-2 text-xs font-semibold text-[hsl(var(--text-primary))]">
            <Calendar size={15} className="text-[#10B981]" />
            Upcoming Viva Voce Defense
          </div>
          {viva ? (
            <div className="mt-3 space-y-1.5 text-xs text-[hsl(var(--text-secondary))]">
              <div>
                <strong>Date & Time:</strong> {viva.scheduledDate} at {viva.scheduledTime}
              </div>
              <div>
                <strong>Venue:</strong> {viva.venue}
              </div>
              {viva.evaluatorNotes && (
                <div className="text-[11px] text-[hsl(var(--text-muted))]">
                  <strong>Notes:</strong> {viva.evaluatorNotes}
                </div>
              )}
            </div>
          ) : (
            <div className="mt-3 text-xs text-[hsl(var(--text-muted))]">
              Viva examination schedule has not been published yet.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
