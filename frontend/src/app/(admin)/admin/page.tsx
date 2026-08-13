"use client"

import { useQuery } from "@tanstack/react-query"
import { MotionDiv } from "@/components/motion-div"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Badge } from "@/components/ui/badge"
import apiClient from "@/lib/api-client"
import { Users, GraduationCap, UserCog, Shield, Activity, TrendingUp } from "lucide-react"

const stats = [
  { key: "totalUsers", label: "Total Users", icon: Users, color: "text-blue-500" },
  { key: "totalTeachers", label: "Teachers", icon: GraduationCap, color: "text-green-500" },
  { key: "totalStudents", label: "Students", icon: UserCog, color: "text-purple-500" },
  { key: "activeToday", label: "Active Today", icon: Activity, color: "text-orange-500" },
]

export default function AdminDashboardPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["admin", "dashboard"],
    queryFn: async () => {
      const res = await apiClient.get("/api/v1/admin/dashboard")
      return res.data
    },
  })

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center gap-3">
        <Shield className="h-8 w-8 text-primary" />
        <div>
          <h1 className="text-3xl font-bold">Admin Dashboard</h1>
          <p className="text-muted-foreground">System overview and management</p>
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
                {isLoading ? <Skeleton className="h-8 w-20" /> : <div className="text-2xl font-bold">{data?.[key] ?? 0}</div>}
              </CardContent>
            </Card>
          </MotionDiv>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><TrendingUp className="h-5 w-5" /> User Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? <Skeleton className="h-24 w-full" /> : (
              <div className="space-y-3">
                {[
                  { label: "Teachers", value: data?.totalTeachers ?? 0, color: "bg-green-500" },
                  { label: "Students", value: data?.totalStudents ?? 0, color: "bg-purple-500" },
                  { label: "Admins", value: data?.totalAdmins ?? 0, color: "bg-blue-500" },
                ].map(({ label, value, color }) => (
                  <div key={label} className="flex items-center justify-between">
                    <span className="text-sm">{label}</span>
                    <div className="flex items-center gap-2">
                      <div className="h-2 w-32 rounded-full bg-muted overflow-hidden">
                        <div className={`h-full ${color} rounded-full`} style={{ width: `${data?.totalUsers ? (value / data.totalUsers) * 100 : 0}%` }} />
                      </div>
                      <span className="text-sm font-medium w-8 text-right">{value}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Activity className="h-5 w-5" /> Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? <Skeleton className="h-32 w-full" /> : !data?.recentActivity?.length ? (
              <p className="text-sm text-muted-foreground">No recent activity.</p>
            ) : (
              <div className="space-y-2">
                {data.recentActivity.slice(0, 6).map((a: { id: string; action: string; details?: string; createdAt: string }) => (
                  <div key={a.id} className="flex items-center gap-2 text-sm">
                    <Badge variant="outline" className="text-xs">{a.action}</Badge>
                    <span className="text-muted-foreground truncate flex-1">{a.details || a.action}</span>
                    <span className="text-xs text-muted-foreground shrink-0">{new Date(a.createdAt).toLocaleDateString()}</span>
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
