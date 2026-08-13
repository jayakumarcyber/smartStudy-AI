"use client";

import { motion } from "framer-motion";
import { ArrowRight, Sparkles, Zap, ShieldCheck } from "lucide-react";
import { MagneticButton } from "./magnetic-button";

export function LandingCTA() {
  return (
    <section className="relative py-28 overflow-hidden">
      <div className="container max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Cinematic Glowing Glass Container */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="relative rounded-[36px] glass-card p-10 sm:p-16 border border-[#00FF95]/30 text-center space-y-8 shadow-[0_25px_80px_rgba(0,255,149,0.15)] overflow-hidden"
        >
          {/* Deep Radial Glow in Center */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[radial-gradient(circle_at_center,rgba(0,255,149,0.25)_0%,rgba(123,92,255,0.1)_40%,transparent_70%)] pointer-events-none blur-[90px]" />

          {/* Top Pill Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#00FF95]/40 bg-[#00FF95]/10">
            <Sparkles className="h-4 w-4 text-[#00FF95] animate-spinSlow" />
            <span className="text-xs font-mono font-bold tracking-widest text-[#00FF95] uppercase">
              RAG & Multi-LLM Integration
            </span>
          </div>

          {/* Headline */}
          <h2 className="font-space font-extrabold text-3xl sm:text-6xl text-[#F7F8FA] tracking-tight leading-tight max-w-4xl mx-auto">
            Ready to <span className="text-gradient-emerald">Transform Your Learning</span> Experience?
          </h2>

          <p className="text-base sm:text-xl text-[#9CA3AF] max-w-2xl mx-auto font-light font-jakarta leading-relaxed">
            Convert PDFs, handwritten notes, images, and videos into intelligent summaries, quizzes, flashcards, mind maps, and AI tutor explanations.
          </p>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <MagneticButton variant="purple" href="/register">
              <span className="font-space font-bold tracking-wide">Get Started</span>
              <ArrowRight className="h-4 w-4 text-white group-hover:translate-x-1 transition-transform" />
            </MagneticButton>

            <MagneticButton variant="outline" href="#tech-stack">
              <span className="font-space font-semibold">View Tech Stack</span>
            </MagneticButton>
          </div>

          {/* Trust Footnote */}
          <div className="pt-6 flex flex-wrap justify-center items-center gap-6 text-xs font-mono text-[#9CA3AF]">
            <span className="flex items-center gap-1.5 text-[#00FF95]">
              <Zap className="h-4 w-4" /> RAG Powered
            </span>
            <span>•</span>
            <span className="flex items-center gap-1.5 text-[#36FFC8]">
              <ShieldCheck className="h-4 w-4" /> Multi-LLM Supported
            </span>
            <span>•</span>
            <span>OCR Enabled</span>
          </div>
        </motion.div>

      </div>
    </section>
  );
}
