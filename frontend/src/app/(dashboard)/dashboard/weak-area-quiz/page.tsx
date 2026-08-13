"use client"

import { useState, useEffect } from "react"
import { useQuery, useMutation } from "@tanstack/react-query"
import { MotionDiv } from "@/components/motion-div"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { Brain, CheckCircle2, XCircle, BookOpen, AlertTriangle } from "lucide-react"
import apiClient from "@/lib/api-client"

interface QuizQuestion {
  question: string
  options: string[]
  correct_answer: string
  explanation?: string
}

export default function WeakAreaQuizPage() {
  const [selectedNote, setSelectedNote] = useState("")
  const [subject, setSubject] = useState("General")
  const [numQuestions, setNumQuestions] = useState("5")
  const [difficulty, setDifficulty] = useState("medium")
  const [answers, setAnswers] = useState<Record<number, string>>({})
  const [submitted, setSubmitted] = useState(false)
  const [score, setScore] = useState(0)

  const { data: notesData } = useQuery({
    queryKey: ["notes"],
    queryFn: async () => {
      const res = await apiClient.get("/api/v1/files")
      const d = res.data
      return Array.isArray(d) ? d : (d?.documents || d?.items || [])
    },
  })

  const notes = Array.isArray(notesData) ? notesData : []

  const mutation = useMutation({
    mutationFn: async (data: { subject: string; num_questions: number; difficulty: string }) => {
      const res = await apiClient.post("/api/v1/weak-area-quiz", data)
      return res.data
    },
  })

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault()
    mutation.mutate({ subject, num_questions: parseInt(numQuestions), difficulty })
    setAnswers({})
    setSubmitted(false)
    setScore(0)
  }

  const handleAnswerSelect = (qIndex: number, answer: string) => {
    setAnswers((prev) => ({ ...prev, [qIndex]: answer }))
  }

  const handleSubmitQuiz = () => {
    let correct = 0
    mutation.data?.questions?.forEach((q: QuizQuestion, i: number) => {
      if (answers[i] === q.correct_answer) correct++
    })
    setScore(correct)
    setSubmitted(true)
  }

  const questions = mutation.data?.questions || []

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <AlertTriangle className="h-8 w-8 text-amber-500" /> Weak Area Quiz Engine
        </h1>
        <p className="text-muted-foreground mt-1">Target and strengthen weak topics extracted from your previous quiz performance and study notes</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-1 border-2 border-amber-500/20 shadow-md">
          <CardHeader>
            <CardTitle className="text-lg font-bold">Weak Area Setup</CardTitle>
            <CardDescription>Configure target subject or select a note file</CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleGenerate} className="space-y-4">
              <div className="space-y-2">
                <Label className="font-bold text-xs uppercase tracking-wider flex items-center">
                  <BookOpen className="h-3.5 w-3.5 mr-1 text-primary" /> Study Note Context (Optional)
                </Label>
                <Select value={selectedNote} onValueChange={(val) => {
                  setSelectedNote(val)
                  const doc = Array.isArray(notes) ? notes.find((n: any) => n.id === val) : null
                  if (doc?.subject) setSubject(doc.subject)
                }}>
                  <SelectTrigger className="font-medium">
                    <SelectValue placeholder="Choose a note file..." />
                  </SelectTrigger>
                  <SelectContent>
                    {Array.isArray(notes) && notes.map((n: any) => (
                      <SelectItem key={n.id} value={n.id}>
                        📄 {n.title} ({n.file_type || n.fileType || "DOC"})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="subject" className="font-bold text-xs uppercase tracking-wider">
                  Target Subject / Topic
                </Label>
                <Input
                  id="subject"
                  placeholder="e.g. Organic Chemistry, Algorithms"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label htmlFor="num" className="font-bold text-xs uppercase tracking-wider">Questions</Label>
                  <Input
                    id="num"
                    type="number"
                    min={1}
                    max={20}
                    value={numQuestions}
                    onChange={(e) => setNumQuestions(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="diff" className="font-bold text-xs uppercase tracking-wider">Difficulty</Label>
                  <Select value={difficulty} onValueChange={setDifficulty}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="easy">Easy</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="hard">Hard</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Button type="submit" disabled={mutation.isPending} className="w-full font-bold py-5 shadow-md bg-amber-600 hover:bg-amber-700 text-white">
                <Brain className="h-4 w-4 mr-2" />
                {mutation.isPending ? "Ollama is Generating..." : "Generate Targeted Weak Area Quiz"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="lg:col-span-2 space-y-4">
          {mutation.isPending && (
            <Card className="p-6 space-y-4">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-24 w-full rounded-xl" />
              ))}
            </Card>
          )}

          {questions.length > 0 && !mutation.isPending && (
            <MotionDiv initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
              <Card className="border-2 border-amber-500/20 bg-amber-500/5">
                <CardHeader>
                  <CardTitle className="text-xl font-bold">{mutation.data?.title || `Weak Area Focus: ${subject}`}</CardTitle>
                </CardHeader>
              </Card>

              {questions.map((q: QuizQuestion, i: number) => (
                <Card
                  key={i}
                  className={`border shadow-sm ${
                    submitted
                      ? answers[i] === q.correct_answer
                        ? "border-emerald-500 bg-emerald-500/5"
                        : "border-rose-500 bg-rose-500/5"
                      : ""
                  }`}
                >
                  <CardContent className="p-5 space-y-3">
                    <p className="font-bold text-base flex items-start gap-2">
                      <span className="text-amber-500 font-mono">Q{i + 1}.</span>
                      {q.question}
                    </p>

                    {q.options?.length > 0 && (
                      <div className="grid gap-2">
                        {q.options.map((opt: string, j: number) => {
                          const isSelected = answers[i] === opt
                          const isCorrect = submitted && opt === q.correct_answer
                          const isWrong = submitted && isSelected && !isCorrect

                          return (
                            <div
                              key={j}
                              className={`flex items-center justify-between p-3 rounded-xl border text-sm font-medium cursor-pointer transition-all ${
                                isCorrect
                                  ? "border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 font-bold"
                                  : isWrong
                                  ? "border-rose-500 bg-rose-500/10 text-rose-700 dark:text-rose-300"
                                  : isSelected
                                  ? "border-amber-500 bg-amber-500/10"
                                  : "hover:bg-muted/50"
                              }`}
                              onClick={() => !submitted && handleAnswerSelect(i, opt)}
                            >
                              <span>{opt}</span>
                              {isCorrect && <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0" />}
                              {isWrong && <XCircle className="h-5 w-5 text-rose-500 shrink-0" />}
                            </div>
                          )
                        })}
                      </div>
                    )}

                    {submitted && q.explanation && (
                      <div className="p-3 rounded-lg bg-muted/60 border text-xs text-muted-foreground space-y-1">
                        <span className="font-bold text-foreground block">💡 Explanation:</span>
                        <p>{q.explanation}</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}

              {!submitted && (
                <Button onClick={handleSubmitQuiz} className="w-full font-bold py-5 shadow-md">
                  Submit Weak Area Answers ({Object.keys(answers).length}/{questions.length} Answered)
                </Button>
              )}

              {submitted && (
                <Card className="border-2 border-emerald-500/30">
                  <CardContent className="p-6 text-center space-y-3">
                    <p className="text-3xl font-extrabold text-emerald-500">{score} / {questions.length}</p>
                    <p className="text-sm font-semibold">{Math.round((score / questions.length) * 100)}% Topic Mastery</p>
                    <Button variant="outline" className="mt-2" onClick={handleGenerate}>
                      Generate Another Weak Area Drill
                    </Button>
                  </CardContent>
                </Card>
              )}
            </MotionDiv>
          )}

          {!mutation.data && !mutation.isPending && (
            <Card className="py-16 text-center border-dashed">
              <CardContent className="space-y-3">
                <Brain className="h-12 w-12 mx-auto text-amber-500/40" />
                <h3 className="text-lg font-bold">No Weak Area Quiz Generated</h3>
                <p className="text-sm text-muted-foreground max-w-md mx-auto">
                  Select your target subject or uploaded file on the left to test and strengthen difficult concepts.
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
