"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { Loader2, Calendar, CheckCircle2 } from "lucide-react"
import { toast } from "@/hooks/use-toast"
import apiClient from "@/lib/api-client"

export default function StudyPlannerPage() {
  const [subject, setSubject] = useState("")
  const [topics, setTopics] = useState("")
  const [hoursPerWeek, setHoursPerWeek] = useState("")
  const [duration, setDuration] = useState("")
  const [difficulty, setDifficulty] = useState("medium")
  const [examDate, setExamDate] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [plan, setPlan] = useState<string | null>(null)

  const handleSubmit = async () => {
    if (!subject || !topics || !hoursPerWeek || !duration) {
      toast({ title: "Error", description: "Please fill all required fields", variant: "destructive" })
      return
    }
    setIsLoading(true)
    try {
      const res = await apiClient.post("/api/v1/premium/study-planner", {
        subject, topics: topics.split(",").map((t) => t.trim()), hoursPerWeek: Number(hoursPerWeek), duration: Number(duration), difficulty, examDate: examDate || undefined,
      })
      setPlan(res.data.plan || "Your study plan has been generated.")
      toast({ title: "Success", description: "Study plan generated!", variant: "success" })
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Something went wrong"
      toast({ title: "Error", description: msg, variant: "destructive" })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <Calendar className="h-7 w-7 text-primary" /> Study Planner
        </h1>
        <p className="text-muted-foreground">Create a personalized study plan</p>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle>Plan Details</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Subject *</Label>
              <Input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="e.g. Mathematics" />
            </div>
            <div className="space-y-2">
              <Label>Topics (comma separated) *</Label>
              <Input value={topics} onChange={(e) => setTopics(e.target.value)} placeholder="e.g. Algebra, Calculus, Geometry" />
            </div>
            <div className="space-y-2">
              <Label>Hours per week *</Label>
              <Input type="number" value={hoursPerWeek} onChange={(e) => setHoursPerWeek(e.target.value)} placeholder="e.g. 10" />
            </div>
            <div className="space-y-2">
              <Label>Duration (weeks) *</Label>
              <Input type="number" value={duration} onChange={(e) => setDuration(e.target.value)} placeholder="e.g. 8" />
            </div>
            <div className="space-y-2">
              <Label>Difficulty</Label>
              <Select value={difficulty} onValueChange={setDifficulty}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="beginner">Beginner</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="advanced">Advanced</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Exam Date (optional)</Label>
              <Input type="date" value={examDate} onChange={(e) => setExamDate(e.target.value)} />
            </div>
            <Button className="w-full" onClick={handleSubmit} disabled={isLoading}>
              {isLoading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              Generate Plan
            </Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Your Study Plan</CardTitle></CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-3">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-5/6" />
                <Skeleton className="h-4 w-2/3" />
              </div>
            ) : plan ? (
              <div className="space-y-3">
                {plan.split("\n").map((line, i) => (
                  <div key={i} className="flex items-start gap-2">
                    {line.startsWith("-") ? <CheckCircle2 className="h-4 w-4 text-green-500 mt-1 shrink-0" /> : null}
                    <p className="text-sm whitespace-pre-wrap">{line}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">Fill in the form and generate your study plan.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
