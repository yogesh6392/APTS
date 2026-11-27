"use client";

import { useState, useTransition } from "react";
import { resubmitProjectAction } from "@/lib/actions/projects";
import { RefreshCw, Loader2 } from "lucide-react";

export default function ProjectResubmitBox({
  projectId,
  currentVersion,
}: {
  projectId: string;
  currentVersion: number;
}) {
  const [changelog, setChangelog] = useState("");
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  function handleResubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const fd = new FormData();
    fd.append("changelog", changelog);

    startTransition(async () => {
      const res = await resubmitProjectAction(projectId, fd);
      if (res?.error) setError(res.error);
      else {
        setSuccess(true);
        setChangelog("");
      }
    });
  }

  if (success) {
    return (
      <div className="rounded border border-[#10B981]/20 bg-[#10B981]/10 p-3 text-xs text-[#10B981]">
        Version {currentVersion + 1} submitted successfully! Status updated to Resubmitted.
      </div>
    );
  }

  return (
    <form onSubmit={handleResubmit} className="space-y-3">
      <div className="text-xs font-semibold text-[#EF4444]">
        Changes Requested by Faculty Guide
      </div>
      <p className="text-[11px] text-[hsl(var(--text-muted))]">
        Address requested revisions and submit Version {currentVersion + 1} with a detailed changelog.
      </p>

      <div>
        <label className="mb-1 block text-xs font-medium text-[hsl(var(--text-secondary))]">
          Version {currentVersion + 1} Changelog *
        </label>
        <textarea
          required
          rows={3}
          value={changelog}
          onChange={(e) => setChangelog(e.target.value)}
          placeholder="Detail specific modifications made to resolve reviewer comments..."
          className="w-full rounded border border-[hsl(var(--border))] bg-[hsl(var(--background))] px-3 py-2 text-xs text-[hsl(var(--text-primary))] outline-none focus:border-[#5E6AD2]"
          disabled={isPending}
        />
      </div>

      {error && <p className="text-[11px] text-red-400">{error}</p>}

      <button
        type="submit"
        disabled={isPending || changelog.trim().length < 10}
        className="inline-flex items-center gap-2 rounded bg-[#5E6AD2] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-[#6872D6] transition disabled:opacity-50"
      >
        {isPending ? <Loader2 size={13} className="animate-spin" /> : <RefreshCw size={13} />}
        <span>Submit Version {currentVersion + 1}</span>
      </button>
    </form>
  );
}
