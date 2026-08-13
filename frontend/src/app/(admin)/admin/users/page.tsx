"use client"

import { useState } from "react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { Skeleton } from "@/components/ui/skeleton"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { toast } from "@/hooks/use-toast"
import apiClient from "@/lib/api-client"
import { Users, Search, Shield, Loader2, UserX, UserCheck } from "lucide-react"

export default function AdminUsersPage() {
  const queryClient = useQueryClient()
  const [search, setSearch] = useState("")
  const [roleFilter, setRoleFilter] = useState("")
  const [selectedUser, setSelectedUser] = useState<{ id: string; fullName: string; email: string; role: string; isActive: boolean } | null>(null)
  const [newRole, setNewRole] = useState("")

  const { data: users, isLoading } = useQuery({
    queryKey: ["admin", "users", roleFilter],
    queryFn: async () => {
      const params: Record<string, string> = {}
      if (roleFilter) params.role = roleFilter
      const res = await apiClient.get("/api/v1/admin/users", { params })
      return res.data
    },
  })

  const roleMutation = useMutation({
    mutationFn: async ({ userId, newRole: role }: { userId: string; newRole: string }) => {
      await apiClient.patch(`/api/v1/admin/users/${userId}/role?new_role=${role}`)
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["admin", "users"] }); toast({ title: "Role updated", variant: "success" }) },
    onError: () => toast({ title: "Failed to update role", variant: "destructive" }),
  })

  const toggleActiveMutation = useMutation({
    mutationFn: async ({ userId, activate }: { userId: string; activate: boolean }) => {
      await apiClient.post(`/api/v1/admin/users/${userId}/${activate ? "activate" : "deactivate"}`)
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["admin", "users"] }); toast({ title: "User status updated", variant: "success" }) },
    onError: () => toast({ title: "Failed to update status", variant: "destructive" }),
  })

  const filtered = Array.isArray(users)
    ? users.filter((u: { fullName?: string; email: string; username?: string }) =>
        search ? (u.fullName || "").toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase()) || (u.username || "").toLowerCase().includes(search.toLowerCase()) : true
      )
    : []

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2"><Users className="h-7 w-7 text-primary" /> User Management</h1>
          <p className="text-muted-foreground">Manage all platform users</p>
        </div>
      </div>

      <div className="flex gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search users..." className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <Select value={roleFilter} onValueChange={(v) => setRoleFilter(v === "all" ? "" : v)}>
          <SelectTrigger className="w-36"><SelectValue placeholder="All Roles" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Roles</SelectItem>
            <SelectItem value="student">Student</SelectItem>
            <SelectItem value="teacher">Teacher</SelectItem>
            <SelectItem value="admin">Admin</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        {isLoading ? [1,2,3,4].map(i => <Skeleton key={i} className="h-16 w-full" />) :
         filtered.length === 0 ? (
          <Card><CardContent className="py-8 text-center text-muted-foreground"><Users className="h-8 w-8 mx-auto mb-2" /><p>No users found</p></CardContent></Card>
        ) : filtered.map((u: { id: string; fullName: string; email: string; username: string; role: string; isActive: boolean; createdAt: string }) => (
          <Card key={u.id} className="hover:shadow-sm transition-shadow cursor-pointer" onClick={() => { setSelectedUser(u); setNewRole(u.role) }}>
            <CardContent className="flex items-center gap-4 py-3">
              <Avatar className="h-9 w-9"><AvatarFallback>{u.fullName?.charAt(0) || "U"}</AvatarFallback></Avatar>
              <div className="flex-1 min-w-0">
                <p className="font-medium truncate">{u.fullName} <span className="text-muted-foreground font-normal">(@{u.username})</span></p>
                <p className="text-sm text-muted-foreground truncate">{u.email}</p>
              </div>
              <Badge variant={u.role === "admin" ? "default" : u.role === "teacher" ? "secondary" : "outline"} className="shrink-0">{u.role}</Badge>
              {!u.isActive && <Badge variant="destructive" className="shrink-0">Inactive</Badge>}
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={!!selectedUser} onOpenChange={(o) => !o && setSelectedUser(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{selectedUser?.fullName}</DialogTitle>
            <DialogDescription>{selectedUser?.email}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Role</label>
              <Select value={newRole} onValueChange={setNewRole}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="student">Student</SelectItem>
                  <SelectItem value="teacher">Teacher</SelectItem>
                  <SelectItem value="admin">Admin</SelectItem>
                </SelectContent>
              </Select>
              <Button size="sm" onClick={() => selectedUser && roleMutation.mutate({ userId: selectedUser.id, newRole })} disabled={newRole === selectedUser?.role || roleMutation.isPending} className="w-full">
                {roleMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Shield className="h-4 w-4 mr-2" />}
                Update Role
              </Button>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Account Status</label>
              <p className="text-sm text-muted-foreground">{selectedUser?.isActive ? "Active" : "Inactive"}</p>
              {selectedUser?.isActive ? (
                <Button size="sm" variant="destructive" className="w-full" onClick={() => selectedUser && toggleActiveMutation.mutate({ userId: selectedUser.id, activate: false })}>
                  <UserX className="h-4 w-4 mr-2" /> Deactivate User
                </Button>
              ) : (
                <Button size="sm" className="w-full" onClick={() => selectedUser && toggleActiveMutation.mutate({ userId: selectedUser.id, activate: true })}>
                  <UserCheck className="h-4 w-4 mr-2" /> Activate User
                </Button>
              )}
            </div>
          </div>
          <DialogFooter><Button variant="outline" onClick={() => setSelectedUser(null)}>Close</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
