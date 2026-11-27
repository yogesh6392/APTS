import { auth } from "@/auth";
import { db } from "@/db";
import {
  projects,
  projectVersions,
  milestones,
  projectComments,
  projectStatusHistory,
} from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { statusDotClass, formatDate } from "@/lib/utils";
import Link from "next/link";
import { GitBranch, Clock, MessageSquare, ExternalLink, FileText, CheckCircle2 } from "lucide-react";
import ProjectCommentBox from "@/components/student/project-comment-box";
import ProjectResubmitBox from "@/components/student/project-resubmit-box";

export default async function StudentProjectsPage() {
  const session = await auth();
  const userId = Number(session?.user?.id);

  const userProjects = await db
    .select()
    .from(projects)
    .where(eq(projects.studentId, userId))
    .orderBy(desc(projects.createdAt));

  if (userProjects.length === 0) {
    return (
      <div className="mx-auto max-w-md pt-20 text-center">
        <h2 className="text-sm font-semibold text-[hsl(var(--text-primary))]">No projects found</h2>
        <p className="mt-1 text-xs text-[hsl(var(--text-muted))]">
          You haven&apos;t submitted any capstone project proposal yet.
        </p>
        <Link
          href="/student/submit"
          className="mt-4 inline-block rounded bg-[#5E6AD2] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#6872D6]"
        >
          Submit new project
        </Link>
      </div>
    );
  }

  // Load versions, milestones, comments, and audit history for the primary project
  const p = userProjects[0];

  const versions = await db
    .select()
    .from(projectVersions)
    .where(eq(projectVersions.projectId, p.id))
    .orderBy(desc(projectVersions.versionNumber));

  const projectMilestones = await db
    .select()
    .from(milestones)
    .where(eq(milestones.projectId, p.id))
    .orderBy(milestones.deadline);

  const comments = await db
    .select()
    .from(projectComments)
    .where(eq(projectComments.projectId, p.id))
    .orderBy(projectComments.createdAt);

  const history = await db
    .select()
    .from(projectStatusHistory)
    .where(eq(projectStatusHistory.projectId, p.id))
    .orderBy(desc(projectStatusHistory.createdAt));

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Project Overview Card */}
      <div className="rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--surface))] p-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-[hsl(var(--border))] pb-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs text-[#5E6AD2]">{p.id}</span>
              <span className={`status-dot ${statusDotClass(p.status)}`} />
              <span className="text-xs font-medium text-[hsl(var(--text-secondary))]">{p.status}</span>
              <span className="rounded bg-white/5 px-2 py-0.5 text-[10px] text-[hsl(var(--text-muted))]">
                Version {p.submissionVersion}
              </span>
            </div>
            <h1 className="mt-1 text-lg font-semibold text-[hsl(var(--text-primary))]">{p.title}</h1>
            <p className="mt-0.5 text-xs text-[hsl(var(--text-muted))]">Category: {p.category}</p>
          </div>

          <div className="flex items-center gap-2">
            {p.repoUrl && (
              <a
                href={p.repoUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded border border-[hsl(var(--border))] bg-[hsl(var(--background))] px-3 py-1.5 text-xs text-[hsl(var(--text-secondary))] hover:bg-[hsl(var(--surface-overlay))]"
              >
                <GitBranch size={13} /> Repo <ExternalLink size={11} />
              </a>
            )}
            {p.liveUrl && (
              <a
                href={p.liveUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded border border-[hsl(var(--border))] bg-[hsl(var(--background))] px-3 py-1.5 text-xs text-[hsl(var(--text-secondary))] hover:bg-[hsl(var(--surface-overlay))]"
              >
                Live Demo <ExternalLink size={11} />
              </a>
            )}
          </div>
        </div>

        {/* Abstract & Objectives */}
        <div className="mt-4 space-y-3 text-xs leading-relaxed">
          <div>
            <span className="font-medium text-[hsl(var(--text-primary))]">Abstract: </span>
            <span className="text-[hsl(var(--text-secondary))]">{p.abstract}</span>
          </div>
          <div>
            <span className="font-medium text-[hsl(var(--text-primary))]">Problem Statement: </span>
            <span className="text-[hsl(var(--text-secondary))]">{p.problemStatement}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Left Column: Milestones & Version History */}
        <div className="space-y-6">
          {/* Milestones Stepper */}
          <div className="rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--surface))] p-5">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[hsl(var(--text-muted))]">
              Capstone Milestones
            </h2>
            <div className="mt-4 space-y-3">
              {projectMilestones.map((m) => (
                <div key={m.id} className="flex items-start justify-between border-b border-[hsl(var(--border))] pb-2.5 last:border-0 last:pb-0">
                  <div className="flex items-center gap-2.5">
                    <CheckCircle2
                      size={15}
                      className={m.status === "Completed" ? "text-[#10B981]" : "text-[hsl(var(--text-muted))]" }
                    />
                    <div>
                      <div className="text-xs font-medium text-[hsl(var(--text-primary))]">{m.name}</div>
                      <div className="text-[11px] text-[hsl(var(--text-muted))]">
                        Deadline: {formatDate(m.deadline)}
                      </div>
                    </div>
                  </div>
                  <span
                    className={`rounded px-2 py-0.5 text-[10px] font-medium ${
                      m.status === "Completed"
                        ? "bg-[#10B981]/10 text-[#10B981]"
                        : m.status === "In Progress"
                        ? "bg-[#F59E0B]/10 text-[#F59E0B]"
                        : "bg-white/5 text-[hsl(var(--text-muted))]"
                    }`}
                  >
                    {m.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Version Provenance Ledger */}
          <div className="rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--surface))] p-5">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[hsl(var(--text-muted))]">
              Version Provenance (v1, v2, v3)
            </h2>
            <div className="mt-4 space-y-3">
              {versions.map((v) => (
                <div key={v.id} className="rounded border border-[hsl(var(--border))] bg-[hsl(var(--background))] p-3 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-[#5E6AD2]">Version {v.versionNumber}</span>
                    <span className="text-[11px] text-[hsl(var(--text-muted))]">{formatDate(v.submittedAt)}</span>
                  </div>
                  <p className="mt-1 text-[hsl(var(--text-secondary))]">{v.changelog || "Initial submission."}</p>
                </div>
              ))}
            </div>

            {/* Resubmit form if changes requested */}
            {p.status === "Changes Requested" && (
              <div className="mt-4 border-t border-[hsl(var(--border))] pt-4">
                <ProjectResubmitBox projectId={p.id} currentVersion={p.submissionVersion} />
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Guide Discussion Thread & Status Audit Log */}
        <div className="space-y-6">
          {/* Comment Thread with Faculty Guide */}
          <div className="rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--surface))] p-5">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[hsl(var(--text-muted))]">
              Guide Discussion Thread
            </h2>
            <div className="mt-4 max-h-72 overflow-y-auto space-y-3 pr-1">
              {comments.length === 0 ? (
                <div className="py-6 text-center text-xs text-[hsl(var(--text-muted))]">
                  No discussion comments yet. Start a discussion with your faculty guide.
                </div>
              ) : (
                comments.map((c) => (
                  <div key={c.id} className="rounded border border-[hsl(var(--border))] bg-[hsl(var(--background))] p-3 text-xs">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className={`font-semibold ${c.authorRole === "teacher" ? "text-[#5E6AD2]" : "text-[hsl(var(--text-primary))]"}`}>
                        {c.authorName} {c.authorRole === "teacher" ? "(Guide)" : ""}
                      </span>
                      <span className="text-[hsl(var(--text-muted))]">{formatDate(c.createdAt)}</span>
                    </div>
                    <p className="mt-1 leading-relaxed text-[hsl(var(--text-secondary))]">{c.content}</p>
                  </div>
                ))
              )}
            </div>

            <div className="mt-4 border-t border-[hsl(var(--border))] pt-3">
              <ProjectCommentBox projectId={p.id} />
            </div>
          </div>

          {/* Audit History Log */}
          <div className="rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--surface))] p-5">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[hsl(var(--text-muted))]">
              Status Change Audit Log
            </h2>
            <div className="mt-3 space-y-2 text-xs">
              {history.map((h) => (
                <div key={h.id} className="flex items-start justify-between border-b border-[hsl(var(--border))] pb-2 last:border-0 last:pb-0">
                  <div>
                    <div className="font-medium text-[hsl(var(--text-primary))]">
                      {h.fromStatus ? `${h.fromStatus} → ` : ""}{h.toStatus}
                    </div>
                    {h.notes && <div className="text-[11px] text-[hsl(var(--text-muted))]">{h.notes}</div>}
                  </div>
                  <span className="text-[10px] text-[hsl(var(--text-muted))]">{formatDate(h.createdAt)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
