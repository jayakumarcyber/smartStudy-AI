"use client"

import { useState, useEffect } from "react"
import { useSearchParams } from "next/navigation"
import { useMutation } from "@tanstack/react-query"
import { useNotes } from "@/hooks/use-notes"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { toast } from "@/hooks/use-toast"
import apiClient from "@/lib/api-client"
import { FileDown, Loader2, Download, BookOpen, CheckCircle2, FileText } from "lucide-react"

export default function PDFPage() {
  const searchParams = useSearchParams()
  const initialNoteId = searchParams.get("noteId") || ""

  const [selectedNote, setSelectedNote] = useState<string>(initialNoteId)
  const [pdfTitle, setPdfTitle] = useState("")
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null)

  const { data: notesData } = useNotes()
  const notes = Array.isArray(notesData)
    ? notesData
    : Array.isArray((notesData as any)?.data)
      ? (notesData as any).data
      : Array.isArray((notesData as any)?.items)
        ? (notesData as any).items
        : Array.isArray((notesData as any)?.documents)
          ? (notesData as any).documents
          : []

  useEffect(() => {
    if (!selectedNote && notes.length > 0) {
      setSelectedNote(notes[0].id)
    }
  }, [notes, selectedNote])

  const activeDoc = notes.find((n: any) => n.id === selectedNote)

  const generateMutation = useMutation({
    mutationFn: async (data: { note_id: string; title?: string }) => {
      const res = await apiClient.post("/api/v1/ai/pdf", data)
      return res.data
    },
    onSuccess: (resData) => {
      const data = resData?.data || resData
      const fPath = data?.filePath || data?.file_path || resData?.filePath || resData?.file_path
      if (fPath) {
        setDownloadUrl(`/api/v1/files/download/${fPath}`)
      } else {
        setDownloadUrl("#")
      }
      toast({ title: "PDF Study Guide Generated!" })
    },
    onError: (err: any) =>
      toast({
        title: "Failed to generate PDF",
        description: err.response?.data?.detail || "Make sure an uploaded note is selected.",
        variant: "destructive",
      }),
  })

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-space font-extrabold flex items-center gap-2 text-[#F7F8FA]">
            <FileDown className="h-8 w-8 text-[#00FFB2]" /> Smart PDF Export & Vector Engine
          </h1>
          <p className="text-[#00FFB2] text-sm font-semibold mt-1">Compile formatted, publication-ready PDF study guides from your uploaded materials</p>
        </div>
      </div>

      {!downloadUrl ? (
        <Card className="max-w-xl mx-auto glass-card-green border border-[#00FFB2]/30 rounded-[28px] shadow-[0_0_30px_rgba(0,255,178,0.15)] text-[#F7F8FA]">
          <CardHeader>
            <CardTitle className="text-xl font-space font-bold text-[#F7F8FA]">Generate PDF Study Guide</CardTitle>
            <CardDescription className="text-xs text-[#9CA3AF]">Select an uploaded file to format into a PDF document</CardDescription>
          </CardHeader>

          <CardContent className="space-y-6">
            <div className="space-y-2">
              <label className="text-xs font-space font-bold flex items-center text-[#F7F8FA]">
                <BookOpen className="h-4 w-4 mr-2 text-[#00FFB2]" /> Select Study File
              </label>
              <Select value={selectedNote} onValueChange={setSelectedNote}>
                <SelectTrigger className="bg-black/60 border-[#00FFB2]/30 text-xs font-semibold h-11 rounded-xl text-[#F7F8FA]">
                  <SelectValue placeholder="Choose a note file..." />
                </SelectTrigger>
                <SelectContent className="bg-[#070C12] border-[#00FFB2]/30 text-[#F7F8FA]">
                  {Array.isArray(notes) && notes.length > 0 ? (
                    notes.map((n: any) => (
                      <SelectItem key={n.id} value={n.id}>
                        📄 {n.title} ({n.file_type || n.fileType || "DOC"})
                      </SelectItem>
                    ))
                  ) : (
                    <SelectItem value="none" disabled>
                      No study notes uploaded yet
                    </SelectItem>
                  )}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-space font-bold text-[#F7F8FA]">Document Title (Optional)</label>
              <Input
                value={pdfTitle}
                onChange={(e) => setPdfTitle(e.target.value)}
                placeholder={activeDoc?.title || "e.g. Complete Revision Guide"}
                className="bg-black/60 border-[#00FFB2]/30 text-xs text-[#F7F8FA] focus:border-[#00FFB2] rounded-xl"
              />
            </div>

            <Button
              className="w-full text-sm font-bold py-6 btn-primary-green rounded-xl"
              disabled={!selectedNote || generateMutation.isPending}
              onClick={() => generateMutation.mutate({ note_id: selectedNote, title: pdfTitle || undefined })}
            >
              {generateMutation.isPending ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : <FileText className="h-5 w-5 mr-2" />}
              {generateMutation.isPending ? "Formatting PDF Document..." : "Generate PDF Notes"}
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Card className="max-w-xl mx-auto glass-card border border-[#00E676]/40 rounded-[28px] text-[#F7F8FA] shadow-[0_0_40px_rgba(0,230,118,0.2)]">
          <CardContent className="p-8 text-center space-y-6">
            <div className="p-4 rounded-full bg-[#00E676]/15 text-[#00E676] border border-[#00E676]/30 w-20 h-20 mx-auto flex items-center justify-center">
              <CheckCircle2 className="h-10 w-10" />
            </div>

            <div>
              <h2 className="text-2xl font-space font-bold text-[#F7F8FA]">PDF Ready!</h2>
              <p className="text-xs text-[#9CA3AF] mt-1 font-light">
                Your PDF study guide ({activeDoc?.title || "Notes"}) has been compiled.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row justify-center gap-3 pt-2">
              <a href={downloadUrl} download className="w-full sm:w-auto">
                <Button size="lg" className="w-full font-bold px-8 btn-primary-green rounded-xl">
                  <Download className="h-5 w-5 mr-2" /> Download PDF File
                </Button>
              </a>
              <Button variant="outline" size="lg" onClick={() => setDownloadUrl(null)} className="btn-glass-green rounded-xl">
                Generate Another
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
