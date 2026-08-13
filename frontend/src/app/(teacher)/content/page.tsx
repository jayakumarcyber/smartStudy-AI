"use client"

import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { toast } from "@/hooks/use-toast"
import apiClient from "@/lib/api-client"
import { FileText, Brain, Layers, Search, Loader2, Share2 } from "lucide-react"

export default function ContentPage() {
  const [search, setSearch] = useState("")
  const [shareNote, setShareNote] = useState("")
  const [shareClass, setShareClass] = useState("")
  const [sharing, setSharing] = useState(false)

  const { data: notes, isLoading: notesLoading } = useQuery({
    queryKey: ["teacher", "content", "notes"],
    queryFn: async () => {
      const res = await apiClient.get("/api/v1/files")
      const d = res.data
      return Array.isArray(d) ? d : (d?.documents || d?.items || [])
    },
  })

  const { data: classes } = useQuery({
    queryKey: ["teacher", "classes"],
    queryFn: async () => {
      const res = await apiClient.get("/api/v1/teacher/classes")
      return res.data.items || res.data
    },
  })

  const { data: quizzes } = useQuery({
    queryKey: ["teacher", "content", "quizzes"],
    queryFn: async () => {
      try { const res = await apiClient.get("/api/v1/ai/quiz"); return res.data?.data?.questions ? [{ id: "1", title: "Quiz 1", questionCount: res.data.data.questions.length }] : [] }
      catch { return [] }
    },
  })

  const { data: flashcards } = useQuery({
    queryKey: ["teacher", "content", "flashcards"],
    queryFn: async () => {
      try { const res = await apiClient.get("/api/v1/ai/flashcards"); return res.data?.data?.cards ? [{ id: "1", title: "Deck 1", cardCount: res.data.data.cards.length }] : [] }
      catch { return [] }
    },
  })

  const handleShare = async () => {
    if (!shareNote || !shareClass) return
    setSharing(true)
    try {
      await apiClient.post("/api/v1/teacher/share", { noteId: shareNote, classId: shareClass })
      toast({ title: "Content shared with class", variant: "success" })
      setShareNote("")
      setShareClass("")
    } catch {
      toast({ title: "Failed to share content", variant: "destructive" })
    } finally {
      setSharing(false)
    }
  }

  const filteredNotes = Array.isArray(notes)
    ? notes.filter((n: { title: string }) => n.title.toLowerCase().includes(search.toLowerCase()))
    : []

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <FileText className="h-7 w-7 text-primary" /> Content Library
        </h1>
        <p className="text-muted-foreground">Manage and share your educational content</p>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input placeholder="Search content..." className="pl-9" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Share Content with Class</CardTitle>
          <CardDescription>Select a note and class to share</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap items-end gap-3">
          <div className="space-y-1 flex-1 min-w-[200px]">
            <label className="text-xs font-medium">Note</label>
            <Select value={shareNote} onValueChange={setShareNote}>
              <SelectTrigger><SelectValue placeholder="Select note" /></SelectTrigger>
              <SelectContent>
                {Array.isArray(notes) ? notes.map((n: { id: string; title: string }) => (
                  <SelectItem key={n.id} value={n.id}>{n.title}</SelectItem>
                )) : null}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1 flex-1 min-w-[200px]">
            <label className="text-xs font-medium">Class</label>
            <Select value={shareClass} onValueChange={setShareClass}>
              <SelectTrigger><SelectValue placeholder="Select class" /></SelectTrigger>
              <SelectContent>
                {Array.isArray(classes) ? classes.map((c: { id: string; name: string }) => (
                  <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                )) : null}
              </SelectContent>
            </Select>
          </div>
          <Button onClick={handleShare} disabled={!shareNote || !shareClass || sharing}>
            {sharing ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Share2 className="h-4 w-4 mr-2" />}
            Share
          </Button>
        </CardContent>
      </Card>

      <Tabs defaultValue="notes">
        <TabsList>
          <TabsTrigger value="notes"><FileText className="h-4 w-4 mr-2" /> Notes</TabsTrigger>
          <TabsTrigger value="quizzes"><Brain className="h-4 w-4 mr-2" /> Quizzes</TabsTrigger>
          <TabsTrigger value="flashcards"><Layers className="h-4 w-4 mr-2" /> Flashcards</TabsTrigger>
        </TabsList>

        <TabsContent value="notes" className="mt-4">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {notesLoading ? (
              [1, 2, 3].map((i) => <Skeleton key={i} className="h-24" />)
            ) : filteredNotes.length === 0 ? (
              <div className="col-span-full text-center py-8 text-muted-foreground">
                <FileText className="h-8 w-8 mx-auto mb-2" />
                <p className="text-sm">No notes found</p>
              </div>
            ) : (
              filteredNotes.map((note: { id: string; title: string; subject?: string; tags?: string[] }) => (
                <Card key={note.id}>
                  <CardHeader className="pb-2"><CardTitle className="text-sm">{note.title}</CardTitle></CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-1">
                      {note.tags?.map((t) => <Badge key={t} variant="secondary" className="text-xs">{t}</Badge>)}
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        <TabsContent value="quizzes" className="mt-4">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {!Array.isArray(quizzes) || quizzes.length === 0 ? (
              <div className="col-span-full text-center py-8 text-muted-foreground">
                <Brain className="h-8 w-8 mx-auto mb-2" />
                <p className="text-sm">No quizzes created yet</p>
              </div>
            ) : (
              quizzes.map((q: { id: string; title: string; questionCount?: number }) => (
                <Card key={q.id}>
                  <CardHeader className="pb-2"><CardTitle className="text-sm">{q.title}</CardTitle></CardHeader>
                  <CardContent>
                    <p className="text-xs text-muted-foreground">{q.questionCount ?? 0} questions</p>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        <TabsContent value="flashcards" className="mt-4">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {!Array.isArray(flashcards) || flashcards.length === 0 ? (
              <div className="col-span-full text-center py-8 text-muted-foreground">
                <Layers className="h-8 w-8 mx-auto mb-2" />
                <p className="text-sm">No flashcard decks created yet</p>
              </div>
            ) : (
              flashcards.map((d: { id: string; title: string; cardCount?: number }) => (
                <Card key={d.id}>
                  <CardHeader className="pb-2"><CardTitle className="text-sm">{d.title}</CardTitle></CardHeader>
                  <CardContent>
                    <p className="text-xs text-muted-foreground">{d.cardCount ?? 0} cards</p>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
