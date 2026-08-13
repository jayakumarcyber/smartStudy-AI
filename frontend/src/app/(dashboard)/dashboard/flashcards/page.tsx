"use client"

import { useState, useEffect } from "react"
import { useSearchParams } from "next/navigation"
import { useMutation } from "@tanstack/react-query"
import { useNotes, StudyNote } from "@/hooks/use-notes"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Progress } from "@/components/ui/progress"
import { toast } from "@/hooks/use-toast"
import apiClient from "@/lib/api-client"
import { Layers, ChevronLeft, ChevronRight, Loader2, BookOpen, RotateCw, CheckCircle2, Sparkles, ArrowRight, Download } from "lucide-react"
import { CyberLoader } from "@/components/ui/cyber-loader"
import { MotionDiv } from "@/components/motion-div"

interface Flashcard {
  id: string
  front: string
  back: string
}

export default function FlashcardsPage() {
  const searchParams = useSearchParams()
  const initialNoteId = searchParams.get("noteId") || ""

  const [selectedNote, setSelectedNote] = useState<string>(initialNoteId)
  const [numCards, setNumCards] = useState("10")
  const [cards, setCards] = useState<Flashcard[] | null>(null)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [masteredCount, setMasteredCount] = useState(0)
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null)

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
    mutationFn: async () => {
      const res = await apiClient.post("/api/v1/ai/flashcards", {
        note_id: selectedNote,
        num_cards: parseInt(numCards),
      })
      return res.data
    },
    onSuccess: (resData) => {
      const data = resData?.data || resData
      const rawCards = data?.cards || data?.items || (Array.isArray(data) ? data : [])
      const mapped = rawCards.map((c: any, i: number) => ({
        id: c.id || `c-${i}`,
        front: c.front || c.question,
        back: c.back || c.answer,
      }))
      const fPath = data?.filePath || data?.file_path || resData?.filePath || resData?.file_path
      if (fPath) {
        setDownloadUrl(`/api/v1/files/download/${fPath}`)
      } else {
        setDownloadUrl(null)
      }
      setCards(mapped)
      setCurrentIndex(0)
      setFlipped(false)
      setMasteredCount(0)
      toast({ title: "Flashcards generated!", description: `${mapped.length} 3D study cards created.` })
    },
    onError: (err: any) => {
      toast({
        title: "Flashcard generation failed",
        description: err?.response?.data?.detail || "Make sure AI service is running.",
        variant: "destructive",
      })
    },
  })

  const handleNext = () => {
    if (!cards) return
    setFlipped(false)
    setCurrentIndex((prev) => (prev + 1) % cards.length)
  }

  const handlePrev = () => {
    if (!cards) return
    setFlipped(false)
    setCurrentIndex((prev) => (prev - 1 + cards.length) % cards.length)
  }

  const handleMastered = () => {
    setMasteredCount((c) => c + 1)
    handleNext()
  }

  const currentCard = cards?.[currentIndex]

  return (
    <div className="space-y-8 max-w-4xl mx-auto pb-12">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-space font-extrabold tracking-tight text-[#F7F8FA] flex items-center gap-2">
          <Layers className="h-7 w-7 text-[#00FFB2]" /> Spaced-Repetition Flashcards
        </h1>
        <p className="text-sm text-[#00FFB2] font-semibold">
          Master key concepts & active recall decks powered by SM-2 spaced repetition algorithms
        </p>
      </div>

      {/* Deck Controls */}
      {!cards && (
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
                <Sparkles className="h-4 w-4 text-[#35FFD0]" /> Deck Size
              </label>
              <Select value={numCards} onValueChange={setNumCards}>
                <SelectTrigger className="bg-black/60 border-[#00FFB2]/30 text-xs font-semibold h-11 rounded-xl text-[#F7F8FA]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-[#070C12] border-[#00FFB2]/30 text-[#F7F8FA]">
                  <SelectItem value="5">5 Cards (Quick Review)</SelectItem>
                  <SelectItem value="10">10 Cards (Standard Deck)</SelectItem>
                  <SelectItem value="15">15 Cards (Deep Study)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <Button
            onClick={() => selectedNote && generateMutation.mutate()}
            disabled={generateMutation.isPending || !selectedNote}
            className="w-full h-12 rounded-xl text-sm font-bold btn-primary-green"
          >
            {generateMutation.isPending ? (
              <Loader2 className="h-5 w-5 animate-spin mr-2" />
            ) : (
              <>
                Generate 3D Flashcard Deck <ArrowRight className="h-4 w-4 ml-2" />
              </>
            )}
          </Button>
        </div>
      )}

      {/* Loader */}
      {generateMutation.isPending && (
        <CyberLoader label="Extracting study terms with Multi-LLM RAG Engine..." />
      )}

      {/* Active Deck View */}
      {cards && currentCard && !generateMutation.isPending && (
        <div className="space-y-6">
          {/* Deck Progress Bar */}
          <div className="glass-card rounded-2xl p-4 border border-[#00FFB2]/30 space-y-2 shadow-[0_0_20px_rgba(0,255,178,0.15)]">
            <div className="flex justify-between items-center text-xs font-bold text-[#F7F8FA]">
              <span>Card {currentIndex + 1} of {cards.length}</span>
              <div className="flex items-center gap-3">
                {downloadUrl && (
                  <a href={downloadUrl} download>
                    <Button size="sm" className="h-7 px-3 text-xs btn-primary-green rounded-lg">
                      <Download className="h-3.5 w-3.5 mr-1" /> Download PDF
                    </Button>
                  </a>
                )}
                <span className="text-[#00FFB2] font-mono">Mastered: {masteredCount}</span>
              </div>
            </div>
            <Progress value={((currentIndex + 1) / cards.length) * 100} className="h-2 bg-black/60" />
          </div>

          {/* 3D Flip Card */}
          <div
            onClick={() => setFlipped(!flipped)}
            className="cursor-pointer perspective-1000 group h-80"
          >
            <MotionDiv
              animate={{ rotateY: flipped ? 180 : 0 }}
              transition={{ duration: 0.5, ease: "easeInOut" }}
              style={{ transformStyle: "preserve-3d" }}
              className="w-full h-full relative"
            >
              {/* Card Front */}
              <div className={`absolute inset-0 glass-card rounded-[28px] p-8 border border-[#00FFB2]/30 flex flex-col justify-between text-center backdrop-blur-2xl shadow-[0_20px_50px_rgba(0,0,0,0.6)] ${flipped ? "hidden" : "block"}`}>
                <div className="flex items-center justify-between text-xs font-mono font-bold text-[#00FFB2] uppercase tracking-wider">
                  <span>Question / Concept</span>
                  <RotateCw className="h-4 w-4 text-[#9CA3AF] group-hover:rotate-180 transition-transform duration-500" />
                </div>

                <p className="text-2xl font-space font-extrabold text-[#F7F8FA] leading-relaxed my-auto">
                  {currentCard.front}
                </p>

                <p className="text-xs text-[#9CA3AF] italic font-light">
                  Click card to flip & reveal answer
                </p>
              </div>

              {/* Card Back */}
              <div
                style={{ transform: "rotateY(180deg)" }}
                className={`absolute inset-0 glass-card rounded-[28px] p-8 border border-[#35FFD0]/40 bg-[#070C12]/95 flex flex-col justify-between text-center backdrop-blur-2xl shadow-[0_0_35px_rgba(0,255,178,0.25)] ${flipped ? "block" : "hidden"}`}
              >
                <div className="flex items-center justify-between text-xs font-mono font-bold text-[#35FFD0] uppercase tracking-wider">
                  <span>Answer / Definition</span>
                  <RotateCw className="h-4 w-4 text-[#9CA3AF]" />
                </div>

                <p className="text-xl font-space font-bold text-[#F7F8FA] leading-relaxed my-auto">
                  {currentCard.back}
                </p>

                <p className="text-xs text-[#00FFB2] italic font-semibold">
                  Got it right? Click Mark Mastered below!
                </p>
              </div>
            </MotionDiv>
          </div>

          {/* Action Bar */}
          <div className="flex items-center justify-between gap-4">
            <Button variant="outline" onClick={handlePrev} className="h-11 px-5 rounded-xl btn-glass-green">
              <ChevronLeft className="h-4 w-4 mr-1" /> Previous
            </Button>

            <Button onClick={handleMastered} className="h-11 px-6 rounded-xl text-xs font-bold btn-primary-green">
              <CheckCircle2 className="h-4 w-4 mr-1.5" /> Mark Mastered
            </Button>

            <Button variant="outline" onClick={handleNext} className="h-11 px-5 rounded-xl btn-glass-green">
              Next <ChevronRight className="h-4 w-4 ml-1" />
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
