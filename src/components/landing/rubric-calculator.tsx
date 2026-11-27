"use client";

import { useState, useCallback } from "react";
import { motion } from "framer-motion";
import { computeGrade } from "@/lib/utils";

const CRITERIA = [
  { key: "problem", label: "Problem Statement", max: 15, color: "#3B82F6" },
  { key: "impl", label: "Implementation", max: 25, color: "#8B5CF6" },
  { key: "innov", label: "Innovation", max: 15, color: "#F59E0B" },
  { key: "doc", label: "Documentation", max: 15, color: "#10B981" },
  { key: "uiux", label: "UI/UX Design", max: 10, color: "#EC4899" },
  { key: "pres", label: "Presentation", max: 10, color: "#14B8A6" },
  { key: "complete", label: "Completeness", max: 10, color: "#F97316" },
];

type Scores = Record<string, number>;

export default function RubricCalculator() {
  const [scores, setScores] = useState<Scores>(() =>
    Object.fromEntries(CRITERIA.map((c) => [c.key, 0]))
  );

  const total = CRITERIA.reduce((sum, c) => sum + (scores[c.key] ?? 0), 0);
  const grade = computeGrade(total);

  const setScore = useCallback((key: string, val: number) => {
    setScores((s) => ({ ...s, [key]: val }));
  }, []);

  const gradeColor =
    total >= 90
      ? "#10B981"
      : total >= 70
      ? "#5E6AD2"
      : total >= 50
      ? "#F59E0B"
      : "#EF4444";

  return (
    <div className="rounded-xl border border-white/10 bg-[#101113] p-6">
      <div className="grid md:grid-cols-[1fr_200px] gap-8">
        {/* Sliders */}
        <div className="space-y-4">
          {CRITERIA.map((c) => {
            const pct = ((scores[c.key] ?? 0) / c.max) * 100;
            return (
              <div key={c.key}>
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <span className="text-white/60">{c.label}</span>
                  <span className="font-mono font-semibold" style={{ color: c.color }}>
                    {scores[c.key]} / {c.max}
                  </span>
                </div>
                <div className="relative h-1.5 rounded-full bg-white/10">
                  <motion.div
                    className="absolute left-0 top-0 h-full rounded-full"
                    style={{ background: c.color }}
                    animate={{ width: `${pct}%` }}
                    transition={{ duration: 0.15 }}
                  />
                </div>
                <input
                  type="range"
                  min={0}
                  max={c.max}
                  step={0.5}
                  value={scores[c.key]}
                  onChange={(e) => setScore(c.key, parseFloat(e.target.value))}
                  className="mt-1 w-full h-1 cursor-pointer opacity-0 absolute"
                  style={{ position: "relative" }}
                  aria-label={`${c.label} score`}
                />
              </div>
            );
          })}
        </div>

        {/* Score display */}
        <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-white/10 bg-white/5 p-6">
          <motion.div
            key={Math.round(total)}
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.2 }}
            className="text-5xl font-bold tabular-nums"
            style={{ color: gradeColor }}
          >
            {total.toFixed(1)}
          </motion.div>
          <div className="text-sm text-white/40">/ 100 marks</div>
          <motion.div
            key={grade}
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="mt-2 rounded-full border px-5 py-1.5 text-lg font-semibold"
            style={{
              borderColor: gradeColor + "40",
              color: gradeColor,
              background: gradeColor + "15",
            }}
          >
            Grade {grade}
          </motion.div>
          <div className="text-xs text-white/30 text-center mt-1">
            {total >= 90
              ? "Outstanding"
              : total >= 80
              ? "Excellent"
              : total >= 70
              ? "Good"
              : total >= 60
              ? "Average"
              : total >= 50
              ? "Pass"
              : "Needs improvement"}
          </div>
        </div>
      </div>
    </div>
  );
}
