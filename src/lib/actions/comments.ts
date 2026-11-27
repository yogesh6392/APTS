"use server";

import { auth } from "@/auth";
import { db } from "@/db";
import { projectComments } from "@/db/schema";
import { commentSchema } from "@/lib/validations";
import { revalidatePath } from "next/cache";

export async function addCommentAction(projectId: string, content: string) {
  const session = await auth();
  if (!session?.user) return { error: "Unauthorized." };

  const parsed = commentSchema.safeParse({ projectId, content });
  if (!parsed.success) {
    return { error: parsed.error.errors[0]?.message || "Invalid comment." };
  }

  const userId = Number(session.user.id);
  const authorName = session.user.name || session.user.email || "Member";
  const authorRole = session.user.role || "student";

  try {
    await db.insert(projectComments).values({
      projectId,
      userId,
      authorName,
      authorRole,
      content: parsed.data.content,
    });
  } catch (err: any) {
    return { error: err.message || "Failed to post comment." };
  }

  revalidatePath("/student/projects");
  revalidatePath(`/teacher/projects`);
  return { success: true };
}
