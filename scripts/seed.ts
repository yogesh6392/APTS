/**
 * Database Seed Script for APTS
 * Can be run in dev or demo mode:
 *   pnpm db:seed
 * In production (NODE_ENV=production), only the root administrator is created.
 * In development (NODE_ENV=development), sample student & teacher accounts are seeded.
 */
import { drizzle } from "drizzle-orm/neon-serverless";
import { Pool } from "@neondatabase/serverless";
import * as schema from "../src/db/schema";
import bcrypt from "bcryptjs";
import * as dotenv from "dotenv";

dotenv.config({ path: ".env.local" });
dotenv.config();

if (!process.env.DATABASE_URL) {
  console.error("ERROR: DATABASE_URL is not set in environment or .env.local");
  process.exit(1);
}

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const db = drizzle(pool, { schema });

async function seed() {
  console.log("--> Starting APTS database seed...");

  const isProduction = process.env.NODE_ENV === "production";

  // 1. Ensure Institution Settings exist
  const existingSettings = await db.select().from(schema.institutionSettings).limit(1);
  if (existingSettings.length === 0) {
    console.log("Seeding default institution settings...");
    await db.insert(schema.institutionSettings).values({
      id: 1,
      collegeName: "Faculty of Engineering & Technology",
      department: "Computer Science & Engineering",
      degreeProgram: "B.Tech in Computer Science & Engineering",
      academicYear: "2025-26",
      semester: 6,
      session: "Spring 2026",
      submissionDeadline: "2026-04-15",
      rubricJson: [
        { key: "problemStatement", name: "Problem Statement & Relevance", max: 15, weight: "15%" },
        { key: "implementation", name: "System Architecture & Implementation", max: 25, weight: "25%" },
        { key: "innovation", name: "Technical Innovation & Complexity", max: 15, weight: "15%" },
        { key: "documentation", name: "Project Documentation & Report", max: 15, weight: "15%" },
        { key: "uiUx", name: "UI/UX & Engineering Usability", max: 10, weight: "10%" },
        { key: "presentation", name: "Presentation & Oral Defense", max: 10, weight: "10%" },
        { key: "completeness", name: "Verification & Testbench Completeness", max: 10, weight: "10%" },
      ],
      gradeScaleJson: [
        { min: 90, grade: "A+", label: "Outstanding" },
        { min: 80, grade: "A", label: "Excellent" },
        { min: 70, grade: "B+", label: "Very Good" },
        { min: 60, grade: "B", label: "Good" },
        { min: 50, grade: "C", label: "Satisfactory" },
        { min: 40, grade: "D", label: "Pass" },
        { min: 0, grade: "F", label: "Unsatisfactory / Fail" },
      ],
    });
  }

  // 2. Default Administrator (Always created if not present)
  // Password can be overridden via ADMIN_INITIAL_PASSWORD env var
  const adminEmail = process.env.INITIAL_ADMIN_EMAIL || "admin@univ.edu";
  const adminPassword = process.env.INITIAL_ADMIN_PASSWORD || "Admin@2026!";
  const adminHash = await bcrypt.hash(adminPassword, 12);

  const existingAdmin = await db
    .select()
    .from(schema.users)
    .where(drizzleSqlEq(schema.users.email, adminEmail))
    .limit(1);

  if (existingAdmin.length === 0) {
    console.log(`Creating root administrator (${adminEmail})...`);
    await db.insert(schema.users).values({
      email: adminEmail,
      passwordHash: adminHash,
      role: "admin",
      isActive: true,
    });
  } else {
    console.log(`Root administrator (${adminEmail}) already exists.`);
  }

  // If in production, stop here. Never seed demo students or teachers in production!
  if (isProduction) {
    console.log("Production environment detected. Demo accounts skipped.");
    console.log("Seed complete!");
    process.exit(0);
  }

  // 3. Dev / Demo Mode Seed Data
  console.log("Development environment detected. Seeding demo accounts for testing...");

  // Faculty Guide Account
  const teacherEmail = "faculty.guide@univ.edu";
  const teacherPassword = "Teacher@2026!";
  const teacherHash = await bcrypt.hash(teacherPassword, 12);

  const existingTeacher = await db
    .select()
    .from(schema.users)
    .where(drizzleSqlEq(schema.users.email, teacherEmail))
    .limit(1);

  let teacherUserId: number;
  if (existingTeacher.length === 0) {
    console.log(`Creating demo faculty guide (${teacherEmail})...`);
    const [tUser] = await db
      .insert(schema.users)
      .values({
        email: teacherEmail,
        passwordHash: teacherHash,
        role: "teacher",
        isActive: true,
      })
      .returning({ id: schema.users.id });

    teacherUserId = tUser.id;

    await db.insert(schema.teacherProfiles).values({
      userId: teacherUserId,
      fullName: "Dr. Faculty Guide",
      facultyId: "FAC-CS-101",
      department: "Computer Science & Engineering",
      designation: "Associate Professor",
      specialization: "Distributed Systems & Cloud Computing",
      phone: "+91 98765 43210",
    });
  } else {
    teacherUserId = existingTeacher[0].id;
  }

  // Student Account
  const studentEmail = "candidate.student@univ.edu";
  const studentPassword = "Student@2026!";
  const studentHash = await bcrypt.hash(studentPassword, 12);

  const existingStudent = await db
    .select()
    .from(schema.users)
    .where(drizzleSqlEq(schema.users.email, studentEmail))
    .limit(1);

  let studentUserId: number;
  if (existingStudent.length === 0) {
    console.log(`Creating demo student candidate (${studentEmail})...`);
    const [sUser] = await db
      .insert(schema.users)
      .values({
        email: studentEmail,
        passwordHash: studentHash,
        role: "student",
        isActive: true,
      })
      .returning({ id: schema.users.id });

    studentUserId = sUser.id;

    await db.insert(schema.studentProfiles).values({
      userId: studentUserId,
      fullName: "Demo Student Candidate",
      enrollmentNo: "22BCS001",
      department: "Computer Science & Engineering",
      branch: "Software Systems",
      semester: 6,
      phone: "+91 98765 00001",
    });

    // Sample Project
    const projectId = "APTS-2026-00001";
    await db.insert(schema.projects).values({
      id: projectId,
      studentId: studentUserId,
      title: "Autonomous Edge Intelligence Infrastructure",
      category: "Cloud & Systems Architecture",
      abstract:
        "A fault-tolerant distributed system orchestration layer providing real-time telemetry, automated recovery, and container scheduling across resource-constrained edge compute clusters.",
      problemStatement:
        "Modern edge computing environments suffer from latency fluctuations and intermittent network connectivity, causing catastrophic cascading failures in conventional orchestrators.",
      objectives:
        "1. Architect sub-10ms gossip-based cluster consensus.\n2. Implement predictive workload migration before link degradation.\n3. Validate against IEEE standards.",
      technologies: "Rust, Next.js, Postgres, WebAssembly, eBPF",
      teamMembers: "Self",
      repoUrl: "https://github.com/example/edge-intel",
      liveUrl: "https://edge-intel.example.com",
      status: "Submitted",
      isDraft: false,
      submissionVersion: 1,
    });

    // Milestone records
    await db.insert(schema.milestones).values([
      { projectId, name: "Synopsis Submission", deadline: new Date("2026-01-15"), status: "Completed", completedAt: new Date("2026-01-14") },
      { projectId, name: "Mid-Term Review", deadline: new Date("2026-02-28"), status: "In Progress" },
      { projectId, name: "Final Dissertation & Code", deadline: new Date("2026-04-10"), status: "Pending" },
      { projectId, name: "Viva Voce Defense", deadline: new Date("2026-04-25"), status: "Pending" },
    ]);

    // Initial audit log
    await db.insert(schema.projectStatusHistory).values({
      projectId,
      fromStatus: "Draft",
      toStatus: "Submitted",
      changedByUserId: studentUserId,
      notes: "Initial project proposal and architectural synopsis submitted.",
    });

    // Teacher assignment
    await db.insert(schema.teacherAssignments).values({
      teacherId: teacherUserId,
      studentId: studentUserId,
      projectId,
      assignedBy: existingAdmin[0]?.id || 1,
      status: "Active",
      notes: "Assigned as primary faculty guide for capstone duration.",
    });
  }

  console.log("--> Seed completed successfully!");
  process.exit(0);
}

function drizzleSqlEq(column: any, value: any) {
  const { eq } = require("drizzle-orm");
  return eq(column, value);
}

seed().catch((err) => {
  console.error("Seed error:", err);
  process.exit(1);
});
