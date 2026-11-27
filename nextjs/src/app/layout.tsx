import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Providers } from "@/components/providers";
import { Toaster } from "sonner";

export const metadata: Metadata = {
  title: "APTS — Student Project Management & Evaluation Platform",
  description:
    "APTS streamlines capstone project submission, faculty guide assignment, milestone tracking, rubric-based evaluation, and viva scheduling for universities.",
  keywords: ["capstone", "project management", "evaluation", "university", "APTS"],
  authors: [{ name: "APTS" }],
  robots: "index, follow",
  openGraph: {
    title: "APTS — Capstone Project Management",
    description:
      "End-to-end platform for university capstone projects: submit, review, evaluate, and grade with a 100-mark rubric.",
    type: "website",
    siteName: "APTS",
  },
  icons: {
    icon: "/favicon.svg",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <Providers>
          {children}
          <Toaster
            position="bottom-right"
            toastOptions={{
              style: {
                background: "hsl(var(--surface))",
                border: "1px solid hsl(var(--border))",
                color: "hsl(var(--text-primary))",
                fontSize: "13px",
              },
            }}
          />
        </Providers>
      </body>
    </html>
  );
}
