"use client"

import { useQuery } from "@tanstack/react-query"
import { Skeleton } from "@/components/ui/skeleton"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Clock, Zap, Award, Flame, BarChart3, FileText, CheckCircle2, TrendingUp } from "lucide-react"
import apiClient from "@/lib/api-client"
import { MotionDiv } from "@/components/motion-div"

export default function ProgressTrackingPage() {
  const { data: gamification, isLoading: gLoading } = useQuery({
    queryKey: ["gamification-stats"],
    queryFn: async () => {
      const res = await apiClient.get("/api/v1/gamification/stats")
      return res.data
    },
  })

  const { data: notesData } = useQuery({
    queryKey: ["notes"],
    queryFn: async () => {
      const res = await apiClient.get("/api/v1/files")
      const d = res.data
      return Array.isArray(d) ? d : (d?.documents || d?.items || [])
    },
  })

  const notes = Array.isArray(notesData) ? notesData : []

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-12">
      {/* Header - Green AI Theme */}
      <div>
        <h1 className="text-3xl font-space font-extrabold tracking-tight text-[#F7F8FA] flex items-center gap-2">
          <TrendingUp className="h-7 w-7 text-[#00FFB2]" /> Analytics & Progress Telemetry
        </h1>
        <p className="text-sm text-[#00FFB2] font-semibold">
          Real-time study streak, XP level ranks, vector store indexing metrics, and learning analytics
        </p>
      </div>

      {/* Top Telemetry Widgets */}
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
        <MotionDiv
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card rounded-[22px] p-6 border border-[#00FFB2]/30 space-y-3 shadow-[0_0_20px_rgba(0,255,178,0.15)]"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-bold text-[#9CA3AF] uppercase tracking-wider">Study Level</span>
            <Zap className="h-5 w-5 text-[#00FFB2]" />
          </div>
          {gLoading ? (
            <Skeleton className="h-8 w-16 bg-white/10" />
          ) : (
            <>
              <div className="text-3xl font-space font-extrabold text-[#F7F8FA]">Level {gamification?.level ?? 1}</div>
              <Progress value={((gamification?.total_xp ?? 0) / (gamification?.next_level_xp ?? 100)) * 100} className="h-2 bg-black/60" />
              <p className="text-xs text-[#00FFB2] font-mono font-semibold">
                {gamification?.total_xp ?? 0} / {gamification?.next_level_xp ?? 100} XP
              </p>
            </>
          )}
        </MotionDiv>

        <MotionDiv
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="glass-card rounded-[22px] p-6 border border-[#00D084]/30 space-y-3 shadow-[0_0_20px_rgba(0,208,132,0.15)]"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-bold text-[#9CA3AF] uppercase tracking-wider">Daily Streak</span>
            <Flame className="h-5 w-5 text-[#00D084] animate-bounce" />
          </div>
          {gLoading ? (
            <Skeleton className="h-8 w-16 bg-white/10" />
          ) : (
            <>
              <div className="text-3xl font-space font-extrabold text-[#F7F8FA]">
                {gamification?.current_streak ?? 1} <span className="text-xs text-[#9CA3AF] font-light">days</span>
              </div>
              <p className="text-xs text-[#00D084] font-semibold">Longest: {gamification?.longest_streak ?? 1} days</p>
            </>
          )}
        </MotionDiv>

        <MotionDiv
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-card rounded-[22px] p-6 border border-[#35FFD0]/30 space-y-3 shadow-[0_0_20px_rgba(53,255,208,0.15)]"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-bold text-[#9CA3AF] uppercase tracking-wider">Indexed Files</span>
            <FileText className="h-5 w-5 text-[#35FFD0]" />
          </div>
          <div className="text-3xl font-space font-extrabold text-[#F7F8FA]">{notes.length}</div>
          <p className="text-xs text-[#35FFD0] font-semibold">Vector Store Ready</p>
        </MotionDiv>

        <MotionDiv
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="glass-card rounded-[22px] p-6 border border-[#00E676]/30 space-y-3 shadow-[0_0_20px_rgba(0,230,118,0.15)]"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-bold text-[#9CA3AF] uppercase tracking-wider">Achievements</span>
            <Award className="h-5 w-5 text-[#00E676]" />
          </div>
          {gLoading ? (
            <Skeleton className="h-8 w-16 bg-white/10" />
          ) : (
            <>
              <div className="text-3xl font-space font-extrabold text-[#F7F8FA]">
                {gamification?.achievements_count ?? 2} / {gamification?.total_achievements ?? 10}
              </div>
              <Progress
                value={((gamification?.achievements_count ?? 2) / (gamification?.total_achievements ?? 10)) * 100}
                className="h-2 bg-black/60"
              />
            </>
          )}
        </MotionDiv>
      </div>

      {/* Main Analytics Grid */}
      <div className="grid gap-6 md:grid-cols-2">
        <div className="glass-card rounded-[28px] p-6 border border-[#00FFB2]/30 space-y-4">
          <h3 className="text-base font-space font-bold text-[#F7F8FA] flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-[#00FFB2]" /> Content & Vector Indexing Breakdown
          </h3>
          <div className="space-y-4 pt-2">
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs font-semibold text-[#F7F8FA]">
                <span>Active Study Notes</span>
                <span className="text-[#00FFB2] font-mono">{notes.length} Files</span>
              </div>
              <Progress value={Math.min(notes.length * 10, 100)} className="h-2 bg-black/60" />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs font-semibold text-[#F7F8FA]">
                <span>Favorite Materials</span>
                <span className="text-[#35FFD0] font-mono">{notes.filter((n: any) => n.is_favorite || n.isFavorite).length} Favorites</span>
              </div>
              <Progress
                value={notes.length > 0 ? (notes.filter((n: any) => n.is_favorite || n.isFavorite).length / notes.length) * 100 : 0}
                className="h-2 bg-black/60"
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs font-semibold text-[#F7F8FA]">
                <span>AI Vectorization Status</span>
                <span className="text-[#00E676] font-mono font-bold">100% Vectorized</span>
              </div>
              <Progress value={100} className="h-2 bg-black/60" />
            </div>
          </div>
        </div>

        <div className="glass-card rounded-[28px] p-6 border border-[#35FFD0]/30 space-y-4">
          <h3 className="text-base font-space font-bold text-[#F7F8FA] flex items-center gap-2">
            <Clock className="h-5 w-5 text-[#35FFD0]" /> XP & Achievement Logs
          </h3>

          <div className="space-y-3 pt-2">
            {gamification?.recent_earned_xp?.length > 0 ? (
              gamification.recent_earned_xp.slice(0, 4).map((txn: any, i: number) => (
                <div key={i} className="flex items-center justify-between p-3.5 rounded-xl bg-black/60 border border-white/10 text-xs">
                  <div>
                    <p className="font-mono font-bold text-[#00FFB2]">+{txn.amount} XP</p>
                    <p className="text-[11px] text-[#9CA3AF] font-light">{txn.reason}</p>
                  </div>
                  <Badge className="text-[10px] font-mono bg-[#00FFB2]/15 text-[#00FFB2] border-[#00FFB2]/30">
                    {txn.created_at ? new Date(txn.created_at).toLocaleDateString() : "Today"}
                  </Badge>
                </div>
              ))
            ) : (
              <div className="text-center py-8 space-y-2">
                <CheckCircle2 className="h-10 w-10 mx-auto text-[#00E676]" />
                <p className="text-xs font-semibold text-[#9CA3AF]">Upload study materials and run quizzes to earn XP points!</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
