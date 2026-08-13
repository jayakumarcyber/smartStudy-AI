"use client"

import { useQuery } from "@tanstack/react-query"
import { MotionDiv } from "@/components/motion-div"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Badge } from "@/components/ui/badge"
import { CheckCircle2, Trophy } from "lucide-react"
import apiClient from "@/lib/api-client"

interface Achievement {
  code: string
  title: string
  description: string
  category: string
  icon: string
  xp_reward: number
  earned: boolean
  achieved_at?: string
}

export default function AchievementsPage() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["achievements"],
    queryFn: async () => {
      const res = await apiClient.get("/api/v1/gamification/achievements")
      return res.data
    },
  })

  const grouped: Record<string, Achievement[]> = (data?.grouped as Record<string, Achievement[]>) || {}
  const categoryIcons: Record<string, string> = {
    notes: "📝",
    quizzes: "🧠",
    flashcards: "🃏",
    streaks: "🔥",
    study: "⏰",
    levels: "⭐",
    ai: "🤖",
  }

  const categoryLabels: Record<string, string> = {
    notes: "Notes", quizzes: "Quizzes", flashcards: "Flashcards",
    streaks: "Streaks", study: "Study", levels: "Levels", ai: "AI",
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Achievements</h1>
        <p className="text-muted-foreground">Unlock achievements by studying and learning</p>
      </div>

      {isLoading && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => <Skeleton key={i} className="h-32" />)}
        </div>
      )}

      {isError && (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="pt-6"><p className="text-red-600">Failed to load achievements.</p></CardContent>
        </Card>
      )}

      {!isLoading && !isError && Object.keys(grouped).length === 0 && (
        <Card>
          <CardContent className="pt-12 text-center text-muted-foreground">
            <Trophy className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No achievements yet. Start studying to unlock them!</p>
          </CardContent>
        </Card>
      )}

      {Object.entries(grouped).map(([category, achievements]) => (
        <div key={category}>
          <h2 className="text-xl font-semibold mb-3 flex items-center gap-2">
            <span>{categoryIcons[category] || "🏆"}</span>
            {categoryLabels[category] || category}
          </h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {achievements.map((a: Achievement, i: number) => (
              <MotionDiv key={a.code} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                <Card className={a.earned ? "border-green-200" : "opacity-70"}>
                  <CardContent className="pt-6">
                    <div className="flex items-start gap-3">
                      <div className={`text-2xl ${a.earned ? "" : "grayscale"}`}>{a.icon}</div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold">{a.title}</h3>
                          {a.earned && <CheckCircle2 className="h-4 w-4 text-green-500" />}
                        </div>
                        <p className="text-sm text-muted-foreground">{a.description}</p>
                        <div className="flex items-center gap-2 mt-2">
                          <Badge variant="secondary" className="text-xs">{a.category}</Badge>
                          <span className="text-xs text-yellow-600">+{a.xp_reward} XP</span>
                        </div>
                        {a.earned && a.achieved_at && (
                          <p className="text-xs text-green-600 mt-1">
                            Unlocked {new Date(a.achieved_at).toLocaleDateString()}
                          </p>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </MotionDiv>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
