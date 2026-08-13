"use client"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Skeleton } from "@/components/ui/skeleton"
import { Loader2, Bot, User, Mic, Square, Headphones, Send } from "lucide-react"
import { toast } from "@/hooks/use-toast"
import apiClient from "@/lib/api-client"
import type { ChatMessage } from "@/types"

export default function VoiceChatPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: "0", role: "assistant", content: "Hi! I'm your voice-enabled study assistant. Speak or type your question.", timestamp: new Date().toISOString() },
  ])
  const [input, setInput] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [isRecording, setIsRecording] = useState(false)
  const [ttsEnabled, setTtsEnabled] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  const handleSend = async (text?: string) => {
    const message = (text ?? input).trim()
    if (!message || isLoading) return
    const userMsg: ChatMessage = { id: Date.now().toString(), role: "user", content: message, timestamp: new Date().toISOString() }
    setMessages((prev) => [...prev, userMsg])
    setInput("")
    setIsLoading(true)
    try {
      const res = await apiClient.post("/api/v1/premium/voice-chat", { message, ttsEnabled })
      const aiMsg: ChatMessage = { id: (Date.now() + 1).toString(), role: "assistant", content: res.data.message || "I processed your request.", timestamp: new Date().toISOString() }
      setMessages((prev) => [...prev, aiMsg])
    } catch {
      const errMsg: ChatMessage = { id: (Date.now() + 1).toString(), role: "assistant", content: "Sorry, I encountered an error. Please try again.", timestamp: new Date().toISOString() }
      setMessages((prev) => [...prev, errMsg])
    } finally {
      setIsLoading(false)
    }
  }

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const recorder = new MediaRecorder(stream)
      mediaRecorderRef.current = recorder
      const chunks: Blob[] = []
      recorder.ondataavailable = (e) => chunks.push(e.data)
      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop())
        setIsRecording(false)
        if (chunks.length === 0) return
        setIsLoading(true)
        try {
          const audioBlob = new Blob(chunks, { type: "audio/webm" })
          const formData = new FormData()
          formData.append("audio", audioBlob, "recording.webm")
          const res = await apiClient.post("/api/v1/premium/voice-chat/transcribe", formData, { headers: { "Content-Type": "multipart/form-data" } })
          const transcript = res.data.text || ""
          if (transcript) handleSend(transcript)
        } catch {
          toast({ title: "Error", description: "Failed to transcribe audio", variant: "destructive" })
        } finally {
          setIsLoading(false)
        }
      }
      recorder.start()
      setIsRecording(true)
    } catch {
      toast({ title: "Error", description: "Microphone access denied", variant: "destructive" })
    }
  }

  const stopRecording = () => {
    mediaRecorderRef.current?.stop()
  }

  return (
    <div className="flex flex-col h-[calc(100vh-3rem)]">
      <div className="border-b p-4">
        <h1 className="text-xl font-bold flex items-center gap-2">
          <Bot className="h-5 w-5 text-primary" /> Voice Chat
        </h1>
        <p className="text-sm text-muted-foreground">Speak or type to interact with your AI assistant</p>
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex gap-3 ${msg.role === "user" ? "flex-row-reverse" : ""}`}>
            <Avatar className="h-8 w-8 shrink-0">
              {msg.role === "assistant" ? <AvatarFallback><Bot className="h-4 w-4" /></AvatarFallback> : <AvatarFallback><User className="h-4 w-4" /></AvatarFallback>}
            </Avatar>
            <Card className={`max-w-[80%] p-3 ${msg.role === "user" ? "bg-primary text-primary-foreground" : "bg-muted"}`}>
              <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
            </Card>
          </div>
        ))}
        {isLoading && (
          <div className="flex gap-3">
            <Avatar className="h-8 w-8"><AvatarFallback><Bot className="h-4 w-4" /></AvatarFallback></Avatar>
            <Card className="p-3 bg-muted"><Skeleton className="h-4 w-48" /></Card>
          </div>
        )}
        <div ref={bottomRef} />
      </div>
      <div className="border-t p-4">
        <div className="flex items-center gap-2 mb-2">
          <Button variant={ttsEnabled ? "default" : "outline"} size="sm" onClick={() => setTtsEnabled(!ttsEnabled)}>
            <Headphones className="h-4 w-4 mr-1" /> TTS {ttsEnabled ? "ON" : "OFF"}
          </Button>
        </div>
        <div className="flex gap-2">
          {isRecording ? (
            <Button variant="destructive" onClick={stopRecording} className="animate-pulse">
              <Square className="h-4 w-4 mr-1" /> Stop
            </Button>
          ) : (
            <Button onClick={startRecording} disabled={isLoading}>
              <Mic className="h-4 w-4 mr-1" /> Speak
            </Button>
          )}
          <Input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Type a message..." disabled={isLoading || isRecording} onKeyDown={(e) => e.key === "Enter" && handleSend()} />
          <Button onClick={() => handleSend()} disabled={isLoading || !input.trim() || isRecording}>
            {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          </Button>
        </div>
      </div>
    </div>
  )
}
