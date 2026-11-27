"use client";

import { useState, useTransition } from "react";
import { loginAction, forgotPasswordAction } from "@/lib/actions/auth";
import { Eye, EyeOff, Loader2, Sparkles, User, GraduationCap, Shield } from "lucide-react";
import { toast } from "sonner";

type Mode = "login" | "forgot";

export default function LoginForm() {
  const [mode, setMode] = useState<Mode>("login");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const [emailVal, setEmailVal] = useState("");
  const [passVal, setPassVal] = useState("");

  function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const fd = new FormData(e.currentTarget);
    startTransition(async () => {
      const result = await loginAction(fd);
      if (result?.error) setError(result.error);
    });
  }

  function handleForgot(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    const fd = new FormData(e.currentTarget);
    startTransition(async () => {
      const result = await forgotPasswordAction(fd);
      if (result?.error) setError(result.error);
      if (result?.success) {
        setSuccess(result.success);
        toast.success("Reset instructions sent");
      }
    });
  }

  function quickFillDemo(role: "student" | "faculty" | "admin") {
    if (role === "student") {
      setEmailVal("student@apts.edu");
      setPassVal("Student@2026!");
    } else if (role === "faculty") {
      setEmailVal("faculty@apts.edu");
      setPassVal("Faculty@2026!");
    } else {
      setEmailVal("admin@apts.edu");
      setPassVal("Admin@2026!");
    }
    setError(null);
  }

  const inputClass =
    "w-full rounded-md border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder-white/30 outline-none transition focus:border-[#5E6AD2] focus:ring-1 focus:ring-[#5E6AD2] disabled:opacity-50";

  const labelClass = "mb-1.5 block text-xs font-medium text-white/60";

  return (
    <div className="rounded-xl border border-white/10 bg-[#131416] p-6 shadow-xl">
      {mode === "login" ? (
        <>
          <h1 className="mb-5 text-sm font-semibold text-white">
            Sign in to your workspace
          </h1>

          <form onSubmit={handleLogin} noValidate>
            <div className="mb-4">
              <label htmlFor="email" className={labelClass}>
                Institutional email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={emailVal}
                onChange={(e) => setEmailVal(e.target.value)}
                placeholder="you@university.edu"
                className={inputClass}
                disabled={isPending}
              />
            </div>

            <div className="mb-4">
              <div className="mb-1.5 flex items-center justify-between">
                <label htmlFor="password" className={labelClass} style={{ marginBottom: 0 }}>
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => { setMode("forgot"); setError(null); }}
                  className="text-xs text-[#5E6AD2] hover:underline"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={passVal}
                  onChange={(e) => setPassVal(e.target.value)}
                  placeholder="••••••••"
                  className={inputClass + " pr-10"}
                  disabled={isPending}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white/70 transition"
                  tabIndex={-1}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            {error && (
              <p role="alert" className="mb-4 text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-md px-3 py-2">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={isPending}
              className="flex w-full items-center justify-center gap-2 rounded-md bg-[#5E6AD2] py-2.5 text-sm font-medium text-white transition hover:bg-[#6872D6] disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isPending ? (
                <><Loader2 size={15} className="animate-spin" /> Signing in…</>
              ) : (
                "Sign in"
              )}
            </button>
          </form>

          {/* Quick Demo Access Bar */}
          <div className="mt-6 border-t border-white/10 pt-4">
            <div className="mb-2 text-center text-[10px] font-semibold uppercase tracking-wider text-white/40 flex items-center justify-center gap-1.5">
              <Sparkles size={11} className="text-[#5E6AD2]" />
              Quick Demo Access
            </div>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => quickFillDemo("student")}
                className="flex items-center justify-center gap-1.5 rounded border border-white/10 bg-white/5 py-1.5 text-center text-xs font-medium text-white/80 hover:bg-white/10 hover:text-white transition"
              >
                <User size={13} className="text-[#3B82F6]" />
                <span>Student</span>
              </button>
              <button
                type="button"
                onClick={() => quickFillDemo("faculty")}
                className="flex items-center justify-center gap-1.5 rounded border border-white/10 bg-white/5 py-1.5 text-center text-xs font-medium text-white/80 hover:bg-white/10 hover:text-white transition"
              >
                <GraduationCap size={13} className="text-[#10B981]" />
                <span>Faculty</span>
              </button>
              <button
                type="button"
                onClick={() => quickFillDemo("admin")}
                className="flex items-center justify-center gap-1.5 rounded border border-white/10 bg-white/5 py-1.5 text-center text-xs font-medium text-white/80 hover:bg-white/10 hover:text-white transition"
              >
                <Shield size={13} className="text-[#5E6AD2]" />
                <span>Admin</span>
              </button>
            </div>
          </div>
        </>
      ) : (
        <>
          <div className="mb-5 flex items-center gap-3">
            <button
              onClick={() => { setMode("login"); setError(null); setSuccess(null); }}
              className="text-xs text-white/40 hover:text-white/70 transition"
              aria-label="Back to login"
            >
              ← Back
            </button>
            <h1 className="text-sm font-semibold text-white">Reset your password</h1>
          </div>

          {success ? (
            <p className="text-xs text-green-400 bg-green-500/10 border border-green-500/20 rounded-md px-3 py-3">
              {success}
            </p>
          ) : (
            <form onSubmit={handleForgot} noValidate>
              <p className="mb-4 text-xs text-white/50">
                Enter your institutional email and we&apos;ll send reset instructions.
              </p>
              <div className="mb-4">
                <label htmlFor="forgot-email" className={labelClass}>
                  Institutional email
                </label>
                <input
                  id="forgot-email"
                  name="email"
                  type="email"
                  required
                  placeholder="you@university.edu"
                  className={inputClass}
                  disabled={isPending}
                />
              </div>

              {error && (
                <p role="alert" className="mb-4 text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-md px-3 py-2">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={isPending}
                className="flex w-full items-center justify-center gap-2 rounded-md bg-[#5E6AD2] py-2.5 text-sm font-medium text-white transition hover:bg-[#6872D6] disabled:opacity-60"
              >
                {isPending ? (
                  <><Loader2 size={15} className="animate-spin" /> Sending…</>
                ) : (
                  "Send reset instructions"
                )}
              </button>
            </form>
          )}
        </>
      )}
    </div>
  );
}
