"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, Sparkles } from "lucide-react";

export function LandingFAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs = [
    {
      q: "What is SmartStudy AI?",
      a: "SmartStudy AI is an AI-powered intelligent learning assistant that transforms study materials (PDFs, handwritten notes, lecture slides, images, and videos) into summaries, quizzes, flashcards, mind maps, presentation decks, and context-aware AI explanations.",
    },
    {
      q: "How does Retrieval-Augmented Generation (RAG) work?",
      a: "RAG chunks uploaded documents into semantic segments, converts them into high-dimensional vector embeddings using Sentence Transformers, and stores them in pgvector. When a user asks a question, the system retrieves the most relevant document chunks and passes them to the LLM as context for precise, grounded answers.",
    },
    {
      q: "Why does the platform use multiple LLMs?",
      a: "Multi-LLM integration allows SmartStudy AI to route different tasks to the best-suited language model—such as OpenAI GPT, Google Gemini, DeepSeek, or Llama—maximizing accuracy, reasoning quality, and processing efficiency for specific study workflows.",
    },
    {
      q: "Which file formats are supported?",
      a: "SmartStudy AI supports PDFs, handwritten notes, whiteboard photos, image files (PNG, JPG), lecture slide decks, text documents, and video URLs.",
    },
    {
      q: "How does OCR process handwritten notes?",
      a: "The Optical Character Recognition (OCR) engine scans handwritten note images or document scans, detects characters and mathematical equations, and converts visual text into clean markdown and LaTeX notation.",
    },
    {
      q: "How are quizzes and flashcards generated?",
      a: "The AI extracts key facts, definitions, concepts, and relationships from the indexed document vectors and automatically formats them into active-recall flashcard decks and adaptive practice quizzes with answer explanations.",
    },
    {
      q: "Is user data secure?",
      a: "Yes. User data is protected with JWT authentication, encrypted storage, secure session handling, and restricted document access scoped to individual user accounts.",
    },
    {
      q: "Can SmartStudy AI support multiple languages?",
      a: "Yes, SmartStudy AI supports multi-language translation and processing, allowing users to analyze study materials, translate content, and receive explanations in various global languages.",
    },
  ];

  return (
    <section id="faq" className="relative py-28 overflow-hidden">
      <div className="container max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-16 space-y-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#00FF95]/30 bg-[#00FF95]/[0.08]"
          >
            <Sparkles className="h-4 w-4 text-[#00FF95]" />
            <span className="text-xs font-mono font-bold tracking-widest text-[#00FF95] uppercase">
              Frequently Asked Questions
            </span>
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="font-space font-extrabold text-3xl sm:text-5xl text-[#F7F8FA] tracking-tight leading-tight"
          >
            Frequently Asked <span className="text-gradient-emerald">Questions</span>
          </motion.h2>
        </div>

        {/* FAQ Accordion List */}
        <div className="space-y-4">
          {faqs.map((faq, index) => {
            const isOpen = openIndex === index;
            return (
              <motion.div
                key={faq.q}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.05 }}
              >
                <div
                  onClick={() => setOpenIndex(isOpen ? null : index)}
                  className={`rounded-2xl glass-card p-6 border transition-all duration-300 cursor-pointer ${
                    isOpen
                      ? "border-[#00FF95]/50 bg-white/[0.06] shadow-[0_10px_30px_rgba(0,255,149,0.1)]"
                      : "border-white/[0.08] hover:border-white/20"
                  }`}
                >
                  <div className="flex items-center justify-between gap-4">
                    <h3 className="font-space font-bold text-base sm:text-lg text-[#F7F8FA]">
                      {faq.q}
                    </h3>
                    <div
                      className={`p-2 rounded-xl bg-white/5 text-[#00FF95] transition-transform duration-300 shrink-0 ${
                        isOpen ? "rotate-180 bg-[#00FF95]/20" : ""
                      }`}
                    >
                      <ChevronDown className="h-4 w-4" />
                    </div>
                  </div>

                  <AnimatePresence>
                    {isOpen && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.3 }}
                        className="pt-4 border-t border-white/[0.08] mt-4"
                      >
                        <p className="text-sm text-[#9CA3AF] leading-relaxed font-light font-jakarta">
                          {faq.a}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
