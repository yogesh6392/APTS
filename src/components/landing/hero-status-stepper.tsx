"use client";

import { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

const STAGES = [
  { label: "Draft", color: "#8A8F98" },
  { label: "Submitted", color: "#3B82F6" },
  { label: "Under Review", color: "#F59E0B" },
  { label: "Changes Requested", color: "#EF4444" },
  { label: "Resubmitted", color: "#8B5CF6" },
  { label: "Approved", color: "#10B981" },
  { label: "Graded", color: "#5E6AD2" },
];

export default function HeroStatusStepper() {
  const [current, setCurrent] = useState(0);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    // Advance every 1.8s, loop back to start after Graded
    timeoutRef.current = setTimeout(() => {
      setCurrent((c) => (c + 1) % STAGES.length);
    }, 1800);
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [current]);

  return (
    <div className="inline-block max-w-full">
      {/* Stage labels row */}
      <div className="flex items-center gap-0 overflow-x-auto pb-2 scrollbar-none">
        {STAGES.map((s, i) => {
          const isPast = i < current;
          const isActive = i === current;
          return (
            <div key={s.label} className="flex items-center">
              <div className="flex flex-col items-center gap-1.5 min-w-[90px]">
                {/* Dot */}
                <motion.div
                  animate={{
                    scale: isActive ? 1.3 : 1,
                    opacity: isPast || isActive ? 1 : 0.3,
                  }}
                  transition={{ duration: 0.3 }}
                  className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                  style={{ background: isActive || isPast ? s.color : "#2a2a2a" }}
                />
                {/* Label */}
                <AnimatePresence mode="wait">
                  <motion.span
                    key={isActive ? "active" : isPast ? "past" : "future"}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.2 }}
                    className="text-2xs text-center leading-tight whitespace-nowrap"
                    style={{
                      color: isActive ? s.color : isPast ? "#4b5563" : "#2a2a2a",
                      fontWeight: isActive ? 600 : 400,
                    }}
                  >
                    {s.label}
                  </motion.span>
                </AnimatePresence>
              </div>
              {/* Connector */}
              {i < STAGES.length - 1 && (
                <motion.div
                  animate={{ opacity: isPast ? 1 : 0.15 }}
                  transition={{ duration: 0.3 }}
                  className="h-px w-6 flex-shrink-0 mb-4"
                  style={{ background: isPast ? STAGES[i].color : "#2a2a2a" }}
                />
              )}
            </div>
          );
        })}
      </div>

      {/* Current stage badge */}
      <motion.div
        key={current}
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
        className="mt-4 inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-medium"
        style={{
          borderColor: STAGES[current].color + "40",
          color: STAGES[current].color,
          background: STAGES[current].color + "12",
        }}
      >
        <span
          className="inline-block w-1.5 h-1.5 rounded-full"
          style={{ background: STAGES[current].color }}
        />
        {STAGES[current].label}
      </motion.div>
    </div>
  );
}
