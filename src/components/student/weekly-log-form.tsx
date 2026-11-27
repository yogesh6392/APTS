"use client";

import { useState, useTransition } from "react";
import { submitWeeklyLogAction } from "@/lib/actions/logs";
import { PlusCircle, Loader2 } from "lucide-react";

export default function WeeklyLogForm({
  projectId,
  nextWeek,
}: {
  projectId: string;
  nextWeek: number;
}) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const form = e.currentTarget;
    const fd = new FormData(form);

    startTransition(async () => {
      const res = await submitWeeklyLogAction(fd);
      if (res?.error) setError(res.error);
      else form.reset();
    });
  }

  return (
    <div className="rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--surface))] p-4">
      <h2 className="text-xs font-semibold text-[hsl(var(--text-primary))]">
        Record Weekly Progress
      </h2>
      <p className="mt-0.5 text-[11px] text-[hsl(var(--text-muted))]">
        Submit hours worked and blockers encountered.
      </p>

      <form onSubmit={handleSubmit} className="mt-4 space-y-3">
        <input type="hidden" name="projectId" value={projectId} />

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="mb-1 block text-[11px] font-medium text-[hsl(var(--text-secondary))]">
              Week Number *
            </label>
            <input
              required
              type="number"
              name="weekNumber"
              min={1}
              max={52}
              defaultValue={nextWeek}
              className="w-full rounded border border-[hsl(var(--border))] bg-[hsl(var(--background))] px-2.5 py-1.5 text-xs text-[hsl(var(--text-primary))] outline-none focus:border-[#5E6AD2]"
              disabled={isPending}
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-medium text-[hsl(var(--text-secondary))]">
              Hours Spent *
            </label>
            <input
              required
              type="number"
              name="hoursSpent"
              min={0.5}
              max={100}
              step={0.5}
              defaultValue={10}
              className="w-full rounded border border-[hsl(var(--border))] bg-[hsl(var(--background))] px-2.5 py-1.5 text-xs text-[hsl(var(--text-primary))] outline-none focus:border-[#5E6AD2]"
              disabled={isPending}
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-[11px] font-medium text-[hsl(var(--text-secondary))]">
            Work Completed *
          </label>
          <textarea
            required
            rows={3}
            name="workDone"
            placeholder="Implemented authentication middleware and benchmarked gossip consensus..."
            className="w-full rounded border border-[hsl(var(--border))] bg-[hsl(var(--background))] px-2.5 py-1.5 text-xs text-[hsl(var(--text-primary))] outline-none focus:border-[#5E6AD2]"
            disabled={isPending}
          />
        </div>

        <div>
          <label className="mb-1 block text-[11px] font-medium text-[hsl(var(--text-secondary))]">
            Blockers / Challenges (Optional)
          </label>
          <textarea
            rows={2}
            name="blockers"
            placeholder="e.g. Awaiting AWS testbench credits or hardware interconnect..."
            className="w-full rounded border border-[hsl(var(--border))] bg-[hsl(var(--background))] px-2.5 py-1.5 text-xs text-[hsl(var(--text-primary))] outline-none focus:border-[#5E6AD2]"
            disabled={isPending}
          />
        </div>

        {error && <p className="text-[11px] text-red-400">{error}</p>}

        <button
          type="submit"
          disabled={isPending}
          className="inline-flex w-full items-center justify-center gap-1.5 rounded bg-[#5E6AD2] py-2 text-xs font-medium text-white hover:bg-[#6872D6] transition disabled:opacity-50"
        >
          {isPending ? <Loader2 size={13} className="animate-spin" /> : <PlusCircle size={13} />}
          <span>Submit Progress Log</span>
        </button>
      </form>
    </div>
  );
}
