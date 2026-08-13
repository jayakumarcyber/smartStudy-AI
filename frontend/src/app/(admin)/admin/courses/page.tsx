"use client"

import { useQuery } from "@tanstack/react-query"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import apiClient from "@/lib/api-client"
import { BookOpen, Users } from "lucide-react"

export default function AdminCoursesPage() {
  const { data: classes, isLoading } = useQuery({
    queryKey: ["admin", "courses"],
    queryFn: async () => {
      const res = await apiClient.get("/api/v1/admin/courses")
      return res.data.items || res.data
    },
  })

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-2"><BookOpen className="h-7 w-7 text-primary" /> Courses</h1>
        <p className="text-muted-foreground">Overview of all courses across the platform</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {isLoading ? [1,2,3].map(i => <Skeleton key={i} className="h-32" />) :
         !Array.isArray(classes) || classes.length === 0 ? (
          <div className="col-span-full text-center py-12 text-muted-foreground">
            <BookOpen className="h-12 w-12 mx-auto mb-4" />
            <p className="text-lg font-medium">No courses yet</p>
          </div>
        ) : classes.map((c: { id: string; name: string; description?: string; subject?: string; studentCount?: number; teacherName?: string }) => (
          <Card key={c.id}>
            <CardHeader>
              <CardTitle className="text-base">{c.name}</CardTitle>
              <CardDescription>{c.subject || "General"}</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{c.description || "No description"}</p>
              <div className="flex items-center gap-3 text-xs text-muted-foreground">
                <span className="flex items-center gap-1"><Users className="h-3 w-3" /> {c.studentCount ?? 0}</span>
                {c.teacherName && <span>by {c.teacherName}</span>}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
