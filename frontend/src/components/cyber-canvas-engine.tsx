"use client"

import { useEffect, useRef } from "react"
import { usePathname } from "next/navigation"
import { BookOpen, Brain, GraduationCap, Sparkles, Network, Zap } from "lucide-react"

export function CyberCanvasEngine() {
  const pathname = usePathname()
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
      mouseRef.current.targetX = (e.clientX / window.innerWidth - 0.5) * 40
      mouseRef.current.targetY = (e.clientY / window.innerHeight - 0.5) * 40
    }

    window.addEventListener("resize", handleResize)
    window.addEventListener("mousemove", handleMouseMove)

    // Green Aurora Palette
    const colors = [
      "rgba(0, 255, 178, ",
      "rgba(0, 208, 132, ",
      "rgba(53, 255, 208, ",
      "rgba(0, 230, 118, ",
    ]

    const particleCount = Math.min(50, Math.floor(width / 30))
    const particles = Array.from({ length: particleCount }).map(() => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      radius: Math.random() * 2.2 + 1,
      alpha: Math.random() * 0.55 + 0.2,
      color: colors[Math.floor(Math.random() * colors.length)],
    }))

    const render = () => {
      ctx.clearRect(0, 0, width, height)

      // Smooth mouse parallax
      mouseRef.current.x += (mouseRef.current.targetX - mouseRef.current.x) * 0.05
      mouseRef.current.y += (mouseRef.current.targetY - mouseRef.current.y) * 0.05

      // Draw particle nodes & connecting links
      for (let i = 0; i < particles.length; i++) {
        const p1 = particles[i]
        if (!p1) continue
        p1.x += p1.vx
        p1.y += p1.vy

        if (p1.x < 0) p1.x = width
        if (p1.x > width) p1.x = 0
        if (p1.y < 0) p1.y = height
        if (p1.y > height) p1.y = 0

        const px = p1.x + mouseRef.current.x * 0.2
        const py = p1.y + mouseRef.current.y * 0.2

        ctx.beginPath()
        ctx.arc(px, py, p1.radius, 0, Math.PI * 2)
        ctx.fillStyle = `${p1.color}${p1.alpha})`
        ctx.shadowBlur = 12
        ctx.shadowColor = "#00FFB2"
        ctx.fill()

        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j]
          if (!p2) continue
          const dx = p1.x - p2.x
          const dy = p1.y - p2.y
          const dist = Math.sqrt(dx * dx + dy * dy)

          if (dist < 125) {
            ctx.beginPath()
            ctx.moveTo(px, py)
            ctx.lineTo(p2.x + mouseRef.current.x * 0.2, p2.y + mouseRef.current.y * 0.2)
            const lineAlpha = (1 - dist / 125) * 0.16
            ctx.strokeStyle = `rgba(0, 255, 178, ${lineAlpha})`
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
  }, [pathname])

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden select-none">
      {/* Dynamic Aurora Green Ambient Glow Orbs */}
      <div className="absolute -top-40 -left-40 w-[36rem] h-[36rem] bg-[#00FFB2]/[0.07] rounded-full blur-[150px] animate-pulse" />
      <div className="absolute top-1/3 -right-40 w-[40rem] h-[40rem] bg-[#00D084]/[0.06] rounded-full blur-[170px] animate-pulse [animation-delay:3s]" />
      <div className="absolute -bottom-40 left-1/3 w-[34rem] h-[34rem] bg-[#35FFD0]/[0.05] rounded-full blur-[160px] animate-pulse [animation-delay:6s]" />

      {/* Cyber Digital Grid Overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#00ffb206_1px,transparent_1px),linear-gradient(to_bottom,#00ffb206_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />

      {/* Particle Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 block w-full h-full opacity-85" />

      {/* Floating Cyber Study Runes */}
      <div className="absolute inset-0 overflow-hidden opacity-20">
        <div className="absolute top-[12%] left-[8%] animate-bounce text-[#00FFB2]">
          <Brain className="h-9 w-9 filter drop-shadow-[0_0_12px_rgba(0,255,178,0.6)]" />
        </div>
        <div className="absolute top-[22%] right-[12%] animate-pulse text-[#35FFD0]">
          <Sparkles className="h-8 w-8 filter drop-shadow-[0_0_12px_rgba(53,255,208,0.6)]" />
        </div>
        <div className="absolute bottom-[28%] left-[6%] animate-bounce text-[#00D084]">
          <BookOpen className="h-9 w-9 filter drop-shadow-[0_0_12px_rgba(0,208,132,0.6)]" />
        </div>
        <div className="absolute bottom-[18%] right-[10%] animate-pulse text-[#00E676]">
          <GraduationCap className="h-10 w-10 filter drop-shadow-[0_0_12px_rgba(0,230,118,0.6)]" />
        </div>
        <div className="absolute top-[55%] left-[48%] animate-bounce text-[#00FFB2]">
          <Network className="h-8 w-8 filter drop-shadow-[0_0_12px_rgba(0,255,178,0.6)]" />
        </div>
      </div>
    </div>
  )
}
