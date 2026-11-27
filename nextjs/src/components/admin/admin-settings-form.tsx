"use client";

import { useState, useTransition } from "react";
import { updateInstitutionSettingsAction } from "@/lib/actions/admin";
import { Save, Loader2, CheckCircle2 } from "lucide-react";

export default function AdminSettingsForm({ initialSettings }: { initialSettings: any }) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    const fd = new FormData(e.currentTarget);
    startTransition(async () => {
      const res = await updateInstitutionSettingsAction(fd);
      if (res?.error) setError(res.error);
      else setSuccess(true);
    });
  }

  const inputClass =
    "w-full rounded border border-[hsl(var(--border))] bg-[hsl(var(--background))] px-3 py-1.5 text-xs text-[hsl(var(--text-primary))] outline-none focus:border-[#5E6AD2]";

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--surface))] p-5 space-y-4">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-[hsl(var(--text-muted))]">
          Institutional Entity Parameters
        </h2>

        <div>
          <label className="mb-1 block text-xs font-medium text-[hsl(var(--text-secondary))]">
            College / Institution Name *
          </label>
          <input
            required
            name="collegeName"
            defaultValue={initialSettings?.collegeName || "Faculty of Engineering & Technology"}
            className={inputClass}
            disabled={isPending}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-[hsl(var(--text-secondary))]">
              Department *
            </label>
            <input
              required
              name="department"
              defaultValue={initialSettings?.department || "Computer Science & Engineering"}
              className={inputClass}
              disabled={isPending}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[hsl(var(--text-secondary))]">
              Degree Program *
            </label>
            <input
              required
              name="degreeProgram"
              defaultValue={initialSettings?.degreeProgram || "B.Tech in Computer Science & Engineering"}
              className={inputClass}
              disabled={isPending}
            />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-[hsl(var(--text-secondary))]">
              Academic Year *
            </label>
            <input
              required
              name="academicYear"
              defaultValue={initialSettings?.academicYear || "2025-26"}
              className={inputClass}
              disabled={isPending}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[hsl(var(--text-secondary))]">
              Semester *
            </label>
            <input
              required
              type="number"
              min={1}
              max={8}
              name="semester"
              defaultValue={initialSettings?.semester || 6}
              className={inputClass}
              disabled={isPending}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[hsl(var(--text-secondary))]">
              Session *
            </label>
            <input
              required
              name="session"
              defaultValue={initialSettings?.session || "Spring 2026"}
              className={inputClass}
              disabled={isPending}
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-[hsl(var(--text-secondary))]">
            Final Dissertation Submission Deadline *
          </label>
          <input
            required
            type="date"
            name="submissionDeadline"
            defaultValue={initialSettings?.submissionDeadline || "2026-04-15"}
            className={inputClass}
            disabled={isPending}
          />
        </div>
      </div>

      {error && <div className="rounded border border-red-500/20 bg-red-500/10 p-3 text-xs text-red-400">{error}</div>}
      {success && (
        <div className="rounded border border-[#10B981]/20 bg-[#10B981]/10 p-3 text-xs text-[#10B981]">
          Institution settings and deadlines updated successfully.
        </div>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="inline-flex items-center gap-2 rounded bg-[#5E6AD2] px-4 py-2 text-xs font-medium text-white hover:bg-[#6872D6] transition disabled:opacity-50"
      >
        {isPending ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} />}
        <span>Save Institution Settings</span>
      </button>
    </form>
  );
}
