"use client"

import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import apiClient from "@/lib/api-client"
import { UserCog, Search } from "lucide-react"

export default function AdminStudentsPage() {
  const [search, setSearch] = useState("")
  const { data: students, isLoading } = useQuery({
    queryKey: ["admin", "students"],
    queryFn: async () => {
      const res = await apiClient.get("/api/v1/admin/users", { params: { role: "student" } })
      return res.data
    },
  })

  const filtered = Array.isArray(students)
    ? students.filter((s: { fullName?: string; email: string }) =>
        (s.fullName || "").toLowerCase().includes(search.toLowerCase()) || s.email.toLowerCase().includes(search.toLowerCase())
      )
    : []

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-2"><UserCog className="h-7 w-7 text-primary" /> Students</h1>
        <p className="text-muted-foreground">Manage student accounts</p>
      </div>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input placeholder="Search students..." className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>
      <div className="space-y-2">
        {isLoading ? [1,2,3].map(i => <Skeleton key={i} className="h-16 w-full" />) :
         filtered.length === 0 ? (
          <Card><CardContent className="py-8 text-center text-muted-foreground"><UserCog className="h-8 w-8 mx-auto mb-2" /><p>No students found</p></CardContent></Card>
        ) : filtered.map((s: { id: string; fullName: string; email: string; isActive: boolean; createdAt: string }) => (
          <Card key={s.id}>
            <CardContent className="flex items-center gap-4 py-3">
              <Avatar className="h-9 w-9"><AvatarFallback>{s.fullName?.charAt(0) || "S"}</AvatarFallback></Avatar>
              <div className="flex-1 min-w-0">
                <p className="font-medium truncate">{s.fullName}</p>
                <p className="text-sm text-muted-foreground truncate">{s.email}</p>
              </div>
              <Badge variant="outline" className="shrink-0">Student</Badge>
              {!s.isActive && <Badge variant="destructive" className="shrink-0">Inactive</Badge>}
              <Badge variant="outline" className="text-xs shrink-0">{new Date(s.createdAt).toLocaleDateString()}</Badge>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
