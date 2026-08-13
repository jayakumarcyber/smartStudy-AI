"use client"

import { useQuery } from "@tanstack/react-query"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import apiClient from "@/lib/api-client"
import { Shield, GraduationCap, UserCog, CheckCircle2 } from "lucide-react"

const roles = [
  {
    name: "Admin",
    icon: Shield,
    color: "text-red-500",
    badge: "default" as const,
    description: "Full system access. Can manage users, roles, settings, and view audit logs.",
    userKey: "admins",
    permissions: [
      "View all users", "Manage roles", "Change user roles",
      "Activate/deactivate users", "View audit logs", "System settings",
      "Delete content", "Manage courses",
    ],
  },
  {
    name: "Teacher",
    icon: GraduationCap,
    color: "text-green-500",
    badge: "secondary" as const,
    userKey: "teachers",
    description: "Can create classes, manage students, and generate educational content.",
    permissions: [
      "Create classes", "Manage students", "Create notes",
      "Generate quizzes", "Generate flashcards", "Share content",
      "View analytics", "Manage own profile",
    ],
  },
  {
    name: "Student",
    icon: UserCog,
    color: "text-blue-500",
    badge: "outline" as const,
    userKey: "students",
    description: "Can study, take quizzes, and track personal progress.",
    permissions: [
      "Create notes", "Take quizzes", "Study flashcards",
      "Use AI chat", "Generate mind maps", "View own analytics",
      "Manage own profile", "Track study history",
    ],
  },
]

export default function RolesPage() {
  const { data: userCounts } = useQuery({
    queryKey: ["admin", "analytics"],
    queryFn: async () => {
      const res = await apiClient.get("/api/v1/admin/analytics")
      return res.data
    },
  })

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-2"><Shield className="h-7 w-7 text-primary" /> Role & Permission Management</h1>
        <p className="text-muted-foreground">Define and manage platform roles</p>
      </div>
      <div className="grid gap-6 md:grid-cols-3">
        {roles.map(({ name, icon: Icon, color, badge, description, userKey, permissions }) => (
          <Card key={name} className="flex flex-col">
            <CardHeader>
              <div className="flex items-center gap-2 mb-2">
                <Icon className={`h-6 w-6 ${color}`} />
                <CardTitle className="text-lg">{name}</CardTitle>
              </div>
              <CardDescription>{description}</CardDescription>
              <div className="mt-2">
                <Badge variant={badge}>{userCounts?.[userKey] ?? 0} users</Badge>
              </div>
            </CardHeader>
            <CardContent className="flex-1">
              <Separator className="mb-4" />
              <div className="space-y-2">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Permissions</p>
                {permissions.map((perm) => (
                  <div key={perm} className="flex items-start gap-2 text-sm">
                    <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5 shrink-0" />
                    <span>{perm}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
