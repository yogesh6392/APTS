import { auth } from "@/auth";
import { db } from "@/db";
import { users, studentProfiles } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import AdminStudentsClient from "@/components/admin/admin-students-client";

export default async function AdminStudentsPage() {
  const session = await auth();

  const studentsList = await db
    .select({
      id: users.id,
      email: users.email,
      isActive: users.isActive,
      createdAt: users.createdAt,
      fullName: studentProfiles.fullName,
      enrollmentNo: studentProfiles.enrollmentNo,
      department: studentProfiles.department,
      semester: studentProfiles.semester,
    })
    .from(users)
    .innerJoin(studentProfiles, eq(users.id, studentProfiles.userId))
    .where(eq(users.role, "student"))
    .orderBy(desc(users.createdAt));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-base font-semibold text-[hsl(var(--text-primary))]">
          Registered Student Candidates
        </h1>
        <p className="mt-0.5 text-xs text-[hsl(var(--text-muted))]">
          Manage B.Tech student accounts, enrollment numbers, active access, and password resets.
        </p>
      </div>

      <AdminStudentsClient initialStudents={studentsList} />
    </div>
  );
}
