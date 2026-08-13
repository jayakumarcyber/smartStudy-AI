"use client"

import { useState } from "react"
import { useQuery, useMutation } from "@tanstack/react-query"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { Skeleton } from "@/components/ui/skeleton"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { toast } from "@/hooks/use-toast"
import apiClient from "@/lib/api-client"
import { Users, Search, Plus, Mail, Loader2, BookOpen, Brain, Layers } from "lucide-react"

export default function StudentsPage() {
  const [search, setSearch] = useState("")
  const [inviteOpen, setInviteOpen] = useState(false)
  const [inviteEmail, setInviteEmail] = useState("")
  const [inviteClass, setInviteClass] = useState("")
  const [selectedStudent, setSelectedStudent] = useState<{ id: string; fullName: string; email: string } | null>(null)

  const { data: students, isLoading } = useQuery({
    queryKey: ["teacher", "students"],
    queryFn: async () => {
      const res = await apiClient.get("/api/v1/teacher/students")
      return res.data.items || res.data
    },
  })

  const { data: classes } = useQuery({
    queryKey: ["teacher", "classes"],
    queryFn: async () => {
      const res = await apiClient.get("/api/v1/teacher/classes")
      return res.data.items || res.data
    },
  })

  const inviteMutation = useMutation({
    mutationFn: async (data: { email: string; classId: string }) => {
      await apiClient.post("/api/v1/teacher/invite", data)
    },
    onSuccess: () => {
      setInviteOpen(false)
      setInviteEmail("")
      setInviteClass("")
      toast({ title: "Invitation sent", variant: "success" })
    },
    onError: () => toast({ title: "Failed to send invitation", variant: "destructive" }),
  })

  const filtered = Array.isArray(students)
    ? students.filter((s: { fullName?: string; email: string; studentName?: string }) =>
        (s.fullName || s.studentName || "").toLowerCase().includes(search.toLowerCase()) ||
        s.email.toLowerCase().includes(search.toLowerCase())
      )
    : []

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Users className="h-7 w-7 text-primary" /> Students
          </h1>
          <p className="text-muted-foreground">Manage and monitor your students</p>
        </div>
        <Button onClick={() => setInviteOpen(true)}>
          <Plus className="h-4 w-4 mr-2" /> Invite Student
        </Button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input placeholder="Search students by name or email..." className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      <div className="space-y-3">
        {isLoading ? (
          [1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-20 w-full" />)
        ) : filtered.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center text-muted-foreground">
              <Users className="h-12 w-12 mx-auto mb-4" />
              <p className="text-lg font-medium">No students yet</p>
              <p className="text-sm">Invite students to your classes to get started.</p>
            </CardContent>
          </Card>
        ) : (
          filtered.map((student: { id: string; fullName?: string; studentName?: string; email: string; totalNotes?: number; totalQuizzes?: number; avgQuizScore?: number; lastActive?: string }) => (
            <Card key={student.id} className="hover:shadow-sm transition-shadow cursor-pointer" onClick={() => setSelectedStudent({ id: student.id, fullName: student.fullName || student.studentName || "", email: student.email })}>
              <CardContent className="flex items-center gap-4 py-4">
                <Avatar className="h-10 w-10">
                  <AvatarFallback>{(student.fullName || student.studentName || "S").charAt(0)}</AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">{student.fullName || student.studentName || "Unnamed"}</p>
                  <p className="text-sm text-muted-foreground truncate">{student.email}</p>
                </div>
                <div className="flex items-center gap-4 text-sm text-muted-foreground shrink-0">
                  <span className="flex items-center gap-1"><BookOpen className="h-3 w-3" /> {student.totalNotes ?? 0}</span>
                  <span className="flex items-center gap-1"><Brain className="h-3 w-3" /> {student.totalQuizzes ?? 0}</span>
                  <span className="flex items-center gap-1"><Layers className="h-3 w-3" /> {student.avgQuizScore ?? 0}%</span>
                </div>
                {student.lastActive && (
                  <Badge variant="outline" className="text-xs shrink-0">{new Date(student.lastActive).toLocaleDateString()}</Badge>
                )}
              </CardContent>
            </Card>
          ))
        )}
      </div>

      <Dialog open={inviteOpen} onOpenChange={setInviteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Invite Student</DialogTitle>
            <DialogDescription>Send an invitation email to join your class.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="inviteEmail">Student Email</Label>
              <Input id="inviteEmail" type="email" placeholder="student@example.com" value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="inviteClass">Class</Label>
              <Select value={inviteClass} onValueChange={setInviteClass}>
                <SelectTrigger id="inviteClass"><SelectValue placeholder="Select a class" /></SelectTrigger>
                <SelectContent>
                  {Array.isArray(classes) ? classes.map((c: { id: string; name: string }) => (
                    <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                  )) : null}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setInviteOpen(false)}>Cancel</Button>
            <Button onClick={() => inviteMutation.mutate({ email: inviteEmail, classId: inviteClass })} disabled={!inviteEmail || !inviteClass || inviteMutation.isPending}>
              {inviteMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Mail className="h-4 w-4 mr-2" />}
              Send Invitation
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!selectedStudent} onOpenChange={(open) => !open && setSelectedStudent(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{selectedStudent?.fullName}</DialogTitle>
            <DialogDescription>{selectedStudent?.email}</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">Student progress and details would appear here.</p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSelectedStudent(null)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
