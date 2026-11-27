"use client";

import { useState, useTransition } from "react";
import { submitProjectAction } from "@/lib/actions/projects";
import { UploadCloud, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";

const CATEGORIES = [
  "Artificial Intelligence & Machine Learning",
  "Cloud & Systems Architecture",
  "Cybersecurity & Cryptography",
  "Internet of Things & Embedded Systems",
  "Web & Distributed Applications",
  "Blockchain & Decentralized Tech",
  "Data Engineering & Analytics",
  "Mobile & Ubiquitous Computing",
];

export default function StudentSubmitPage() {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  // File Upload State & Progress
  const [file, setFile] = useState<File | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  // Pre-submit Checklist State
  const [chkTitle, setChkTitle] = useState(false);
  const [chkAbstract, setChkAbstract] = useState(false);
  const [chkFileValid, setChkFileValid] = useState(false);
  const [chkTeamConfirmed, setChkTeamConfirmed] = useState(true);

  function handleFile(selected: File | null) {
    if (!selected) return;
    const allowed = [".pdf", ".zip", ".docx"];
    const ext = "." + selected.name.split(".").pop()?.toLowerCase();
    const isAllowed = allowed.includes(ext);
    const sizeOk = selected.size <= 50 * 1024 * 1024; // 50MB max

    if (!isAllowed) {
      setError("Invalid file format. Only PDF, ZIP, or DOCX allowed.");
      setChkFileValid(false);
      return;
    }
    if (!sizeOk) {
      setError("File exceeds maximum allowable size of 50MB.");
      setChkFileValid(false);
      return;
    }

    setFile(selected);
    setError(null);
    setChkFileValid(true);

    // Simulate clean Linear-style upload progress
    setUploadProgress(0);
    const interval = setInterval(() => {
      setUploadProgress((p) => {
        if (p >= 100) {
          clearInterval(interval);
          return 100;
        }
        return p + 25;
      });
    }, 80);
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>, isDraft = false) {
    e.preventDefault();
    setError(null);
    const form = e.currentTarget;
    const formData = new FormData(form);
    if (isDraft) formData.set("isDraft", "true");

    startTransition(async () => {
      const res = await submitProjectAction(formData);
      if (res?.error) setError(res.error);
    });
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-base font-semibold text-[hsl(var(--text-primary))]">
          Capstone Project Proposal
        </h1>
        <p className="mt-1 text-xs text-[hsl(var(--text-muted))]">
          Submit your synopsis for faculty mentor review and administrative clearance.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-[1fr_260px] gap-6">
        {/* Main Form */}
        <form onSubmit={(e) => handleSubmit(e, false)} className="space-y-4">
          <div className="rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--surface))] p-5 space-y-4">
            {/* Title */}
            <div>
              <label className="mb-1 block text-xs font-medium text-[hsl(var(--text-secondary))]">
                Project Title *
              </label>
              <input
                required
                name="title"
                placeholder="e.g. Real-Time Distributed Telemetry Mesh for Edge Clusters"
                onChange={(e) => setChkTitle(e.target.value.trim().length >= 5)}
                className="w-full rounded border border-[hsl(var(--border))] bg-[hsl(var(--background))] px-3 py-2 text-xs text-[hsl(var(--text-primary))] placeholder-[hsl(var(--text-muted))] outline-none focus:border-[#5E6AD2]"
                disabled={isPending}
              />
            </div>

            {/* Category */}
            <div>
              <label className="mb-1 block text-xs font-medium text-[hsl(var(--text-secondary))]">
                Domain & Category *
              </label>
              <select
                required
                name="category"
                defaultValue=""
                className="w-full rounded border border-[hsl(var(--border))] bg-[hsl(var(--background))] px-3 py-2 text-xs text-[hsl(var(--text-primary))] outline-none focus:border-[#5E6AD2]"
                disabled={isPending}
              >
                <option value="" disabled>Select category…</option>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            {/* Abstract */}
            <div>
              <label className="mb-1 block text-xs font-medium text-[hsl(var(--text-secondary))]">
                Synopsis / Abstract (Min 50 chars) *
              </label>
              <textarea
                required
                rows={4}
                name="abstract"
                placeholder="Describe project background, core contribution, and methodology..."
                onChange={(e) => setChkAbstract(e.target.value.trim().length >= 50)}
                className="w-full rounded border border-[hsl(var(--border))] bg-[hsl(var(--background))] px-3 py-2 text-xs text-[hsl(var(--text-primary))] placeholder-[hsl(var(--text-muted))] outline-none focus:border-[#5E6AD2]"
                disabled={isPending}
              />
            </div>

            {/* Problem Statement */}
            <div>
              <label className="mb-1 block text-xs font-medium text-[hsl(var(--text-secondary))]">
                Problem Statement *
              </label>
              <textarea
                required
                rows={3}
                name="problemStatement"
                placeholder="Identify the specific engineering challenge and target constraints..."
                className="w-full rounded border border-[hsl(var(--border))] bg-[hsl(var(--background))] px-3 py-2 text-xs text-[hsl(var(--text-primary))] placeholder-[hsl(var(--text-muted))] outline-none focus:border-[#5E6AD2]"
                disabled={isPending}
              />
            </div>

            {/* Objectives & Technologies */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-[hsl(var(--text-secondary))]">
                  Key Objectives *
                </label>
                <textarea
                  required
                  rows={2}
                  name="objectives"
                  placeholder="1. Build prototype&#10;2. Measure throughput"
                  className="w-full rounded border border-[hsl(var(--border))] bg-[hsl(var(--background))] px-3 py-2 text-xs text-[hsl(var(--text-primary))] placeholder-[hsl(var(--text-muted))] outline-none focus:border-[#5E6AD2]"
                  disabled={isPending}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[hsl(var(--text-secondary))]">
                  Technologies / Stack *
                </label>
                <textarea
                  required
                  rows={2}
                  name="technologies"
                  placeholder="e.g. Next.js, Postgres, PyTorch, Docker"
                  className="w-full rounded border border-[hsl(var(--border))] bg-[hsl(var(--background))] px-3 py-2 text-xs text-[hsl(var(--text-primary))] placeholder-[hsl(var(--text-muted))] outline-none focus:border-[#5E6AD2]"
                  disabled={isPending}
                />
              </div>
            </div>

            {/* Repository & Live Demo URLs */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-[hsl(var(--text-secondary))]">
                  Git Repository URL
                </label>
                <input
                  type="url"
                  name="repoUrl"
                  placeholder="https://github.com/..."
                  className="w-full rounded border border-[hsl(var(--border))] bg-[hsl(var(--background))] px-3 py-2 text-xs text-[hsl(var(--text-primary))] placeholder-[hsl(var(--text-muted))] outline-none focus:border-[#5E6AD2]"
                  disabled={isPending}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[hsl(var(--text-secondary))]">
                  Deployment / Demo URL
                </label>
                <input
                  type="url"
                  name="liveUrl"
                  placeholder="https://..."
                  className="w-full rounded border border-[hsl(var(--border))] bg-[hsl(var(--background))] px-3 py-2 text-xs text-[hsl(var(--text-primary))] placeholder-[hsl(var(--text-muted))] outline-none focus:border-[#5E6AD2]"
                  disabled={isPending}
                />
              </div>
            </div>

            {/* File Upload Zone */}
            <div>
              <label className="mb-1 block text-xs font-medium text-[hsl(var(--text-secondary))]">
                Project Synopsis Document (PDF / ZIP / DOCX max 50MB)
              </label>
              <div
                onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragOver(false);
                  if (e.dataTransfer.files?.[0]) handleFile(e.dataTransfer.files[0]);
                }}
                className={`drop-zone ${dragOver ? "border-[#5E6AD2] bg-[#5E6AD2]/5" : ""}`}
              >
                <UploadCloud size={24} className="mx-auto text-[hsl(var(--text-muted))]" />
                <div className="mt-2 text-xs font-medium text-[hsl(var(--text-primary))]">
                  {file ? file.name : "Drag & drop synopsis file or browse"}
                </div>
                <div className="text-[11px] text-[hsl(var(--text-muted))]">
                  {file ? `${(file.size / (1024 * 1024)).toFixed(2)} MB` : "PDF, ZIP, or DOCX up to 50MB"}
                </div>
                <input
                  type="file"
                  accept=".pdf,.zip,.docx"
                  onChange={(e) => handleFile(e.target.files?.[0] || null)}
                  className="hidden"
                  id="fileUploadInput"
                  disabled={isPending}
                />
                <label
                  htmlFor="fileUploadInput"
                  className="mt-3 inline-block cursor-pointer rounded border border-[hsl(var(--border))] bg-[hsl(var(--background))] px-3 py-1 text-xs text-[hsl(var(--text-secondary))] hover:bg-[hsl(var(--surface-overlay))]"
                >
                  Choose File
                </label>
              </div>

              {uploadProgress > 0 && uploadProgress < 100 && (
                <div className="mt-2 h-1.5 w-full rounded-full bg-[hsl(var(--border))]">
                  <div
                    className="h-full rounded-full bg-[#5E6AD2] transition-all duration-120"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              )}
            </div>
          </div>

          {error && (
            <div className="rounded border border-red-500/20 bg-red-500/10 p-3 text-xs text-red-400">
              {error}
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center gap-3">
            <button
              type="submit"
              disabled={isPending}
              className="inline-flex items-center gap-2 rounded bg-[#5E6AD2] px-4 py-2 text-xs font-medium text-white hover:bg-[#6872D6] transition disabled:opacity-60"
            >
              {isPending ? <><Loader2 size={13} className="animate-spin" /> Submitting…</> : "Submit Proposal"}
            </button>
            <button
              type="button"
              onClick={(e) => handleSubmit(e as any, true)}
              disabled={isPending}
              className="rounded border border-[hsl(var(--border))] bg-[hsl(var(--surface))] px-4 py-2 text-xs font-medium text-[hsl(var(--text-secondary))] hover:bg-[hsl(var(--surface-overlay))] transition disabled:opacity-60"
            >
              Save as Draft
            </button>
          </div>
        </form>

        {/* Pre-submit Checklist Sidebar */}
        <aside className="space-y-4">
          <div className="rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--surface))] p-4">
            <div className="text-xs font-semibold text-[hsl(var(--text-primary))]">
              Pre-Submission Checklist
            </div>
            <p className="mt-1 text-[11px] text-[hsl(var(--text-muted))]">
              Verify compliance before formal synopsis submission.
            </p>

            <ul className="mt-3 space-y-2 text-xs">
              <li className="flex items-center gap-2">
                <CheckCircle2 size={14} className={chkTitle ? "text-[#10B981]" : "text-[hsl(var(--text-muted))]" } />
                <span className={chkTitle ? "text-[hsl(var(--text-primary))]" : "text-[hsl(var(--text-muted))]"}>
                  Valid descriptive title
                </span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 size={14} className={chkAbstract ? "text-[#10B981]" : "text-[hsl(var(--text-muted))]" } />
                <span className={chkAbstract ? "text-[hsl(var(--text-primary))]" : "text-[hsl(var(--text-muted))]"}>
                  Abstract &ge; 50 characters
                </span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 size={14} className={chkFileValid ? "text-[#10B981]" : "text-[hsl(var(--text-muted))]" } />
                <span className={chkFileValid ? "text-[hsl(var(--text-primary))]" : "text-[hsl(var(--text-muted))]"}>
                  Valid file upload (&lt;50MB)
                </span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 size={14} className={chkTeamConfirmed ? "text-[#10B981]" : "text-[hsl(var(--text-muted))]" } />
                <span className={chkTeamConfirmed ? "text-[hsl(var(--text-primary))]" : "text-[hsl(var(--text-muted))]"}>
                  Team composition confirmed
                </span>
              </li>
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
