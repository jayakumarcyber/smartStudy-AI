"use client"

import { useQuery } from "@tanstack/react-query"
import { MotionDiv } from "@/components/motion-div"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Users, BookOpen, FileText, Brain, GraduationCap, TrendingUp } from "lucide-react"
import apiClient from "@/lib/api-client"

const stats = [
  { key: "totalStudents", label: "Total Students", icon: Users, color: "text-blue-500" },
  { key: "totalClasses", label: "Active Classes", icon: BookOpen, color: "text-green-500" },
  { key: "totalNotes", label: "Shared Notes", icon: FileText, color: "text-purple-500" },
  { key: "totalQuizzes", label: "Quizzes Created", icon: Brain, color: "text-orange-500" },
]

export default function TeacherDashboardPage() {
  const { data: analytics, isLoading } = useQuery({
    queryKey: ["teacher", "dashboard"],
    queryFn: async () => {
      const res = await apiClient.get("/api/v1/teacher/dashboard")
      return res.data
    },
  })

  const { data: recentActivity } = useQuery({
    queryKey: ["teacher", "activity"],
    queryFn: async () => {
      const res = await apiClient.get("/api/v1/teacher/activity")
      return res.data.items || res.data
    },
  })

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center gap-3">
        <GraduationCap className="h-8 w-8 text-primary" />
        <div>
          <h1 className="text-3xl font-bold">Teacher Dashboard</h1>
          <p className="text-muted-foreground">Manage your classes, students, and content</p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map(({ key, label, icon: Icon, color }, i) => (
          <MotionDiv key={key} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">{label}</CardTitle>
                <Icon className={`h-4 w-4 ${color}`} />
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <Skeleton className="h-8 w-20" />
                ) : (
                  <div className="text-2xl font-bold">{analytics?.[key] ?? 0}</div>
                )}
              </CardContent>
            </Card>
          </MotionDiv>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" /> Class Performance
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-24 w-full" />
            ) : (
              <div className="space-y-3">
                {analytics?.classPerformance?.length > 0 ? (
                  analytics.classPerformance.map((cls: { name: string; avgScore: number; studentCount: number }) => (
                    <div key={cls.name} className="flex items-center justify-between">
                      <span className="text-sm">{cls.name}</span>
                      <div className="flex items-center gap-3">
                        <span className="text-xs text-muted-foreground">{cls.studentCount} students</span>
                        <span className="text-sm font-medium">{cls.avgScore}%</span>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground">No class data yet. Create classes and add students.</p>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" /> Recent Activity
            </CardTitle>
          </CardHeader>
          <CardContent>
            {!recentActivity || !Array.isArray(recentActivity) || recentActivity.length === 0 ? (
              <p className="text-sm text-muted-foreground">No recent activity to display.</p>
            ) : (
              <div className="space-y-2">
                {recentActivity.slice(0, 5).map((activity: { id: string; description: string; createdAt: string }) => (
                  <div key={activity.id} className="flex items-center gap-2 text-sm">
                    <span className="text-muted-foreground">{new Date(activity.createdAt).toLocaleDateString()}</span>
                    <span>{activity.description}</span>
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
