import { auth } from "@/auth";
import { db } from "@/db";
import { projects, studentProfiles, evaluations, institutionSettings } from "@/db/schema";
import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import RubricEvaluatorForm from "@/components/teacher/rubric-evaluator-form";

export default async function TeacherEvaluatePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await auth();

  const [project] = await db
    .select({
      id: projects.id,
      title: projects.title,
      category: projects.category,
      abstract: projects.abstract,
      problemStatement: projects.problemStatement,
      status: projects.status,
      version: projects.submissionVersion,
      repoUrl: projects.repoUrl,
      liveUrl: projects.liveUrl,
      studentName: studentProfiles.fullName,
      enrollmentNo: studentProfiles.enrollmentNo,
      department: studentProfiles.department,
    })
    .from(projects)
    .innerJoin(studentProfiles, eq(projects.studentId, studentProfiles.userId))
    .where(eq(projects.id, id))
    .limit(1);

  if (!project) notFound();

  // Load existing evaluation if any
  const [evaluation] = await db
    .select()
    .from(evaluations)
    .where(eq(evaluations.projectId, id))
    .limit(1);

  // Load institution rubric configuration from settings
  const [settings] = await db
    .select()
    .from(institutionSettings)
    .where(eq(institutionSettings.id, 1))
    .limit(1);

  const rubric = (settings?.rubricJson as any[]) || [
    { key: "problemStatement", name: "Problem Statement & Relevance", max: 15, weight: "15%" },
    { key: "implementation", name: "System Architecture & Implementation", max: 25, weight: "25%" },
    { key: "innovation", name: "Technical Innovation & Complexity", max: 15, weight: "15%" },
    { key: "documentation", name: "Project Documentation & Report", max: 15, weight: "15%" },
    { key: "uiUx", name: "UI/UX & Engineering Usability", max: 10, weight: "10%" },
    { key: "presentation", name: "Presentation & Oral Defense", max: 10, weight: "10%" },
    { key: "completeness", name: "Verification & Testbench Completeness", max: 10, weight: "10%" },
  ];

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Project Summary Banner */}
      <div className="rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--surface))] p-5">
        <div className="flex items-center justify-between">
          <span className="font-mono text-xs text-[#5E6AD2]">{project.id}</span>
          <span className="rounded bg-white/5 px-2 py-0.5 text-[10px] text-[hsl(var(--text-muted))]">
            v{project.version} &bull; {project.status}
          </span>
        </div>
        <h1 className="mt-1 text-base font-semibold text-[hsl(var(--text-primary))]">{project.title}</h1>
        <div className="mt-1 text-xs text-[hsl(var(--text-muted))]">
          Candidate: <strong className="text-[hsl(var(--text-primary))]">{project.studentName}</strong> ({project.enrollmentNo}) &bull; {project.department}
        </div>
      </div>

      {/* Evaluator Form */}
      <RubricEvaluatorForm
        project={project}
        existingEval={evaluation || null}
        rubricConfig={rubric}
      />
    </div>
  );
}
