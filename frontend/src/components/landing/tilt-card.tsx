"use client";

import React, { useRef, useState } from "react";
import { motion, useSpring } from "framer-motion";

interface TiltCardProps {
  children: React.ReactNode;
  className?: string;
  glowColor?: "emerald" | "cyan" | "purple";
}

export function TiltCard({
  children,
  className = "",
  glowColor = "emerald",
}: TiltCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [rotateX, setRotateX] = useState(0);
  const [rotateY, setRotateY] = useState(0);
  const [lightPos, setLightPos] = useState({ x: 50, y: 50 });

  const springX = useSpring(rotateX, { stiffness: 300, damping: 25 });
  const springY = useSpring(rotateY, { stiffness: 300, damping: 25 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;

    const width = rect.width;
    const height = rect.height;

    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    const rX = ((mouseY - height / 2) / height) * -12;
    const rY = ((mouseX - width / 2) / width) * 12;

    setRotateX(rX);
    setRotateY(rY);
    setLightPos({
      x: (mouseX / width) * 100,
      y: (mouseY / height) * 100,
    });
  };

  const handleMouseLeave = () => {
    setRotateX(0);
    setRotateY(0);
  };

  const getGlowBorder = () => {
    switch (glowColor) {
      case "cyan":
        return "hover:border-[#00F0FF]/40 hover:shadow-[0_20px_50px_rgba(0,240,255,0.15)]";
      case "purple":
        return "hover:border-[#7B5CFF]/40 hover:shadow-[0_20px_50px_rgba(123,92,255,0.2)]";
      case "emerald":
      default:
        return "hover:border-[#00FF95]/40 hover:shadow-[0_20px_50px_rgba(0,255,149,0.15)]";
    }
  };

  return (
    <motion.div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        rotateX: springX,
        rotateY: springY,
        transformStyle: "preserve-3d",
      }}
      className={`relative rounded-[24px] glass-card p-6 md:p-8 transition-all duration-300 group overflow-hidden ${getGlowBorder()} ${className}`}
    >
      {/* Light Reflection Effect */}
      <div
        className="absolute inset-0 opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity duration-300"
        style={{
          background: `radial-gradient(circle at ${lightPos.x}% ${lightPos.y}%, rgba(255, 255, 255, 0.08) 0%, transparent 60%)`,
        }}
      />

      {/* Internal Content Container */}
      <div style={{ transform: "translateZ(20px)" }} className="relative z-10">
        {children}
      </div>
    </motion.div>
  );
}
