"use client"

import { Brain, Sparkles } from "lucide-react"

interface CyberLoaderProps {
  label?: string
  progress?: number
}

export function CyberLoader({ label = "SmartStudy AI is processing...", progress }: CyberLoaderProps) {
  return (
    <div className="flex flex-col items-center justify-center p-8 space-y-4 text-center">
      <div className="relative flex items-center justify-center">
        {/* Pulsating outer neon rings */}
        <div className="absolute w-20 h-20 rounded-full border border-cyan-500/40 animate-ping" />
        <div className="absolute w-16 h-16 rounded-full border border-purple-500/50 animate-pulse" />
        <div className="absolute inset-0 rounded-full bg-gradient-to-r from-cyan-500/20 to-purple-500/20 blur-xl animate-glow" />

        {/* Central brain icon */}
        <div className="relative p-4 rounded-2xl glass-card border border-cyan-500/30 text-cyan-400 shadow-[0_0_20px_rgba(6,182,212,0.3)]">
          <Brain className="h-8 w-8 animate-bounce" />
          <Sparkles className="h-4 w-4 absolute -top-1 -right-1 text-purple-400 animate-pulse" />
        </div>
      </div>

      <div className="space-y-1.5 max-w-xs">
        <p className="text-xs font-bold tracking-wider uppercase cyber-gradient-text">
          {label}
        </p>
        {typeof progress === "number" && (
          <div className="w-48 bg-slate-800/80 rounded-full h-1.5 overflow-hidden border border-slate-700 mx-auto">
            <div
              className="bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-500 h-full transition-all duration-300 rounded-full"
              style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
            />
          </div>
        )}
      </div>
    </div>
  )
}
