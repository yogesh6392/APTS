"use server";

import { signIn, signOut } from "@/auth";
import { db } from "@/db";
import { users, studentProfiles, teacherProfiles } from "@/db/schema";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { registerStudentSchema, forgotPasswordSchema } from "@/lib/validations";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { headers } from "next/headers";

// ============================================================
// RATE LIMITER (in-memory, per IP, per minute)
// ============================================================
const loginAttempts = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = loginAttempts.get(ip);
  if (!entry || entry.resetAt < now) {
    loginAttempts.set(ip, { count: 1, resetAt: now + 60_000 });
    return true; // allowed
  }
  if (entry.count >= 10) return false; // blocked
  entry.count++;
  return true;
}

// ============================================================
// LOGIN
// ============================================================
export async function loginAction(formData: FormData) {
  const headersList = await headers();
  const ip = headersList.get("x-forwarded-for") ?? "unknown";

  if (!checkRateLimit(ip)) {
    return { error: "Too many login attempts. Please wait a minute and try again." };
  }

  const email = String(formData.get("email") ?? "").toLowerCase().trim();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return { error: "Email and password are required." };
  }

  try {
    await signIn("credentials", {
      email,
      password,
      redirectTo: undefined,
    });
  } catch (err: unknown) {
    // NextAuth wraps failures as SIGNIN_* errors
    const message = (err as { message?: string }).message ?? "";
    if (message.includes("CredentialsSignin") || message.includes("credentials")) {
      return { error: "Invalid email or password." };
    }
    // redirect() throws internally — let it propagate
    throw err;
  }

  // Determine redirect based on role
  const [user] = await db
    .select({ role: users.role })
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  if (!user) return { error: "Login failed. Please try again." };

  const destination =
    user.role === "student"
      ? "/student"
      : user.role === "teacher"
      ? "/teacher"
      : "/admin";

  redirect(destination);
}

// ============================================================
// REGISTER STUDENT
// ============================================================
export async function registerStudentAction(formData: FormData) {
  const raw = {
    fullName: String(formData.get("fullName") ?? ""),
    email: String(formData.get("email") ?? "").toLowerCase().trim(),
    password: String(formData.get("password") ?? ""),
    confirmPassword: String(formData.get("confirmPassword") ?? ""),
    enrollmentNo: String(formData.get("enrollmentNo") ?? ""),
    department: String(formData.get("department") ?? ""),
    branch: String(formData.get("branch") ?? ""),
    semester: Number(formData.get("semester") ?? 6),
  };

  const parsed = registerStudentSchema.safeParse(raw);
  if (!parsed.success) {
    const firstError = parsed.error.errors[0];
    return { error: firstError.message };
  }

  const { fullName, email, password, enrollmentNo, department, branch, semester } =
    parsed.data;

  // Check duplicates
  const [existing] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  if (existing) return { error: "This email is already registered." };

  const passwordHash = await bcrypt.hash(password, 12);

  try {
    const [newUser] = await db
      .insert(users)
      .values({ email, passwordHash, role: "student" })
      .returning({ id: users.id });

    await db.insert(studentProfiles).values({
      userId: newUser.id,
      fullName,
      enrollmentNo,
      department,
      branch: branch ?? "",
      semester,
    });
  } catch {
    return { error: "Registration failed. Enrollment number may already be taken." };
  }

  // Auto sign-in after registration
  try {
    await signIn("credentials", { email, password, redirectTo: "/student" });
  } catch {
    redirect("/login?registered=1");
  }
}

// ============================================================
// FORGOT PASSWORD
// ============================================================
export async function forgotPasswordAction(formData: FormData) {
  const email = String(formData.get("email") ?? "").toLowerCase().trim();
  const parsed = forgotPasswordSchema.safeParse({ email });
  if (!parsed.success) return { error: "Please enter a valid email." };

  const [user] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  // Always return the same message (avoid user enumeration)
  if (!user) {
    return {
      success:
        "If this email is registered, password reset instructions have been sent.",
    };
  }

  // TODO: integrate email provider (SendGrid / Resend) here
  // For now, return a placeholder message
  return {
    success:
      "If this email is registered, password reset instructions have been sent. Please contact your administrator.",
  };
}

// ============================================================
// SIGN OUT
// ============================================================
export async function logoutAction() {
  await signOut({ redirectTo: "/" });
}
