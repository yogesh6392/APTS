import { auth } from "@/auth";
import { db } from "@/db";
import { institutionSettings } from "@/db/schema";
import { eq } from "drizzle-orm";
import AdminSettingsForm from "@/components/admin/admin-settings-form";

export default async function AdminSettingsPage() {
  const session = await auth();

  const [settings] = await db
    .select()
    .from(institutionSettings)
    .where(eq(institutionSettings.id, 1))
    .limit(1);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-base font-semibold text-[hsl(var(--text-primary))]">
          Institution Governance &amp; Rubric Configuration
        </h1>
        <p className="mt-0.5 text-xs text-[hsl(var(--text-muted))]">
          Configure university branding, degree programs, deadlines, and the 100-mark evaluation rubric.
        </p>
      </div>

      <AdminSettingsForm initialSettings={settings} />
    </div>
  );
}
