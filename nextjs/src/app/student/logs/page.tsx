import { auth } from "@/auth";
import { db } from "@/db";
import { projects, weeklyLogs } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { formatDate } from "@/lib/utils";
import WeeklyLogForm from "@/components/student/weekly-log-form";
import { BookOpen, Clock, AlertTriangle, MessageSquare } from "lucide-react";

export default async function StudentLogsPage() {
  const session = await auth();
  const userId = Number(session?.user?.id);

  const [project] = await db
    .select()
    .from(projects)
    .where(eq(projects.studentId, userId))
    .orderBy(desc(projects.createdAt))
    .limit(1);

  if (!project) {
    return (
      <div className="mx-auto max-w-md pt-20 text-center text-xs text-[hsl(var(--text-muted))]">
        Please submit a project proposal first before recording weekly progress logs.
      </div>
    );
  }

  const logs = await db
    .select()
    .from(weeklyLogs)
    .where(eq(weeklyLogs.projectId, project.id))
    .orderBy(desc(weeklyLogs.weekNumber));

  const totalHours = logs.reduce((acc, curr) => acc + (curr.hoursSpent || 0), 0);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Header & Total Hours */}
      <div className="flex items-center justify-between border-b border-[hsl(var(--border))] pb-4">
        <div>
          <h1 className="text-base font-semibold text-[hsl(var(--text-primary))]">
            Weekly Progress Logs
          </h1>
          <p className="mt-0.5 text-xs text-[hsl(var(--text-muted))]">
            Track weekly milestones, logged hours, and guide reviews for <strong>{project.title}</strong>
          </p>
        </div>

        <div className="rounded border border-[hsl(var(--border))] bg-[hsl(var(--surface))] px-3 py-1.5 text-xs">
          <span className="text-[hsl(var(--text-muted))]">Aggregate Hours: </span>
          <strong className="text-[hsl(var(--text-primary))] tabular-nums">{totalHours.toFixed(1)} hrs</strong>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-[1fr_320px] gap-6">
        {/* Logs List */}
        <div className="space-y-4">
          {logs.length === 0 ? (
            <div className="rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--surface))] p-8 text-center">
              <BookOpen size={24} className="mx-auto text-[hsl(var(--text-muted))]" />
              <div className="mt-2 text-xs font-medium text-[hsl(var(--text-primary))]">
                No progress logs recorded yet
              </div>
              <p className="mt-1 text-[11px] text-[hsl(var(--text-muted))]">
                Use the form on the right to log your first week of development effort.
              </p>
            </div>
          ) : (
            logs.map((log) => (
              <div
                key={log.id}
                className="rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--surface))] p-4 text-xs space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[hsl(var(--text-primary))]">
                    Week {log.weekNumber} Report
                  </span>
                  <div className="flex items-center gap-2 text-[11px] text-[hsl(var(--text-muted))]">
                    <span className="inline-flex items-center gap-1">
                      <Clock size={12} /> {log.hoursSpent} hours
                    </span>
                    <span>&bull;</span>
                    <span>{formatDate(log.createdAt)}</span>
                  </div>
                </div>

                <div className="text-[hsl(var(--text-secondary))] leading-relaxed">
                  {log.workDone}
                </div>

                {log.blockers && (
                  <div className="flex items-start gap-1.5 rounded border border-[#EF4444]/20 bg-[#EF4444]/5 p-2 text-[11px] text-[#EF4444]">
                    <AlertTriangle size={13} className="flex-shrink-0 mt-0.5" />
                    <span><strong>Blockers:</strong> {log.blockers}</span>
                  </div>
                )}

                {/* Guide Remark */}
                {log.guideFeedback ? (
                  <div className="rounded border-l-2 border-[#5E6AD2] bg-[hsl(var(--background))] p-2.5 text-[11px]">
                    <div className="font-semibold text-[#5E6AD2] flex items-center gap-1">
                      <MessageSquare size={11} /> Faculty Guide Remark:
                    </div>
                    <p className="mt-0.5 text-[hsl(var(--text-secondary))]">{log.guideFeedback}</p>
                  </div>
                ) : (
                  <div className="text-[11px] text-[hsl(var(--text-muted))] italic">
                    Awaiting faculty guide review.
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        {/* Add Log Form */}
        <div>
          <WeeklyLogForm projectId={project.id} nextWeek={(logs[0]?.weekNumber || 0) + 1} />
        </div>
      </div>
    </div>
  );
}
