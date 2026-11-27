"use server";

import { auth } from "@/auth";
import { db } from "@/db";
import { weeklyLogs, projects } from "@/db/schema";
import { weeklyLogSchema } from "@/lib/validations";
import { eq, and } from "drizzle-orm";
import { revalidatePath } from "next/cache";

export async function submitWeeklyLogAction(formData: FormData) {
  const session = await auth();
  if (!session?.user || session.user.role !== "student") {
    return { error: "Unauthorized." };
  }

  const userId = Number(session.user.id);
  const projectId = String(formData.get("projectId") ?? "");

  // Verify project ownership
  const [project] = await db
    .select({ id: projects.id })
    .from(projects)
    .where(and(eq(projects.id, projectId), eq(projects.studentId, userId)))
    .limit(1);

  if (!project) return { error: "Project not found or unauthorized." };

  const raw = {
    projectId,
    weekNumber: Number(formData.get("weekNumber") ?? 1),
    workDone: String(formData.get("workDone") ?? "").trim(),
    hoursSpent: Number(formData.get("hoursSpent") ?? 0),
    blockers: String(formData.get("blockers") ?? "").trim(),
  };

  const parsed = weeklyLogSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: parsed.error.errors[0]?.message || "Validation failed." };
  }

  try {
    await db.insert(weeklyLogs).values({
      projectId,
      studentId: userId,
      weekNumber: parsed.data.weekNumber,
      workDone: parsed.data.workDone,
      hoursSpent: parsed.data.hoursSpent,
      blockers: parsed.data.blockers,
    });
  } catch (err: any) {
    return { error: err.message || "Failed to submit weekly log." };
  }

  revalidatePath("/student/logs");
  revalidatePath("/student");
  return { success: true };
}

export async function addGuideFeedbackAction(logId: number, feedback: string) {
  const session = await auth();
  if (!session?.user || session.user.role !== "teacher") {
    return { error: "Unauthorized. Teacher role required." };
  }

  try {
    await db
      .update(weeklyLogs)
      .set({ guideFeedback: feedback.trim() })
      .where(eq(weeklyLogs.id, logId));
  } catch (err: any) {
    return { error: err.message || "Failed to add feedback." };
  }

  revalidatePath("/teacher/projects");
  revalidatePath("/student/logs");
  return { success: true };
}
