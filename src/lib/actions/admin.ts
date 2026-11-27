"use server";

import { auth } from "@/auth";
import { db } from "@/db";
import {
  users,
  studentProfiles,
  teacherProfiles,
  teacherAssignments,
  institutionSettings,
} from "@/db/schema";
import { createStudentSchema, createTeacherSchema, institutionSettingsSchema } from "@/lib/validations";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

// Create student account
export async function createStudentAction(formData: FormData) {
  const session = await auth();
  if (!session?.user || session.user.role !== "admin") return { error: "Unauthorized." };

  const raw = {
    fullName: String(formData.get("fullName") ?? ""),
    email: String(formData.get("email") ?? "").toLowerCase().trim(),
    password: String(formData.get("password") ?? ""),
    enrollmentNo: String(formData.get("enrollmentNo") ?? ""),
    department: String(formData.get("department") ?? ""),
    branch: String(formData.get("branch") ?? ""),
    semester: Number(formData.get("semester") ?? 6),
  };

  const parsed = createStudentSchema.safeParse(raw);
  if (!parsed.success) return { error: parsed.error.errors[0]?.message };

  const { fullName, email, password, enrollmentNo, department, branch, semester } = parsed.data;

  const [existing] = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
  if (existing) return { error: "Email already exists." };

  const passwordHash = await bcrypt.hash(password, 12);

  try {
    const [u] = await db.insert(users).values({ email, passwordHash, role: "student" }).returning({ id: users.id });
    await db.insert(studentProfiles).values({
      userId: u.id,
      fullName,
      enrollmentNo,
      department,
      branch: branch || "",
      semester,
    });
  } catch (err: any) {
    return { error: err.message || "Failed to create student." };
  }

  revalidatePath("/admin/students");
  return { success: true };
}

// Toggle user active status
export async function toggleUserStatusAction(userId: number, currentStatus: boolean) {
  const session = await auth();
  if (!session?.user || session.user.role !== "admin") return { error: "Unauthorized." };

  try {
    await db.update(users).set({ isActive: !currentStatus }).where(eq(users.id, userId));
  } catch (err: any) {
    return { error: err.message || "Failed to update user." };
  }

  revalidatePath("/admin/students");
  revalidatePath("/admin/faculty");
  return { success: true };
}

// Reset password by admin
export async function adminResetPasswordAction(userId: number, newPass: string) {
  const session = await auth();
  if (!session?.user || session.user.role !== "admin") return { error: "Unauthorized." };

  if (newPass.length < 8) return { error: "Password must be at least 8 characters." };
  const passwordHash = await bcrypt.hash(newPass, 12);

  try {
    await db.update(users).set({ passwordHash }).where(eq(users.id, userId));
  } catch (err: any) {
    return { error: err.message || "Failed to reset password." };
  }

  return { success: true };
}

// Update institution settings
export async function updateInstitutionSettingsAction(formData: FormData) {
  const session = await auth();
  if (!session?.user || session.user.role !== "admin") return { error: "Unauthorized." };

  const raw = {
    collegeName: String(formData.get("collegeName") ?? ""),
    department: String(formData.get("department") ?? ""),
    degreeProgram: String(formData.get("degreeProgram") ?? ""),
    academicYear: String(formData.get("academicYear") ?? ""),
    semester: Number(formData.get("semester") ?? 6),
    session: String(formData.get("session") ?? ""),
    submissionDeadline: String(formData.get("submissionDeadline") ?? ""),
  };

  const parsed = institutionSettingsSchema.safeParse(raw);
  if (!parsed.success) return { error: parsed.error.errors[0]?.message };

  try {
    await db
      .update(institutionSettings)
      .set({ ...parsed.data, updatedAt: new Date() })
      .where(eq(institutionSettings.id, 1));
  } catch (err: any) {
    return { error: err.message || "Failed to update settings." };
  }

  revalidatePath("/admin/settings");
  return { success: true };
}
