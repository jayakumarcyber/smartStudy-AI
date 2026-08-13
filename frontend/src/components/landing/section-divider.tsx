"use client";

import { motion } from "framer-motion";

interface SectionDividerProps {
  variant?: "glow-beam" | "gradient-line";
}

export function SectionDivider({ variant = "glow-beam" }: SectionDividerProps) {
  if (variant === "glow-beam") {
    return (
      <div className="relative w-full py-12 overflow-hidden pointer-events-none flex items-center justify-center">
        {/* Horizontal Line */}
        <div className="w-full h-[1px] bg-gradient-to-r from-transparent via-white/[0.12] to-transparent" />

        {/* Center Moving Glowing Particle Beam */}
        <motion.div
          animate={{
            x: ["-50vw", "50vw"],
            opacity: [0, 1, 0],
          }}
          transition={{
            duration: 5,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute h-[2px] w-64 bg-gradient-to-r from-transparent via-[#00FF95] to-transparent shadow-[0_0_15px_#00FF95]"
        />
      </div>
    );
  }

  return (
    <div className="relative w-full py-8 overflow-hidden pointer-events-none">
      <div className="w-full h-[1px] bg-gradient-to-r from-transparent via-[#00FF95]/30 to-transparent" />
    </div>
  );
}
