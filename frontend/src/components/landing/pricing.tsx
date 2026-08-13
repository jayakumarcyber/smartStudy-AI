"use client";

import { motion } from "framer-motion";
import { Sparkles, Check, Layout, Server, Database, Cpu, ShieldCheck } from "lucide-react";
import { TiltCard } from "./tilt-card";

export function LandingPricing() {
  const techCategories = [
    {
      category: "Frontend",
      desc: "Modern, responsive, and type-safe web application framework.",
      icon: Layout,
      glowColor: "emerald" as const,
      techs: ["Next.js", "React", "Tailwind CSS", "TypeScript"],
    },
    {
      category: "Backend",
      desc: "High-performance Python backend API server.",
      icon: Server,
      glowColor: "cyan" as const,
      techs: ["FastAPI", "Python"],
    },
    {
      category: "Database & Caching",
      desc: "Relational data management and vector embedding storage.",
      icon: Database,
      glowColor: "purple" as const,
      techs: ["PostgreSQL", "pgvector", "Redis"],
    },
    {
      category: "AI & Machine Learning",
      desc: "Multi-LLM routing, embeddings, and context retrieval pipeline.",
      icon: Cpu,
      glowColor: "emerald" as const,
      techs: [
        "OpenAI GPT",
        "Google Gemini",
        "DeepSeek",
        "Llama",
        "LangChain",
        "Sentence Transformers",
        "Retrieval-Augmented Generation (RAG)",
      ],
    },
    {
      category: "Infrastructure & Tools",
      desc: "Document processing, containerization, security, and storage.",
      icon: ShieldCheck,
      glowColor: "cyan" as const,
      techs: ["OCR", "Docker", "JWT Authentication", "AWS S3"],
    },
  ];

  return (
    <section id="tech-stack" className="relative py-28 overflow-hidden">
      {/* Background Radial Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-[radial-gradient(circle_at_center,rgba(123,92,255,0.12)_0%,transparent_70%)] pointer-events-none blur-[120px]" />

      <div className="container max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#7B5CFF]/30 bg-[#7B5CFF]/[0.08]"
          >
            <Sparkles className="h-4 w-4 text-[#7B5CFF]" />
            <span className="text-xs font-mono font-bold tracking-widest text-[#A78BFA] uppercase">
              Engineering Architecture
            </span>
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="font-space font-extrabold text-3xl sm:text-5xl text-[#F7F8FA] tracking-tight leading-tight"
          >
            Technology <span className="text-gradient-purple">Stack</span>
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-base sm:text-lg text-[#9CA3AF] font-light font-jakarta"
          >
            Built with modern frameworks, vector databases, and multi-LLM AI integrations.
          </motion.p>
        </div>

        {/* Tech Stack Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 items-stretch">
          {techCategories.map((item, index) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.category}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="flex"
              >
                <TiltCard glowColor={item.glowColor} className="w-full flex flex-col justify-between space-y-6">
                  <div className="space-y-6">
                    <div className="flex items-center gap-3">
                      <div className="p-3 rounded-2xl bg-white/[0.04] border border-white/10 text-[#00FF95]">
                        <Icon className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="font-space font-bold text-xl text-[#F7F8FA]">
                          {item.category}
                        </h3>
                        <p className="text-xs text-[#9CA3AF] mt-0.5 font-light font-jakarta">
                          {item.desc}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-2.5 pt-4 border-t border-white/[0.08]">
                      {item.techs.map((tech, i) => (
                        <div key={i} className="flex items-center gap-3 text-xs text-[#F7F8FA]">
                          <div className="p-0.5 rounded-full bg-[#00FF95]/20 text-[#00FF95] shrink-0">
                            <Check className="h-3.5 w-3.5" />
                          </div>
                          <span className="font-medium font-mono">{tech}</span>
                        </div>
                      ))}
                    </div>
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

export { LandingPricing as LandingTechStack };
