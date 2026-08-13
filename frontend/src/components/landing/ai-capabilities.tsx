"use client";

import { motion } from "framer-motion";
import {
  UploadCloud,
  ScanText,
  FileCode,
  Binary,
  Database,
  Search,
  Cpu,
  Sparkles,
  Terminal,
} from "lucide-react";
import { TiltCard } from "./tilt-card";

export function LandingCapabilities() {
  const pipelineSteps = [
    {
      step: "01",
      title: "User Uploads Documents",
      description: "PDFs, handwritten notes, images, lecture slides, and video links are uploaded into the system.",
      icon: UploadCloud,
    },
    {
      step: "02",
      title: "OCR Extracts Text",
      description: "Optical Character Recognition converts images, scanned notes, and whiteboard formulas into markdown and LaTeX.",
      icon: ScanText,
    },
    {
      step: "03",
      title: "Text Chunking",
      description: "Extracted text is segmented into semantically optimal overlapping text chunks for vector retrieval precision.",
      icon: FileCode,
    },
    {
      step: "04",
      title: "Vector Embeddings",
      description: "Sentence Transformers generate high-dimensional vector embeddings capturing semantic context.",
      icon: Binary,
    },
    {
      step: "05",
      title: "Vector Database",
      description: "Embeddings are indexed and stored in PostgreSQL using pgvector with Redis caching for sub-second retrieval.",
      icon: Database,
    },
    {
      step: "06",
      title: "Retrieval-Augmented Generation (RAG)",
      description: "User queries trigger vector similarity searches to retrieve exact relevant document context.",
      icon: Search,
    },
    {
      step: "07",
      title: "Multi-LLM Routing",
      description: "Requests are dynamically routed to the best-suited LLM (OpenAI GPT, Google Gemini, DeepSeek, or Llama).",
      icon: Cpu,
    },
    {
      step: "08",
      title: "AI Response Generation",
      description: "The selected LLM generates context-grounded summaries, quizzes, flashcards, mind maps, and explanations.",
      icon: Sparkles,
    },
  ];

  return (
    <section id="capabilities" className="relative py-28 border-t border-white/[0.08] bg-[#050608]/70">
      <div className="container max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#00FF95]/30 bg-[#00FF95]/[0.08]"
          >
            <span className="text-xs font-mono font-bold tracking-widest text-[#00FF95] uppercase">
              End-to-End AI Architecture
            </span>
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="font-space font-extrabold text-3xl sm:text-5xl text-[#F7F8FA] tracking-tight leading-tight"
          >
            AI System <span className="text-gradient-cyan">Architecture & Pipeline</span>
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-base sm:text-lg text-[#9CA3AF] font-light font-jakarta"
          >
            How SmartStudy AI processes documents and generates accurate context-grounded responses.
          </motion.p>
        </div>

        {/* Console / Status Box */}
        <div className="max-w-3xl mx-auto mb-12 p-4 rounded-2xl bg-black/60 border border-[#00FF95]/30 font-mono text-xs text-[#00FF95] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Terminal className="h-4 w-4" />
            <span>SmartStudy AI Pipeline: RAG & Multi-LLM Active</span>
          </div>
          <span className="text-[11px] text-[#9CA3AF] hidden sm:inline">
            PostgreSQL (pgvector) + Redis + Multi-LLM
          </span>
        </div>

        {/* 8-Step Pipeline Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {pipelineSteps.map((item, index) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.08 }}
              >
                <TiltCard glowColor="emerald" className="h-full flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="p-3 rounded-xl bg-[#00FF95]/10 border border-[#00FF95]/20 text-[#00FF95]">
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="font-space text-xs text-[#00FF95] font-bold">
                        STEP {item.step}
                      </span>
                    </div>
                    <h3 className="font-space font-bold text-base text-[#F7F8FA]">
                      {item.title}
                    </h3>
                    <p className="text-xs text-[#9CA3AF] font-light leading-relaxed font-jakarta">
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
