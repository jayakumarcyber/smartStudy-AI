"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Menu, X, ArrowRight } from "lucide-react";
import { MagneticButton } from "./magnetic-button";

export function LandingNavbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { name: "Features", href: "#features" },
    { name: "Interactive Demo", href: "#dashboard-preview" },
    { name: "Workflow", href: "#how-it-works" },
    { name: "AI Architecture", href: "#capabilities" },
    { name: "Highlights", href: "#highlights" },
    { name: "Tech Stack", href: "#tech-stack" },
    { name: "FAQ", href: "#faq" },
  ];

  return (
    <motion.header
      initial={{ y: -30, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled
          ? "bg-[#050608]/85 backdrop-blur-2xl border-b border-white/[0.08] shadow-[0_10px_40px_rgba(0,0,0,0.8)] py-3.5"
          : "bg-transparent py-6"
      }`}
    >
      <div className="container max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-3 group">
          <motion.div
            whileHover={{ rotate: 12, scale: 1.08 }}
            className="h-10 w-10 rounded-2xl bg-gradient-to-br from-[#00FF95] via-[#36FFC8] to-[#00F0FF] p-[1px] shadow-[0_0_20px_rgba(0,255,149,0.35)]"
          >
            <div className="w-full h-full bg-[#050608] rounded-2xl flex items-center justify-center text-[#00FF95]">
              <Sparkles className="h-5 w-5 animate-pulse" />
            </div>
          </motion.div>
          <div className="flex flex-col">
            <span className="font-space font-bold text-xl tracking-tight text-[#F7F8FA] flex items-center gap-1.5">
              SmartStudy{" "}
              <span className="text-[#00FF95] drop-shadow-[0_0_12px_rgba(0,255,149,0.5)]">
                AI
              </span>
            </span>
            <span className="text-[10px] tracking-widest text-[#9CA3AF] uppercase font-mono font-medium -mt-1">
              RAG & Multi-LLM Assistant
            </span>
          </div>
        </Link>

        {/* Desktop Floating Pill Navigation */}
        <nav className="hidden lg:flex items-center gap-1 rounded-full border border-white/[0.08] bg-[#0A0F18]/60 backdrop-blur-2xl px-5 py-2 shadow-[0_10px_30px_rgba(0,0,0,0.5)]">
          {navLinks.map((link) => (
            <motion.a
              key={link.name}
              href={link.href}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="text-xs font-semibold text-[#9CA3AF] hover:text-[#F7F8FA] px-3.5 py-2 rounded-full hover:bg-white/[0.06] hover:shadow-[0_0_15px_rgba(0,255,149,0.15)] transition-all duration-200"
            >
              {link.name}
            </motion.a>
          ))}
        </nav>

        {/* Desktop Actions */}
        <div className="hidden lg:flex items-center gap-4">
          <Link
            href="/login"
            className="text-xs font-bold text-[#F7F8FA] hover:text-[#00FF95] transition-colors px-4 py-2"
          >
            Sign In
          </Link>

          <MagneticButton variant="purple" href="/register" className="py-2.5 px-6 text-xs">
            <span>Get Started</span>
            <ArrowRight className="h-3.5 w-3.5 text-white group-hover:translate-x-1 transition-transform" />
          </MagneticButton>
        </div>

        {/* Mobile Trigger */}
        <div className="flex lg:hidden items-center gap-2">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2.5 rounded-xl border border-white/10 bg-[#0A0F18] text-[#F7F8FA] hover:bg-white/10"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden border-b border-white/10 bg-[#050608]/95 backdrop-blur-3xl px-6 py-6 space-y-4 shadow-2xl"
          >
            <div className="flex flex-col space-y-2">
              {navLinks.map((link) => (
                <a
                  key={link.name}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-sm font-medium text-[#9CA3AF] hover:text-[#00FF95] px-3 py-2.5 rounded-xl hover:bg-white/5 transition-colors"
                >
                  {link.name}
                </a>
              ))}
            </div>
            <div className="pt-4 border-t border-white/10 flex flex-col gap-3">
              <Link
                href="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full py-3 text-center rounded-xl border border-white/10 bg-white/5 text-[#F7F8FA] text-xs font-bold"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full py-3 text-center rounded-xl bg-[#7B5CFF] text-white text-xs font-bold shadow-[0_0_20px_rgba(123,92,255,0.4)]"
              >
                Get Started
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
