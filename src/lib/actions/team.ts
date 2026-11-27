"use server";

import { auth } from "@/auth";
import { db } from "@/db";
import { guideRequests, teacherAssignments, users, teacherProfiles, projects } from "@/db/schema";
import { guideRequestSchema } from "@/lib/validations";
import { eq, and, desc } from "drizzle-orm";
import { revalidatePath } from "next/cache";

export async function requestGuideAction(teacherId: number, studentMessage?: string) {
  const session = await auth();
  if (!session?.user || session.user.role !== "student") {
    return { error: "Unauthorized." };
  }

  const userId = Number(session.user.id);

  // Check if student already has a pending or accepted guide request
  const existing = await db
    .select()
    .from(guideRequests)
    .where(and(eq(guideRequests.studentId, userId), eq(guideRequests.status, "Pending")))
    .limit(1);

  if (existing.length > 0) {
    return { error: "You already have a pending guide request. Await response or cancel it." };
  }

  // Get project ID if any
  const [project] = await db
    .select({ id: projects.id })
    .from(projects)
    .where(eq(projects.studentId, userId))
    .orderBy(desc(projects.createdAt))
    .limit(1);

  try {
    await db.insert(guideRequests).values({
      studentId: userId,
      teacherId,
      projectId: project?.id || null,
      studentMessage: studentMessage?.trim() || "Requesting supervision for final capstone dissertation.",
      status: "Pending",
    });
  } catch (err: any) {
    return { error: err.message || "Failed to submit guide request." };
  }

  revalidatePath("/student/team");
  return { success: true };
}

export async function respondGuideRequestAction(requestId: number, accept: boolean, message?: string) {
  const session = await auth();
  if (!session?.user || session.user.role !== "teacher") {
    return { error: "Unauthorized. Teacher role required." };
  }

  const teacherId = Number(session.user.id);

  const [req] = await db
    .select()
    .from(guideRequests)
    .where(and(eq(guideRequests.id, requestId), eq(guideRequests.teacherId, teacherId)))
    .limit(1);

  if (!req) return { error: "Request not found." };

  const newStatus = accept ? "Accepted" : "Rejected";

  try {
    await db
      .update(guideRequests)
      .set({
        status: newStatus,
        teacherResponse: message?.trim() || (accept ? "Guide request approved." : "Capacity limit reached."),
        updatedAt: new Date(),
      })
      .where(eq(guideRequests.id, requestId));

    if (accept) {
      await db.insert(teacherAssignments).values({
        teacherId,
        studentId: req.studentId,
        projectId: req.projectId,
        assignedBy: teacherId,
        status: "Active",
        notes: "Self-accepted student guide supervision request.",
      });
    }
  } catch (err: any) {
    return { error: err.message || "Failed to update request." };
  }

  revalidatePath("/teacher");
  revalidatePath("/student/team");
  return { success: true };
}
