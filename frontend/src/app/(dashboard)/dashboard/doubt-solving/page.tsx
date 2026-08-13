"use client"

import { useState, useRef, useEffect } from "react"
import { useMutation } from "@tanstack/react-query"
import { MotionDiv } from "@/components/motion-div"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { HelpCircle, Send, Bot, User, Languages, Sparkles } from "lucide-react"
import apiClient from "@/lib/api-client"

interface Message {
  role: "user" | "assistant"
  content: string
  id: string
}

const SUPPORTED_LANGUAGES = [
  { value: "english", label: "English" },
  { value: "tamil", label: "Tamil 🇮🇳" },
  { value: "hindi", label: "Hindi 🇮🇳" },
  { value: "spanish", label: "Spanish 🇪🇸" },
  { value: "french", label: "French 🇫🇷" },
  { value: "german", label: "German 🇩🇪" },
  { value: "arabic", label: "Arabic 🇸🇦" },
]

export default function DoubtSolvingPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content:
        "Hello! I'm your AI Doubt Solver. Ask any complex study question or formula doubt. I will search your uploaded study materials first to provide an exact explanation.",
      id: "welcome",
    },
  ])
  const [question, setQuestion] = useState("")
  const [sessionId, setSessionId] = useState<string | null>(null)
  const [language, setLanguage] = useState("english")
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const mutation = useMutation({
    mutationFn: async (data: { question: string; session_id?: string; language: string }) => {
      const res = await apiClient.post("/api/v1/doubt-solving", null, { params: data })
      return res.data
    },
    onSuccess: (data) => {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.answer || data.explanation || "Answer found.", id: Date.now().toString() },
      ])
      if (data.session_id && !sessionId) {
        setSessionId(data.session_id)
      }
    },
  })

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  const handleSend = () => {
    if (!question.trim() || mutation.isPending) return

    setMessages((prev) => [
      ...prev,
      { role: "user", content: question, id: Date.now().toString() },
    ])
    mutation.mutate({ question: question.trim(), session_id: sessionId || undefined, language })
    setQuestion("")
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <HelpCircle className="h-8 w-8 text-primary" /> Instant AI Doubt Solver
          </h1>
          <p className="text-muted-foreground mt-1">Get immediate, step-by-step explanations grounded in your uploaded study notes</p>
        </div>

        <div className="flex items-center gap-2 bg-card p-2 rounded-xl border">
          <Languages className="h-4 w-4 text-muted-foreground" />
          <Select value={language} onValueChange={setLanguage}>
            <SelectTrigger className="w-[140px] text-xs font-semibold">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {SUPPORTED_LANGUAGES.map((l) => (
                <SelectItem key={l.value} value={l.value}>
                  {l.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <Card className="h-[620px] flex flex-col border-2 shadow-lg">
        <CardHeader className="border-b py-3 bg-muted/40">
          <CardTitle className="flex items-center gap-2 text-sm font-bold">
            <Sparkles className="h-4 w-4 text-primary" /> Live Doubt Solving Session
          </CardTitle>
        </CardHeader>

        <CardContent className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50 dark:bg-slate-900/50">
          {messages.map((msg) => (
            <MotionDiv
              key={msg.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex gap-3 ${msg.role === "user" ? "justify-end" : ""}`}
            >
              {msg.role === "assistant" && (
                <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                  <Bot className="h-4 w-4 text-primary" />
                </div>
              )}
              <div
                className={`max-w-[80%] rounded-2xl p-4 text-sm leading-relaxed shadow-sm ${
                  msg.role === "user" ? "bg-primary text-primary-foreground font-medium" : "bg-card border text-foreground"
                }`}
              >
                <p className="whitespace-pre-wrap">{msg.content}</p>
              </div>
              {msg.role === "user" && (
                <div className="h-8 w-8 rounded-full bg-indigo-500 text-white flex items-center justify-center shrink-0 font-bold">
                  <User className="h-4 w-4" />
                </div>
              )}
            </MotionDiv>
          ))}

          {mutation.isPending && (
            <div className="flex gap-3">
              <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                <Bot className="h-4 w-4 text-primary" />
              </div>
              <Card className="p-4 bg-card border">
                <Skeleton className="h-4 w-64" />
              </Card>
            </div>
          )}
          <div ref={messagesEndRef} />
        </CardContent>

        <div className="border-t p-3 bg-card">
          <div className="flex gap-2">
            <Textarea
              placeholder="Ask any doubt (e.g. Explain photosynthesis equation step-by-step)..."
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyDown={handleKeyDown}
              className="min-h-[46px] max-h-[120px] text-sm border-0 focus-visible:ring-0"
            />
            <Button
              onClick={handleSend}
              disabled={!question.trim() || mutation.isPending}
              className="shrink-0 font-bold px-5"
            >
              <Send className="h-4 w-4 mr-1" /> Solve
            </Button>
          </div>
        </div>
      </Card>
    </div>
  )
}
