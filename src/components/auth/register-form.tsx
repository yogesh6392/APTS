"use client";

import { useState, useTransition } from "react";
import { registerStudentAction } from "@/lib/actions/auth";
import { Eye, EyeOff, Loader2 } from "lucide-react";

const DEPARTMENTS = [
  "Computer Science & Engineering",
  "Information Technology",
  "Electronics & Communication",
  "Electrical Engineering",
  "Mechanical Engineering",
  "Civil Engineering",
  "Chemical Engineering",
  "Biotechnology",
  "Data Science & AI",
  "Other",
];

export default function RegisterForm() {
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handle(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const fd = new FormData(e.currentTarget);
    startTransition(async () => {
      const res = await registerStudentAction(fd);
      if (res?.error) setError(res.error);
    });
  }

  const input =
    "w-full rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder-white/30 outline-none transition focus:border-[#5E6AD2] focus:ring-1 focus:ring-[#5E6AD2] disabled:opacity-50";
  const label = "mb-1.5 block text-xs font-medium text-white/60";

  return (
    <div className="rounded-xl border border-white/10 bg-[#131416] p-6 shadow-xl">
      <h1 className="mb-5 text-sm font-semibold text-white">Student registration</h1>

      <form onSubmit={handle} noValidate className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="fullName" className={label}>Full name *</label>
            <input id="fullName" name="fullName" required placeholder="Your full name" className={input} disabled={isPending} />
          </div>
          <div>
            <label htmlFor="enrollmentNo" className={label}>Enrollment / PRN *</label>
            <input id="enrollmentNo" name="enrollmentNo" required placeholder="21CS042" className={input} disabled={isPending} />
          </div>
        </div>

        <div>
          <label htmlFor="email" className={label}>Institutional email *</label>
          <input id="email" name="email" type="email" required autoComplete="email" placeholder="you@university.edu" className={input} disabled={isPending} />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="department" className={label}>Department *</label>
            <select id="department" name="department" required className={input + " cursor-pointer"} disabled={isPending} defaultValue="">
              <option value="" disabled>Select…</option>
              {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="semester" className={label}>Semester *</label>
            <select id="semester" name="semester" required className={input + " cursor-pointer"} disabled={isPending} defaultValue="6">
              {[1,2,3,4,5,6,7,8].map((s) => <option key={s} value={s}>Semester {s}</option>)}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="password" className={label}>Password *</label>
          <div className="relative">
            <input id="password" name="password" type={showPass ? "text" : "password"} required autoComplete="new-password" placeholder="Min 8 chars, 1 uppercase, 1 digit" className={input + " pr-10"} disabled={isPending} />
            <button type="button" onClick={() => setShowPass((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white/70" tabIndex={-1}>
              {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </div>
        </div>

        <div>
          <label htmlFor="confirmPassword" className={label}>Confirm password *</label>
          <input id="confirmPassword" name="confirmPassword" type="password" required autoComplete="new-password" placeholder="••••••••" className={input} disabled={isPending} />
        </div>

        {error && (
          <p role="alert" className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-md px-3 py-2">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={isPending}
          className="flex w-full items-center justify-center gap-2 rounded-md bg-[#5E6AD2] py-2.5 text-sm font-medium text-white transition hover:bg-[#6872D6] disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {isPending ? <><Loader2 size={15} className="animate-spin" /> Creating account…</> : "Create student account"}
        </button>
      </form>
    </div>
  );
}
