"use client"

import { useEffect, useRef } from "react"
import { BookOpen, Brain, GraduationCap, Code, ShieldCheck, Sparkles } from "lucide-react"

export function CyberBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const mouseRef = useRef({ x: 0, y: 0, targetX: 0, targetY: 0 })

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    let animationFrameId: number
    let width = (canvas.width = window.innerWidth)
    let height = (canvas.height = window.innerHeight)

    const handleResize = () => {
      if (!canvas) return
      width = canvas.width = window.innerWidth
      height = canvas.height = window.innerHeight
    }

    const handleMouseMove = (e: MouseEvent) => {
      mouseRef.current.targetX = (e.clientX / window.innerWidth - 0.5) * 30
      mouseRef.current.targetY = (e.clientY / window.innerHeight - 0.5) * 30
    }

    window.addEventListener("resize", handleResize)
    window.addEventListener("mousemove", handleMouseMove)

    // Particle nodes
    const particleCount = Math.min(45, Math.floor(width / 30))
    const particles = Array.from({ length: particleCount }).map(() => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      radius: Math.random() * 2 + 1,
      alpha: Math.random() * 0.5 + 0.2,
      color: Math.random() > 0.5 ? "rgba(6, 182, 212, " : "rgba(139, 92, 246, ",
    }))

    const render = () => {
      ctx.clearRect(0, 0, width, height)

      // Smooth mouse parallax interpolation
      mouseRef.current.x += (mouseRef.current.targetX - mouseRef.current.x) * 0.05
      mouseRef.current.y += (mouseRef.current.targetY - mouseRef.current.y) * 0.05

      // Draw particle connections
      for (let i = 0; i < particles.length; i++) {
        const p1 = particles[i]
        if (!p1) continue
        p1.x += p1.vx
        p1.y += p1.vy

        if (p1.x < 0) p1.x = width
        if (p1.x > width) p1.x = 0
        if (p1.y < 0) p1.y = height
        if (p1.y > height) p1.y = 0

        // Draw particle dot
        ctx.beginPath()
        ctx.arc(p1.x + mouseRef.current.x * 0.2, p1.y + mouseRef.current.y * 0.2, p1.radius, 0, Math.PI * 2)
        ctx.fillStyle = `${p1.color}${p1.alpha})`
        ctx.shadowBlur = 8
        ctx.shadowColor = p1.color === "rgba(6, 182, 212, " ? "#06b6d4" : "#8b5cf6"
        ctx.fill()

        // Draw lines between near particles
        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j]
          if (!p2) continue
          const dx = p1.x - p2.x
          const dy = p1.y - p2.y
          const dist = Math.sqrt(dx * dx + dy * dy)

          if (dist < 120) {
            ctx.beginPath()
            ctx.moveTo(p1.x + mouseRef.current.x * 0.2, p1.y + mouseRef.current.y * 0.2)
            ctx.lineTo(p2.x + mouseRef.current.x * 0.2, p2.y + mouseRef.current.y * 0.2)
            const lineAlpha = (1 - dist / 120) * 0.15
            ctx.strokeStyle = `rgba(99, 102, 241, ${lineAlpha})`
            ctx.lineWidth = 0.8
            ctx.stroke()
          }
        }
      }

      animationFrameId = requestAnimationFrame(render)
    }

    render()

    return () => {
      window.removeEventListener("resize", handleResize)
      window.removeEventListener("mousemove", handleMouseMove)
      cancelAnimationFrame(animationFrameId)
    }
  }, [])

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden select-none">
      {/* Aurora Ambient Blurs */}
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-cyan-500/15 rounded-full blur-[120px] animate-blob" />
      <div className="absolute top-1/3 -right-40 w-[30rem] h-[30rem] bg-purple-600/15 rounded-full blur-[140px] animate-blob [animation-delay:3s]" />
      <div className="absolute -bottom-40 left-1/3 w-[28rem] h-[28rem] bg-blue-600/15 rounded-full blur-[130px] animate-blob [animation-delay:6s]" />

      {/* Cyber Digital Grid Overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />

      {/* Particle Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 block w-full h-full opacity-70" />

      {/* Floating Cyber Study Icons */}
      <div className="absolute inset-0 overflow-hidden opacity-25">
        <div className="absolute top-[15%] left-[10%] animate-float text-cyan-400">
          <Brain className="h-8 w-8 filter drop-shadow-[0_0_10px_rgba(6,182,212,0.5)]" />
        </div>
        <div className="absolute top-[25%] right-[15%] animate-float [animation-delay:2s] text-purple-400">
          <Sparkles className="h-7 w-7 filter drop-shadow-[0_0_10px_rgba(139,92,246,0.5)]" />
        </div>
        <div className="absolute bottom-[30%] left-[8%] animate-float [animation-delay:4s] text-blue-400">
          <BookOpen className="h-8 w-8 filter drop-shadow-[0_0_10px_rgba(59,130,246,0.5)]" />
        </div>
        <div className="absolute bottom-[20%] right-[12%] animate-float [animation-delay:1.5s] text-cyan-400">
          <GraduationCap className="h-9 w-9 filter drop-shadow-[0_0_10px_rgba(6,182,212,0.5)]" />
        </div>
        <div className="absolute top-[60%] left-[45%] animate-float [animation-delay:3.5s] text-indigo-400">
          <Code className="h-7 w-7 filter drop-shadow-[0_0_10px_rgba(99,102,241,0.5)]" />
        </div>
        <div className="absolute top-[40%] right-[35%] animate-float [animation-delay:5s] text-pink-400">
          <ShieldCheck className="h-7 w-7 filter drop-shadow-[0_0_10px_rgba(236,72,153,0.5)]" />
        </div>
      </div>
    </div>
  )
}
