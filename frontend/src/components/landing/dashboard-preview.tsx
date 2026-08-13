"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  MessageSquare,
  BookOpen,
  Network,
  HelpCircle,
  Sparkles,
  Send,
  RotateCcw,
} from "lucide-react";

export function DashboardPreview() {
  const [activeTab, setActiveTab] = useState<"chat" | "flashcards" | "mindmap" | "quiz">("chat");
  const [chatInput, setChatInput] = useState("");
  const [messages, setMessages] = useState([
    {
      sender: "ai",
      text: "Hello! I am your SmartStudy AI Learning Assistant. Upload study materials or ask questions to get started with RAG-grounded explanations.",
    },
    {
      sender: "user",
      text: "Can you explain backpropagation and gradient descent?",
    },
    {
      sender: "ai",
      text: "Backpropagation calculates loss function gradients using the chain rule: ∂L/∂w = (∂L/∂a) · (∂a/∂z) · (∂z/∂w). Would you like to generate practice quizzes or flashcards for this topic?",
    },
  ]);

  const [flippedCard, setFlippedCard] = useState(false);

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    setMessages((prev) => [
      ...prev,
      { sender: "user", text: chatInput },
      {
        sender: "ai",
        text: `Retrieving relevant context vectors for "${chatInput}" using RAG and multi-LLM routing...`,
      },
    ]);
    setChatInput("");
  };

  return (
    <section id="dashboard-preview" className="relative py-28 overflow-hidden">
      {/* Glow Lights */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-[radial-gradient(circle_at_center,rgba(0,255,149,0.08)_0%,transparent_70%)] pointer-events-none blur-[120px]" />

      <div className="container max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-14 space-y-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#00FF95]/30 bg-[#00FF95]/[0.08]"
          >
            <Sparkles className="h-4 w-4 text-[#00FF95]" />
            <span className="text-xs font-mono font-bold tracking-widest text-[#00FF95] uppercase">
              Interactive Demo Sandbox
            </span>
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="font-space font-extrabold text-3xl sm:text-5xl text-[#F7F8FA] tracking-tight leading-tight"
          >
            Experience the <span className="text-gradient-emerald">Intelligent Workspace</span>
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-base sm:text-lg text-[#9CA3AF] font-light font-jakarta"
          >
            Test RAG-powered chat tutoring, spaced-repetition flashcards, mind maps, and quiz generators.
          </motion.p>
        </div>

        {/* Workspace Card Mockup Container */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="max-w-5xl mx-auto rounded-[28px] glass-card border border-white/[0.12] p-4 sm:p-8 shadow-[0_25px_60px_rgba(0,0,0,0.9)] overflow-hidden"
        >
          {/* Top Bar Window Controls */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pb-6 border-b border-white/[0.08]">
            <div className="flex items-center gap-3">
              <div className="flex gap-2">
                <span className="w-3 h-3 rounded-full bg-red-500/80 inline-block" />
                <span className="w-3 h-3 rounded-full bg-yellow-500/80 inline-block" />
                <span className="w-3 h-3 rounded-full bg-green-500/80 inline-block" />
              </div>
              <span className="text-xs font-mono text-[#9CA3AF] ml-2">
                smartstudy://workspace/interactive-demo
              </span>
            </div>

            {/* Sandbox Tabs */}
            <div className="flex items-center gap-1.5 bg-black/60 p-1.5 rounded-2xl border border-white/10">
              <button
                onClick={() => setActiveTab("chat")}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold font-space transition-all ${
                  activeTab === "chat"
                    ? "bg-[#00FF95] text-black shadow-[0_0_20px_rgba(0,255,149,0.5)]"
                    : "text-[#9CA3AF] hover:text-white"
                }`}
              >
                <MessageSquare className="h-3.5 w-3.5" /> AI Chat
              </button>

              <button
                onClick={() => setActiveTab("flashcards")}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold font-space transition-all ${
                  activeTab === "flashcards"
                    ? "bg-[#00FF95] text-black shadow-[0_0_20px_rgba(0,255,149,0.5)]"
                    : "text-[#9CA3AF] hover:text-white"
                }`}
              >
                <BookOpen className="h-3.5 w-3.5" /> Flashcards
              </button>

              <button
                onClick={() => setActiveTab("mindmap")}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold font-space transition-all ${
                  activeTab === "mindmap"
                    ? "bg-[#00FF95] text-black shadow-[0_0_20px_rgba(0,255,149,0.5)]"
                    : "text-[#9CA3AF] hover:text-white"
                }`}
              >
                <Network className="h-3.5 w-3.5" /> Mind Map
              </button>

              <button
                onClick={() => setActiveTab("quiz")}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold font-space transition-all ${
                  activeTab === "quiz"
                    ? "bg-[#00FF95] text-black shadow-[0_0_20px_rgba(0,255,149,0.5)]"
                    : "text-[#9CA3AF] hover:text-white"
                }`}
              >
                <HelpCircle className="h-3.5 w-3.5" /> Quiz
              </button>
            </div>
          </div>

          {/* Sandbox Body Content */}
          <div className="pt-6 min-h-[380px] flex flex-col justify-between">
            <AnimatePresence mode="wait">
              {activeTab === "chat" && (
                <motion.div
                  key="chat"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  className="space-y-4 flex-1 flex flex-col justify-between"
                >
                  <div className="space-y-3 max-h-[280px] overflow-y-auto pr-2">
                    {messages.map((msg, idx) => (
                      <div
                        key={idx}
                        className={`flex gap-3 ${
                          msg.sender === "user" ? "justify-end" : "justify-start"
                        }`}
                      >
                        {msg.sender === "ai" && (
                          <div className="w-8 h-8 rounded-xl bg-[#00FF95]/20 border border-[#00FF95]/40 flex items-center justify-center text-[#00FF95] shrink-0">
                            <Sparkles className="h-4 w-4" />
                          </div>
                        )}

                        <div
                          className={`p-3.5 rounded-2xl max-w-lg text-xs sm:text-sm ${
                            msg.sender === "user"
                              ? "bg-[#7B5CFF] text-white shadow-[0_0_20px_rgba(123,92,255,0.3)]"
                              : "bg-white/5 border border-white/10 text-[#F7F8FA]"
                          }`}
                        >
                          {msg.text}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Interactive Chat Input Form */}
                  <form onSubmit={handleSendChat} className="flex gap-2 pt-4">
                    <input
                      type="text"
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      placeholder="Ask the AI Tutor anything (e.g., 'Explain Neural Networks')..."
                      className="flex-1 bg-black/60 border border-white/15 rounded-2xl px-4 py-3 text-xs sm:text-sm text-[#F7F8FA] focus:outline-none focus:border-[#00FF95] transition-colors"
                    />
                    <button
                      type="submit"
                      className="px-5 py-3 rounded-2xl bg-[#00FF95] text-black font-bold text-xs flex items-center gap-2 shadow-[0_0_20px_rgba(0,255,149,0.4)] hover:bg-[#36FFC8] transition-all"
                    >
                      <span>Send</span>
                      <Send className="h-3.5 w-3.5" />
                    </button>
                  </form>
                </motion.div>
              )}

              {activeTab === "flashcards" && (
                <motion.div
                  key="flashcards"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  className="flex flex-col items-center justify-center py-6 space-y-6"
                >
                  <p className="text-xs font-mono text-[#9CA3AF]">
                    Click card to flip between Question and Answer
                  </p>

                  <div
                    onClick={() => setFlippedCard(!flippedCard)}
                    className="w-full max-w-md h-52 rounded-3xl bg-gradient-to-br from-[#0A0F18] via-[#0D1522] to-black border border-[#00FF95]/40 p-6 flex flex-col justify-between text-center cursor-pointer shadow-[0_0_35px_rgba(0,255,149,0.15)] hover:border-[#00FF95] transition-all"
                  >
                    <div className="flex justify-between items-center text-xs font-mono text-[#00FF95]">
                      <span>SPACED REPETITION FLASHCARD</span>
                      <RotateCcw className="h-4 w-4" />
                    </div>

                    <p className="text-base font-bold text-white">
                      {flippedCard
                        ? "Answer: DNA Polymerase synthesizes new DNA strands in the 5' to 3' direction using template strands."
                        : "Question: Which enzyme is responsible for synthesizing new DNA strands during replication?"}
                    </p>

                    <span className="text-[11px] font-mono text-[#9CA3AF]">
                      {flippedCard ? "Click to see Question" : "Click to see Answer"}
                    </span>
                  </div>
                </motion.div>
              )}

              {activeTab === "mindmap" && (
                <motion.div
                  key="mindmap"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  className="py-6 flex flex-col items-center justify-center space-y-6"
                >
                  <div className="p-6 rounded-3xl bg-black/60 border border-white/10 w-full max-w-2xl text-center space-y-4">
                    <div className="px-4 py-2 rounded-xl bg-[#00FF95] text-black font-bold font-space text-sm inline-block shadow-[0_0_20px_rgba(0,255,149,0.4)]">
                      Machine Learning Ecosystem
                    </div>

                    <div className="grid grid-cols-3 gap-3 pt-4">
                      <div className="p-3 rounded-xl bg-white/5 border border-white/10 text-xs text-[#F7F8FA]">
                        Supervised Learning
                      </div>
                      <div className="p-3 rounded-xl bg-white/5 border border-white/10 text-xs text-[#F7F8FA]">
                        Unsupervised Learning
                      </div>
                      <div className="p-3 rounded-xl bg-white/5 border border-white/10 text-xs text-[#F7F8FA]">
                        Reinforcement Learning
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === "quiz" && (
                <motion.div
                  key="quiz"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  className="py-4 space-y-4"
                >
                  <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-3">
                    <span className="text-xs font-mono text-[#00FF95]">PRACTICE QUIZ QUESTION</span>
                    <p className="text-sm font-bold text-white">
                      Which time complexity best describes Binary Search on a sorted array?
                    </p>
                    <div className="grid grid-cols-2 gap-2 pt-2">
                      <button className="p-3 rounded-xl bg-white/5 border border-white/10 text-xs text-left text-[#9CA3AF] hover:border-[#00FF95] hover:text-white transition-all">
                        A) O(n)
                      </button>
                      <button className="p-3 rounded-xl bg-[#00FF95]/20 border border-[#00FF95] text-xs text-left text-[#00FF95] font-bold">
                        B) O(log n) ✓ Correct
                      </button>
                      <button className="p-3 rounded-xl bg-white/5 border border-white/10 text-xs text-left text-[#9CA3AF] hover:border-[#00FF95] hover:text-white transition-all">
                        C) O(n log n)
                      </button>
                      <button className="p-3 rounded-xl bg-white/5 border border-white/10 text-xs text-left text-[#9CA3AF] hover:border-[#00FF95] hover:text-white transition-all">
                        D) O(1)
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
