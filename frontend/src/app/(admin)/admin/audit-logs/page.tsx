"use client"

import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import apiClient from "@/lib/api-client"
import { FileText, Shield, UserPlus, LogIn, UserX } from "lucide-react"

const actionIcons: Record<string, React.ReactNode> = {
  login: <LogIn className="h-4 w-4" />,
  user_registered: <UserPlus className="h-4 w-4" />,
  user_deactivated: <UserX className="h-4 w-4" />,
  role_changed: <Shield className="h-4 w-4" />,
}

const actionColors: Record<string, string> = {
  login: "bg-green-500/10 text-green-500",
  user_registered: "bg-blue-500/10 text-blue-500",
  user_deactivated: "bg-red-500/10 text-red-500",
  user_activated: "bg-green-500/10 text-green-500",
  role_changed: "bg-purple-500/10 text-purple-500",
  logout: "bg-orange-500/10 text-orange-500",
}

export default function AuditLogsPage() {
  const [actionFilter, setActionFilter] = useState("")
  const { data: logs, isLoading } = useQuery({
    queryKey: ["admin", "audit-logs", actionFilter],
    queryFn: async () => {
      const params: Record<string, string> = {}
      if (actionFilter) params.action = actionFilter
      const res = await apiClient.get("/api/v1/admin/audit-logs", { params })
      return res.data
    },
  })

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2"><FileText className="h-7 w-7 text-primary" /> Audit Logs</h1>
          <p className="text-muted-foreground">Track all administrative actions</p>
        </div>
        <div className="w-44">
          <Select value={actionFilter} onValueChange={(v) => setActionFilter(v === "all" ? "" : v)}>
            <SelectTrigger><SelectValue placeholder="All Actions" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Actions</SelectItem>
              <SelectItem value="login">Login</SelectItem>
              <SelectItem value="logout">Logout</SelectItem>
              <SelectItem value="user_registered">Registration</SelectItem>
              <SelectItem value="user_deactivated">Deactivated</SelectItem>
              <SelectItem value="user_activated">Activated</SelectItem>
              <SelectItem value="role_changed">Role Changed</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="space-y-2">
        {isLoading ? [1,2,3,4,5].map(i => <Skeleton key={i} className="h-14 w-full" />) :
         !Array.isArray(logs) || logs.length === 0 ? (
          <Card><CardContent className="py-8 text-center text-muted-foreground"><FileText className="h-8 w-8 mx-auto mb-2" /><p>No audit logs found</p></CardContent></Card>
        ) : logs.map((log: { id: string; action: string; details?: string; ipAddress?: string; createdAt: string }) => (
          <Card key={log.id} className="hover:shadow-sm transition-shadow">
            <CardContent className="flex items-center gap-3 py-3">
              <div className={`h-8 w-8 rounded-full flex items-center justify-center ${actionColors[log.action] || "bg-muted"}`}>
                {actionIcons[log.action] || <FileText className="h-4 w-4" />}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="text-xs">{log.action.replace(/_/g, " ")}</Badge>
                  {log.ipAddress && <span className="text-xs text-muted-foreground">{log.ipAddress}</span>}
                </div>
                <p className="text-sm text-muted-foreground truncate">{log.details || log.action}</p>
              </div>
              <span className="text-xs text-muted-foreground shrink-0">{new Date(log.createdAt).toLocaleString()}</span>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
