"use client";

import { motion } from "framer-motion";
import { Cpu, Zap, Target, Globe, Layers, BookOpen } from "lucide-react";

export function LandingStats() {
  const stats = [
    {
      metric: "11+",
      label: "AI Modules",
      sublabel: "Summaries, Quizzes, Flashcards, Mind Maps, PPT, PDF & Chat",
      icon: Cpu,
      glowColor: "group-hover:border-[#00FF95]/40 group-hover:shadow-[0_0_30px_rgba(0,255,149,0.2)]",
    },
    {
      metric: "Multi-LLM",
      label: "Multi-LLM Support",
      sublabel: "OpenAI GPT, Google Gemini, DeepSeek & Llama Models",
      icon: Layers,
      glowColor: "group-hover:border-[#36FFC8]/40 group-hover:shadow-[0_0_30px_rgba(54,255,200,0.2)]",
    },
    {
      metric: "RAG",
      label: "RAG Powered",
      sublabel: "Retrieval-Augmented Generation & Semantic Vector Search",
      icon: Zap,
      glowColor: "group-hover:border-[#00F0FF]/40 group-hover:shadow-[0_0_30px_rgba(0,240,255,0.2)]",
    },
    {
      metric: "OCR",
      label: "OCR Enabled",
      sublabel: "Text Extraction from Handwritten Notes & Document Images",
      icon: Target,
      glowColor: "group-hover:border-[#7B5CFF]/40 group-hover:shadow-[0_0_30px_rgba(123,92,255,0.2)]",
    },
    {
      metric: "Multi-Format",
      label: "Multi-format Input",
      sublabel: "PDFs, Handwritten Notes, Images, Lecture Slides & Videos",
      icon: Globe,
      glowColor: "group-hover:border-[#00FF95]/40 group-hover:shadow-[0_0_30px_rgba(0,255,149,0.2)]",
    },
    {
      metric: "Adaptive",
      label: "Personalized Learning",
      sublabel: "Custom Learning Paths & Interactive Analytics Dashboard",
      icon: BookOpen,
      glowColor: "group-hover:border-[#36FFC8]/40 group-hover:shadow-[0_0_30px_rgba(54,255,200,0.2)]",
    },
  ];

  return (
    <section className="relative py-20 border-y border-white/[0.08] bg-[#050608]/60 backdrop-blur-2xl">
      <div className="container max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {stats.map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: index * 0.08 }}
              className={`relative rounded-3xl p-6 glass-card border border-white/[0.08] transition-all duration-500 group ${stat.glowColor}`}
            >
              {/* Top Row: Icon & Feature indicator */}
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 rounded-2xl bg-white/[0.04] border border-white/10 text-[#00FF95] group-hover:scale-110 transition-transform">
                  <stat.icon className="h-5 w-5" />
                </div>
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#00FF95]/10 border border-[#00FF95]/20 text-[10px] font-mono font-bold text-[#00FF95]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#00FF95] animate-ping" />
                  CORE FEATURE
                </div>
              </div>

              {/* Metric Title */}
              <div className="text-3xl sm:text-4xl font-extrabold text-[#F7F8FA] mb-2 font-space tracking-tight">
                {stat.metric}
              </div>

              {/* Label & Description */}
              <h3 className="text-sm font-bold text-[#F7F8FA] tracking-wide font-space uppercase">
                {stat.label}
              </h3>
              <p className="text-xs text-[#9CA3AF] mt-1 font-light leading-relaxed">
                {stat.sublabel}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
