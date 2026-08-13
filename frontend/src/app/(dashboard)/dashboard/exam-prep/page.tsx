"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Loader2, GraduationCap } from "lucide-react"
import { toast } from "@/hooks/use-toast"
import apiClient from "@/lib/api-client"

export default function ExamPrepPage() {
  const [activeTab, setActiveTab] = useState("generate")
  const [isLoading, setIsLoading] = useState(false)
  const [result, setResult] = useState<string | null>(null)

  // Generate Exam
  const [subject, setSubject] = useState("")
  const [topics, setTopics] = useState("")
  const [examType, setExamType] = useState("theory")
  const [numQuestions, setNumQuestions] = useState("5")
  const [duration, setDuration] = useState("60")
  const [difficulty, setDifficulty] = useState("medium")

  // Evaluate Answer
  const [question, setQuestion] = useState("")
  const [userAnswer, setUserAnswer] = useState("")
  const [correctAnswer, setCorrectAnswer] = useState("")

  // Exam Tips
  const [examSubject, setExamSubject] = useState("")
  const [examDate, setExamDate] = useState("")
  const [weakAreas, setWeakAreas] = useState("")

  const handleGenerate = async () => {
    if (!subject || !topics) { toast({ title: "Error", description: "Fill subject and topics", variant: "destructive" }); return }
    setIsLoading(true)
    try {
      const res = await apiClient.post("/api/v1/premium/exam-prep/generate", { subject, topics: topics.split(",").map((t) => t.trim()), examType, numQuestions: Number(numQuestions), duration: Number(duration), difficulty })
      setResult(res.data.exam || "Exam generated successfully.")
      toast({ title: "Success", description: "Exam generated!", variant: "success" })
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Something went wrong"
      toast({ title: "Error", description: msg, variant: "destructive" })
    } finally { setIsLoading(false) }
  }

  const handleEvaluate = async () => {
    if (!question || !userAnswer || !correctAnswer) { toast({ title: "Error", description: "Fill all fields", variant: "destructive" }); return }
    setIsLoading(true)
    try {
      const res = await apiClient.post("/api/v1/premium/exam-prep/evaluate", { question, userAnswer, correctAnswer })
      setResult(res.data.feedback || "Evaluation complete.")
      toast({ title: "Success", description: "Answer evaluated!", variant: "success" })
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Something went wrong"
      toast({ title: "Error", description: msg, variant: "destructive" })
    } finally { setIsLoading(false) }
  }

  const handleTips = async () => {
    if (!examSubject) { toast({ title: "Error", description: "Enter a subject", variant: "destructive" }); return }
    setIsLoading(true)
    try {
      const res = await apiClient.post("/api/v1/premium/exam-prep/tips", { subject: examSubject, examDate: examDate || undefined, weakAreas: weakAreas.split(",").map((t) => t.trim()).filter(Boolean) })
      setResult(res.data.tips || "Tips generated.")
      toast({ title: "Success", description: "Exam tips generated!", variant: "success" })
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Something went wrong"
      toast({ title: "Error", description: msg, variant: "destructive" })
    } finally { setIsLoading(false) }
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <GraduationCap className="h-7 w-7 text-primary" /> Exam Preparation
        </h1>
        <p className="text-muted-foreground">Generate exams, evaluate answers, and get study tips</p>
      </div>
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="generate">Generate Exam</TabsTrigger>
          <TabsTrigger value="evaluate">Evaluate Answer</TabsTrigger>
          <TabsTrigger value="tips">Exam Tips</TabsTrigger>
        </TabsList>
        <TabsContent value="generate">
          <Card>
            <CardHeader><CardTitle>Generate Exam</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2"><Label>Subject *</Label><Input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="e.g. Physics" /></div>
                <div className="space-y-2"><Label>Topics (comma separated) *</Label><Input value={topics} onChange={(e) => setTopics(e.target.value)} placeholder="e.g. Mechanics, Thermodynamics" /></div>
                <div className="space-y-2"><Label>Exam Type</Label><Select value={examType} onValueChange={setExamType}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="theory">Theory</SelectItem><SelectItem value="mcq">MCQ</SelectItem><SelectItem value="mixed">Mixed</SelectItem></SelectContent></Select></div>
                <div className="space-y-2"><Label>Number of Questions</Label><Input type="number" value={numQuestions} onChange={(e) => setNumQuestions(e.target.value)} /></div>
                <div className="space-y-2"><Label>Duration (minutes)</Label><Input type="number" value={duration} onChange={(e) => setDuration(e.target.value)} /></div>
                <div className="space-y-2"><Label>Difficulty</Label><Select value={difficulty} onValueChange={setDifficulty}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="easy">Easy</SelectItem><SelectItem value="medium">Medium</SelectItem><SelectItem value="hard">Hard</SelectItem></SelectContent></Select></div>
              </div>
              <Button className="w-full" onClick={handleGenerate} disabled={isLoading}>
                {isLoading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}Generate Exam
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="evaluate">
          <Card>
            <CardHeader><CardTitle>Evaluate Answer</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2"><Label>Question *</Label><Input value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="Enter the exam question" /></div>
              <div className="space-y-2"><Label>Your Answer *</Label><Input value={userAnswer} onChange={(e) => setUserAnswer(e.target.value)} placeholder="Enter your answer" /></div>
              <div className="space-y-2"><Label>Correct Answer *</Label><Input value={correctAnswer} onChange={(e) => setCorrectAnswer(e.target.value)} placeholder="Enter the correct/model answer" /></div>
              <Button className="w-full" onClick={handleEvaluate} disabled={isLoading}>
                {isLoading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}Evaluate
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="tips">
          <Card>
            <CardHeader><CardTitle>Exam Tips</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2"><Label>Subject *</Label><Input value={examSubject} onChange={(e) => setExamSubject(e.target.value)} placeholder="e.g. Mathematics" /></div>
              <div className="space-y-2"><Label>Exam Date (optional)</Label><Input type="date" value={examDate} onChange={(e) => setExamDate(e.target.value)} /></div>
              <div className="space-y-2"><Label>Weak Areas (comma separated)</Label><Input value={weakAreas} onChange={(e) => setWeakAreas(e.target.value)} placeholder="e.g. Calculus, Trigonometry" /></div>
              <Button className="w-full" onClick={handleTips} disabled={isLoading}>
                {isLoading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}Get Tips
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
      {result && (
        <Card>
          <CardHeader><CardTitle>Result</CardTitle></CardHeader>
          <CardContent>
            <p className="text-sm whitespace-pre-wrap">{result}</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
