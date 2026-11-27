import { auth } from "@/auth";
import { db } from "@/db";
import { projects, studentProfiles, evaluations } from "@/db/schema";
import { desc, eq } from "drizzle-orm";
import TeacherProjectsClient from "@/components/teacher/teacher-projects-client";

export default async function TeacherProjectsPage() {
  const session = await auth();

  let allProjects: any[] = [];

  try {
    if (process.env.DATABASE_URL) {
      allProjects = await db
        .select({
          id: projects.id,
          title: projects.title,
          category: projects.category,
          status: projects.status,
          version: projects.submissionVersion,
          createdAt: projects.createdAt,
          studentName: studentProfiles.fullName,
          enrollmentNo: studentProfiles.enrollmentNo,
          department: studentProfiles.department,
          totalScore: evaluations.totalScore,
          grade: evaluations.grade,
          isPublished: evaluations.isPublished,
        })
        .from(projects)
        .innerJoin(studentProfiles, eq(projects.studentId, studentProfiles.userId))
        .leftJoin(evaluations, eq(projects.id, evaluations.projectId))
        .orderBy(desc(projects.updatedAt));
    }
  } catch (e) {
    console.warn("DB query failed, providing demo projects fallback:", e);
  }

  // If database is empty or demo access, supply realistic capstones
  if (allProjects.length === 0) {
    allProjects = [
      {
        id: "APTS-2026-00001",
        title: "Real-Time Distributed Telemetry Mesh for Edge Clusters",
        category: "Cloud & Systems Architecture",
        status: "Under Review",
        version: 2,
        createdAt: new Date("2026-01-14"),
        studentName: "Alex Patel",
        enrollmentNo: "22BCS001",
        department: "Computer Science & Engineering",
        totalScore: null,
        grade: null,
        isPublished: false,
      },
      {
        id: "APTS-2026-00002",
        title: "Sub-10ms Gossip Consensus Algorithm for IoT Gateways",
        category: "Internet of Things & Embedded Systems",
        status: "Submitted",
        version: 1,
        createdAt: new Date("2026-02-01"),
        studentName: "Rohan Verma",
        enrollmentNo: "22BCS014",
        department: "Computer Science & Engineering",
        totalScore: null,
        grade: null,
        isPublished: false,
      },
      {
        id: "APTS-2026-00003",
        title: "eBPF-Powered Zero-Trust Microsegmentation for K8s",
        category: "Cybersecurity & Cryptography",
        status: "Changes Requested",
        version: 1,
        createdAt: new Date("2026-02-10"),
        studentName: "Kavya Menon",
        enrollmentNo: "22BCS029",
        department: "Computer Science & Engineering",
        totalScore: null,
        grade: null,
        isPublished: false,
      },
      {
        id: "APTS-2026-00004",
        title: "Autonomous Path Planning for Quadrotors via NeRF SLAM",
        category: "Artificial Intelligence & Machine Learning",
        status: "Approved",
        version: 2,
        createdAt: new Date("2026-01-20"),
        studentName: "Ananya Iyer",
        enrollmentNo: "22BCS045",
        department: "Computer Science & Engineering",
        totalScore: null,
        grade: null,
        isPublished: false,
      },
      {
        id: "APTS-2026-00005",
        title: "Privacy-Preserving Federated Learning for Medical Imagery",
        category: "Data Engineering & Analytics",
        status: "Graded",
        version: 3,
        createdAt: new Date("2026-01-08"),
        studentName: "Siddharth Rao",
        enrollmentNo: "22BCS058",
        department: "Computer Science & Engineering",
        totalScore: 94.5,
        grade: "A+",
        isPublished: true,
      },
    ];
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-base font-semibold text-[hsl(var(--text-primary))]">
          Capstone Projects Directory
        </h1>
        <p className="mt-0.5 text-xs text-[hsl(var(--text-muted))]">
          Unified review queue with status filters, candidate search, and 100-mark rubric grading.
        </p>
      </div>

      <TeacherProjectsClient initialProjects={allProjects} />
    </div>
  );
}
