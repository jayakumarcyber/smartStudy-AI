"use client";

import { motion } from "framer-motion";
import {
  Sparkles,
  Database,
  Cpu,
  ScanText,
  MessageSquare,
  HelpCircle,
  Layers,
  Network,
  Presentation,
  FileDown,
  Globe2,
  Compass,
  BarChart3,
  CheckCircle2,
} from "lucide-react";
import { TiltCard } from "./tilt-card";

export function LandingTestimonials() {
  const highlights = [
    {
      title: "Retrieval-Augmented Generation (RAG)",
      description:
        "Retrieves exact semantic context from vector database to ground answers in source material and eliminate hallucinations.",
      tag: "RAG Core",
      icon: Database,
      glowColor: "emerald" as const,
    },
    {
      title: "Multi-LLM Integration",
      description:
        "Leverages OpenAI GPT, Google Gemini, DeepSeek, and Llama for specialized reasoning and domain tasks.",
      tag: "GPT, Gemini, DeepSeek, Llama",
      icon: Cpu,
      glowColor: "purple" as const,
    },
    {
      title: "OCR Document Processing",
      description:
        "Converts handwritten notes, whiteboard photos, formulas, and document scans into clean markdown and LaTeX.",
      tag: "Handwriting & Math",
      icon: ScanText,
      glowColor: "cyan" as const,
    },
    {
      title: "AI Tutor",
      description:
        "Provides 24/7 interactive explanations, math formulas, code snippets, and source-grounded answers.",
      tag: "Interactive Assistant",
      icon: MessageSquare,
      glowColor: "emerald" as const,
    },
    {
      title: "Quiz Generator",
      description:
        "Auto-generates multiple-choice, fill-in-the-blank, and short-answer practice tests with auto-grading.",
      tag: "Adaptive Testing",
      icon: HelpCircle,
      glowColor: "cyan" as const,
    },
    {
      title: "Flashcard Generator",
      description:
        "Builds active recall flashcard decks with spaced repetition review intervals to boost long-term retention.",
      tag: "Active Recall",
      icon: Layers,
      glowColor: "emerald" as const,
    },
    {
      title: "Mind Map Generator",
      description:
        "Creates interactive hierarchical node graphs to visualize connections between document topics.",
      tag: "Visual Nodes",
      icon: Network,
      glowColor: "purple" as const,
    },
    {
      title: "PPT Generator",
      description:
        "Converts key concepts and uploaded notes into structured PowerPoint presentation slide decks.",
      tag: "Slide Decks",
      icon: Presentation,
      glowColor: "purple" as const,
    },
    {
      title: "PDF Export",
      description:
        "Exports study guides, AI summaries, and tutor chat sessions into publication-ready PDF files.",
      tag: "Formatted Export",
      icon: FileDown,
      glowColor: "emerald" as const,
    },
    {
      title: "Multi-language Translation",
      description:
        "Translates complex academic materials across multiple languages without losing technical meaning.",
      tag: "Multi-Language",
      icon: Globe2,
      glowColor: "emerald" as const,
    },
    {
      title: "Personalized Learning Path",
      description:
        "Generates custom study plans, milestone recommendations, and prerequisite concept mapping.",
      tag: "Adaptive Roadmap",
      icon: Compass,
      glowColor: "purple" as const,
    },
    {
      title: "Learning Analytics Dashboard",
      description:
        "Tracks study progress, quiz scores, deck completion rates, and subject mastery statistics.",
      tag: "Progress Insights",
      icon: BarChart3,
      glowColor: "cyan" as const,
    },
  ];

  return (
    <section id="highlights" className="relative py-28 overflow-hidden">
      <div className="container max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#00FF95]/30 bg-[#00FF95]/[0.08]"
          >
            <Sparkles className="h-4 w-4 text-[#00FF95]" />
            <span className="text-xs font-mono font-bold tracking-widest text-[#00FF95] uppercase">
              Core Platform Features
            </span>
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="font-space font-extrabold text-3xl sm:text-5xl text-[#F7F8FA] tracking-tight leading-tight"
          >
            Project <span className="text-gradient-emerald">Highlights</span>
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-base sm:text-lg text-[#9CA3AF] font-light font-jakarta"
          >
            12 core features integrated into SmartStudy AI to deliver a comprehensive learning experience.
          </motion.p>
        </div>

        {/* Highlights Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {highlights.map((item, index) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.05 }}
              >
                <TiltCard glowColor={item.glowColor} className="h-full flex flex-col justify-between space-y-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="p-3 rounded-2xl bg-white/[0.04] border border-white/10 text-[#00FF95]">
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="flex items-center gap-1 text-[11px] font-mono text-[#00FF95] bg-[#00FF95]/10 px-2.5 py-0.5 rounded-full border border-[#00FF95]/20">
                        <CheckCircle2 className="h-3.5 w-3.5" /> {item.tag}
                      </span>
                    </div>

                    <h3 className="font-space font-bold text-lg text-[#F7F8FA]">
                      {item.title}
                    </h3>

                    <p className="text-xs text-[#9CA3AF] leading-relaxed font-jakarta font-light">
                      {item.description}
                    </p>
                  </div>
                </TiltCard>
              </motion.div>
            );
          })}
        </div>

      </div>
    </section>
  );
}

export { LandingTestimonials as LandingHighlights };
