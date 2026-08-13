"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef, useState } from "react";
import {
  Sparkles,
  ArrowRight,
  Brain,
  FileSearch,
  BookOpen,
  Zap,
  CheckCircle2,
  Cpu,
  Layers,
  Network,
} from "lucide-react";
import { MagneticButton } from "./magnetic-button";
import { TiltCard } from "./tilt-card";

export function LandingHero() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeTab, setActiveTab] = useState<"ocr" | "mindmap" | "flashcard">("ocr");

  const { scrollY } = useScroll();
  const yParallax = useTransform(scrollY, [0, 800], [0, 150]);
  const opacityParallax = useTransform(scrollY, [0, 500], [1, 0.2]);

  const trustBadges = [
    { icon: Cpu, label: "Multi-LLM Integration" },
    { icon: Zap, label: "RAG Powered Search" },
    { icon: Network, label: "Interactive Mind Maps" },
    { icon: Layers, label: "OCR Document Scanner" },
  ];

  return (
    <section
      ref={containerRef}
      className="relative pt-36 md:pt-48 pb-20 md:pb-32 overflow-hidden min-h-screen flex flex-col justify-center"
    >
      {/* Background Ambient Glow Lights */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-[radial-gradient(circle_at_center,rgba(0,255,149,0.14)_0%,rgba(0,240,255,0.04)_50%,transparent_70%)] pointer-events-none blur-[90px]" />

      <div className="container max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          
          {/* Left Column: Storytelling Headline & Actions */}
          <motion.div
            style={{ y: yParallax, opacity: opacityParallax }}
            className="lg:col-span-7 space-y-8 text-center lg:text-left"
          >
            {/* Top Pill Badge */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full border border-[#00FF95]/30 bg-[#00FF95]/[0.08] backdrop-blur-xl"
            >
              <Sparkles className="h-4 w-4 text-[#00FF95] animate-spinSlow" />
              <span className="text-xs font-bold tracking-wide text-[#F7F8FA] uppercase font-mono">
                RAG & Multi-LLM Learning Platform
              </span>
            </motion.div>

            {/* Title */}
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="font-space font-extrabold text-3xl sm:text-5xl xl:text-6xl tracking-tight text-[#F7F8FA] leading-[1.12]"
            >
              SmartStudy AI: <br className="hidden sm:inline" />
              <span className="text-gradient-emerald drop-shadow-[0_0_35px_rgba(0,255,149,0.4)]">
                AI-Powered Intelligent Learning Assistant
              </span>{" "}
              using RAG and Multi-LLM Integration
            </motion.h1>

            {/* Subtitle */}
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.4 }}
              className="text-base sm:text-lg text-[#9CA3AF] max-w-2xl font-light leading-relaxed font-jakarta"
            >
              Transform PDFs, handwritten notes, lecture slides, images, and videos into intelligent summaries, quizzes, flashcards, mind maps, presentations, and AI-powered explanations using Retrieval-Augmented Generation (RAG) and Multiple Large Language Models.
            </motion.p>

            {/* Interactive CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.5 }}
              className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2"
            >
              {/* Primary Button */}
              <MagneticButton variant="purple" href="/register">
                <span className="font-space font-bold tracking-wide">Get Started</span>
                <ArrowRight className="h-4 w-4 text-white group-hover:translate-x-1 transition-transform" />
              </MagneticButton>

              {/* Secondary Button */}
              <MagneticButton variant="outline" href="#dashboard-preview">
                <span className="font-space font-semibold">View Demo</span>
              </MagneticButton>
            </motion.div>

            {/* Feature Trust Badges Grid */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.7 }}
              className="pt-6 border-t border-white/[0.08] grid grid-cols-2 sm:grid-cols-4 gap-4"
            >
              {trustBadges.map((badge, idx) => (
                <div key={idx} className="flex items-center gap-2 text-left">
                  <div className="p-1.5 rounded-lg bg-[#00FF95]/10 border border-[#00FF95]/20 text-[#00FF95]">
                    <badge.icon className="h-4 w-4" />
                  </div>
                  <span className="text-[11px] font-medium text-[#9CA3AF]">
                    {badge.label}
                  </span>
                </div>
              ))}
            </motion.div>
          </motion.div>

          {/* Right Column: Floating Interactive AI Glass Card & AI Sphere */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 relative"
          >
            {/* Ambient Background AI Particle Sphere Orbit */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="w-[360px] h-[360px] rounded-full border border-[#00FF95]/20 animate-spinSlow opacity-60" />
              <div className="w-[440px] h-[440px] rounded-full border border-[#00F0FF]/15 animate-spinSlow [animation-direction:reverse] opacity-40" />
            </div>

            {/* Main Interactive Preview Card */}
            <TiltCard glowColor="emerald" className="relative z-10 max-w-lg mx-auto">
              
              {/* Tab Selector Header */}
              <div className="flex items-center justify-between border-b border-white/[0.08] pb-4 mb-6">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-[#00FF95] animate-ping" />
                  <span className="font-space text-xs font-bold uppercase tracking-wider text-[#F7F8FA]">
                    SmartStudy AI Engine
                  </span>
                </div>

                <div className="flex gap-1.5 bg-black/40 p-1 rounded-xl border border-white/10">
                  <button
                    onClick={() => setActiveTab("ocr")}
                    className={`px-3 py-1 text-[11px] font-bold rounded-lg transition-all ${
                      activeTab === "ocr"
                        ? "bg-[#00FF95] text-black shadow-[0_0_15px_rgba(0,255,149,0.5)]"
                        : "text-[#9CA3AF] hover:text-white"
                    }`}
                  >
                    OCR Scan
                  </button>
                  <button
                    onClick={() => setActiveTab("mindmap")}
                    className={`px-3 py-1 text-[11px] font-bold rounded-lg transition-all ${
                      activeTab === "mindmap"
                        ? "bg-[#00FF95] text-black shadow-[0_0_15px_rgba(0,255,149,0.5)]"
                        : "text-[#9CA3AF] hover:text-white"
                    }`}
                  >
                    Mind Map
                  </button>
                  <button
                    onClick={() => setActiveTab("flashcard")}
                    className={`px-3 py-1 text-[11px] font-bold rounded-lg transition-all ${
                      activeTab === "flashcard"
                        ? "bg-[#00FF95] text-black shadow-[0_0_15px_rgba(0,255,149,0.5)]"
                        : "text-[#9CA3AF] hover:text-white"
                    }`}
                  >
                    Flashcard
                  </button>
                </div>
              </div>

              {/* Dynamic Interactive Preview Body */}
              <div className="space-y-4">
                {activeTab === "ocr" && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-3"
                  >
                    <div className="flex items-center justify-between text-xs font-mono text-[#00FF95]">
                      <span className="flex items-center gap-1.5">
                        <FileSearch className="h-3.5 w-3.5" /> Handwritten Lecture Note.png
                      </span>
                      <span className="text-[#36FFC8]">OCR Active</span>
                    </div>

                    <div className="p-3.5 rounded-xl bg-black/60 border border-[#00FF95]/30 space-y-2 font-mono text-xs">
                      <p className="text-[#9CA3AF] italic">
                        [OCR Text Extraction...]
                      </p>
                      <p className="text-[#F7F8FA]">
                        &quot;Neural Network Gradient Descent update rule: θ = θ - α ∇J(θ)&quot;
                      </p>
                    </div>

                    <div className="p-3 rounded-xl bg-[#00FF95]/10 border border-[#00FF95]/30 flex items-center justify-between text-xs font-semibold text-[#00FF95]">
                      <span className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4" /> Equations & Text Formatted
                      </span>
                      <span className="text-[10px] bg-[#00FF95] text-black px-2 py-0.5 rounded font-mono font-bold">
                        READY
                      </span>
                    </div>
                  </motion.div>
                )}

                {activeTab === "mindmap" && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-3"
                  >
                    <div className="flex items-center justify-between text-xs font-mono text-[#00F0FF]">
                      <span className="flex items-center gap-1.5">
                        <Brain className="h-3.5 w-3.5" /> Concept Node Extraction
                      </span>
                      <span>8 Sub-Topics</span>
                    </div>

                    <div className="p-4 rounded-xl bg-black/60 border border-white/10 space-y-2">
                      <div className="flex items-center justify-center p-2 rounded-lg bg-[#00FF95]/20 border border-[#00FF95] text-xs font-bold text-[#00FF95]">
                        Quantum Physics Core
                      </div>
                      <div className="grid grid-cols-2 gap-2 pt-1">
                        <div className="p-2 rounded bg-white/5 border border-white/10 text-[11px] text-[#9CA3AF] text-center">
                          Wave-Particle Duality
                        </div>
                        <div className="p-2 rounded bg-white/5 border border-white/10 text-[11px] text-[#9CA3AF] text-center">
                          Schrödinger Equation
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}

                {activeTab === "flashcard" && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-3"
                  >
                    <div className="flex items-center justify-between text-xs font-mono text-[#7B5CFF]">
                      <span className="flex items-center gap-1.5">
                        <BookOpen className="h-3.5 w-3.5" /> Spaced Repetition Card
                      </span>
                      <span className="text-white/60">Deck: Organic Chemistry</span>
                    </div>

                    <div className="p-5 rounded-xl bg-gradient-to-br from-[#0A0F18] to-black border border-[#7B5CFF]/40 text-center space-y-3 shadow-[0_0_25px_rgba(123,92,255,0.2)]">
                      <p className="text-xs text-[#9CA3AF] font-mono">QUESTION</p>
                      <p className="text-sm font-bold text-white">
                        What is the mechanism of an SN2 nucleophilic substitution reaction?
                      </p>
                      <div className="pt-2 flex justify-center gap-2">
                        <button className="px-3 py-1 rounded bg-[#7B5CFF]/20 text-[#A78BFA] border border-[#7B5CFF]/40 text-[10px] font-bold">
                          Reveal Answer
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </div>

              {/* Bottom Live Activity Bar */}
              <div className="mt-6 pt-4 border-t border-white/[0.08] flex items-center justify-between text-[11px] text-[#9CA3AF]">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-[#00FF95] animate-pulse" />
                  <span>RAG Vector Database Connected</span>
                </div>
                <span className="font-mono text-[#00FF95]">pgvector + Redis</span>
              </div>
            </TiltCard>

            {/* Floating Glass Sub-Card Preview 1 */}
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
              className="absolute -bottom-6 -left-6 hidden sm:flex items-center gap-3 p-3.5 rounded-2xl glass-card border border-[#00FF95]/30 shadow-[0_10px_30px_rgba(0,0,0,0.8)] z-20 max-w-[220px]"
            >
              <div className="p-2 rounded-xl bg-[#00FF95]/20 text-[#00FF95]">
                <Zap className="h-4 w-4" />
              </div>
              <div className="text-left">
                <p className="text-xs font-bold text-white">PDF to PPT</p>
                <p className="text-[10px] text-[#9CA3AF]">Presentation Generator</p>
              </div>
            </motion.div>

            {/* Floating Glass Sub-Card Preview 2 */}
            <motion.div
              animate={{ y: [0, 10, 0] }}
              transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
              className="absolute -top-6 -right-6 hidden sm:flex items-center gap-3 p-3.5 rounded-2xl glass-card border border-[#00F0FF]/30 shadow-[0_10px_30px_rgba(0,0,0,0.8)] z-20 max-w-[220px]"
            >
              <div className="p-2 rounded-xl bg-[#00F0FF]/20 text-[#00F0FF]">
                <Brain className="h-4 w-4" />
              </div>
              <div className="text-left">
                <p className="text-xs font-bold text-white">Multi-LLM Engine</p>
                <p className="text-[10px] text-[#9CA3AF]">GPT, Gemini, DeepSeek, Llama</p>
              </div>
            </motion.div>

          </motion.div>

        </div>
      </div>
    </section>
  );
}
