"use client"

import { useState, useEffect } from "react"
import { useSearchParams } from "next/navigation"
import { useMutation } from "@tanstack/react-query"
import { useNotes, StudyNote } from "@/hooks/use-notes"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { toast } from "@/hooks/use-toast"
import apiClient from "@/lib/api-client"
import { Video, Loader2, BookOpen, Film, Mic, Sparkles, Download } from "lucide-react"
import { CyberLoader } from "@/components/ui/cyber-loader"

export default function VideoPage() {
  const searchParams = useSearchParams()
  const initialNoteId = searchParams.get("noteId") || ""

  const [selectedNote, setSelectedNote] = useState<string>(initialNoteId)
  const [videoTitle, setVideoTitle] = useState("")
  const [videoScript, setVideoScript] = useState<any | null>(null)
  const [videoMp4Url, setVideoMp4Url] = useState<string | null>(null)
  const [scriptDownloadUrl, setScriptDownloadUrl] = useState<string | null>(null)

  // Use unified useNotes hook
  const { data: notesData, isLoading: notesLoading } = useNotes()
  const notes: StudyNote[] = Array.isArray(notesData)
    ? notesData
    : Array.isArray((notesData as any)?.data)
      ? (notesData as any).data
      : Array.isArray((notesData as any)?.items)
        ? (notesData as any).items
        : Array.isArray((notesData as any)?.documents)
          ? (notesData as any).documents
          : []

  useEffect(() => {
    if ((!selectedNote || !notes.some((n: StudyNote) => n.id === selectedNote)) && notes.length > 0) {
      setSelectedNote(notes[0]?.id || "")
    }
  }, [notes, selectedNote])

  const activeDoc = notes.find((n: StudyNote) => n.id === selectedNote)

  const scriptMutation = useMutation({
    mutationFn: async (data: { note_id: string; title?: string }) => {
      const res = await apiClient.post("/api/v1/ai/video/script", data)
      return res.data
    },
    onSuccess: (resData) => {
      const data = resData?.data || resData
      setVideoScript(data)
      const fPath = data?.filePath || data?.file_path || resData?.filePath || resData?.file_path
      if (fPath) {
        setScriptDownloadUrl(`/api/v1/files/download/${fPath}`)
      }
      toast({ title: "Video script generated!", description: "Narration script ready." })
    },
    onError: (err: any) => {
      toast({
        title: "Script generation failed",
        description: err?.response?.data?.detail || "Ensure AI service is active.",
        variant: "destructive",
      })
    },
  })

  const videoMutation = useMutation({
    mutationFn: async (data: { note_id: string; title?: string }) => {
      const res = await apiClient.post("/api/v1/ai/video", data)
      return res.data
    },
    onSuccess: (resData) => {
      const data = resData?.data || resData
      const fPath = data?.filePath || data?.file_path || resData?.filePath || resData?.file_path
      if (fPath) {
        setVideoMp4Url(`/api/v1/files/download/${fPath}`)
        toast({ title: "MP4 Video generated successfully!", description: "Playable video ready for download." })
      } else {
        toast({ title: "Video generation failed", description: "No video file returned.", variant: "destructive" })
      }
    },
    onError: (err: any) => {
      toast({
        title: "Video generation failed",
        description: err?.response?.data?.detail || "Error rendering MP4 video.",
        variant: "destructive",
      })
    },
  })

  const isPending = scriptMutation.isPending || videoMutation.isPending

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-12">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-space font-extrabold tracking-tight text-[#F7F8FA] flex items-center gap-2">
          <Video className="h-7 w-7 text-[#00FFB2]" /> Video & Lecture Studio
        </h1>
        <p className="text-sm text-[#00FFB2] font-semibold">
          Generate timestamped chapter summaries, narration scripts, or render interactive MP4 video lessons
        </p>
      </div>

      {/* Control Studio */}
      {!videoScript && !videoMp4Url && (
        <div className="glass-card-green rounded-[28px] p-8 border border-[#00FFB2]/30 space-y-6 shadow-[0_0_30px_rgba(0,255,178,0.15)] text-[#F7F8FA]">
          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-2">
              <label className="text-xs font-space font-bold text-[#F7F8FA] flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-[#00FFB2]" /> Choose Study File
              </label>
              <Select value={selectedNote || undefined} onValueChange={setSelectedNote}>
                <SelectTrigger className="bg-black/60 border-[#00FFB2]/30 text-xs font-semibold h-11 rounded-xl text-[#F7F8FA]">
                  <SelectValue placeholder={notesLoading ? "Loading study files..." : "Choose a study file..."} />
                </SelectTrigger>
                <SelectContent className="bg-[#070C12] border-[#00FFB2]/30 text-[#F7F8FA]">
                  {notes.length > 0 ? (
                    notes.map((n: StudyNote) => (
                      <SelectItem key={n.id} value={n.id}>
                        📄 {n.title} ({n.file_type?.toUpperCase() || "DOC"})
                      </SelectItem>
                    ))
                  ) : (
                    <SelectItem value="none" disabled>
                      No processed study notes found
                    </SelectItem>
                  )}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-space font-bold text-[#F7F8FA] flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[#35FFD0]" /> Lesson Title (Optional)
              </label>
              <Input
                placeholder="e.g. Intro to Quantum Mechanics"
                value={videoTitle}
                onChange={(e) => setVideoTitle(e.target.value)}
                className="bg-black/60 border-[#00FFB2]/30 text-xs text-[#F7F8FA] focus:border-[#00FFB2] rounded-xl"
              />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <Button
              onClick={() => selectedNote && scriptMutation.mutate({ note_id: selectedNote, title: videoTitle })}
              disabled={isPending || !selectedNote}
              variant="outline"
              className="h-12 rounded-xl text-xs font-bold btn-glass-green"
            >
              {scriptMutation.isPending ? (
                <Loader2 className="h-5 w-5 animate-spin mr-2" />
              ) : (
                <>
                  <Mic className="h-4 w-4 mr-2" /> Build Narration Script Only
                </>
              )}
            </Button>

            <Button
              onClick={() => selectedNote && videoMutation.mutate({ note_id: selectedNote, title: videoTitle })}
              disabled={isPending || !selectedNote}
              className="h-12 rounded-xl text-xs font-bold btn-primary-green"
            >
              {videoMutation.isPending ? (
                <Loader2 className="h-5 w-5 animate-spin mr-2" />
              ) : (
                <>
                  <Film className="h-4 w-4 mr-2" /> Render Real MP4 Video
                </>
              )}
            </Button>
          </div>
        </div>
      )}

      {/* Loader */}
      {isPending && (
        <CyberLoader label={videoMutation.isPending ? "Rendering slide video frames & audio narration..." : "Generating script with Multi-LLM Engine..."} />
      )}

      {/* MP4 Video Player View */}
      {videoMp4Url && !isPending && (
        <div className="glass-card rounded-[32px] p-8 border border-[#00FFB2]/40 space-y-6 shadow-[0_0_35px_rgba(0,255,178,0.25)]">
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div>
              <h3 className="font-space font-extrabold text-xl text-[#F7F8FA]">{videoTitle || activeDoc?.title || "Video Lesson"}</h3>
              <p className="text-xs text-[#00FFB2] font-mono font-semibold mt-0.5">Playable MP4 Video Rendered</p>
            </div>

            <Button variant="outline" onClick={() => setVideoMp4Url(null)} className="h-9 text-xs btn-glass-green">
              New Studio Video
            </Button>
          </div>

          <div className="space-y-4">
            <video controls className="w-full rounded-2xl border border-[#00FFB2]/30 shadow-2xl bg-black">
              <source src={videoMp4Url} type="video/mp4" />
              Your browser does not support the video tag.
            </video>

            <a href={videoMp4Url} download className="block">
              <Button size="lg" className="w-full font-bold btn-primary-green rounded-xl">
                <Download className="h-5 w-5 mr-2" /> Download MP4 Video File
              </Button>
            </a>
          </div>
        </div>
      )}

      {/* Script & Timeline Display */}
      {videoScript && !videoMp4Url && !isPending && (
        <div className="glass-card rounded-[32px] p-8 border border-[#00FFB2]/30 space-y-6 shadow-[0_0_35px_rgba(0,255,178,0.2)]">
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div>
              <h3 className="font-space font-extrabold text-xl text-[#F7F8FA]">{videoScript.title || "Lesson Script"}</h3>
              <p className="text-xs text-[#00FFB2] font-mono font-semibold mt-0.5">Narration Script & Timed Subtitles</p>
            </div>

            <div className="flex items-center gap-2">
              {scriptDownloadUrl && (
                <a href={scriptDownloadUrl} download>
                  <Button size="sm" className="h-9 text-xs btn-primary-green rounded-xl">
                    Download Script TXT
                  </Button>
                </a>
              )}
              <Button variant="outline" onClick={() => setVideoScript(null)} className="h-9 text-xs btn-glass-green rounded-xl">
                New Script
              </Button>
            </div>
          </div>

          <Tabs defaultValue="narration" className="w-full">
            <TabsList className="bg-black/60 border border-[#00FFB2]/30 p-1 rounded-xl">
              <TabsTrigger value="narration" className="text-xs rounded-lg data-[state=active]:bg-[#00FFB2]/20 data-[state=active]:text-[#00FFB2]">
                <Mic className="h-3.5 w-3.5 mr-1.5 text-[#00FFB2]" /> Voice Narration
              </TabsTrigger>
              <TabsTrigger value="timeline" className="text-xs rounded-lg data-[state=active]:bg-[#35FFD0]/20 data-[state=active]:text-[#35FFD0]">
                <Film className="h-3.5 w-3.5 mr-1.5 text-[#35FFD0]" /> Subtitle Timeline
              </TabsTrigger>
            </TabsList>

            <TabsContent value="narration" className="pt-4">
              <div className="p-6 rounded-2xl bg-black/60 border border-white/10 text-xs text-[#F7F8FA] leading-relaxed font-mono whitespace-pre-wrap">
                {videoScript.narration}
              </div>
            </TabsContent>

            <TabsContent value="timeline" className="pt-4 space-y-3">
              {videoScript.subtitles?.map((sub: any, idx: number) => (
                <div key={idx} className="p-4 rounded-xl bg-black/60 border border-white/10 flex items-center justify-between text-xs font-mono">
                  <span className="text-[#00FFB2] font-bold">{sub.time}</span>
                  <span className="text-[#F7F8FA]">{sub.text}</span>
                </div>
              ))}
            </TabsContent>
          </Tabs>
        </div>
      )}
    </div>
  )
}
