"use client";

import { useEffect, useRef } from "react";
import { motion } from "framer-motion";

export function BackgroundAtmosphere() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    window.addEventListener("resize", handleResize);

    // Create 45 glowing particles
    const particleCount = 45;
    const particles = Array.from({ length: particleCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: Math.random() * 1.8 + 0.5,
      color: Math.random() > 0.4 ? "rgba(0, 255, 149, " : "rgba(54, 255, 200, ",
      alpha: Math.random() * 0.5 + 0.2,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      pulse: Math.random() * Math.PI * 2,
    }));

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.pulse += 0.02;

        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;
        if (p.y < 0) p.y = height;
        if (p.y > height) p.y = 0;

        const currentAlpha = p.alpha + Math.sin(p.pulse) * 0.15;
        const alphaClamped = Math.max(0.05, Math.min(0.8, currentAlpha));

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `${p.color}${alphaClamped})`;
        ctx.shadowBlur = 12;
        ctx.shadowColor = "#00FF95";
        ctx.fill();
        ctx.shadowBlur = 0;
      });

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener("resize", handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden bg-[#050608]">
      {/* Animated Noise Texture */}
      <div className="absolute inset-0 bg-noise opacity-40 z-[1]" />

      {/* Radial Gradient Base */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#081a14] via-[#050608] to-[#050608] opacity-80" />

      {/* Moving Blurred Blobs - Deep Emerald (#00FF95) & Secondary Glow (#36FFC8) */}
      <motion.div
        animate={{
          x: [0, 80, -40, 0],
          y: [0, -60, 50, 0],
          scale: [1, 1.25, 0.9, 1],
        }}
        transition={{
          duration: 18,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="absolute top-[-10%] left-[15%] w-[500px] h-[500px] rounded-full bg-[#00FF95]/[0.07] blur-[140px]"
      />

      <motion.div
        animate={{
          x: [0, -90, 60, 0],
          y: [0, 80, -40, 0],
          scale: [1, 0.85, 1.2, 1],
        }}
        transition={{
          duration: 22,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="absolute top-[40%] right-[10%] w-[600px] h-[600px] rounded-full bg-[#36FFC8]/[0.06] blur-[160px]"
      />

      <motion.div
        animate={{
          x: [0, 50, -60, 0],
          y: [0, 70, -80, 0],
          scale: [1, 1.15, 0.95, 1],
        }}
        transition={{
          duration: 25,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="absolute bottom-[10%] left-[20%] w-[550px] h-[550px] rounded-full bg-[#00F0FF]/[0.05] blur-[150px]"
      />

      {/* Particle Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 z-[2] opacity-75" />

      {/* Subtle Vignette Layer */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(5,6,8,0.7)_100%)] pointer-events-none z-[3]" />
    </div>
  );
}
