"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Loader2, Briefcase, CheckCircle2, Circle, Send, Star } from "lucide-react"
import { toast } from "@/hooks/use-toast"
import apiClient from "@/lib/api-client"

type Step = "started" | "in-progress" | "completed"

export default function MockInterviewPage() {
  const [step, setStep] = useState<Step>("started")
  const [isLoading, setIsLoading] = useState(false)
  const [role, setRole] = useState("")
  const [experience, setExperience] = useState("")
  const [skills, setSkills] = useState("")
  const [currentQuestion, setCurrentQuestion] = useState<string | null>(null)
  const [answer, setAnswer] = useState("")
  const [questionIndex, setQuestionIndex] = useState(0)
  const [totalQuestions, setTotalQuestions] = useState(0)
  const [feedback, setFeedback] = useState<string | null>(null)
  const [questions, setQuestions] = useState<string[]>([])

  const startInterview = async () => {
    if (!role || !experience || !skills) {
      toast({ title: "Error", description: "Fill all fields", variant: "destructive" })
      return
    }
    setIsLoading(true)
    try {
      const res = await apiClient.post("/api/v1/premium/mock-interview/start", { role, experience, skills: skills.split(",").map((s) => s.trim()) })
      const qs = res.data.questions || ["Tell me about yourself.", "Why are you interested in this role?", "Describe a challenging project."]
      setQuestions(qs)
      setCurrentQuestion(qs[0])
      setQuestionIndex(0)
      setTotalQuestions(qs.length)
      setStep("in-progress")
      toast({ title: "Interview started!", variant: "success" })
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Something went wrong"
      toast({ title: "Error", description: msg, variant: "destructive" })
    } finally { setIsLoading(false) }
  }

  const submitAnswer = async () => {
    if (!answer.trim()) {
      toast({ title: "Error", description: "Please provide an answer", variant: "destructive" })
      return
    }
    setIsLoading(true)
    try {
      await apiClient.post("/api/v1/premium/mock-interview/answer", { question: currentQuestion, answer, questionIndex })
      const nextIndex = questionIndex + 1
      if (nextIndex < totalQuestions && questions[nextIndex]) {
        setCurrentQuestion(questions[nextIndex]!)
        setQuestionIndex(nextIndex)
        setAnswer("")
        toast({ title: "Answer submitted!", variant: "success" })
      } else {
        const res = await apiClient.post("/api/v1/premium/mock-interview/feedback", { role, experience, skills: skills.split(",").map((s) => s.trim()), questions, answers: [] })
        setFeedback(res.data.feedback || "Great job! Review the feedback below.")
        setStep("completed")
        toast({ title: "Interview completed!", description: "Check your feedback", variant: "success" })
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Something went wrong"
      toast({ title: "Error", description: msg, variant: "destructive" })
    } finally { setIsLoading(false) }
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <Briefcase className="h-7 w-7 text-primary" /> Mock Interview
        </h1>
        <p className="text-muted-foreground">Practice interviews with AI-powered feedback</p>
      </div>

      <div className="flex items-center gap-4 justify-center">
        {(["started", "in-progress", "completed"] as Step[]).map((s, i) => (
          <div key={s} className="flex items-center gap-2">
            {step === s ? <Star className="h-5 w-5 text-primary" /> : i < ["started", "in-progress", "completed"].indexOf(step) ? <CheckCircle2 className="h-5 w-5 text-green-500" /> : <Circle className="h-5 w-5 text-muted-foreground" />}
            <span className={`text-sm capitalize ${step === s ? "font-semibold" : ""}`}>{s.replace("-", " ")}</span>
            {i < 2 && <div className="w-8 h-px bg-border" />}
          </div>
        ))}
      </div>

      {step === "started" && (
        <Card className="max-w-xl mx-auto">
          <CardHeader><CardTitle>Start Interview</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2"><Label>Target Role *</Label><Input value={role} onChange={(e) => setRole(e.target.value)} placeholder="e.g. Software Engineer" /></div>
            <div className="space-y-2"><Label>Experience Level *</Label><Select value={experience} onValueChange={setExperience}><SelectTrigger><SelectValue placeholder="Select level" /></SelectTrigger><SelectContent><SelectItem value="entry">Entry Level</SelectItem><SelectItem value="mid">Mid Level</SelectItem><SelectItem value="senior">Senior</SelectItem></SelectContent></Select></div>
            <div className="space-y-2"><Label>Skills (comma separated) *</Label><Input value={skills} onChange={(e) => setSkills(e.target.value)} placeholder="e.g. JavaScript, React, Node.js" /></div>
            <Button className="w-full" onClick={startInterview} disabled={isLoading}>
              {isLoading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}Start Interview
            </Button>
          </CardContent>
        </Card>
      )}

      {step === "in-progress" && (
        <Card className="max-w-2xl mx-auto">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Question {questionIndex + 1} of {totalQuestions}</span>
              <span className="text-sm text-muted-foreground">{Math.round(((questionIndex) / totalQuestions) * 100)}% complete</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 bg-muted rounded-lg">
              <p className="font-medium">{currentQuestion}</p>
            </div>
            <div className="space-y-2">
              <Label>Your Answer</Label>
              <Input value={answer} onChange={(e) => setAnswer(e.target.value)} placeholder="Type your answer..." />
            </div>
            <Button className="w-full" onClick={submitAnswer} disabled={isLoading}>
              {isLoading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Send className="h-4 w-4 mr-2" />}
              {questionIndex + 1 < totalQuestions ? "Submit & Next" : "Submit & Finish"}
            </Button>
          </CardContent>
        </Card>
      )}

      {step === "completed" && feedback && (
        <Card>
          <CardHeader><CardTitle>Interview Feedback</CardTitle></CardHeader>
          <CardContent>
            <p className="text-sm whitespace-pre-wrap">{feedback}</p>
            <Button className="mt-4" onClick={() => { setStep("started"); setFeedback(null); setQuestions([]); setCurrentQuestion(null) }}>Try Again</Button>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
