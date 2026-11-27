import { z } from "zod";

// ============================================================
// AUTH
// ============================================================
export const loginSchema = z.object({
  email: z.string().email("Please enter a valid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const registerStudentSchema = z.object({
  fullName: z.string().min(2, "Full name must be at least 2 characters"),
  email: z.string().email("Please enter a valid institutional email"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Must include an uppercase letter")
    .regex(/[0-9]/, "Must include a digit"),
  confirmPassword: z.string(),
  enrollmentNo: z.string().min(4, "Enter a valid enrollment / PRN"),
  department: z.string().min(1, "Select a department"),
  branch: z.string().optional(),
  semester: z.coerce.number().min(1).max(8),
}).refine((d) => d.password === d.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

export const forgotPasswordSchema = z.object({
  email: z.string().email("Please enter a valid email"),
});

// ============================================================
// PROJECTS
// ============================================================
export const submitProjectSchema = z.object({
  title: z.string().min(5, "Title must be at least 5 characters").max(200),
  category: z.string().min(1, "Select a project category"),
  abstract: z.string().min(50, "Abstract must be at least 50 characters").max(2000),
  problemStatement: z.string().min(20, "Describe the problem statement").max(2000),
  objectives: z.string().min(10, "List at least one objective").max(1000),
  technologies: z.string().min(2, "List technologies used").max(500),
  teamMembers: z.string().optional(),
  repoUrl: z.string().url("Enter a valid repository URL").optional().or(z.literal("")),
  liveUrl: z.string().url("Enter a valid URL").optional().or(z.literal("")),
  isDraft: z.boolean().optional().default(false),
});

export const resubmitProjectSchema = z.object({
  changelog: z.string().min(10, "Describe what changed in this version"),
  abstract: z.string().optional(),
  problemStatement: z.string().optional(),
  repoUrl: z.string().url().optional().or(z.literal("")),
  liveUrl: z.string().url().optional().or(z.literal("")),
});

// ============================================================
// EVALUATION (100-MARK RUBRIC)
// ============================================================
export const evaluationSchema = z.object({
  projectId: z.string(),
  problemStatementScore: z.coerce.number().min(0).max(15),
  implementationScore: z.coerce.number().min(0).max(25),
  innovationScore: z.coerce.number().min(0).max(15),
  documentationScore: z.coerce.number().min(0).max(15),
  uiUxScore: z.coerce.number().min(0).max(10),
  presentationScore: z.coerce.number().min(0).max(10),
  completenessScore: z.coerce.number().min(0).max(10),
  overallFeedback: z.string().min(10, "Please provide evaluation feedback"),
  strengths: z.string().optional(),
  recommendedImprovements: z.string().optional(),
  isPublished: z.boolean().default(false),
});

// ============================================================
// WEEKLY LOGS
// ============================================================
export const weeklyLogSchema = z.object({
  projectId: z.string(),
  weekNumber: z.coerce.number().min(1).max(52),
  workDone: z.string().min(10, "Describe the work done this week"),
  hoursSpent: z.coerce.number().min(0).max(100),
  blockers: z.string().optional(),
});

// ============================================================
// COMMENTS
// ============================================================
export const commentSchema = z.object({
  projectId: z.string(),
  content: z.string().min(1, "Comment cannot be empty").max(2000),
});

// ============================================================
// GUIDE REQUEST
// ============================================================
export const guideRequestSchema = z.object({
  teacherId: z.coerce.number().positive(),
  studentMessage: z.string().max(500).optional(),
});

// ============================================================
// INSTITUTION SETTINGS
// ============================================================
export const institutionSettingsSchema = z.object({
  collegeName: z.string().min(2),
  department: z.string().min(2),
  degreeProgram: z.string().min(2),
  academicYear: z.string().min(4),
  semester: z.coerce.number().min(1).max(8),
  session: z.string().min(2),
  submissionDeadline: z.string().min(6),
});

// ============================================================
// VIVA SCHEDULE
// ============================================================
export const vivaScheduleSchema = z.object({
  projectId: z.string(),
  scheduledDate: z.string().min(6, "Enter a valid date"),
  scheduledTime: z.string().min(4, "Enter a valid time"),
  venue: z.string().min(2, "Enter venue details"),
  evaluatorNotes: z.string().optional(),
});

// ============================================================
// ADMIN: CREATE USER
// ============================================================
export const createStudentSchema = z.object({
  fullName: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8),
  enrollmentNo: z.string().min(4),
  department: z.string().min(1),
  branch: z.string().optional(),
  semester: z.coerce.number().min(1).max(8),
});

export const createTeacherSchema = z.object({
  fullName: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8),
  facultyId: z.string().min(2),
  department: z.string().min(1),
  designation: z.string().min(2),
  specialization: z.string().optional(),
});
