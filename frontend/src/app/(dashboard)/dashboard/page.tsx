"use client"

import { useQuery } from "@tanstack/react-query"
import { MotionDiv } from "@/components/motion-div"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Progress } from "@/components/ui/progress"
import {
  FileText,
  Brain,
  Layers,
  Clock,
  Zap,
  Award,
  Target,
  Sparkles,
  MessageSquare,
  Upload,
  Network,
  Video,
  Globe,
  Flame,
  ChevronRight,
  Activity,
  Cpu,
} from "lucide-react"
import apiClient from "@/lib/api-client"

const stats = [
  { key: "totalNotes", label: "Indexed Notes", icon: FileText },
  { key: "totalQuizzes", label: "Quizzes Completed", icon: Brain },
  { key: "totalFlashcards", label: "Flashcard Decks", icon: Layers },
  { key: "studyTimeMinutes", label: "Study Minutes", icon: Clock },
]

export default function DashboardPage() {
  const { data: analytics, isLoading: analyticsLoading } = useQuery({
    queryKey: ["analytics"],
    queryFn: async () => {
      const res = await apiClient.get("/api/v1/analytics/dashboard")
      return res.data
    },
  })

  const { data: personalized, isLoading: personalLoading } = useQuery({
    queryKey: ["personalized-dashboard"],
    queryFn: async () => {
      const res = await apiClient.get("/api/v1/personalized-dashboard")
      return res.data
    },
  })

  const { data: gamification, isLoading: gameloading } = useQuery({
    queryKey: ["gamification-stats"],
    queryFn: async () => {
      const res = await apiClient.get("/api/v1/gamification/stats")
      return res.data
    },
  })

  const isLoading = analyticsLoading || personalLoading || gameloading
  const insights = personalized?.insights
  const statsData = personalized?.stats || gamification

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12">
      {/* Hero Command Console Banner - Green Aurora Theme */}
      <MotionDiv
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="glass-card-green rounded-[28px] p-8 md:p-10 relative overflow-hidden border border-[#00FFB2]/30 shadow-[0_20px_50px_rgba(0,255,178,0.15)]"
      >
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-[#00FFB2]/15 rounded-full blur-[110px] pointer-events-none" />
        <div className="absolute -bottom-24 left-1/3 w-96 h-96 bg-[#35FFD0]/10 rounded-full blur-[110px] pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#00FFB2]/15 border border-[#00FFB2]/35 text-[#00FFB2] text-xs font-mono font-bold tracking-wider uppercase">
              <Cpu className="h-4 w-4 text-[#00FFB2] animate-pulse" /> AI Command Console
            </div>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-space font-extrabold tracking-tight text-[#F7F8FA] leading-tight">
              {insights?.greeting || "Welcome to SmartStudy AI"}
            </h1>
            <p className="text-sm md:text-base text-[#9CA3AF] italic font-light leading-relaxed font-jakarta">
              &quot;{insights?.daily_quote || "Every study session brings you one step closer to academic mastery."}&quot;
            </p>
          </div>

          {/* AI Telemetry Radar Widget */}
          <div className="flex flex-col sm:flex-row items-center gap-4 bg-black/60 p-4 rounded-2xl border border-[#00FFB2]/30 backdrop-blur-xl">
            <div className="relative flex items-center justify-center">
              <div className="w-16 h-16 rounded-full border-2 border-dashed border-[#00FFB2]/50 animate-spinSlow" />
              <div className="absolute inset-0 flex items-center justify-center">
                <Brain className="h-7 w-7 text-[#00FFB2] animate-pulse" />
              </div>
            </div>
            <div className="space-y-1 text-center sm:text-left font-mono">
              <p className="text-xs font-bold text-[#F7F8FA] uppercase tracking-wider">Multi-LLM Engine Ready</p>
              <p className="text-[11px] text-[#9CA3AF]">RAG Context Active • Vector Vault</p>
              <Link href="/dashboard/notes">
                <Button size="sm" className="h-8 text-xs font-bold btn-primary-green mt-1">
                  <Upload className="h-3.5 w-3.5 mr-1" /> Upload Notes
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </MotionDiv>

      {/* Streak & Gamification Strip */}
      {statsData && (
        <div className="grid gap-5 md:grid-cols-3">
          <MotionDiv
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="glass-card rounded-[22px] p-6 border border-[#00FFB2]/20 flex items-center gap-4 hover:border-[#00FFB2]/40"
          >
            <div className="p-4 rounded-2xl bg-[#00D084]/15 text-[#00D084] border border-[#00D084]/30 shadow-[0_0_20px_rgba(0,208,132,0.25)]">
              <Flame className="h-7 w-7 animate-bounce" />
            </div>
            <div>
              <p className="text-xs text-[#9CA3AF] font-bold uppercase tracking-wider">Active Daily Streak</p>
              <p className="text-3xl font-space font-extrabold text-[#F7F8FA]">{statsData.streak_days ?? 3} Days 🔥</p>
              <p className="text-[11px] text-[#00D084] font-semibold">Continuous study momentum</p>
            </div>
          </MotionDiv>

          <MotionDiv
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.15 }}
            className="glass-card rounded-[22px] p-6 border border-[#35FFD0]/20 flex items-center gap-4 hover:border-[#35FFD0]/40"
          >
            <div className="p-4 rounded-2xl bg-[#35FFD0]/15 text-[#35FFD0] border border-[#35FFD0]/30 shadow-[0_0_20px_rgba(53,255,208,0.25)]">
              <Zap className="h-7 w-7" />
            </div>
            <div>
              <p className="text-xs text-[#9CA3AF] font-bold uppercase tracking-wider">XP & Rank Status</p>
              <p className="text-3xl font-space font-extrabold text-[#F7F8FA]">{statsData.xp ?? 450} XP</p>
              <p className="text-[11px] text-[#35FFD0] font-semibold">Level {statsData.level ?? 2} Scholar</p>
            </div>
          </MotionDiv>

          <MotionDiv
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
            className="glass-card rounded-[22px] p-6 border border-[#00FFB2]/20 flex flex-col justify-center space-y-3"
          >
            <div className="flex justify-between items-center text-xs">
              <span className="text-[#F7F8FA] font-bold flex items-center gap-1.5 font-space">
                <Award className="h-4 w-4 text-[#00FFB2]" /> Mastery Target Progress
              </span>
              <span className="font-extrabold text-[#00FFB2] font-mono">72%</span>
            </div>
            <Progress value={72} className="h-2.5 bg-black/60" />
          </MotionDiv>
        </div>
      )}

      {/* Cyber Telemetry Stats Grid */}
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, index) => {
          const Icon = stat.icon
          const val = analytics?.[stat.key] ?? 0

          return (
            <MotionDiv
              key={stat.key}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.2 + index * 0.05 }}
              className="glass-card rounded-[22px] p-6 border border-[#00FFB2]/20 hover:border-[#00FFB2]/40 relative overflow-hidden"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#9CA3AF] uppercase tracking-wider font-mono">{stat.label}</span>
                <div className="p-3 rounded-2xl bg-[#00FFB2]/10 border border-[#00FFB2]/30 text-[#00FFB2]">
                  <Icon className="h-5 w-5" />
                </div>
              </div>

              <div className="mt-4">
                {isLoading ? (
                  <Skeleton className="h-10 w-24 bg-white/10" />
                ) : (
                  <span className="text-4xl font-space font-extrabold text-[#F7F8FA] tracking-tight">
                    {val}
                  </span>
                )}
              </div>
            </MotionDiv>
          )
        })}
      </div>

      {/* Recommended Launchpads */}
      <div className="space-y-4">
        <h2 className="text-xl font-space font-extrabold text-[#F7F8FA] flex items-center gap-2">
          <Target className="h-5 w-5 text-[#00FFB2]" /> Autonomous AI Workflows
        </h2>

        <div className="grid gap-5 md:grid-cols-3">
          <Link href="/dashboard/chat">
            <div className="glass-card rounded-[22px] p-6 border border-[#00FFB2]/20 hover:border-[#00FFB2]/50 group space-y-3">
              <div className="flex items-center justify-between">
                <div className="p-3.5 rounded-2xl bg-[#00FFB2]/10 text-[#00FFB2] border border-[#00FFB2]/30">
                  <MessageSquare className="h-6 w-6" />
                </div>
                <ChevronRight className="h-5 w-5 text-[#9CA3AF] group-hover:text-[#00FFB2] group-hover:translate-x-1.5 transition-all" />
              </div>
              <h3 className="font-space font-bold text-[#F7F8FA] text-lg">Targeted RAG AI Chat</h3>
              <p className="text-xs text-[#9CA3AF] leading-relaxed font-light">Ask questions directly from your uploaded lecture notes & textbooks.</p>
            </div>
          </Link>

          <Link href="/dashboard/summary">
            <div className="glass-card rounded-[22px] p-6 border border-[#00FFB2]/20 hover:border-[#00FFB2]/50 group space-y-3">
              <div className="flex items-center justify-between">
                <div className="p-3.5 rounded-2xl bg-[#35FFD0]/10 text-[#35FFD0] border border-[#35FFD0]/30">
                  <FileText className="h-6 w-6" />
                </div>
                <ChevronRight className="h-5 w-5 text-[#9CA3AF] group-hover:text-[#35FFD0] group-hover:translate-x-1.5 transition-all" />
              </div>
              <h3 className="font-space font-bold text-[#F7F8FA] text-lg">AI Summarizer Hub</h3>
              <p className="text-xs text-[#9CA3AF] leading-relaxed font-light">Generate structured summaries and core takeaways from documents.</p>
            </div>
          </Link>

          <Link href="/dashboard/quiz">
            <div className="glass-card rounded-[22px] p-6 border border-[#00FFB2]/20 hover:border-[#00FFB2]/50 group space-y-3">
              <div className="flex items-center justify-between">
                <div className="p-3.5 rounded-2xl bg-[#00D084]/10 text-[#00D084] border border-[#00D084]/30">
                  <Brain className="h-6 w-6" />
                </div>
                <ChevronRight className="h-5 w-5 text-[#9CA3AF] group-hover:text-[#00D084] group-hover:translate-x-1.5 transition-all" />
              </div>
              <h3 className="font-space font-bold text-[#F7F8FA] text-lg">Interactive Quiz Arena</h3>
              <p className="text-xs text-[#9CA3AF] leading-relaxed font-light">Test recall with adaptive quizzes, timers, and step-by-step solutions.</p>
            </div>
          </Link>
        </div>
      </div>

      {/* Activity Logs & Launchpads */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="glass-card rounded-[22px] p-6 border border-[#00FFB2]/20 space-y-4">
          <h3 className="font-space font-bold text-[#F7F8FA] flex items-center gap-2 text-base">
            <Activity className="h-5 w-5 text-[#00FFB2]" /> Recent Study Activity
          </h3>
          {isLoading ? (
            <div className="space-y-2">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-9 w-full bg-white/10" />)}</div>
          ) : (
            <div className="space-y-3">
              {(personalized?.recent_activity ?? analytics?.recentActivity ?? [])?.length ? (
                (personalized?.recent_activity ?? analytics?.recentActivity ?? []).slice(0, 4).map((activity: any, i: number) => (
                  <div key={activity.id || i} className="flex items-center justify-between p-3.5 rounded-xl bg-black/40 border border-white/10 text-xs">
                    <span className="font-medium text-[#F7F8FA] flex items-center gap-2">
                      <Sparkles className="h-3.5 w-3.5 text-[#00FFB2]" />
                      {activity.description || activity.title || activity.type || "Study activity"}
                    </span>
                    <span className="text-[#9CA3AF] text-[11px] font-mono">
                      {activity.createdAt || activity.date ? new Date(activity.createdAt || activity.date).toLocaleDateString() : "Today"}
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-xs text-[#9CA3AF] py-6 text-center font-light">No recent activity logged yet. Upload notes to start!</p>
              )}
            </div>
          )}
        </div>

        <div className="glass-card rounded-[22px] p-6 border border-[#00FFB2]/20 space-y-4">
          <h3 className="font-space font-bold text-[#F7F8FA] flex items-center gap-2 text-base">
            <Zap className="h-5 w-5 text-[#35FFD0]" /> Quick Launch Studio Tiles
          </h3>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <Link href="/dashboard/mind-map">
              <Button variant="outline" className="w-full h-12 justify-start font-bold btn-glass-green rounded-xl">
                <Network className="h-4 w-4 mr-2 text-[#00FFB2]" /> Visual Mind Map
              </Button>
            </Link>
            <Link href="/dashboard/flashcards">
              <Button variant="outline" className="w-full h-12 justify-start font-bold btn-glass-green rounded-xl">
                <Layers className="h-4 w-4 mr-2 text-[#35FFD0]" /> 3D Flashcards
              </Button>
            </Link>
            <Link href="/dashboard/translation">
              <Button variant="outline" className="w-full h-12 justify-start font-bold btn-glass-green rounded-xl">
                <Globe className="h-4 w-4 mr-2 text-[#00D084]" /> Translation
              </Button>
            </Link>
            <Link href="/dashboard/video">
              <Button variant="outline" className="w-full h-12 justify-start font-bold btn-glass-green rounded-xl">
                <Video className="h-4 w-4 mr-2 text-[#00FFB2]" /> Video Studio
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
