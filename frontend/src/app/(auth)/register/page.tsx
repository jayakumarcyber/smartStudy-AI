"use client"

import { useState } from "react"
import Link from "next/link"
import { MotionDiv } from "@/components/motion-div"
import { GraduationCap, Eye, EyeOff, Loader2, Sparkles, User, Mail, Lock, Shield, ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { GuestRoute } from "@/components/auth/guest-route"
import { useAuth } from "@/hooks/use-auth"
import { CyberBackground } from "@/components/cyber-background"

export default function RegisterPage() {
  const [form, setForm] = useState<{ email: string; username: string; password: string; fullName: string; role: "student" | "teacher" }>({
    email: "",
    username: "",
    password: "",
    fullName: "",
    role: "student",
  })
  const [showPassword, setShowPassword] = useState(false)
  const [confirmPassword, setConfirmPassword] = useState("")
  const { register, isLoading } = useAuth()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const { toast } = await import("@/hooks/use-toast")
    if (form.password !== confirmPassword) {
      toast({ title: "Passwords don't match", variant: "destructive" })
      return
    }

    const hasUpper = /[A-Z]/.test(form.password)
    const hasLower = /[a-z]/.test(form.password)
    const hasDigit = /[0-9]/.test(form.password)
    const hasSpecial = /[!@#$%^&*()_+\-=\[\]{}|;':",./<>?`~]/.test(form.password)

    if (form.password.length < 8 || !hasUpper || !hasLower || !hasDigit || !hasSpecial) {
      toast({
        title: "Weak password",
        description: "Password must be at least 8 characters long and contain uppercase, lowercase, a number, and a special character (!@#$%^&*).",
        variant: "destructive",
      })
      return
    }

    await register(form)
  }

  return (
    <GuestRoute>
      <div className="relative min-h-screen flex items-center justify-center p-4 bg-[#07090e] overflow-hidden py-12">
        <CyberBackground />

        <MotionDiv
          initial={{ opacity: 0, y: 20, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="relative z-10 w-full max-w-md"
        >
          {/* Logo Header */}
          <div className="flex flex-col items-center mb-6 space-y-2">
            <Link href="/" className="group flex items-center gap-3">
              <div className="p-3 rounded-2xl bg-gradient-to-tr from-cyan-500 via-blue-600 to-purple-600 text-white shadow-[0_0_25px_rgba(6,182,212,0.4)] group-hover:scale-105 transition-transform duration-300">
                <GraduationCap className="h-8 w-8" />
              </div>
              <span className="font-extrabold text-3xl tracking-tight cyber-gradient-text">
                SmartStudy AI
              </span>
            </Link>
            <p className="text-xs text-slate-400 font-medium flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-purple-400" />
              Empowering Students with Autonomous AI Intelligence
            </p>
          </div>

          {/* Glass Card */}
          <div className="glass-card rounded-[24px] p-8 border border-slate-800/80 shadow-[0_20px_50px_rgba(0,0,0,0.5)] space-y-5 backdrop-blur-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 rounded-full blur-2xl pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-32 h-32 bg-cyan-500/10 rounded-full blur-2xl pointer-events-none" />

            <div className="text-center space-y-1">
              <h1 className="text-2xl font-extrabold tracking-tight text-white">
                Create Student Account
              </h1>
              <p className="text-xs text-slate-400">
                Unlock instant Ollama AI study guides, quizzes, and chat
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="fullName" className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                  <User className="h-3.5 w-3.5 text-cyan-400" /> Full Name
                </Label>
                <Input
                  id="fullName"
                  placeholder="John Doe"
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  required
                  className="bg-slate-950/60 border-slate-800 text-slate-100 placeholder:text-slate-600 focus:border-cyan-500/50 focus:ring-cyan-500/20 h-10 text-xs rounded-xl"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="email" className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                    <Mail className="h-3.5 w-3.5 text-blue-400" /> Email
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="student@univ.edu"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    required
                    className="bg-slate-950/60 border-slate-800 text-slate-100 placeholder:text-slate-600 focus:border-blue-500/50 focus:ring-blue-500/20 h-10 text-xs rounded-xl"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="username" className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                    <User className="h-3.5 w-3.5 text-purple-400" /> Username
                  </Label>
                  <Input
                    id="username"
                    placeholder="johndoe"
                    value={form.username}
                    onChange={(e) => setForm({ ...form, username: e.target.value })}
                    required
                    className="bg-slate-950/60 border-slate-800 text-slate-100 placeholder:text-slate-600 focus:border-purple-500/50 focus:ring-purple-500/20 h-10 text-xs rounded-xl"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="role" className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                  <Shield className="h-3.5 w-3.5 text-indigo-400" /> Account Role
                </Label>
                <Select value={form.role} onValueChange={(v: "student" | "teacher") => setForm({ ...form, role: v })}>
                  <SelectTrigger className="bg-slate-950/60 border-slate-800 text-slate-100 h-10 text-xs rounded-xl">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="student">🎓 College / University Student</SelectItem>
                    <SelectItem value="teacher">👨‍🏫 Academic Educator / Professor</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="password" className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                  <Lock className="h-3.5 w-3.5 text-cyan-400" /> Password
                </Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    required
                    minLength={8}
                    className="bg-slate-950/60 border-slate-800 text-slate-100 placeholder:text-slate-600 focus:border-cyan-500/50 focus:ring-cyan-500/20 h-10 text-xs rounded-xl pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                <p className="text-[10px] text-slate-500">
                  Must be 8+ chars with uppercase, lowercase, number & special char (!@#$).
                </p>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="confirmPassword" className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                  <Lock className="h-3.5 w-3.5 text-purple-400" /> Confirm Password
                </Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  minLength={8}
                  className="bg-slate-950/60 border-slate-800 text-slate-100 placeholder:text-slate-600 focus:border-purple-500/50 focus:ring-purple-500/20 h-10 text-xs rounded-xl"
                />
              </div>

              <Button
                type="submit"
                disabled={isLoading}
                className="w-full h-11 rounded-xl text-xs font-bold cyber-gradient-bg text-white shadow-[0_0_25px_rgba(6,182,212,0.35)] hover:shadow-[0_0_35px_rgba(6,182,212,0.5)] hover:scale-[1.01] transition-all duration-300 border border-cyan-400/30"
              >
                {isLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                ) : (
                  <>
                    Complete Registration <ArrowRight className="h-4 w-4 ml-2" />
                  </>
                )}
              </Button>
            </form>

            <div className="pt-2 text-center text-xs text-slate-400 border-t border-slate-800/80">
              Already have an account?{" "}
              <Link href="/login" className="cyber-gradient-text font-bold hover:underline">
                Sign in
              </Link>
            </div>
          </div>
        </MotionDiv>
      </div>
    </GuestRoute>
  )
}
