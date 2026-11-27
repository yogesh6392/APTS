import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Compute letter grade from 0-100 total score */
export function computeGrade(score: number): string {
  if (score >= 90) return "A+";
  if (score >= 80) return "A";
  if (score >= 70) return "B+";
  if (score >= 60) return "B";
  if (score >= 50) return "C";
  if (score >= 40) return "D";
  return "F";
}

/** Format a date string or Date object */
export function formatDate(d: string | Date | null | undefined): string {
  if (!d) return "—";
  const date = typeof d === "string" ? new Date(d) : d;
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

/** Returns "X days left" or "overdue by X days" */
export function deadlineLabel(deadline: string | Date | null): string {
  if (!deadline) return "";
  const d = typeof deadline === "string" ? new Date(deadline) : deadline;
  const now = new Date();
  const diff = Math.round((d.getTime() - now.getTime()) / 86400000);
  if (diff < 0) return `Overdue by ${Math.abs(diff)} days`;
  if (diff === 0) return "Due today";
  return `${diff} days left`;
}

/** Generate APTS project ID */
export function generateProjectId(): string {
  const year = new Date().getFullYear();
  const rand = Math.floor(10000 + Math.random() * 90000);
  return `APTS-${year}-${rand}`;
}

/** Status → dot class */
export function statusDotClass(status: string): string {
  const map: Record<string, string> = {
    Draft: "status-dot--draft",
    Submitted: "status-dot--submitted",
    "Under Review": "status-dot--review",
    "Changes Requested": "status-dot--changes",
    Resubmitted: "status-dot--resubmitted",
    Approved: "status-dot--approved",
    Rejected: "status-dot--rejected",
    Graded: "status-dot--graded",
  };
  return map[status] ?? "status-dot--draft";
}

/** Sanitize a string for safe HTML rendering (strip tags) */
export function sanitize(str: string): string {
  return str.replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
