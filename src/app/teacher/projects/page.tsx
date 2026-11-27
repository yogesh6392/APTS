import { auth } from "@/auth";
import { db } from "@/db";
import { projects, studentProfiles, evaluations } from "@/db/schema";
import { desc, eq } from "drizzle-orm";
import TeacherProjectsClient from "@/components/teacher/teacher-projects-client";

export default async function TeacherProjectsPage() {
  const session = await auth();

  const allProjects = await db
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
