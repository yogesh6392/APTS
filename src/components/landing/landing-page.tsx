"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import Link from "next/link";
import {
  CheckCircle2,
  GitBranch,
  BarChart3,
  Users,
  FileText,
  ClipboardCheck,
  BookOpen,
  ChevronDown,
} from "lucide-react";
import LandingNav from "./landing-nav";
import HeroStatusStepper from "./hero-status-stepper";
import RubricCalculator from "./rubric-calculator";
import FaqAccordion from "./faq-accordion";

const STATS = [
  { value: "7", label: "Workflow stages" },
  { value: "100", label: "Mark rubric" },
  { value: "3", label: "Role types" },
  { value: "v∞", label: "Version history" },
];

const FEATURES = [
  {
    icon: FileText,
    title: "Proposal-first workflow",
    desc: "Students submit a synopsis first. Development begins only after faculty approval.",
  },
  {
    icon: GitBranch,
    title: "Version history",
    desc: "Every resubmission is versioned (v1, v2, v3) with changelogs, files, and timestamps.",
  },
  {
    icon: ClipboardCheck,
    title: "100-mark rubric",
    desc: "Standardised 7-criterion rubric: Problem, Implementation, Innovation, Documentation, UI/UX, Presentation, Completeness.",
  },
  {
    icon: Users,
    title: "Team & guide management",
    desc: "Students form teams, invite peers, and request a faculty guide who accepts or rejects.",
  },
  {
    icon: BookOpen,
    title: "Weekly progress logs",
    desc: "Students log weekly hours and blockers. Guides add inline feedback on each entry.",
  },
  {
    icon: BarChart3,
    title: "Analytics & CSV export",
    desc: "Administrators view submission trends, grade distributions, and export full accreditation reports.",
  },
];

const FAQ = [
  {
    q: "Who can use APTS?",
    a: "APTS has three roles: students who submit projects, faculty guides who review and evaluate, and administrators who manage cohorts, assignments, and institution settings.",
  },
  {
    q: "How does the 7-stage workflow work?",
    a: "A project moves through Draft → Submitted → Under Review → Changes Requested → Resubmitted → Approved → Graded. Each transition is logged with who changed it, when, and what notes were added.",
  },
  {
    q: "Is seed / demo data shown in production?",
    a: "No. Demo data only appears in development mode (NODE_ENV=development). The production database is seeded with an admin account only; all student and teacher accounts are created through the admin panel.",
  },
  {
    q: "How is authentication handled?",
    a: "APTS uses NextAuth v5 with server-side JWT sessions stored in httpOnly cookies. Passwords are hashed with bcrypt (12 rounds). Each portal route is protected server-side by role middleware.",
  },
  {
    q: "Can I self-host APTS?",
    a: "Yes. You need a Postgres database (Neon, Supabase, or self-hosted) and a Node.js host. See the README for a step-by-step Vercel deploy guide.",
  },
];

