"use client"

import { useState, useEffect } from "react"
import { useSearchParams } from "next/navigation"
import { useMutation } from "@tanstack/react-query"
import { useNotes, StudyNote } from "@/hooks/use-notes"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { toast } from "@/hooks/use-toast"
import apiClient from "@/lib/api-client"
import { FileText, Loader2, BookOpen, Copy, Check, Sparkles, Download, ArrowRight } from "lucide-react"
import { CyberLoader } from "@/components/ui/cyber-loader"

export default function SummaryPage() {
  const searchParams = useSearchParams()
  const initialNoteId = searchParams.get("noteId") || ""

  const [selectedNote, setSelectedNote] = useState<string>(initialNoteId)
  const [styleMode, setStyleMode] = useState("detailed")
  const [summaryResult, setSummaryResult] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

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

  const generateMutation = useMutation({
    mutationFn: async (data: { note_id: string; style: string }) => {
      const res = await apiClient.post("/api/v1/ai/summary", data)
      return res.data.data
    },
    onSuccess: (data) => {
      const text = data?.text || data?.summary || data?.content || "Summary generated successfully."
      setSummaryResult(text)
      toast({ title: "Summary generated!", description: "AI summary is ready." })
    },
    onError: (err: any) => {
      toast({
        title: "Summary generation failed",
        description: err?.response?.data?.detail || "Make sure AI service is running.",
        variant: "destructive",
      })
    },
  })

  const handleCopy = () => {
    if (!summaryResult) return
    navigator.clipboard.writeText(summaryResult)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleDownloadTxt = () => {
    if (!summaryResult) return
    const element = document.createElement("a")
    const file = new Blob([summaryResult], { type: "text/plain" })
    element.href = URL.createObjectURL(file)
    element.download = "SmartStudy_AI_Summary.txt"
    document.body.appendChild(element)
    element.click()
    document.body.removeChild(element)
  }

  const activeDoc = notes.find((n: StudyNote) => n.id === selectedNote)

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-12">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-space font-extrabold tracking-tight text-[#F7F8FA] flex items-center gap-2">
          <FileText className="h-7 w-7 text-[#00FFB2]" /> AI Instant Summary Generator
        </h1>
        <p className="text-sm text-[#00FFB2] font-semibold">
          Synthesize study notes into executive bullet points, key concepts, and actionable takeaways
        </p>
      </div>

      {/* Control Studio Card */}
      <div className="glass-card-green rounded-[28px] p-8 border border-[#00FFB2]/30 space-y-6 shadow-[0_0_30px_rgba(0,255,178,0.15)]">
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
              <Sparkles className="h-4 w-4 text-[#35FFD0]" /> Synthesis Mode
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setStyleMode("brief")}
                className={`h-11 px-3 rounded-xl text-xs font-bold transition-all ${
                  styleMode === "brief"
                    ? "bg-[#00FFB2]/20 text-[#00FFB2] border border-[#00FFB2]/60 shadow-[0_0_20px_rgba(0,255,178,0.25)]"
                    : "bg-black/60 border border-white/10 text-[#9CA3AF] hover:text-white"
                }`}
              >
                ⚡ Executive Brief
              </button>
              <button
                onClick={() => setStyleMode("detailed")}
                className={`h-11 px-3 rounded-xl text-xs font-bold transition-all ${
                  styleMode === "detailed"
                    ? "bg-[#00FFB2]/20 text-[#00FFB2] border border-[#00FFB2]/60 shadow-[0_0_20px_rgba(0,255,178,0.25)]"
                    : "bg-black/60 border border-white/10 text-[#9CA3AF] hover:text-white"
                }`}
              >
                📚 Comprehensive Notes
              </button>
            </div>
          </div>
        </div>

        <Button
          onClick={() => selectedNote && generateMutation.mutate({ note_id: selectedNote, style: styleMode })}
          disabled={generateMutation.isPending || !selectedNote}
          className="w-full h-12 rounded-xl text-sm font-bold btn-primary-green"
        >
          {generateMutation.isPending ? (
            <Loader2 className="h-5 w-5 animate-spin mr-2" />
          ) : (
            <>
              Synthesize Summary <ArrowRight className="h-4 w-4 ml-2" />
            </>
          )}
        </Button>
      </div>

      {/* Loader */}
      {generateMutation.isPending && (
        <CyberLoader label="Synthesizing document context with Multi-LLM RAG Engine..." />
      )}

      {/* Output Display */}
      {summaryResult && !generateMutation.isPending && (
        <div className="glass-card rounded-[28px] p-8 border border-[#00FFB2]/30 space-y-4 relative shadow-[0_0_35px_rgba(0,255,178,0.2)]">
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div>
              <h3 className="font-space font-extrabold text-lg text-[#F7F8FA]">
                {activeDoc?.title || "Study Note"} Executive Summary
              </h3>
              <p className="text-xs text-[#00FFB2] uppercase tracking-wider font-mono font-semibold">
                Mode: {styleMode}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={handleCopy} className="h-9 text-xs btn-glass-green">
                {copied ? <Check className="h-4 w-4 mr-1 text-[#00E676]" /> : <Copy className="h-4 w-4 mr-1 text-[#00FFB2]" />}
                {copied ? "Copied!" : "Copy"}
              </Button>
              <Button variant="outline" size="sm" onClick={handleDownloadTxt} className="h-9 text-xs btn-glass-green">
                <Download className="h-4 w-4 mr-1 text-[#35FFD0]" /> Export (.txt)
              </Button>
            </div>
          </div>

          <div className="whitespace-pre-wrap text-sm text-[#F7F8FA] leading-relaxed font-jakarta font-light pt-2">
            {summaryResult}
          </div>
        </div>
      )}
    </div>
  )
}
