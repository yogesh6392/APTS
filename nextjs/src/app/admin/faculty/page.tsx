import { auth } from "@/auth";
import { db } from "@/db";
import { users, teacherProfiles, teacherAssignments, projects } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { formatDate } from "@/lib/utils";

export default async function AdminFacultyPage() {
  const session = await auth();

  const facultyList = await db
    .select({
      id: users.id,
      email: users.email,
      isActive: users.isActive,
      fullName: teacherProfiles.fullName,
      facultyId: teacherProfiles.facultyId,
      department: teacherProfiles.department,
      designation: teacherProfiles.designation,
      specialization: teacherProfiles.specialization,
    })
    .from(users)
    .innerJoin(teacherProfiles, eq(users.id, teacherProfiles.userId))
    .where(eq(users.role, "teacher"))
    .orderBy(desc(users.createdAt));

  const assignments = await db
    .select({
      id: teacherAssignments.id,
      teacherId: teacherAssignments.teacherId,
      status: teacherAssignments.status,
    })
    .from(teacherAssignments);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-base font-semibold text-[hsl(var(--text-primary))]">
          Faculty Guides &amp; Mentors Roster
        </h1>
        <p className="mt-0.5 text-xs text-[hsl(var(--text-muted))]">
          Departmental professors and faculty guides supervising capstone dissertations.
        </p>
      </div>

      <div className="rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--surface))] overflow-hidden">
        <table className="w-full text-left table-dense">
          <thead>
            <tr>
              <th>Faculty ID</th>
              <th>Full Name</th>
              <th>Email</th>
              <th>Department</th>
              <th>Designation</th>
              <th>Specialization</th>
              <th>Active Students</th>
            </tr>
          </thead>
          <tbody>
            {facultyList.map((f) => {
              const activeCount = assignments.filter((a) => a.teacherId === f.id && a.status === "Active").length;
              return (
                <tr key={f.id}>
                  <td className="font-mono text-xs text-[#5E6AD2]">{f.facultyId}</td>
                  <td className="font-medium text-[hsl(var(--text-primary))]">{f.fullName}</td>
                  <td className="text-[hsl(var(--text-secondary))]">{f.email}</td>
                  <td className="text-[hsl(var(--text-muted))]">{f.department}</td>
                  <td className="text-[hsl(var(--text-muted))]">{f.designation}</td>
                  <td className="text-[hsl(var(--text-muted))] text-[11px] max-w-[180px] truncate">
                    {f.specialization || "General CS"}
                  </td>
                  <td className="font-mono text-xs">{activeCount}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
