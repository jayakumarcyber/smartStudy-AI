"use client"

import { useQuery } from "@tanstack/react-query"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Progress } from "@/components/ui/progress"
import apiClient from "@/lib/api-client"
import { BarChart3, Users, LogIn, UserPlus, Activity } from "lucide-react"

export default function AdminAnalyticsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["admin", "analytics"],
    queryFn: async () => {
      const res = await apiClient.get("/api/v1/admin/analytics")
      return res.data
    },
  })

  const metricCards = [
    { label: "Total Users", value: data?.totalUsers, icon: Users, color: "text-blue-500" },
    { label: "Logins (24h)", value: data?.logins24h, icon: LogIn, color: "text-green-500" },
    { label: "Logins (7d)", value: data?.logins7d, icon: Activity, color: "text-purple-500" },
    { label: "Logins (30d)", value: data?.logins30d, icon: BarChart3, color: "text-orange-500" },
    { label: "Registrations (24h)", value: data?.registrations24h, icon: UserPlus, color: "text-cyan-500" },
    { label: "Registrations (7d)", value: data?.registrations7d, icon: UserPlus, color: "text-pink-500" },
  ]

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-2"><BarChart3 className="h-7 w-7 text-primary" /> System Analytics</h1>
        <p className="text-muted-foreground">Platform-wide usage statistics</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {metricCards.map(({ label, value, icon: Icon, color }) => (
          <Card key={label}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">{label}</CardTitle>
              <Icon className={`h-4 w-4 ${color}`} />
            </CardHeader>
            <CardContent>
              {isLoading ? <Skeleton className="h-8 w-16" /> : <div className="text-2xl font-bold">{value ?? 0}</div>}
            </CardContent>
          </Card>
        ))}
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Users className="h-5 w-5" /> User Distribution</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? <Skeleton className="h-24 w-full" /> : (
            <div className="space-y-4">
              {[
                { label: "Teachers", value: data?.userDistribution?.teachers ?? 0, total: data?.totalUsers ?? 1, color: "bg-green-500" },
                { label: "Students", value: data?.userDistribution?.students ?? 0, total: data?.totalUsers ?? 1, color: "bg-purple-500" },
                { label: "Admins", value: data?.userDistribution?.admins ?? 0, total: data?.totalUsers ?? 1, color: "bg-blue-500" },
              ].map(({ label, value, total }) => (
                <div key={label}>
                  <div className="flex justify-between text-sm mb-1">
                    <span>{label}</span>
                    <span className="text-muted-foreground">{value} ({total > 0 ? Math.round((value / total) * 100) : 0}%)</span>
                  </div>
                  <Progress value={total > 0 ? (value / total) * 100 : 0} className="h-2" />
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
