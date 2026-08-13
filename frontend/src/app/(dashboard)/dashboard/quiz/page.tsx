"use client"

import { useState, useEffect } from "react"
import { useSearchParams } from "next/navigation"
import { useMutation } from "@tanstack/react-query"
import { useNotes, StudyNote } from "@/hooks/use-notes"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { toast } from "@/hooks/use-toast"
import apiClient from "@/lib/api-client"
import { Brain, CheckCircle2, XCircle, Loader2, Timer, RefreshCw, BookOpen, Sparkles, Award, ArrowRight, Download } from "lucide-react"
import { CyberLoader } from "@/components/ui/cyber-loader"
import { MotionDiv } from "@/components/motion-div"

interface Question {
  id: string
  type?: string
  question: string
  options?: string[]
  correct_answer: string
  explanation?: string
}

export default function QuizPage() {
  const searchParams = useSearchParams()
  const initialNoteId = searchParams.get("noteId") || ""

  const [selectedNote, setSelectedNote] = useState<string>(initialNoteId)
  const [difficulty, setDifficulty] = useState("medium")
  const [numQuestions, setNumQuestions] = useState("5")
  const [quizQuestions, setQuizQuestions] = useState<Question[] | null>(null)
  const [userAnswers, setUserAnswers] = useState<Record<string, string>>({})
  const [submitted, setSubmitted] = useState(false)
  const [score, setScore] = useState(0)

  const [secondsElapsed, setSecondsElapsed] = useState(0)
  const [isTimerRunning, setIsTimerRunning] = useState(false)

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

  useEffect(() => {
    let interval: any = null
    if (isTimerRunning) {
      interval = setInterval(() => setSecondsElapsed((sec) => sec + 1), 1000)
    } else {
      clearInterval(interval)
    }
    return () => clearInterval(interval)
  }, [isTimerRunning])

  const generateMutation = useMutation({
    mutationFn: async () => {
      const res = await apiClient.post("/api/v1/ai/quiz", {
        note_id: selectedNote,
        num_questions: parseInt(numQuestions),
        difficulty,
        question_types: ["multiple_choice", "true_false"],
      })
      return res.data
    },
    onSuccess: (resData) => {
      const data = resData?.data || resData
      const rawQuestions = data?.questions || data?.items || (Array.isArray(data) ? data : [])
      const mapped = rawQuestions.map((q: any, i: number) => ({
        id: q.id || `q-${i}`,
        type: q.type || "multiple_choice",
        question: q.question,
        options: q.options || ["True", "False"],
        correct_answer: q.correct_answer || q.correctAnswer || q.answer,
        explanation: q.explanation,
      }))
      const fPath = data?.filePath || data?.file_path || resData?.filePath || resData?.file_path
      if (fPath) {
        setDownloadUrl(`/api/v1/files/download/${fPath}`)
      } else {
        setDownloadUrl(null)
      }
      setQuizQuestions(mapped)
      setUserAnswers({})
      setSubmitted(false)
      setScore(0)
      setSecondsElapsed(0)
      setIsTimerRunning(true)
      toast({ title: "Quiz arena ready!", description: `${mapped.length} questions loaded.` })
    },
    onError: (err: any) => {
      toast({
        title: "Quiz generation failed",
        description: err?.response?.data?.detail || "Ensure AI service is active.",
        variant: "destructive",
      })
    },
  })

  const handleOptionSelect = (qId: string, option: string) => {
    if (submitted) return
    setUserAnswers((prev) => ({ ...prev, [qId]: option }))
  }

  const handleSubmitQuiz = () => {
    if (!quizQuestions) return
    setIsTimerRunning(false)
    let correctCount = 0
    quizQuestions.forEach((q) => {
      if (userAnswers[q.id] === q.correct_answer) {
        correctCount++
      }
    })
    setScore(correctCount)
    setSubmitted(true)
    toast({ title: "Quiz submitted!", description: `Final Score: ${correctCount}/${quizQuestions.length}` })
  }

  const formatTimer = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60)
    const secs = totalSeconds % 60
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`
  }

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-12">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-space font-extrabold tracking-tight text-[#F7F8FA] flex items-center gap-2">
          <Brain className="h-7 w-7 text-[#00FFB2]" /> Interactive Quiz Arena
        </h1>
        <p className="text-sm text-[#00FFB2] font-semibold">
          Test recall with adaptive quizzes, instant grading, and step-by-step explanations
        </p>
      </div>

      {/* Quiz Config Panel */}
      {!quizQuestions && (
        <div className="glass-card-green rounded-[28px] p-8 border border-[#00FFB2]/30 space-y-6 shadow-[0_0_30px_rgba(0,255,178,0.15)]">
          <div className="grid gap-6 md:grid-cols-3">
            <div className="space-y-2 md:col-span-1">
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
                <Sparkles className="h-4 w-4 text-[#35FFD0]" /> Difficulty Level
              </label>
              <Select value={difficulty} onValueChange={setDifficulty}>
                <SelectTrigger className="bg-black/60 border-[#00FFB2]/30 text-xs font-semibold h-11 rounded-xl text-[#F7F8FA]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-[#070C12] border-[#00FFB2]/30 text-[#F7F8FA]">
                  <SelectItem value="easy">🌱 Easy Warmup</SelectItem>
                  <SelectItem value="medium">⚡ Medium Challenge</SelectItem>
                  <SelectItem value="hard">🔥 Hard / Exam Level</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-space font-bold text-[#F7F8FA] flex items-center gap-2">
                <Award className="h-4 w-4 text-[#00D084]" /> Questions
              </label>
              <Select value={numQuestions} onValueChange={setNumQuestions}>
                <SelectTrigger className="bg-black/60 border-[#00FFB2]/30 text-xs font-semibold h-11 rounded-xl text-[#F7F8FA]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-[#070C12] border-[#00FFB2]/30 text-[#F7F8FA]">
                  <SelectItem value="3">3 Questions</SelectItem>
                  <SelectItem value="5">5 Questions</SelectItem>
                  <SelectItem value="10">10 Questions</SelectItem>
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
                Enter Quiz Arena <ArrowRight className="h-4 w-4 ml-2" />
              </>
            )}
          </Button>
        </div>
      )}

      {/* Loader */}
      {generateMutation.isPending && (
        <CyberLoader label="Synthesizing arena questions with Multi-LLM RAG Engine..." />
      )}

      {/* Active Arena */}
      {quizQuestions && !generateMutation.isPending && (
        <div className="space-y-6">
          {/* Telemetry Bar */}
          <div className="glass-card rounded-2xl p-4 border border-[#00FFB2]/30 flex items-center justify-between shadow-[0_0_20px_rgba(0,255,178,0.15)]">
            <div className="flex items-center gap-2 font-mono text-sm font-bold text-[#00FFB2]">
              <Timer className="h-4 w-4 animate-pulse" /> {formatTimer(secondsElapsed)}
            </div>

            {submitted && (
              <div className="text-sm font-space font-extrabold text-[#F7F8FA] flex items-center gap-2">
                <Award className="h-5 w-5 text-[#00FFB2]" /> Score: {score} / {quizQuestions.length} ({Math.round((score / quizQuestions.length) * 100)}%)
              </div>
            )}

            <div className="flex items-center gap-2">
              {downloadUrl && (
                <a href={downloadUrl} download>
                  <Button size="sm" className="h-9 text-xs btn-primary-green rounded-xl">
                    <Download className="h-3.5 w-3.5 mr-1" /> Download PDF
                  </Button>
                </a>
              )}
              <Button
                variant="outline"
                size="sm"
                onClick={() => setQuizQuestions(null)}
                className="h-9 text-xs btn-glass-green rounded-xl"
              >
                <RefreshCw className="h-3.5 w-3.5 mr-1" /> New Quiz Arena
              </Button>
            </div>
          </div>

          {/* Question Cards */}
          <div className="space-y-5">
            {quizQuestions.map((q, idx) => {
              const selectedOpt = userAnswers[q.id]

              return (
                <MotionDiv
                  key={q.id}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: idx * 0.05 }}
                  className="glass-card rounded-[22px] p-6 md:p-8 border border-[#00FFB2]/20 space-y-4"
                >
                  <h3 className="font-space font-extrabold text-[#F7F8FA] text-base leading-snug">
                    <span className="text-[#00FFB2] font-mono mr-2">Q{idx + 1}.</span> {q.question}
                  </h3>

                  <div className="grid gap-2.5">
                    {q.options?.map((opt, oIdx) => {
                      const isSelected = selectedOpt === opt
                      const isCorrect = q.correct_answer === opt

                      let style = "bg-black/60 border-white/10 text-[#9CA3AF] hover:border-[#00FFB2]/40 hover:text-[#F7F8FA]"
                      if (submitted) {
                        if (isCorrect) style = "bg-[#00E676]/20 border-[#00E676]/60 text-[#00E676] font-bold"
                        else if (isSelected && !isCorrect) style = "bg-red-500/20 border-red-500/50 text-red-300"
                      } else if (isSelected) {
                        style = "bg-[#00FFB2]/20 border-[#00FFB2]/60 text-[#00FFB2] font-bold shadow-[0_0_15px_rgba(0,255,178,0.2)]"
                      }

                      return (
                        <button
                          key={oIdx}
                          onClick={() => handleOptionSelect(q.id, opt)}
                          disabled={submitted}
                          className={`w-full p-4 rounded-xl border text-xs text-left transition-all flex items-center justify-between ${style}`}
                        >
                          <span>{opt}</span>
                          {submitted && isCorrect && <CheckCircle2 className="h-4 w-4 text-[#00E676]" />}
                          {submitted && isSelected && !isCorrect && <XCircle className="h-4 w-4 text-red-400" />}
                        </button>
                      )
                    })}
                  </div>

                  {submitted && q.explanation && (
                    <div className="p-4 rounded-2xl bg-black/60 border border-[#00FFB2]/30 text-xs text-[#F7F8FA] leading-relaxed mt-2 font-jakarta font-light">
                      <span className="font-bold text-[#00FFB2]">Explanation:</span> {q.explanation}
                    </div>
                  )}
                </MotionDiv>
              )
            })}
          </div>

          {!submitted && (
            <Button
              onClick={handleSubmitQuiz}
              disabled={Object.keys(userAnswers).length < quizQuestions.length}
              className="w-full h-12 rounded-xl text-sm font-bold btn-primary-green"
            >
              Submit Quiz & Lock Score
            </Button>
          )}
        </div>
      )}
    </div>
  )
}
