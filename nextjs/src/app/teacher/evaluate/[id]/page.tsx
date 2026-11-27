import { auth } from "@/auth";
import { db } from "@/db";
import { projects, studentProfiles, evaluations, institutionSettings } from "@/db/schema";
import { eq } from "drizzle-orm";
import RubricEvaluatorForm from "@/components/teacher/rubric-evaluator-form";

export default async function TeacherEvaluatePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await auth();

  let project: any = null;
  let evaluation: any = null;
  let settings: any = null;

  try {
    if (process.env.DATABASE_URL) {
      const [dbProject] = await db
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

      project = dbProject || null;

      if (project) {
        const [dbEval] = await db
          .select()
          .from(evaluations)
          .where(eq(evaluations.projectId, id))
          .limit(1);
        evaluation = dbEval || null;
      }

      const [dbSettings] = await db
        .select()
        .from(institutionSettings)
        .where(eq(institutionSettings.id, 1))
        .limit(1);
      settings = dbSettings || null;
    }
  } catch (e) {
    console.warn("DB lookup error, using demo fallback for evaluation:", e);
  }

  // Demo Project fallback if not in database
  if (!project) {
    project = {
      id,
      title: "Real-Time Distributed Telemetry Mesh for Edge Clusters",
      category: "Cloud & Systems Architecture",
      abstract: "Fault-tolerant distributed system orchestration layer providing real-time telemetry, automated recovery, and container scheduling across edge clusters.",
      problemStatement: "Modern edge computing environments suffer from latency fluctuations and intermittent connectivity.",
      status: "Under Review",
      version: 2,
      repoUrl: "https://github.com/example/edge-intel",
      liveUrl: "https://edge-intel.example.com",
      studentName: "Alex Patel",
      enrollmentNo: "22BCS001",
      department: "Computer Science & Engineering",
    };
  }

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
