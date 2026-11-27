import {
  pgTable,
  serial,
  text,
  integer,
  boolean,
  timestamp,
  real,
  uniqueIndex,
  jsonb,
  primaryKey,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

// ============================================================
// USERS
// ============================================================
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  role: text("role", { enum: ["student", "teacher", "admin"] }).notNull(),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// ============================================================
// STUDENT PROFILES
// ============================================================
export const studentProfiles = pgTable("student_profiles", {
  userId: integer("user_id")
    .primaryKey()
    .references(() => users.id, { onDelete: "cascade" }),
  fullName: text("full_name").notNull(),
  enrollmentNo: text("enrollment_no").notNull().unique(),
  department: text("department").notNull(),
  branch: text("branch").notNull().default(""),
  semester: integer("semester").notNull().default(6),
  phone: text("phone"),
  avatarUrl: text("avatar_url"),
});

// ============================================================
// TEACHER PROFILES
// ============================================================
export const teacherProfiles = pgTable("teacher_profiles", {
  userId: integer("user_id")
    .primaryKey()
    .references(() => users.id, { onDelete: "cascade" }),
  fullName: text("full_name").notNull(),
  facultyId: text("faculty_id").notNull().unique(),
  department: text("department").notNull(),
  designation: text("designation").notNull().default("Assistant Professor"),
  specialization: text("specialization").default(""),
  phone: text("phone"),
  avatarUrl: text("avatar_url"),
});

// ============================================================
// PROJECTS
// ============================================================
export const projects = pgTable("projects", {
  id: text("id").primaryKey(), // e.g. APTS-2026-00001
  studentId: integer("student_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  category: text("category").notNull(),
  abstract: text("abstract").notNull(),
  problemStatement: text("problem_statement").notNull(),
  objectives: text("objectives").notNull(),
  technologies: text("technologies").notNull(),
  teamMembers: text("team_members"),
  repoUrl: text("repo_url"),
  liveUrl: text("live_url"),
  docFile: text("doc_file"),
  presentationFile: text("presentation_file"),
  additionalFiles: text("additional_files"),
  status: text("status", {
    enum: [
      "Draft",
      "Submitted",
      "Under Review",
      "Changes Requested",
      "Resubmitted",
      "Approved",
      "Rejected",
      "Graded",
    ],
  })
    .notNull()
    .default("Submitted"),
  isDraft: boolean("is_draft").notNull().default(false),
  submissionVersion: integer("submission_version").notNull().default(1),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// ============================================================
// PROJECT STATUS HISTORY (AUDIT LOG)
// ============================================================
export const projectStatusHistory = pgTable("project_status_history", {
  id: serial("id").primaryKey(),
  projectId: text("project_id")
    .notNull()
    .references(() => projects.id, { onDelete: "cascade" }),
  fromStatus: text("from_status"),
  toStatus: text("to_status").notNull(),
  changedByUserId: integer("changed_by_user_id")
    .notNull()
    .references(() => users.id),
  notes: text("notes"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// ============================================================
// EVALUATIONS (100-MARK RUBRIC)
// ============================================================
export const evaluations = pgTable("evaluations", {
  id: serial("id").primaryKey(),
  projectId: text("project_id")
    .notNull()
    .unique()
    .references(() => projects.id, { onDelete: "cascade" }),
  evaluatedByUserId: integer("evaluated_by_user_id")
    .notNull()
    .references(() => users.id),
  problemStatementScore: real("problem_statement_score").default(0),
  implementationScore: real("implementation_score").default(0),
  innovationScore: real("innovation_score").default(0),
  documentationScore: real("documentation_score").default(0),
  uiUxScore: real("ui_ux_score").default(0),
  presentationScore: real("presentation_score").default(0),
  completenessScore: real("completeness_score").default(0),
  totalScore: real("total_score").default(0),
  grade: text("grade"),
  overallFeedback: text("overall_feedback"),
  strengths: text("strengths"),
  recommendedImprovements: text("recommended_improvements"),
  isPublished: boolean("is_published").default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// ============================================================
// PROJECT VERSIONS
// ============================================================
export const projectVersions = pgTable("project_versions", {
  id: serial("id").primaryKey(),
  projectId: text("project_id")
    .notNull()
    .references(() => projects.id, { onDelete: "cascade" }),
  versionNumber: integer("version_number").notNull(),
  title: text("title").notNull(),
  abstract: text("abstract"),
  changelog: text("changelog"),
  docFile: text("doc_file"),
  presentationFile: text("presentation_file"),
  repoUrl: text("repo_url"),
  submittedAt: timestamp("submitted_at").notNull().defaultNow(),
});

// ============================================================
// NOTIFICATIONS
// ============================================================
export const notifications = pgTable("notifications", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  message: text("message").notNull(),
  type: text("type", { enum: ["info", "success", "warning", "error"] }).default(
    "info"
  ),
  link: text("link"),
  isRead: boolean("is_read").default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// ============================================================
// TEACHER ASSIGNMENTS
// ============================================================
export const teacherAssignments = pgTable("teacher_assignments", {
  id: serial("id").primaryKey(),
  teacherId: integer("teacher_id")
    .notNull()
    .references(() => users.id),
  studentId: integer("student_id")
    .notNull()
    .references(() => users.id),
  projectId: text("project_id").references(() => projects.id),
  assignedBy: integer("assigned_by")
    .notNull()
    .references(() => users.id),
  deadline: timestamp("deadline"),
  status: text("status", { enum: ["Active", "Completed", "Revoked"] })
    .notNull()
    .default("Active"),
  notes: text("notes").default(""),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// ============================================================
// INSTITUTION SETTINGS
// ============================================================
export const institutionSettings = pgTable("institution_settings", {
  id: integer("id").primaryKey().default(1),
  collegeName: text("college_name").notNull().default("Your Institution"),
  logoUrl: text("logo_url"),
  department: text("department").notNull().default("Computer Science"),
  degreeProgram: text("degree_program").notNull().default("B.Tech"),
  academicYear: text("academic_year").notNull().default("2025-26"),
  semester: integer("semester").notNull().default(6),
  session: text("session").notNull().default("Spring 2026"),
  submissionDeadline: text("submission_deadline")
    .notNull()
    .default("2026-03-31"),
  rubricJson: jsonb("rubric_json").notNull().default([]),
  gradeScaleJson: jsonb("grade_scale_json").notNull().default([]),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// ============================================================
// PROJECT COMMENTS (DISCUSSION THREAD)
// ============================================================
export const projectComments = pgTable("project_comments", {
  id: serial("id").primaryKey(),
  projectId: text("project_id")
    .notNull()
    .references(() => projects.id, { onDelete: "cascade" }),
  userId: integer("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  authorName: text("author_name").notNull(),
  authorRole: text("author_role").notNull(),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// ============================================================
// WEEKLY PROGRESS LOGS
// ============================================================
export const weeklyLogs = pgTable("weekly_logs", {
  id: serial("id").primaryKey(),
  projectId: text("project_id")
    .notNull()
    .references(() => projects.id, { onDelete: "cascade" }),
  studentId: integer("student_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  weekNumber: integer("week_number").notNull(),
  workDone: text("work_done").notNull(),
  hoursSpent: real("hours_spent").default(0),
  blockers: text("blockers"),
  guideFeedback: text("guide_feedback"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// ============================================================
// VIVA SCHEDULES
// ============================================================
export const vivaSchedules = pgTable("viva_schedules", {
  id: serial("id").primaryKey(),
  projectId: text("project_id")
    .notNull()
    .unique()
    .references(() => projects.id, { onDelete: "cascade" }),
  scheduledDate: text("scheduled_date").notNull(),
  scheduledTime: text("scheduled_time").notNull(),
  venue: text("venue").notNull(),
  evaluatorNotes: text("evaluator_notes"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// ============================================================
// GUIDE REQUESTS (student picks a guide)
// ============================================================
export const guideRequests = pgTable("guide_requests", {
  id: serial("id").primaryKey(),
  studentId: integer("student_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  teacherId: integer("teacher_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  projectId: text("project_id").references(() => projects.id),
  status: text("status", { enum: ["Pending", "Accepted", "Rejected"] })
    .notNull()
    .default("Pending"),
  studentMessage: text("student_message"),
  teacherResponse: text("teacher_response"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// ============================================================
// MILESTONES
// ============================================================
export const milestones = pgTable("milestones", {
  id: serial("id").primaryKey(),
  projectId: text("project_id")
    .notNull()
    .references(() => projects.id, { onDelete: "cascade" }),
  name: text("name").notNull(), // Synopsis, Mid Review, Final Report, Viva
  deadline: timestamp("deadline"),
  completedAt: timestamp("completed_at"),
  status: text("status", {
    enum: ["Pending", "In Progress", "Completed", "Overdue"],
  })
    .notNull()
    .default("Pending"),
  notes: text("notes"),
});

// ============================================================
// RELATIONS
// ============================================================
export const usersRelations = relations(users, ({ one, many }) => ({
  studentProfile: one(studentProfiles, {
    fields: [users.id],
    references: [studentProfiles.userId],
  }),
  teacherProfile: one(teacherProfiles, {
    fields: [users.id],
    references: [teacherProfiles.userId],
  }),
  projects: many(projects),
  notifications: many(notifications),
  comments: many(projectComments),
  weeklyLogs: many(weeklyLogs),
}));

export const projectsRelations = relations(projects, ({ one, many }) => ({
  student: one(users, {
    fields: [projects.studentId],
    references: [users.id],
  }),
  statusHistory: many(projectStatusHistory),
  evaluation: one(evaluations, {
    fields: [projects.id],
    references: [evaluations.projectId],
  }),
  versions: many(projectVersions),
  comments: many(projectComments),
  weeklyLogs: many(weeklyLogs),
  vivaSchedule: one(vivaSchedules, {
    fields: [projects.id],
    references: [vivaSchedules.projectId],
  }),
  milestones: many(milestones),
}));