export default function LandingPage() {
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef });
  const heroOpacity = useTransform(scrollYProgress, [0, 0.4], [1, 0]);
  const heroY = useTransform(scrollYProgress, [0, 0.4], [0, -60]);

  return (
    <div className="min-h-screen bg-[#08090A] text-white selection:bg-[#5E6AD2]/30">
      {/* Fixed nav */}
      <LandingNav />

      {/* ---- HERO ---- */}
      <section
        ref={heroRef}
        id="hero"
        className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16"
      >
        {/* Grid bg */}
        <div className="absolute inset-0 bg-grid opacity-30 pointer-events-none" />
        {/* Radial glow */}
        <div
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] rounded-full pointer-events-none"
          style={{ background: "radial-gradient(ellipse, rgba(94,106,210,0.08) 0%, transparent 70%)" }}
        />

        <motion.div
          style={{ opacity: heroOpacity, y: heroY }}
          className="relative z-10 max-w-5xl mx-auto px-6 text-center"
        >
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-white/60 mb-6"
          >
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-green-400" />
            Live project management platform
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-5xl md:text-6xl font-semibold tracking-tight leading-tight text-white"
          >
            Capstone projects,
            <br />
            <span className="text-[#5E6AD2]">managed end-to-end.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="mt-5 max-w-xl mx-auto text-base text-white/50 leading-relaxed"
          >
            APTS connects students, faculty guides, and administrators through a single
            platform — from proposal approval to viva scheduling.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="mt-8 flex items-center justify-center gap-3"
          >
            <Link
              href="/login"
              className="rounded-md bg-[#5E6AD2] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#6872D6] transition"
            >
              Sign in
            </Link>
            <Link
              href="/register"
              className="rounded-md border border-white/10 bg-white/5 px-5 py-2.5 text-sm font-medium text-white/80 hover:bg-white/10 transition"
            >
              Register as student
            </Link>
          </motion.div>

          {/* Animated stepper preview */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="mt-14"
          >
            <HeroStatusStepper />
          </motion.div>
        </motion.div>

        {/* Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 text-white/20 text-xs"
        >
          <ChevronDown size={16} className="animate-bounce" />
        </motion.div>
      </section>

      {/* ---- STATS ---- */}
      <section id="stats" className="border-y border-white/5 bg-[#131416] py-12">
        <div className="max-w-4xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-8">
          {STATS.map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.08 }}
              className="text-center"
            >
              <div className="text-3xl font-semibold text-white">{s.value}</div>
              <div className="mt-1 text-xs text-white/40">{s.label}</div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ---- FEATURES ---- */}
      <section id="features" className="py-24 max-w-6xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-12 text-center"
        >
          <h2 className="text-3xl font-semibold text-white">Everything in one place</h2>
          <p className="mt-3 text-sm text-white/40">
            Designed for university capstone workflows from day one.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {FEATURES.map((f, i) => (
            <FeatureCard key={f.title} feature={f} index={i} />
          ))}
        </div>
      </section>

      {/* ---- RUBRIC CALCULATOR (ComponentsBento) ---- */}
      <section id="rubric" className="py-20 bg-[#131416] border-y border-white/5">
        <div className="max-w-4xl mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-10 text-center"
          >
            <h2 className="text-3xl font-semibold text-white">Live rubric calculator</h2>
            <p className="mt-2 text-sm text-white/40">
              Drag the sliders to see how the 100-mark rubric works. This is what your faculty guide sees.
            </p>
          </motion.div>
          <RubricCalculator />
        </div>
      </section>

      {/* ---- FAQ ---- */}
      <section id="faq" className="py-24 max-w-2xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-10 text-center"
        >
          <h2 className="text-3xl font-semibold text-white">Questions</h2>
        </motion.div>
        <FaqAccordion items={FAQ} />
      </section>

      {/* ---- FOOTER ---- */}
      <footer className="border-t border-white/5 py-8">
        <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-white/30">
          <span className="font-semibold text-white/60">APTS</span>
          <div className="flex gap-6">
            <a href="#features" className="hover:text-white/60 transition">Features</a>
            <a href="#rubric" className="hover:text-white/60 transition">Rubric</a>
            <a href="#faq" className="hover:text-white/60 transition">FAQ</a>
            <a href="/login" className="hover:text-white/60 transition">Sign in</a>
          </div>
          <span>Capstone Project Management Platform</span>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({
  feature,
  index,
}: {
  feature: (typeof FEATURES)[0];
  index: number;
}) {
  const Icon = feature.icon;
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4, delay: index * 0.06 }}
      className="group relative rounded-lg border border-white/8 bg-[#131416] p-5 hover:border-[#5E6AD2]/30 transition-colors duration-300 cursor-default"
    >
      {/* Spotlight on hover */}
      <div className="absolute inset-0 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
        style={{ background: "radial-gradient(300px circle at var(--mouse-x,50%) var(--mouse-y,50%), rgba(94,106,210,0.05), transparent 60%)" }}
      />
      <Icon size={18} className="mb-3 text-[#5E6AD2]" strokeWidth={1.5} />
      <h3 className="text-sm font-semibold text-white mb-1.5">{feature.title}</h3>
      <p className="text-xs text-white/40 leading-relaxed">{feature.desc}</p>
    </motion.div>
  );
}
