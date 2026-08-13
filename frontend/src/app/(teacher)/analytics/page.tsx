"use client"

import { useQuery } from "@tanstack/react-query"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { useState } from "react"
import apiClient from "@/lib/api-client"
import { BarChart3, TrendingUp, Users, BookOpen, Brain, Award } from "lucide-react"

export default function AnalyticsPage() {
  const [selectedClass, setSelectedClass] = useState("all")

  const { data: classes } = useQuery({
    queryKey: ["teacher", "classes"],
    queryFn: async () => {
      const res = await apiClient.get("/api/v1/teacher/classes")
      return res.data.items || res.data
    },
  })

  const { data: analytics, isLoading } = useQuery({
    queryKey: ["teacher", "analytics", selectedClass],
    queryFn: async () => {
      const params = selectedClass !== "all" ? { classId: selectedClass } : {}
      const res = await apiClient.get("/api/v1/teacher/analytics", { params })
      return res.data
    },
  })

  const overviewCards = [
    { label: "Avg Quiz Score", value: analytics?.avgQuizScore, icon: Brain, color: "text-green-500", suffix: "%" },
    { label: "Completion Rate", value: analytics?.completionRate, icon: Award, color: "text-blue-500", suffix: "%" },
    { label: "Total Students", value: analytics?.totalStudents, icon: Users, color: "text-purple-500" },
    { label: "Active Today", value: analytics?.activeToday, icon: TrendingUp, color: "text-orange-500" },
  ]

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <BarChart3 className="h-7 w-7 text-primary" /> Analytics
          </h1>
          <p className="text-muted-foreground">Track student performance and engagement</p>
        </div>
        <div className="w-48">
          <Select value={selectedClass} onValueChange={setSelectedClass}>
            <SelectTrigger>
              <SelectValue placeholder="All classes" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Classes</SelectItem>
              {Array.isArray(classes) ? classes.map((c: { id: string; name: string }) => (
                <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
              )) : null}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {overviewCards.map(({ label, value, icon: Icon, color, suffix }) => (
          <Card key={label}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">{label}</CardTitle>
              <Icon className={`h-4 w-4 ${color}`} />
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <Skeleton className="h-8 w-20" />
              ) : (
                <div className="text-2xl font-bold">{value ?? 0}{suffix ?? ""}</div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="h-5 w-5" /> Content Distribution
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-32 w-full" />
            ) : (
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span>Notes</span>
                    <span className="text-muted-foreground">{analytics?.totalNotes ?? 0}</span>
                  </div>
                  <Progress value={analytics?.notesPercent ?? 0} className="h-2" />
                </div>
                <div>
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span>Quizzes</span>
                    <span className="text-muted-foreground">{analytics?.totalQuizzes ?? 0}</span>
                  </div>
                  <Progress value={analytics?.quizzesPercent ?? 0} className="h-2" />
                </div>
                <div>
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span>Flashcards</span>
                    <span className="text-muted-foreground">{analytics?.totalFlashcards ?? 0}</span>
                  </div>
                  <Progress value={analytics?.flashcardsPercent ?? 0} className="h-2" />
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" /> Student Rankings
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-32 w-full" />
            ) : !analytics?.studentRankings || analytics.studentRankings.length === 0 ? (
              <p className="text-sm text-muted-foreground">No student data available yet.</p>
            ) : (
              <div className="space-y-3">
                {analytics.studentRankings.map((s: { name: string; score: number; rank: number }, i: number) => (
                  <div key={i} className="flex items-center gap-3">
                    <Badge variant={i < 3 ? "default" : "outline"} className="w-6 h-6 rounded-full flex items-center justify-center p-0 text-xs">
                      {i + 1}
                    </Badge>
                    <span className="text-sm flex-1 truncate">{s.name}</span>
                    <span className="text-sm font-medium">{s.score}%</span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
