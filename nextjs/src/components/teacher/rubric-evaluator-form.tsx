"use client";

import { useState, useTransition, useMemo } from "react";
import { saveEvaluationAction } from "@/lib/actions/evaluation";
import { computeGrade } from "@/lib/utils";
import { CheckCircle2, Save, Send, Loader2 } from "lucide-react";

export default function RubricEvaluatorForm({
  project,
  existingEval,
  rubricConfig,
}: {
  project: any;
  existingEval: any | null;
  rubricConfig: any[];
}) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Scores state: empty by default (0) if no existing evaluation
  const [scores, setScores] = useState<Record<string, number>>(() => {
    if (existingEval) {
      return {
        problemStatement: existingEval.problemStatementScore ?? 0,
        implementation: existingEval.implementationScore ?? 0,
        innovation: existingEval.innovationScore ?? 0,
        documentation: existingEval.documentationScore ?? 0,
        uiUx: existingEval.uiUxScore ?? 0,
        presentation: existingEval.presentationScore ?? 0,
        completeness: existingEval.completenessScore ?? 0,
      };
    }
    // EMPTY by default until entered
    return {
      problemStatement: 0,
      implementation: 0,
      innovation: 0,
      documentation: 0,
      uiUx: 0,
      presentation: 0,
      completeness: 0,
    };
  });

  const [feedback, setFeedback] = useState(existingEval?.overallFeedback ?? "");
  const [strengths, setStrengths] = useState(existingEval?.strengths ?? "");
  const [improvements, setImprovements] = useState(existingEval?.recommendedImprovements ?? "");

  const totalScore = useMemo(() => {
    return Object.values(scores).reduce((a, b) => a + b, 0);
  }, [scores]);

  const grade = computeGrade(totalScore);

  function handleScoreChange(key: string, value: number, max: number) {
    const clamped = Math.max(0, Math.min(max, value));
    setScores((prev) => ({ ...prev, [key]: clamped }));
  }

  function handleSave(isPublished: boolean) {
    setError(null);
    setSuccess(null);

    const fd = new FormData();
    fd.append("projectId", project.id);
    fd.append("problemStatementScore", String(scores.problemStatement));
    fd.append("implementationScore", String(scores.implementation));
    fd.append("innovationScore", String(scores.innovation));
    fd.append("documentationScore", String(scores.documentation));
    fd.append("uiUxScore", String(scores.uiUx));
    fd.append("presentationScore", String(scores.presentation));
    fd.append("completenessScore", String(scores.completeness));
    fd.append("overallFeedback", feedback);
    fd.append("strengths", strengths);
    fd.append("recommendedImprovements", improvements);
    fd.append("isPublished", isPublished ? "true" : "false");

    startTransition(async () => {
      const res = await saveEvaluationAction(fd);
      if (res?.error) setError(res.error);
      else {
        setSuccess(
          isPublished
            ? `Official Grade ${res.grade} (${res.totalScore?.toFixed(1)}/100) published!`
            : "Draft evaluation saved successfully."
        );
      }
    });
  }

  return (
    <div className="space-y-6">
      {/* 7-Criteria Rubric Sliders / Inputs */}
      <div className="rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--surface))] p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-[hsl(var(--border))] pb-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[hsl(var(--text-muted))]">
            100-Mark Accreditation Rubric
          </h2>
          <span className="text-[11px] text-[hsl(var(--text-muted))]">
            Scores empty until project evaluation starts
          </span>
        </div>

        <div className="space-y-4">
          {rubricConfig.map((crit) => {
            const currentVal = scores[crit.key] ?? 0;
            return (
              <div key={crit.key} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[hsl(var(--text-primary))]">
                    {crit.name} <span className="text-[hsl(var(--text-muted))]">({crit.weight})</span>
                  </span>
                  <span className="font-mono text-xs font-semibold text-[#5E6AD2]">
                    {currentVal} / {crit.max}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min={0}
                    max={crit.max}
                    step={0.5}
                    value={currentVal}
                    onChange={(e) => handleScoreChange(crit.key, parseFloat(e.target.value), crit.max)}
                    className="flex-1 cursor-pointer accent-[#5E6AD2]"
                    disabled={isPending}
                  />
                  <input
                    type="number"
                    min={0}
                    max={crit.max}
                    step={0.5}
                    value={currentVal}
                    onChange={(e) => handleScoreChange(crit.key, parseFloat(e.target.value) || 0, crit.max)}
                    className="w-16 rounded border border-[hsl(var(--border))] bg-[hsl(var(--background))] px-2 py-1 text-center font-mono text-xs text-[hsl(var(--text-primary))] outline-none focus:border-[#5E6AD2]"
                    disabled={isPending}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Calculated Total & Grade Box */}
        <div className="mt-4 flex items-center justify-between rounded border border-[hsl(var(--border))] bg-[hsl(var(--background))] p-4">
          <div>
            <div className="text-[11px] text-[hsl(var(--text-muted))]">Calculated Total Score</div>
            <div className="mt-0.5 text-2xl font-bold tabular-nums text-[hsl(var(--text-primary))]">
              {totalScore.toFixed(1)} <span className="text-xs text-[hsl(var(--text-muted))]">/ 100</span>
            </div>
          </div>

          <div className="text-right">
            <div className="text-[11px] text-[hsl(var(--text-muted))]">Accredited Grade</div>
            <div className="mt-0.5 inline-block rounded bg-[#5E6AD2]/15 px-3 py-1 font-mono text-sm font-bold text-[#5E6AD2]">
              Grade {grade}
            </div>
          </div>
        </div>
      </div>

      {/* Qualitative Feedback */}
      <div className="rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--surface))] p-5 space-y-4">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-[hsl(var(--text-muted))]">
          Supervisor Review Notes &amp; Recommendations
        </h2>

        <div>
          <label className="mb-1 block text-xs font-medium text-[hsl(var(--text-secondary))]">
            Overall Evaluation &amp; Viva Remarks *
          </label>
          <textarea
            required
            rows={3}
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            placeholder="Comprehensive critique of architecture, code quality, and capstone defense..."
            className="w-full rounded border border-[hsl(var(--border))] bg-[hsl(var(--background))] px-3 py-2 text-xs text-[hsl(var(--text-primary))] outline-none focus:border-[#5E6AD2]"
            disabled={isPending}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-[hsl(var(--text-secondary))]">
              Key Strengths (Optional)
            </label>
            <input
              type="text"
              value={strengths}
              onChange={(e) => setStrengths(e.target.value)}
              placeholder="e.g. Robust test coverage, clean modularity"
              className="w-full rounded border border-[hsl(var(--border))] bg-[hsl(var(--background))] px-3 py-1.5 text-xs text-[hsl(var(--text-primary))] outline-none focus:border-[#5E6AD2]"
              disabled={isPending}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[hsl(var(--text-secondary))]">
              Recommended Improvements (Optional)
            </label>
            <input
              type="text"
              value={improvements}
              onChange={(e) => setImprovements(e.target.value)}
              placeholder="e.g. Optimize corner cases in gossip protocol"
              className="w-full rounded border border-[hsl(var(--border))] bg-[hsl(var(--background))] px-3 py-1.5 text-xs text-[hsl(var(--text-primary))] outline-none focus:border-[#5E6AD2]"
              disabled={isPending}
            />
          </div>
        </div>
      </div>

      {error && <div className="rounded border border-red-500/20 bg-red-500/10 p-3 text-xs text-red-400">{error}</div>}
      {success && <div className="rounded border border-[#10B981]/20 bg-[#10B981]/10 p-3 text-xs text-[#10B981]">{success}</div>}

      {/* Action Buttons */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => handleSave(true)}
          disabled={isPending || !feedback.trim()}
          className="inline-flex items-center gap-1.5 rounded bg-[#10B981] px-4 py-2 text-xs font-medium text-white hover:bg-[#10B981]/90 transition disabled:opacity-50"
        >
          {isPending ? <Loader2 size={13} className="animate-spin" /> : <Send size={13} />}
          <span>Publish Official Grade ({grade})</span>
        </button>

        <button
          type="button"
          onClick={() => handleSave(false)}
          disabled={isPending}
          className="inline-flex items-center gap-1.5 rounded border border-[hsl(var(--border))] bg-[hsl(var(--surface))] px-4 py-2 text-xs font-medium text-[hsl(var(--text-secondary))] hover:bg-[hsl(var(--surface-overlay))] transition disabled:opacity-50"
        >
          {isPending ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} />}
          <span>Save Draft Evaluation</span>
        </button>
      </div>
    </div>
  );
}
