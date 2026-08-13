"use client";

import { motion } from "framer-motion";
import {
  MessageSquare,
  ScanText,
  FileText,
  Network,
  Layers,
  HelpCircle,
  FileDown,
  Presentation,
  Video,
  Globe2,
  Compass,
  ArrowUpRight,
  CheckCircle,
  Sparkles,
  Zap,
} from "lucide-react";
import { TiltCard } from "./tilt-card";

export function LandingFeatures() {
  const features = [
    {
      id: "chat",
      title: "Contextual AI Chat & Tutor",
      description:
        "Ask questions grounded in your uploaded documents. Receive context-aware explanations with LaTeX mathematical rendering, code blocks, and source citations using Retrieval-Augmented Generation (RAG).",
      icon: MessageSquare,
      glowColor: "emerald" as const,
      preview: {
        type: "chat",
        userMsg: "Explain backpropagation in deep learning with calculus.",
        aiReply:
          "Backpropagation calculates the gradient of the loss function L with respect to each weight w using the chain rule: ∂L/∂w = (∂L/∂a) · (∂a/∂z) · (∂z/∂w).",
      },
    },
    {
      id: "ocr",
      title: "OCR Document Processing",
      description:
        "Upload images of handwritten notes, textbook pages, or whiteboard diagrams. Optical Character Recognition (OCR) extracts text and mathematical equations into structured markdown.",
      icon: ScanText,
      glowColor: "cyan" as const,
      preview: {
        type: "ocr",
        scanned: "Handwritten_Physics_Note.jpg",
        status: "Text Extracted",
        output: "E = hν = hc/λ | Extracted formulas and mathematical notes.",
      },
    },
    {
      id: "summary",
      title: "AI Instant Summary Generator",
      description:
        "Condense textbooks, lecture notes, or research papers into structured bullet points, key concepts, executive summaries, and core definitions.",
      icon: FileText,
      glowColor: "emerald" as const,
      preview: {
        type: "summary",
        originalLength: "45,000 words",
        compressed: "Structured Summary",
        bullets: [
          "Core hypothesis verified through vector search",
          "Key concepts indexed in vector database",
          "Structured takeaways for revision",
        ],
      },
    },
    {
      id: "mindmap",
      title: "Interactive Mind Map Generator",
      description:
        "Automatically generate visual node graphs from uploaded files or study topics to explore hierarchical relationships and sub-concepts.",
      icon: Network,
      glowColor: "purple" as const,
      preview: {
        type: "mindmap",
        centralNode: "Neural Networks",
        nodes: ["Backpropagation", "Activation Functions", "Optimization"],
      },
    },
    {
      id: "flashcards",
      title: "Spaced-Repetition Flashcard Generator",
      description:
        "Auto-generate active recall flashcard decks with spaced repetition review intervals to target weak areas and improve memory retention.",
      icon: Layers,
      glowColor: "emerald" as const,
      preview: {
        type: "flashcards",
        dueToday: "Active Review Deck",
        retentionRate: "Spaced Interval",
        card: {
          q: "What is the function of Mitochondria?",
          a: "Cellular respiration & ATP synthesis.",
        },
      },
    },
    {
      id: "quiz",
      title: "Adaptive Quiz Generator",
      description:
        "Generate multiple-choice, fill-in-the-blank, and short-answer practice tests with step-by-step solutions, instant grading, and answer explanations.",
      icon: HelpCircle,
      glowColor: "cyan" as const,
      preview: {
        type: "quiz",
        score: "Auto-graded",
        feedback: "Practice question generated from uploaded PDF document.",
      },
    },
    {
      id: "pdf",
      title: "Smart PDF Export",
      description:
        "Export generated study guides, AI summaries, and chat transcripts into clean, formatted PDF documents for printing or offline study.",
      icon: FileDown,
      glowColor: "emerald" as const,
      preview: {
        type: "pdf",
        filename: "Study_Guide_Export.pdf",
        pages: "Formatted Document",
      },
    },
    {
      id: "ppt",
      title: "Autonomous PPT Generator",
      description:
        "Convert lecture notes and document key points into professional PowerPoint presentation slide decks automatically.",
      icon: Presentation,
      glowColor: "purple" as const,
      preview: {
        type: "ppt",
        title: "AI_Architecture_Overview.pptx",
        slides: "10 Slides",
      },
    },
    {
      id: "video",
      title: "Video & Lecture Summarizer",
      description:
        "Input video links or lecture transcripts to auto-generate timestamped chapter breakdowns, transcriptions, and conceptual summaries.",
      icon: Video,
      glowColor: "cyan" as const,
      preview: {
        type: "video",
        title: "Physics Lecture Recording",
        chapters: "Timestamped Summaries",
      },
    },
    {
      id: "translation",
      title: "Multi-Language Translation",
      description:
        "Translate study materials across multiple global languages while preserving academic terminology and structural formatting.",
      icon: Globe2,
      glowColor: "emerald" as const,
      preview: {
        type: "translation",
        source: "English Input",
        target: "Spanish / German / French / Japanese",
      },
    },
    {
      id: "path",
      title: "Personalized Learning Path & Analytics",
      description:
        "Track study progress, quiz scores, deck completion, and learning milestones through interactive analytics dashboards.",
      icon: Compass,
      glowColor: "purple" as const,
      preview: {
        type: "path",
        goal: "Learning Roadmap Progress",
        progress: "Analytics Active",
      },
    },
  ];

  return (
    <section id="features" className="relative py-28 overflow-hidden">
      {/* Background Section Ambient Light */}
      <div className="absolute top-1/3 left-0 w-[500px] h-[500px] bg-[#00FF95]/[0.05] rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-1/3 right-0 w-[500px] h-[500px] bg-[#00F0FF]/[0.05] rounded-full blur-[140px] pointer-events-none" />

      <div className="container max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-20 space-y-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#00FF95]/30 bg-[#00FF95]/[0.08]"
          >
            <Sparkles className="h-4 w-4 text-[#00FF95]" />
            <span className="text-xs font-mono font-bold tracking-widest text-[#00FF95] uppercase">
              11 AI Learning Modules
            </span>
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="font-space font-extrabold text-3xl sm:text-5xl text-[#F7F8FA] tracking-tight leading-tight"
          >
            Engineered for <span className="text-gradient-emerald">Intelligent Learning</span>
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-base sm:text-lg text-[#9CA3AF] font-light font-jakarta"
          >
            Transform raw study materials into context-aware, interactive learning resources.
          </motion.p>
        </div>

        {/* Feature Cards Showcase - Alternating Storytelling Layout */}
        <div className="space-y-16">
          {features.map((feature, index) => {
            const isEven = index % 2 === 0;
            const Icon = feature.icon;

            return (
              <motion.div
                key={feature.id}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                className={`grid grid-cols-1 lg:grid-cols-12 gap-8 items-center ${
                  isEven ? "" : "lg:flex-row-reverse"
                }`}
              >
                {/* Text Content Column */}
                <div
                  className={`lg:col-span-6 space-y-6 ${
                    isEven ? "lg:order-1" : "lg:order-2"
                  }`}
                >
                  <div className="inline-flex p-3.5 rounded-2xl bg-white/[0.04] border border-white/10 text-[#00FF95] shadow-[0_0_20px_rgba(0,255,149,0.15)]">
                    <Icon className="h-6 w-6" />
                  </div>

                  <h3 className="font-space font-bold text-2xl sm:text-3xl text-[#F7F8FA]">
                    {feature.title}
                  </h3>

                  <p className="text-base text-[#9CA3AF] leading-relaxed font-jakarta font-light">
                    {feature.description}
                  </p>

                  <div className="pt-2 flex items-center gap-3">
                    <span className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-[#00FF95]">
                      <CheckCircle className="h-4 w-4" /> RAG Grounded
                    </span>
                    <span className="text-white/20">•</span>
                    <span className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-[#36FFC8]">
                      <Zap className="h-4 w-4" /> Multi-LLM Powered
                    </span>
                  </div>
                </div>

                {/* Interactive Glass Mockup Column */}
                <div
                  className={`lg:col-span-6 ${
                    isEven ? "lg:order-2" : "lg:order-1"
                  }`}
                >
                  <TiltCard glowColor={feature.glowColor}>
                    <div className="space-y-4">
                      {/* Card Mockup Header */}
                      <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
                        <div className="flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded-full bg-[#00FF95]" />
                          <span className="font-mono text-xs text-[#9CA3AF] uppercase">
                            Module Preview
                          </span>
                        </div>
                        <span className="text-xs font-mono text-[#00FF95] flex items-center gap-1">
                          ACTIVE <ArrowUpRight className="h-3.5 w-3.5" />
                        </span>
                      </div>

                      {/* Mockup Preview Content */}
                      <div className="p-4 rounded-xl bg-black/60 border border-white/10 space-y-3 font-mono text-xs">
                        {feature.preview.type === "chat" && (
                          <div className="space-y-2.5">
                            <div className="p-2.5 rounded-lg bg-white/5 border border-white/10 text-[#9CA3AF]">
                              <span className="text-[#00FF95] font-bold">USER:</span>{" "}
                              {feature.preview.userMsg}
                            </div>
                            <div className="p-2.5 rounded-lg bg-[#00FF95]/10 border border-[#00FF95]/30 text-[#F7F8FA]">
                              <span className="text-[#00FF95] font-bold">AI TUTOR:</span>{" "}
                              {feature.preview.aiReply}
                            </div>
                          </div>
                        )}

                        {feature.preview.type === "ocr" && (
                          <div className="space-y-2">
                            <div className="flex justify-between text-[#9CA3AF]">
                              <span>Source: {feature.preview.scanned}</span>
                              <span className="text-[#00FF95]">{feature.preview.status}</span>
                            </div>
                            <div className="p-3 rounded-lg bg-[#00F0FF]/10 border border-[#00F0FF]/30 text-[#F7F8FA]">
                              {feature.preview.output}
                            </div>
                          </div>
                        )}

                        {feature.preview.type === "summary" && (
                          <div className="space-y-2">
                            <div className="flex justify-between text-[#9CA3AF]">
                              <span>Source Document</span>
                              <span className="text-[#00FF95]">{feature.preview.compressed}</span>
                            </div>
                            <ul className="space-y-1.5 pt-1">
                              {feature.preview.bullets?.map((b, i) => (
                                <li key={i} className="flex items-center gap-2 text-[#F7F8FA]">
                                  <span className="w-1.5 h-1.5 rounded-full bg-[#00FF95]" />
                                  {b}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {feature.preview.type === "mindmap" && (
                          <div className="p-4 rounded-xl bg-black/40 border border-[#7B5CFF]/30 text-center space-y-3">
                            <div className="px-3 py-1.5 rounded-lg bg-[#7B5CFF] text-white font-bold inline-block shadow-[0_0_15px_rgba(123,92,255,0.5)]">
                              {feature.preview.centralNode}
                            </div>
                            <div className="grid grid-cols-3 gap-2 pt-2">
                              {feature.preview.nodes?.map((n, i) => (
                                <div key={i} className="p-2 rounded bg-white/5 border border-white/10 text-[10px] text-[#9CA3AF]">
                                  {n}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {feature.preview.type === "flashcards" && (
                          <div className="space-y-2">
                            <div className="flex justify-between text-[#9CA3AF]">
                              <span>Mode: Active Recall</span>
                              <span className="text-[#00FF95]">Spaced Repetition</span>
                            </div>
                            <div className="p-3.5 rounded-xl bg-white/5 border border-[#00FF95]/30 space-y-1 text-center">
                              <p className="text-[#9CA3AF] text-[10px]">QUESTION</p>
                              <p className="text-white font-bold">{feature.preview.card?.q}</p>
                            </div>
                          </div>
                        )}

                        {feature.preview.type === "quiz" && (
                          <div className="space-y-2">
                            <div className="flex justify-between text-[#9CA3AF]">
                              <span>Question Bank</span>
                              <span className="text-[#00FF95]">Auto-Graded</span>
                            </div>
                            <p className="text-[#F7F8FA]">{feature.preview.feedback}</p>
                          </div>
                        )}

                        {feature.preview.type === "pdf" && (
                          <div className="flex items-center justify-between p-3 rounded-lg bg-white/5 border border-white/10 text-[#F7F8FA]">
                            <span>📄 {feature.preview.filename}</span>
                            <span className="text-[#00FF95]">PDF Ready</span>
                          </div>
                        )}

                        {feature.preview.type === "ppt" && (
                          <div className="flex items-center justify-between p-3 rounded-lg bg-[#7B5CFF]/10 border border-[#7B5CFF]/30 text-[#F7F8FA]">
                            <span>📊 {feature.preview.title}</span>
                            <span className="text-[#A78BFA]">{feature.preview.slides}</span>
                          </div>
                        )}

                        {feature.preview.type === "video" && (
                          <div className="flex items-center justify-between p-3 rounded-lg bg-[#00F0FF]/10 border border-[#00F0FF]/30 text-[#F7F8FA]">
                            <span>🎬 {feature.preview.title}</span>
                            <span className="text-[#00F0FF]">{feature.preview.chapters}</span>
                          </div>
                        )}

                        {feature.preview.type === "translation" && (
                          <div className="space-y-1">
                            <p className="text-[#9CA3AF]">Source: {feature.preview.source}</p>
                            <p className="text-[#00FF95]">Targets: {feature.preview.target}</p>
                          </div>
                        )}

                        {feature.preview.type === "path" && (
                          <div className="space-y-2">
                            <p className="font-bold text-[#F7F8FA]">{feature.preview.goal}</p>
                            <div className="w-full bg-white/10 rounded-full h-2">
                              <div className="bg-[#7B5CFF] h-2 rounded-full w-[75%]" />
                            </div>
                            <p className="text-right text-[#A78BFA] text-[10px]">{feature.preview.progress}</p>
                          </div>
                        )}

                      </div>
                    </div>
                  </TiltCard>
                </div>
              </motion.div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
