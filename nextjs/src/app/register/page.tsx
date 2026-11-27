import { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import RegisterForm from "@/components/auth/register-form";

export const metadata: Metadata = {
  title: "Create Account — APTS",
  robots: "noindex",
};

export default async function RegisterPage() {
  const session = await auth();
  if (session?.user) redirect("/student");

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#08090A] px-4 py-8">
      <div className="fixed inset-0 bg-grid pointer-events-none opacity-40" />
      <div className="relative z-10 w-full max-w-md">
        <div className="mb-8 text-center">
          <span className="text-2xl font-semibold tracking-tight text-white">APTS</span>
          <p className="mt-1 text-sm text-white/40">Create a student account</p>
        </div>
        <RegisterForm />
        <p className="mt-5 text-center text-xs text-white/40">
          Already have an account?{" "}
          <a href="/login" className="text-[#5E6AD2] hover:underline">Sign in</a>
        </p>
      </div>
    </div>
  );
}
