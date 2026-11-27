"use client";

import { useState, useTransition } from "react";
import { addCommentAction } from "@/lib/actions/comments";
import { Send, Loader2 } from "lucide-react";

export default function ProjectCommentBox({ projectId }: { projectId: string }) {
  const [content, setContent] = useState("");
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!content.trim()) return;
    setError(null);

    startTransition(async () => {
      const res = await addCommentAction(projectId, content);
      if (res?.error) setError(res.error);
      else setContent("");
    });
  }

  return (
    <form onSubmit={handleSend} className="space-y-2">
      <div className="flex gap-2">
        <input
          type="text"
          placeholder="Write a message to your faculty guide..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="flex-1 rounded border border-[hsl(var(--border))] bg-[hsl(var(--background))] px-3 py-1.5 text-xs text-[hsl(var(--text-primary))] placeholder-[hsl(var(--text-muted))] outline-none focus:border-[#5E6AD2]"
          disabled={isPending}
        />
        <button
          type="submit"
          disabled={isPending || !content.trim()}
          className="inline-flex items-center gap-1.5 rounded bg-[#5E6AD2] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#6872D6] transition disabled:opacity-50"
        >
          {isPending ? <Loader2 size={13} className="animate-spin" /> : <Send size={13} />}
          <span>Send</span>
        </button>
      </div>
      {error && <p className="text-[11px] text-red-400">{error}</p>}
    </form>
  );
}
