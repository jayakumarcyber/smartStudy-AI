"use client"

import { useState } from "react"
import Link from "next/link"
import { MotionDiv } from "@/components/motion-div"
import { GraduationCap, Eye, EyeOff, Loader2, Sparkles, Lock, Mail, ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { GuestRoute } from "@/components/auth/guest-route"
import { useAuth } from "@/hooks/use-auth"
import { CyberBackground } from "@/components/cyber-background"

export default function LoginPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const { login, isLoading } = useAuth()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    await login({ email, password })
  }

  return (
    <GuestRoute>
      <div className="relative min-h-screen flex items-center justify-center p-4 bg-[#07090e] overflow-hidden">
        <CyberBackground />

        <MotionDiv
          initial={{ opacity: 0, y: 20, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="relative z-10 w-full max-w-md"
        >
          {/* Logo Header */}
          <div className="flex flex-col items-center mb-8 space-y-2">
            <Link href="/" className="group flex items-center gap-3">
              <div className="p-3 rounded-2xl bg-gradient-to-tr from-cyan-500 via-blue-600 to-purple-600 text-white shadow-[0_0_25px_rgba(6,182,212,0.4)] group-hover:scale-105 transition-transform duration-300">
                <GraduationCap className="h-8 w-8" />
              </div>
              <span className="font-extrabold text-3xl tracking-tight cyber-gradient-text">
                SmartStudy AI
              </span>
            </Link>
            <p className="text-xs text-slate-400 font-medium flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-cyan-400" />
              Next-Gen Autonomous AI Learning Platform
            </p>
          </div>

          {/* Glass Card */}
          <div className="glass-card rounded-[24px] p-8 border border-slate-800/80 shadow-[0_20px_50px_rgba(0,0,0,0.5)] space-y-6 backdrop-blur-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/10 rounded-full blur-2xl pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-32 h-32 bg-purple-500/10 rounded-full blur-2xl pointer-events-none" />

            <div className="text-center space-y-1">
              <h1 className="text-2xl font-extrabold tracking-tight text-white">
                Welcome Back
              </h1>
              <p className="text-xs text-slate-400">
                Sign in to resume your Ollama AI study workflows
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5 text-cyan-400" /> Email Address
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="student@university.edu"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="bg-slate-950/60 border-slate-800 text-slate-100 placeholder:text-slate-600 focus:border-cyan-500/50 focus:ring-cyan-500/20 h-11 text-sm rounded-xl"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password" className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                    <Lock className="h-3.5 w-3.5 text-purple-400" /> Password
                  </Label>
                  <Link href="/forgot-password" className="text-xs text-cyan-400 hover:text-cyan-300 transition-colors">
                    Forgot password?
                  </Link>
                </div>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="bg-slate-950/60 border-slate-800 text-slate-100 placeholder:text-slate-600 focus:border-purple-500/50 focus:ring-purple-500/20 h-11 text-sm rounded-xl pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <Button
                type="submit"
                disabled={isLoading}
                className="w-full h-12 rounded-xl text-sm font-bold cyber-gradient-bg text-white shadow-[0_0_25px_rgba(6,182,212,0.35)] hover:shadow-[0_0_35px_rgba(6,182,212,0.5)] hover:scale-[1.01] transition-all duration-300 border border-cyan-400/30"
              >
                {isLoading ? (
                  <Loader2 className="h-5 w-5 animate-spin mr-2" />
                ) : (
                  <>
                    Sign In to Portal <ArrowRight className="h-4 w-4 ml-2" />
                  </>
                )}
              </Button>
            </form>

            <div className="pt-2 text-center text-xs text-slate-400 border-t border-slate-800/80">
              New to SmartStudy AI?{" "}
              <Link href="/register" className="cyber-gradient-text font-bold hover:underline">
                Create student account
              </Link>
            </div>
          </div>
        </MotionDiv>
      </div>
    </GuestRoute>
  )
}
