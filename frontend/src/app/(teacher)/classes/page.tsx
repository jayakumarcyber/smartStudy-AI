"use client"

import { useState } from "react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { toast } from "@/hooks/use-toast"
import apiClient from "@/lib/api-client"
import { BookOpen, Plus, Users, Loader2, Trash2, Copy } from "lucide-react"

export default function ClassesPage() {
  const queryClient = useQueryClient()
  const [createOpen, setCreateOpen] = useState(false)
  const [newClass, setNewClass] = useState({ name: "", description: "", subject: "" })

  const { data: classes, isLoading } = useQuery({
    queryKey: ["teacher", "classes"],
    queryFn: async () => {
      const res = await apiClient.get("/api/v1/teacher/classes")
      return res.data.items || res.data
    },
  })

  const createMutation = useMutation({
    mutationFn: async (data: { name: string; description?: string; subject?: string }) => {
      const res = await apiClient.post("/api/v1/teacher/classes", data)
      return res.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["teacher", "classes"] })
      setCreateOpen(false)
      setNewClass({ name: "", description: "", subject: "" })
      toast({ title: "Class created", variant: "success" })
    },
    onError: () => toast({ title: "Failed to create class", variant: "destructive" }),
  })

  const deleteMutation = useMutation({
    mutationFn: async (classId: string) => {
      await apiClient.delete(`/api/v1/teacher/classes/${classId}`)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["teacher", "classes"] })
      toast({ title: "Class deleted", variant: "success" })
    },
    onError: () => toast({ title: "Failed to delete class", variant: "destructive" }),
  })

  const copyCode = (code: string) => {
    navigator.clipboard.writeText(code)
    toast({ title: "Class code copied", variant: "success" })
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <BookOpen className="h-7 w-7 text-primary" /> Classes
          </h1>
          <p className="text-muted-foreground">Create and manage your classes</p>
        </div>
        <Button onClick={() => setCreateOpen(true)}>
          <Plus className="h-4 w-4 mr-2" /> New Class
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {isLoading ? (
          [1, 2, 3].map((i) => (
            <Card key={i}>
              <CardHeader><Skeleton className="h-5 w-3/4" /></CardHeader>
              <CardContent><Skeleton className="h-4 w-1/2" /><Skeleton className="h-4 w-1/3 mt-2" /></CardContent>
            </Card>
          ))
        ) : !Array.isArray(classes) || classes.length === 0 ? (
          <div className="col-span-full flex flex-col items-center justify-center py-12 text-muted-foreground">
            <BookOpen className="h-12 w-12 mb-4" />
            <p className="text-lg font-medium">No classes yet</p>
            <p className="text-sm">Create your first class to get started.</p>
          </div>
        ) : (
          classes.map((cls: { id: string; name: string; description?: string; subject?: string; code?: string; studentCount?: number }) => (
            <Card key={cls.id} className="hover:shadow-md transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-base">{cls.name}</CardTitle>
                    <CardDescription>{cls.subject || "General"}</CardDescription>
                  </div>
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => deleteMutation.mutate(cls.id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{cls.description || "No description"}</p>
                <div className="flex items-center justify-between">
                  <Badge variant="secondary" className="flex items-center gap-1">
                    <Users className="h-3 w-3" /> {cls.studentCount ?? 0}
                  </Badge>
                  {cls.code && (
                    <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={() => copyCode(cls.code!)}>
                      <Copy className="h-3 w-3 mr-1" /> {cls.code}
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New Class</DialogTitle>
            <DialogDescription>Set up a new class for your students.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="className">Class Name</Label>
              <Input id="className" placeholder="e.g. Biology 101" value={newClass.name} onChange={(e) => setNewClass({ ...newClass, name: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="classSubject">Subject (optional)</Label>
              <Input id="classSubject" placeholder="e.g. Biology" value={newClass.subject} onChange={(e) => setNewClass({ ...newClass, subject: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="classDescription">Description (optional)</Label>
              <Input id="classDescription" placeholder="Brief description" value={newClass.description} onChange={(e) => setNewClass({ ...newClass, description: e.target.value })} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button onClick={() => createMutation.mutate(newClass)} disabled={!newClass.name || createMutation.isPending}>
              {createMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              Create Class
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
