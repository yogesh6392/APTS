"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Search } from "lucide-react";

export default function LandingNav() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 h-14 flex items-center transition-all duration-200 ${
        scrolled
          ? "bg-[#08090A]/80 backdrop-blur-md border-b border-white/5"
          : "bg-transparent"
      }`}
    >
      <div className="max-w-6xl mx-auto px-6 w-full flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="text-sm font-semibold text-white tracking-tight hover:text-white/80 transition">
          APTS
        </Link>

        {/* Nav links */}
        <nav className="hidden md:flex items-center gap-6">
          {["features", "rubric", "faq"].map((id) => (
            <a
              key={id}
              href={`#${id}`}
              className="text-xs text-white/50 hover:text-white/80 transition capitalize"
            >
              {id}
            </a>
          ))}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <Link
            href="/login"
            className="rounded-md bg-[#5E6AD2] px-4 py-1.5 text-xs font-medium text-white hover:bg-[#6872D6] transition"
          >
            Sign in
          </Link>
        </div>
      </div>
    </header>
  );
}
