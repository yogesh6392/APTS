"use client";

import { useState, useTransition } from "react";
import { requestGuideAction } from "@/lib/actions/team";
import { Send, Loader2 } from "lucide-react";

export default function GuideRequestForm({
  teachers,
}: {
  teachers: {
    id: number;
    name: string;
    facultyId: string;
    department: string;
    designation: string;
    specialization?: string | null;
  }[];
}) {
  const [teacherId, setTeacherId] = useState<number | "">("");
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!teacherId) return;
    setError(null);

    startTransition(async () => {
      const res = await requestGuideAction(Number(teacherId), message);
      if (res?.error) setError(res.error);
      else {
        setSuccess(true);
        setMessage("");
      }
    });
  }

  if (success) {
    return (
      <div className="rounded border border-[#10B981]/20 bg-[#10B981]/10 p-3 text-xs text-[#10B981]">
        Faculty guide request dispatched! The faculty member will review and accept or decline.
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="mb-1 block text-xs font-medium text-[hsl(var(--text-secondary))]">
          Select Faculty Mentor *
        </label>
        <select
          required
          value={teacherId}
          onChange={(e) => setTeacherId(Number(e.target.value))}
          className="w-full rounded border border-[hsl(var(--border))] bg-[hsl(var(--background))] px-3 py-2 text-xs text-[hsl(var(--text-primary))] outline-none focus:border-[#5E6AD2]"
          disabled={isPending}
        >
          <option value="" disabled>Choose faculty member…</option>
          {teachers.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name} ({t.designation} &bull; {t.specialization || t.department})
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-1 block text-xs font-medium text-[hsl(var(--text-secondary))]">
          Candidate Statement / Note (Optional)
        </label>
        <textarea
          rows={3}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Briefly state your capstone topic and alignment with the mentor's research..."
          className="w-full rounded border border-[hsl(var(--border))] bg-[hsl(var(--background))] px-3 py-2 text-xs text-[hsl(var(--text-primary))] outline-none focus:border-[#5E6AD2]"
          disabled={isPending}
        />
      </div>

      {error && <p className="text-xs text-red-400">{error}</p>}

      <button
        type="submit"
        disabled={isPending || !teacherId}
        className="inline-flex items-center gap-2 rounded bg-[#5E6AD2] px-4 py-2 text-xs font-medium text-white hover:bg-[#6872D6] transition disabled:opacity-50"
      >
        {isPending ? <Loader2 size={13} className="animate-spin" /> : <Send size={13} />}
        <span>Dispatch Guide Request</span>
      </button>
    </form>
  );
}
