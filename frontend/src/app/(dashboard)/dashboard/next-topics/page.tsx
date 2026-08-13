"use client"

import { useQuery } from "@tanstack/react-query"
import { MotionDiv } from "@/components/motion-div"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Badge } from "@/components/ui/badge"
import { TrendingUp, Sparkles, Clock, BookOpen, RefreshCw } from "lucide-react"
import apiClient from "@/lib/api-client"

interface Recommendation {
  topic: string
  subject: string
  priority: string
  reason: string
  estimated_time_minutes?: number
  prerequisites?: string[]
  resources?: string[]
}

export default function NextTopicsPage() {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["next-topics"],
    queryFn: async () => {
      const res = await apiClient.get("/api/v1/next-topics")
      return res.data
    },
  })

  const recommendations = data?.recommendations || []
  const summary = data?.summary || ""

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Recommended Topics</h1>
          <p className="text-muted-foreground">AI-powered next topic recommendations based on your learning history</p>
        </div>
        <Button variant="outline" onClick={() => refetch()} disabled={isLoading}>
          <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>

      {isLoading && (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => <Skeleton key={i} className="h-32 w-full" />)}
        </div>
      )}

      {isError && (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="pt-6">
            <p className="text-red-600">Failed to load recommendations.</p>
            <Button variant="outline" size="sm" className="mt-2" onClick={() => refetch()}>Retry</Button>
          </CardContent>
        </Card>
      )}

      {!isLoading && !isError && recommendations.length === 0 && (
        <Card>
          <CardContent className="pt-12 text-center text-muted-foreground">
            <TrendingUp className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>Start studying to get personalized topic recommendations.</p>
            <p className="text-sm mt-1">Create notes, take quizzes, and build your learning profile.</p>
          </CardContent>
        </Card>
      )}

      {summary && (
        <Card className="border-primary/20 bg-primary/5">
          <CardContent className="pt-6">
            <div className="flex items-start gap-3">
              <Sparkles className="h-5 w-5 text-primary mt-0.5" />
              <div>
                <p className="font-medium text-primary">AI Summary</p>
                <p className="text-sm text-muted-foreground">{summary}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="space-y-4">
        {recommendations.map((rec: Recommendation, i: number) => (
          <MotionDiv key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h3 className="font-semibold text-lg">{rec.topic}</h3>
                    <p className="text-sm text-muted-foreground">{rec.subject}</p>
                  </div>
                  <Badge className={
                    rec.priority === "high" ? "bg-red-100 text-red-700" :
                    rec.priority === "medium" ? "bg-yellow-100 text-yellow-700" :
                    "bg-blue-100 text-blue-700"
                  }>
                    {rec.priority?.toUpperCase() || "MEDIUM"}
                  </Badge>
                </div>
                <p className="text-sm mb-3">{rec.reason}</p>
                <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
                  {rec.estimated_time_minutes && (
                    <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {rec.estimated_time_minutes} min</span>
                  )}
                  {rec.prerequisites && rec.prerequisites.length > 0 && (
                    <span className="flex items-center gap-1"><BookOpen className="h-3 w-3" /> Prerequisites: {rec.prerequisites.join(", ")}</span>
                  )}
                </div>
                {rec.resources && rec.resources.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {rec.resources.map((r: string, j: number) => (
                      <Badge key={j} variant="outline" className="text-xs">{r}</Badge>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </MotionDiv>
        ))}
      </div>
    </div>
  )
}
