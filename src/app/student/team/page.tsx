import { auth } from "@/auth";
import { db } from "@/db";
import { users, teacherProfiles, guideRequests, teacherAssignments, projects } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import GuideRequestForm from "@/components/student/guide-request-form";
import { Users, UserCheck, Clock, CheckCircle2, XCircle } from "lucide-react";
import { formatDate } from "@/lib/utils";

export default async function StudentTeamPage() {
  const session = await auth();
  const userId = Number(session?.user?.id);

  // Available faculty list
  const teachers = await db
    .select({
      id: users.id,
      name: teacherProfiles.fullName,
      facultyId: teacherProfiles.facultyId,
      department: teacherProfiles.department,
      designation: teacherProfiles.designation,
      specialization: teacherProfiles.specialization,
    })
    .from(users)
    .innerJoin(teacherProfiles, eq(users.id, teacherProfiles.userId))
    .where(eq(users.isActive, true));

  // Current student's guide request history
  const requests = await db
    .select({
      id: guideRequests.id,
      status: guideRequests.status,
      studentMessage: guideRequests.studentMessage,
      teacherResponse: guideRequests.teacherResponse,
      createdAt: guideRequests.createdAt,
      teacherName: teacherProfiles.fullName,
      teacherDept: teacherProfiles.department,
    })
    .from(guideRequests)
    .innerJoin(teacherProfiles, eq(guideRequests.teacherId, teacherProfiles.userId))
    .where(eq(guideRequests.studentId, userId))
    .orderBy(desc(guideRequests.createdAt));

  // Current active assignment if any
  const [activeAssignment] = await db
    .select({
      teacherName: teacherProfiles.fullName,
      teacherDept: teacherProfiles.department,
      designation: teacherProfiles.designation,
      notes: teacherAssignments.notes,
      assignedAt: teacherAssignments.createdAt,
    })
    .from(teacherAssignments)
    .innerJoin(teacherProfiles, eq(teacherAssignments.teacherId, teacherProfiles.userId))
    .where(eq(teacherAssignments.studentId, userId))
    .limit(1);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-base font-semibold text-[hsl(var(--text-primary))]">
          Team Composition &amp; Faculty Guide
        </h1>
        <p className="mt-0.5 text-xs text-[hsl(var(--text-muted))]">
          Select and request a faculty mentor or view current supervision credentials.
        </p>
      </div>

      {/* Active Guide Card */}
      {activeAssignment ? (
        <div className="rounded-lg border border-[#10B981]/30 bg-[#10B981]/5 p-5 text-xs">
          <div className="flex items-center gap-2 font-semibold text-[#10B981]">
            <UserCheck size={16} />
            Officially Assigned Faculty Guide
          </div>
          <div className="mt-2 text-sm font-semibold text-[hsl(var(--text-primary))]">
            {activeAssignment.teacherName}
          </div>
          <div className="text-[11px] text-[hsl(var(--text-muted))]">
            {activeAssignment.designation} &bull; {activeAssignment.teacherDept}
          </div>
          {activeAssignment.notes && (
            <div className="mt-2 text-[hsl(var(--text-secondary))]">
              <strong>Notes:</strong> {activeAssignment.notes}
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-[1fr_340px] gap-6">
          {/* Guide Request Form */}
          <div className="rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--surface))] p-5">
            <h2 className="text-xs font-semibold text-[hsl(var(--text-primary))]">
              Request a Faculty Guide
            </h2>
            <p className="mt-0.5 text-[11px] text-[hsl(var(--text-muted))]">
              Choose an available faculty member from the department roster.
            </p>

            <div className="mt-4">
              <GuideRequestForm teachers={teachers} />
            </div>
          </div>

          {/* Request Status History */}
          <div className="rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--surface))] p-5">
            <h2 className="text-xs font-semibold text-[hsl(var(--text-primary))]">
              Request History
            </h2>
            <div className="mt-3 space-y-3">
              {requests.length === 0 ? (
                <div className="py-6 text-center text-xs text-[hsl(var(--text-muted))]">
                  No previous guide requests submitted.
                </div>
              ) : (
                requests.map((r) => (
                  <div
                    key={r.id}
                    className="rounded border border-[hsl(var(--border))] bg-[hsl(var(--background))] p-3 text-xs space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-[hsl(var(--text-primary))]">
                        {r.teacherName}
                      </span>
                      <span
                        className={`rounded px-1.5 py-0.5 text-[10px] font-medium ${
                          r.status === "Accepted"
                            ? "bg-[#10B981]/10 text-[#10B981]"
                            : r.status === "Rejected"
                            ? "bg-[#EF4444]/10 text-[#EF4444]"
                            : "bg-[#F59E0B]/10 text-[#F59E0B]"
                        }`}
                      >
                        {r.status}
                      </span>
                    </div>
                    {r.teacherResponse && (
                      <div className="text-[11px] text-[hsl(var(--text-secondary))]">
                        <strong>Response:</strong> {r.teacherResponse}
                      </div>
                    )}
                    <div className="text-[10px] text-[hsl(var(--text-muted))]">
                      Requested: {formatDate(r.createdAt)}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
