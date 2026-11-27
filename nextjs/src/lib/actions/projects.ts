"use server";

import { auth } from "@/auth";
import { db } from "@/db";
import { projects, projectVersions, projectStatusHistory, milestones } from "@/db/schema";
import { submitProjectSchema, resubmitProjectSchema } from "@/lib/validations";
import { generateProjectId } from "@/lib/utils";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { eq, and } from "drizzle-orm";

export async function submitProjectAction(formData: FormData) {
  const session = await auth();
  if (!session?.user || session.user.role !== "student") {
    return { error: "Unauthorized. Student role required." };
  }

  const userId = Number(session.user.id);

  const raw = {
    title: String(formData.get("title") ?? ""),
    category: String(formData.get("category") ?? ""),
    abstract: String(formData.get("abstract") ?? ""),
    problemStatement: String(formData.get("problemStatement") ?? ""),
    objectives: String(formData.get("objectives") ?? ""),
    technologies: String(formData.get("technologies") ?? ""),
    teamMembers: String(formData.get("teamMembers") ?? "Self"),
    repoUrl: String(formData.get("repoUrl") ?? ""),
    liveUrl: String(formData.get("liveUrl") ?? ""),
    isDraft: formData.get("isDraft") === "true",
  };

  const parsed = submitProjectSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: parsed.error.errors[0]?.message || "Validation failed." };
  }

  const data = parsed.data;
  const projectId = generateProjectId();
  const status = data.isDraft ? "Draft" : "Submitted";

  try {
    await db.insert(projects).values({
      id: projectId,
      studentId: userId,
      title: data.title,
      category: data.category,
      abstract: data.abstract,
      problemStatement: data.problemStatement,
      objectives: data.objectives,
      technologies: data.technologies,
      teamMembers: data.teamMembers,
      repoUrl: data.repoUrl,
      liveUrl: data.liveUrl,
      status,
      isDraft: data.isDraft,
      submissionVersion: 1,
    });

    // Version record (v1)
    await db.insert(projectVersions).values({
      projectId,
      versionNumber: 1,
      title: data.title,
      abstract: data.abstract,
      repoUrl: data.repoUrl,
      changelog: "Initial version (v1) proposal submitted.",
    });

    // Audit status history
    await db.insert(projectStatusHistory).values({
      projectId,
      fromStatus: "Draft",
      toStatus: status,
      changedByUserId: userId,
      notes: data.isDraft
        ? "Candidate saved project proposal draft."
        : "Initial project proposal submitted for faculty review.",
    });

    // Seed default capstone milestones
    await db.insert(milestones).values([
      { projectId, name: "Synopsis Submission", deadline: new Date(Date.now() + 14 * 86400000), status: "Completed", completedAt: new Date() },
      { projectId, name: "Mid-Term Review", deadline: new Date(Date.now() + 45 * 86400000), status: "Pending" },
      { projectId, name: "Final Report & Code", deadline: new Date(Date.now() + 75 * 86400000), status: "Pending" },
      { projectId, name: "Viva Voce Defense", deadline: new Date(Date.now() + 90 * 86400000), status: "Pending" },
    ]);
  } catch (err: any) {
    return { error: err.message || "Failed to submit project." };
  }

  revalidatePath("/student");
  revalidatePath("/student/projects");
  redirect("/student/projects");
}

export async function resubmitProjectAction(projectId: string, formData: FormData) {
  const session = await auth();
  if (!session?.user || session.user.role !== "student") {
    return { error: "Unauthorized." };
  }

  const userId = Number(session.user.id);

  // Verify ownership
  const [project] = await db
    .select()
    .from(projects)
    .where(and(eq(projects.id, projectId), eq(projects.studentId, userId)))
    .limit(1);

  if (!project) return { error: "Project not found or unauthorized." };

  const raw = {
    changelog: String(formData.get("changelog") ?? ""),
    abstract: String(formData.get("abstract") ?? project.abstract),
    problemStatement: String(formData.get("problemStatement") ?? project.problemStatement),
    repoUrl: String(formData.get("repoUrl") ?? project.repoUrl),
    liveUrl: String(formData.get("liveUrl") ?? project.liveUrl),
  };

  const parsed = resubmitProjectSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: parsed.error.errors[0]?.message || "Validation failed." };
  }

  const nextVersion = project.submissionVersion + 1;

  try {
    await db
      .update(projects)
      .set({
        abstract: parsed.data.abstract,
        problemStatement: parsed.data.problemStatement,
        repoUrl: parsed.data.repoUrl,
        liveUrl: parsed.data.liveUrl,
        status: "Resubmitted",
        submissionVersion: nextVersion,
        updatedAt: new Date(),
      })
      .where(eq(projects.id, projectId));

    await db.insert(projectVersions).values({
      projectId,
      versionNumber: nextVersion,
      title: project.title,
      abstract: parsed.data.abstract,
      repoUrl: parsed.data.repoUrl,
      changelog: parsed.data.changelog,
    });

    await db.insert(projectStatusHistory).values({
      projectId,
      fromStatus: project.status,
      toStatus: "Resubmitted",
      changedByUserId: userId,
      notes: `Resubmitted v${nextVersion}: ${parsed.data.changelog}`,
    });
  } catch (err: any) {
    return { error: err.message || "Failed to resubmit project." };
  }

  revalidatePath(`/student/projects`);
  return { success: true, version: nextVersion };
}
