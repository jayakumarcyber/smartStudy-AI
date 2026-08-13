"use client"

import { useQuery } from "@tanstack/react-query"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Separator } from "@/components/ui/separator"
import apiClient from "@/lib/api-client"
import { Settings, Shield, Globe, Clock, HardDrive, Bug } from "lucide-react"

export default function AdminSettingsPage() {
  const { data: settings, isLoading } = useQuery({
    queryKey: ["admin", "settings"],
    queryFn: async () => {
      const res = await apiClient.get("/api/v1/admin/settings")
      return res.data
    },
  })

  const fields = [
    { label: "App Name", value: settings?.appName, icon: Globe },
    { label: "Version", value: settings?.appVersion, icon: Bug },
    { label: "Environment", value: settings?.appEnv, icon: Shield },
    { label: "Debug Mode", value: settings?.debug ? "Enabled" : "Disabled", icon: Bug },
    { label: "Rate Limiting", value: settings?.rateLimitEnabled ? "Enabled" : "Disabled", icon: Shield },
    { label: "Rate Limit", value: settings?.rateLimitEnabled ? `${settings?.rateLimitRequests} req / ${settings?.rateLimitWindow}s` : "N/A", icon: Clock },
    { label: "Max Upload Size", value: settings?.maxUploadSize ? `${settings.maxUploadSize} MB` : "N/A", icon: HardDrive },
  ]

  return (
    <div className="p-6 space-y-6 max-w-2xl">
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-2"><Settings className="h-7 w-7 text-primary" /> System Settings</h1>
        <p className="text-muted-foreground">View platform configuration</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Configuration</CardTitle>
          <CardDescription>Current system settings (read-only)</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {isLoading ? [1,2,3,4].map(i => <Skeleton key={i} className="h-10 w-full" />) : fields.map(({ label, value, icon: Icon }, i) => (
            <div key={label}>
              {i > 0 && <Separator className="mb-4" />}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Icon className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-medium">{label}</span>
                </div>
                <Badge variant="outline">{value ?? "—"}</Badge>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}
