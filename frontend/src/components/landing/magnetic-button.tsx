"use client";

import React, { useRef, useState } from "react";
import { motion } from "framer-motion";

interface MagneticButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  className?: string;
  variant?: "purple" | "emerald" | "outline";
  href?: string;
}

export function MagneticButton({
  children,
  onClick,
  className = "",
  variant = "purple",
  href,
}: MagneticButtonProps) {
  const buttonRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const { clientX, clientY } = e;
    const rect = buttonRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = clientX - (rect.left + rect.width / 2);
    const y = clientY - (rect.top + rect.height / 2);
    setPosition({ x: x * 0.25, y: y * 0.25 });
  };

  const handleMouseLeave = () => {
    setPosition({ x: 0, y: 0 });
  };

  const getVariantStyle = () => {
    switch (variant) {
      case "purple":
        return "bg-[#7B5CFF] text-white shadow-[0_0_30px_rgba(123,92,255,0.4)] hover:shadow-[0_0_50px_rgba(123,92,255,0.7)] hover:bg-[#6A49FF] border border-white/20";
      case "emerald":
        return "bg-[#00FF95] text-[#050608] font-bold shadow-[0_0_30px_rgba(0,255,149,0.4)] hover:shadow-[0_0_50px_rgba(0,255,149,0.7)] hover:bg-[#36FFC8] border border-black/10";
      case "outline":
        return "bg-white/[0.04] text-[#F7F8FA] border border-white/10 hover:border-[#00FF95]/50 hover:bg-white/[0.08] hover:text-[#00FF95]";
      default:
        return "bg-[#7B5CFF] text-white";
    }
  };

  const Content = (
    <motion.div
      ref={buttonRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      animate={{ x: position.x, y: position.y }}
      transition={{ type: "spring", stiffness: 350, damping: 20 }}
      onClick={onClick}
      className={`relative inline-flex items-center justify-center px-8 py-4 rounded-full text-base font-semibold transition-all duration-300 overflow-hidden cursor-pointer group ${getVariantStyle()} ${className}`}
    >
      {/* Light Sweep Highlight */}
      <span className="absolute inset-0 w-1/2 h-full bg-gradient-to-r from-transparent via-white/30 to-transparent -skew-x-12 -translate-x-full group-hover:animate-light-sweep pointer-events-none" />

      {/* Button Content */}
      <span className="relative z-10 flex items-center gap-2">{children}</span>
    </motion.div>
  );

  if (href) {
    return (
      <a href={href} className="inline-block">
        {Content}
      </a>
    );
  }

  return Content;
}
