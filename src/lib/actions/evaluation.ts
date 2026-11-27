"use server";

import { auth } from "@/auth";
import { db } from "@/db";
import { evaluations, projects, projectStatusHistory, institutionSettings } from "@/db/schema";
import { evaluationSchema } from "@/lib/validations";
import { computeGrade } from "@/lib/utils";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function saveEvaluationAction(formData: FormData) {
  const session = await auth();
  if (!session?.user || (session.user.role !== "teacher" && session.user.role !== "admin")) {
    return { error: "Unauthorized. Faculty credentials required." };
  }

  const evaluatorUserId = Number(session.user.id);
  const isPublished = formData.get("isPublished") === "true";

  const raw = {
    projectId: String(formData.get("projectId") ?? ""),
    problemStatementScore: Number(formData.get("problemStatementScore") ?? 0),
    implementationScore: Number(formData.get("implementationScore") ?? 0),
    innovationScore: Number(formData.get("innovationScore") ?? 0),
    documentationScore: Number(formData.get("documentationScore") ?? 0),
    uiUxScore: Number(formData.get("uiUxScore") ?? 0),
    presentationScore: Number(formData.get("presentationScore") ?? 0),
    completenessScore: Number(formData.get("completenessScore") ?? 0),
    overallFeedback: String(formData.get("overallFeedback") ?? "").trim(),
    strengths: String(formData.get("strengths") ?? "").trim(),
    recommendedImprovements: String(formData.get("recommendedImprovements") ?? "").trim(),
    isPublished,
  };

  const parsed = evaluationSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: parsed.error.errors[0]?.message || "Validation failed." };
  }

  const d = parsed.data;
  const totalScore =
    d.problemStatementScore +
    d.implementationScore +
    d.innovationScore +
    d.documentationScore +
    d.uiUxScore +
    d.presentationScore +
    d.completenessScore;

  const grade = computeGrade(totalScore);

  try {
    const existing = await db
      .select({ id: evaluations.id })
      .from(evaluations)
      .where(eq(evaluations.projectId, d.projectId))
      .limit(1);

    if (existing.length > 0) {
      await db
        .update(evaluations)
        .set({
          evaluatedByUserId: evaluatorUserId,
          problemStatementScore: d.problemStatementScore,
          implementationScore: d.implementationScore,
          innovationScore: d.innovationScore,
          documentationScore: d.documentationScore,
          uiUxScore: d.uiUxScore,
          presentationScore: d.presentationScore,
          completenessScore: d.completenessScore,
          totalScore,
          grade,
          overallFeedback: d.overallFeedback,
          strengths: d.strengths,
          recommendedImprovements: d.recommendedImprovements,
          isPublished: d.isPublished,
          updatedAt: new Date(),
        })
        .where(eq(evaluations.projectId, d.projectId));
    } else {
      await db.insert(evaluations).values({
        projectId: d.projectId,
        evaluatedByUserId: evaluatorUserId,
        problemStatementScore: d.problemStatementScore,
        implementationScore: d.implementationScore,
        innovationScore: d.innovationScore,
        documentationScore: d.documentationScore,
        uiUxScore: d.uiUxScore,
        presentationScore: d.presentationScore,
        completenessScore: d.completenessScore,
        totalScore,
        grade,
        overallFeedback: d.overallFeedback,
        strengths: d.strengths,
        recommendedImprovements: d.recommendedImprovements,
        isPublished: d.isPublished,
      });
    }

    if (isPublished) {
      await db
        .update(projects)
        .set({ status: "Graded", updatedAt: new Date() })
        .where(eq(projects.id, d.projectId));

      await db.insert(projectStatusHistory).values({
        projectId: d.projectId,
        fromStatus: "Approved",
        toStatus: "Graded",
        changedByUserId: evaluatorUserId,
        notes: `Official Grade ${grade} (${totalScore.toFixed(1)}/100) published.`,
      });
    }
  } catch (err: any) {
    return { error: err.message || "Failed to save evaluation." };
  }

  revalidatePath("/teacher/projects");
  revalidatePath("/student");
  revalidatePath("/student/projects");
  return { success: true, grade, totalScore };
}

export async function updateProjectStatusAction(
  projectId: string,
  newStatus: "Under Review" | "Changes Requested" | "Approved" | "Rejected",
  notes?: string
) {
  const session = await auth();
  if (!session?.user || (session.user.role !== "teacher" && session.user.role !== "admin")) {
    return { error: "Unauthorized." };
  }

  const userId = Number(session.user.id);

  const [project] = await db
    .select({ status: projects.status })
    .from(projects)
    .where(eq(projects.id, projectId))
    .limit(1);

  if (!project) return { error: "Project not found." };

  try {
    await db
      .update(projects)
      .set({ status: newStatus, updatedAt: new Date() })
      .where(eq(projects.id, projectId));

    await db.insert(projectStatusHistory).values({
      projectId,
      fromStatus: project.status,
      toStatus: newStatus,
      changedByUserId: userId,
      notes: notes?.trim() || `Status updated to ${newStatus} by faculty evaluator.`,
    });
  } catch (err: any) {
    return { error: err.message || "Failed to update status." };
  }

  revalidatePath("/teacher/projects");
  revalidatePath("/student/projects");
  revalidatePath("/student");
  return { success: true };
}
