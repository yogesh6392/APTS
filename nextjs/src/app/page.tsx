import { Metadata } from "next";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import LandingPage from "@/components/landing/landing-page";

export const metadata: Metadata = {
  title: "APTS — Capstone Project Management & Evaluation Platform",
  description:
    "APTS streamlines capstone project submission, faculty guide assignment, 7-stage milestone tracking, 100-mark rubric evaluation, and viva scheduling.",
  openGraph: {
    title: "APTS — Capstone Project Management",
    description:
      "End-to-end university capstone management: submit, review, evaluate, grade.",
    type: "website",
  },
};

export default async function HomePage() {
  const session = await auth();
  if (session?.user?.role) {
    const dest =
      session.user.role === "student"
        ? "/student"
        : session.user.role === "teacher"
        ? "/teacher"
        : "/admin";
    redirect(dest);
  }
  return <LandingPage />;
}
