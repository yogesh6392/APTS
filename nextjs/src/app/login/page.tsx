import { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import LoginForm from "@/components/auth/login-form";

export const metadata: Metadata = {
  title: "Sign In — APTS",
  robots: "noindex",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string; registered?: string }>;
}) {
  const session = await auth();
  const params = await searchParams;

  // Already signed in → route by role
  if (session?.user?.role) {
    const dest =
      session.user.role === "student"
        ? "/student"
        : session.user.role === "teacher"
        ? "/teacher"
        : "/admin";
    redirect(dest);
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#08090A] px-4">
      {/* Background grid */}
      <div className="fixed inset-0 bg-grid pointer-events-none opacity-40" />

      <div className="relative z-10 w-full max-w-sm">
        {/* Logo */}
        <div className="mb-8 text-center">
          <span className="text-2xl font-semibold tracking-tight text-white">APTS</span>
          <p className="mt-1 text-sm text-[hsl(var(--text-muted))]">
            Capstone Project Management
          </p>
        </div>

        {params.registered && (
          <div className="mb-4 rounded-md border border-green-500/20 bg-green-500/10 px-4 py-3 text-sm text-green-400">
            Account created. Sign in to continue.
          </div>
        )}

        <LoginForm />

        <p className="mt-6 text-center text-xs text-[hsl(var(--text-muted))]">
          Need an account?{" "}
          <a href="/register" className="text-[#5E6AD2] hover:underline">
            Register as a student
          </a>
        </p>
      </div>
    </div>
  );
}
