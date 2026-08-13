"use client"

import { useState } from "react"
import { useSearchParams } from "next/navigation"
import { useMutation } from "@tanstack/react-query"
import { useNotes } from "@/hooks/use-notes"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { toast } from "@/hooks/use-toast"
import apiClient from "@/lib/api-client"
import { Languages, Loader2, BookOpen, ArrowRightLeft, Copy, Check, Download } from "lucide-react"

const targetLanguages = [
  { value: "en", label: "English 🇬🇧" },
  { value: "ta", label: "Tamil 🇮🇳" },
  { value: "hi", label: "Hindi 🇮🇳" },
  { value: "fr", label: "French 🇫🇷" },
  { value: "de", label: "German 🇩🇪" },
  { value: "es", label: "Spanish 🇪🇸" },
  { value: "ja", label: "Japanese 🇯🇵" },
  { value: "ar", label: "Arabic 🇸🇦" },
]

export default function TranslationPage() {
  const searchParams = useSearchParams()
  const initialNoteId = searchParams.get("noteId") || ""

  const [selectedNote, setSelectedNote] = useState<string>(initialNoteId)
  const [targetLang, setTargetLang] = useState("ta")
  const [translationText, setTranslationText] = useState<string | null>(null)
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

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
  const activeDoc = notes.find((n: any) => n.id === selectedNote)

  const translateMutation = useMutation({
    mutationFn: async (data: { note_id: string; target_language: string }) => {
      const res = await apiClient.post("/api/v1/ai/translate", data)
      return res.data
    },
    onSuccess: (resData) => {
      const data = resData?.data || resData
      setTranslationText(data?.text || "Translation complete.")
      const fPath = data?.filePath || data?.file_path || resData?.filePath || resData?.file_path
      if (fPath) {
        setDownloadUrl(`/api/v1/files/download/${fPath}`)
      } else {
        setDownloadUrl(null)
      }
      toast({ title: "Translation Complete!" })
    },
    onError: (err: any) =>
      toast({
        title: "Failed to translate note",
        description: err.response?.data?.detail || "Make sure an uploaded file is selected.",
        variant: "destructive",
      }),
  })

  const handleCopy = () => {
    if (!translationText) return
    navigator.clipboard.writeText(translationText)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
    toast({ title: "Translation copied to clipboard!" })
  }

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-space font-extrabold flex items-center gap-2 text-[#F7F8FA]">
            <Languages className="h-8 w-8 text-[#00FFB2]" /> Multilingual Translation Studio
          </h1>
          <p className="text-[#00FFB2] text-sm font-semibold mt-1">Translate study notes into 100+ languages preserving academic terminology</p>
        </div>

        {translationText && (
          <div className="flex items-center gap-2">
            {downloadUrl && (
              <a href={downloadUrl} download>
                <Button size="sm" className="btn-primary-green">
                  <Download className="h-4 w-4 mr-1" /> Download PDF
                </Button>
              </a>
            )}
            <Button size="sm" onClick={handleCopy} className="btn-glass-green">
              {copied ? <Check className="h-4 w-4 mr-1 text-[#00E676]" /> : <Copy className="h-4 w-4 mr-1" />}
              {copied ? "Copied" : "Copy Translation"}
            </Button>
          </div>
        )}
      </div>

      {!translationText ? (
        <Card className="max-w-xl mx-auto border border-[#00FFB2]/30 bg-black/60 backdrop-blur-2xl text-[#F7F8FA] rounded-[28px] shadow-[0_0_30px_rgba(0,255,178,0.15)]">
          <CardHeader>
            <CardTitle className="text-xl font-space font-bold text-[#F7F8FA]">Translate Study File</CardTitle>
            <CardDescription className="text-xs text-[#9CA3AF]">Select an uploaded file and target language</CardDescription>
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
                  {Array.isArray(notes) && notes.map((n: any) => (
                    <SelectItem key={n.id} value={n.id}>
                      📄 {n.title} ({n.file_type || n.fileType || "DOC"})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-space font-bold text-[#F7F8FA]">Target Language</label>
              <Select value={targetLang} onValueChange={setTargetLang}>
                <SelectTrigger className="bg-black/60 border-[#00FFB2]/30 text-xs font-semibold h-11 rounded-xl text-[#F7F8FA]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-[#070C12] border-[#00FFB2]/30 text-[#F7F8FA]">
                  {targetLanguages.map((l) => (
                    <SelectItem key={l.value} value={l.value}>
                      {l.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Button
              className="w-full text-sm font-bold py-6 btn-primary-green rounded-xl"
              disabled={!selectedNote || translateMutation.isPending}
              onClick={() => translateMutation.mutate({ note_id: selectedNote, target_language: targetLang })}
            >
              {translateMutation.isPending ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : <ArrowRightLeft className="h-5 w-5 mr-2" />}
              {translateMutation.isPending ? "Translating Document..." : "Translate Study Notes"}
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <Button variant="outline" size="sm" onClick={() => setTranslationText(null)} className="btn-glass-green">
              ← Translate Another File
            </Button>
            <Badge className="text-xs font-mono uppercase bg-[#00FFB2]/20 text-[#00FFB2] border-[#00FFB2]/40">
              Target: {targetLanguages.find((l) => l.value === targetLang)?.label}
            </Badge>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {/* Original Text */}
            <Card className="glass-card rounded-[22px] border border-white/10">
              <CardHeader className="py-3 border-b border-white/10">
                <CardTitle className="text-xs font-mono font-bold uppercase tracking-wider text-[#9CA3AF]">
                  Original Text ({activeDoc?.title || "Uploaded Material"})
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4">
                <p className="text-xs text-[#9CA3AF] leading-relaxed max-h-96 overflow-y-auto whitespace-pre-wrap font-mono">
                  {activeDoc?.content_text || "Original text content."}
                </p>
              </CardContent>
            </Card>

            {/* Translated Text */}
            <Card className="glass-card rounded-[22px] border border-[#00FFB2]/30">
              <CardHeader className="py-3 border-b border-[#00FFB2]/20 bg-[#00FFB2]/10">
                <CardTitle className="text-xs font-mono font-bold uppercase tracking-wider text-[#00FFB2]">
                  Translated Content ({targetLanguages.find((l) => l.value === targetLang)?.label})
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4">
                <p className="text-sm text-[#F7F8FA] leading-relaxed max-h-96 overflow-y-auto whitespace-pre-wrap font-jakarta font-light">
                  {translationText}
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  )
}
