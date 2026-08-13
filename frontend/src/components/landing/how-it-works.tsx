"use client";

import { motion } from "framer-motion";
import { UploadCloud, Cpu, Sparkles, Trophy } from "lucide-react";
import { TiltCard } from "./tilt-card";

export function LandingHowItWorks() {
  const steps = [
    {
      step: "01",
      title: "Upload Study Materials",
      description:
        "Upload PDFs, handwritten notes, whiteboard images, lecture slides, or video links into your study vault.",
      icon: UploadCloud,
      glowColor: "emerald" as const,
    },
    {
      step: "02",
      title: "OCR & Vector Indexing",
      description:
        "OCR extracts text and equations. Text chunking and embeddings index document content into the pgvector database.",
      icon: Cpu,
      glowColor: "cyan" as const,
    },
    {
      step: "03",
      title: "RAG & Multi-LLM Processing",
      description:
        "Retrieval-Augmented Generation (RAG) retrieves relevant vector context and routes prompts to optimal LLM models.",
      icon: Sparkles,
      glowColor: "purple" as const,
    },
    {
      step: "04",
      title: "Interactive Asset Generation",
      description:
        "Instantly receive intelligent summaries, mind maps, active recall flashcards, quizzes, PPT slide decks, and AI tutor explanations.",
      icon: Trophy,
      glowColor: "emerald" as const,
    },
  ];

  return (
    <section id="how-it-works" className="relative py-28 overflow-hidden">
      <div className="container max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-20 space-y-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#00FF95]/30 bg-[#00FF95]/[0.08]"
          >
            <span className="text-xs font-mono font-bold tracking-widest text-[#00FF95] uppercase">
              System Pipeline Workflow
            </span>
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="font-space font-extrabold text-3xl sm:text-5xl text-[#F7F8FA] tracking-tight leading-tight"
          >
            From Raw Documents to <span className="text-gradient-emerald">Intelligent Learning</span>
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-base sm:text-lg text-[#9CA3AF] font-light font-jakarta"
          >
            How SmartStudy AI processes your study materials through OCR, RAG, and Multi-LLM routing.
          </motion.p>
        </div>

        {/* Steps Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {steps.map((item, index) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.12 }}
              >
                <TiltCard glowColor={item.glowColor} className="h-full flex flex-col justify-between">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="font-space font-extrabold text-3xl text-[#00FF95] opacity-90">
                        {item.step}
                      </span>
                      <div className="p-3 rounded-2xl bg-white/[0.04] border border-white/10 text-[#00FF95]">
                        <Icon className="h-5 w-5" />
                      </div>
                    </div>

                    <h3 className="font-space font-bold text-xl text-[#F7F8FA]">
                      {item.title}
                    </h3>

                    <p className="text-xs text-[#9CA3AF] leading-relaxed font-light font-jakarta">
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
