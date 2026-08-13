"use client"

import { useState, useRef, useEffect } from "react"
import { useSearchParams } from "next/navigation"
import { useNotes, StudyNote } from "@/hooks/use-notes"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Send, Bot, User, Loader2, Sparkles, BookOpen, Copy, Check } from "lucide-react"
import apiClient from "@/lib/api-client"
import ReactMarkdown from "react-markdown"
import type { ChatMessage } from "@/types"

export default function ChatPage() {
  const searchParams = useSearchParams()
  const initialNoteId = searchParams.get("noteId") || ""

  // Use empty string (not undefined) so Select stays permanently controlled.
  // Radix UI shows the placeholder when value doesn't match any item.
  const [selectedNoteId, setSelectedNoteId] = useState<string>(initialNoteId)
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "0",
      role: "assistant",
      content:
        "**Answer**: Hi! I'm your SmartStudy AI tutor.\n\n**Explanation**: Select any uploaded study file from the dropdown above to ask targeted questions from your notes.\n\n**Key Points**:\n• Answers prioritize your uploaded study documents\n• Ollama local AI powered (llama3.2)\n• Student-friendly structured explanations",
      timestamp: new Date().toISOString(),
    },
  ])
  const [input, setInput] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const bottomRef = useRef<HTMLDivElement>(null)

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
    if ((!selectedNoteId || !notes.some((n: StudyNote) => n.id === selectedNoteId)) && notes.length > 0) {
      if (initialNoteId && notes.some((n: StudyNote) => n.id === initialNoteId)) {
        setSelectedNoteId(initialNoteId)
      } else {
        setSelectedNoteId(notes[0]?.id || "")
      }
    }
  }, [notes, selectedNoteId, initialNoteId])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text)
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  const handleSend = async (customPrompt?: string) => {
    const textToSend = customPrompt || input
    if (!textToSend.trim() || isLoading) return

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: "user",
      content: textToSend,
      timestamp: new Date().toISOString(),
    }

    setMessages((prev) => [...prev, userMsg])
    if (!customPrompt) setInput("")
    setIsLoading(true)

    const botMsgId = (Date.now() + 1).toString()
    const initialBotMsg: ChatMessage = {
      id: botMsgId,
      role: "assistant",
      content: "",
      timestamp: new Date().toISOString(),
    }
    setMessages((prev) => [...prev, initialBotMsg])

    try {
      const payload: any = {
        message: userMsg.content,
        chat_history: messages.map((m) => ({ role: m.role, content: m.content })),
      }
      if (selectedNoteId && selectedNoteId !== "all" && selectedNoteId !== "none") {
        const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
        if (uuidRegex.test(selectedNoteId)) {
          payload.note_id = selectedNoteId
        }
      }

      const response = await fetch("/api/v1/ai/chat/stream", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("access_token") || ""}`,
        },
        body: JSON.stringify(payload),
      })

      // ── STAGE 1: fetch() response ──────────────────────────────────────────
      console.log("[SSE-STAGE-1] response.ok:", response.ok)
      console.log("[SSE-STAGE-1] response.status:", response.status)
      console.log("[SSE-STAGE-1] response.headers content-type:", response.headers.get("content-type"))
      console.log("[SSE-STAGE-1] response.body:", response.body)

      if (!response.ok || !response.body) {
        console.error("[SSE-STAGE-1] ABORT: response not ok or no body")
        throw new Error("API streaming error")
      }

      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      let buffer = ""
      let accumulatedText = ""
      let isDone = false
      let readCount = 0

      // ── STAGE 2: getReader() acquired ─────────────────────────────────────
      console.log("[SSE-STAGE-2] reader acquired:", reader)

      while (!isDone) {
        const { value, done } = await reader.read()
        readCount++

        // ── STAGE 3: raw bytes from reader.read() ──────────────────────────
        console.log(`[SSE-STAGE-3] read #${readCount} done=${done} value byteLength=${value?.byteLength ?? "undefined"}`)

        if (done) {
          console.log("[SSE-STAGE-3] stream done — breaking")
          break
        }

        const rawChunk = decoder.decode(value, { stream: true })
        buffer += rawChunk

        // ── STAGE 4: TextDecoder output + buffer state ─────────────────────
        console.log(`[SSE-STAGE-4] rawChunk (read #${readCount}):`, JSON.stringify(rawChunk))
        console.log(`[SSE-STAGE-4] buffer after append (read #${readCount}):`, JSON.stringify(buffer))

        const eventBlocks = buffer.split(/\r?\n\r?\n/)
        buffer = eventBlocks.pop() || ""

        // ── STAGE 5: eventBlocks split result ─────────────────────────────
        console.log(`[SSE-STAGE-5] eventBlocks count after pop: ${eventBlocks.length}`)
        console.log(`[SSE-STAGE-5] remaining buffer after pop:`, JSON.stringify(buffer))
        eventBlocks.forEach((blk, i) => console.log(`[SSE-STAGE-5] eventBlock[${i}]:`, JSON.stringify(blk)))

        for (const block of eventBlocks) {
          if (!block.trim()) {
            console.log("[SSE-STAGE-5] skipping empty block")
            continue
          }

          const lines = block.split(/\r?\n/)
          let eventType = "message"
          let dataStr = ""

          // ── STAGE 6: line-by-line parsing ─────────────────────────────
          console.log("[SSE-STAGE-6] block lines:", lines)
          for (const line of lines) {
            const trimmedLine = line.trim()
            if (trimmedLine.startsWith(":")) {
              console.log("[SSE-STAGE-6] skipping comment line:", line)
              continue
            }
            if (line.startsWith("event:")) {
              eventType = line.slice(6).trim()
              console.log("[SSE-STAGE-6] eventType set to:", eventType)
            } else if (line.startsWith("data:")) {
              dataStr = line.slice(5).trim()
              console.log("[SSE-STAGE-6] dataStr set to:", dataStr)
            } else {
              console.log("[SSE-STAGE-6] unrecognised line:", JSON.stringify(line))
            }
          }

          // ── STAGE 7: eventType routing ────────────────────────────────
          console.log(`[SSE-STAGE-7] eventType="${eventType}" dataStr=${JSON.stringify(dataStr)}`)

          if (eventType === "ping") {
            console.log("[SSE-STAGE-7] ping — skipping")
            continue
          }

          if (eventType === "done") {
            console.log("[SSE-STAGE-7] done event — setting isDone=true")
            isDone = true
            break
          }

          if (eventType === "error") {
            let errorMsg = "Stream error"
            try {
              const parsed = JSON.parse(dataStr)
              errorMsg = parsed.error || errorMsg
            } catch {
              errorMsg = dataStr || errorMsg
            }
            console.error("[SSE-STAGE-7] error event:", errorMsg)
            throw new Error(errorMsg)
          }

          if (eventType === "chunk" || eventType === "message") {
            if (dataStr) {
              // ── STAGE 8: JSON.parse ─────────────────────────────────
              console.log("[SSE-STAGE-8] attempting JSON.parse on:", dataStr)
              try {
                const parsed = JSON.parse(dataStr)
                console.log("[SSE-STAGE-8] parsed:", parsed, "typeof parsed.text:", typeof parsed?.text)

                const accumulatedBefore = accumulatedText
                if (parsed && typeof parsed.text === "string") {
                  accumulatedText += parsed.text
                  console.log("[SSE-STAGE-8] BRANCH: parsed.text → adding:", JSON.stringify(parsed.text))
                } else if (typeof parsed === "string") {
                  accumulatedText += parsed
                  console.log("[SSE-STAGE-8] BRANCH: parsed is string → adding:", JSON.stringify(parsed))
                } else {
                  console.warn("[SSE-STAGE-8] BRANCH: no text extracted — parsed:", parsed)
                }
                // ── STAGE 9: accumulatedText ───────────────────────────
                console.log("[SSE-STAGE-9] accumulatedText BEFORE:", JSON.stringify(accumulatedBefore))
                console.log("[SSE-STAGE-9] accumulatedText AFTER :", JSON.stringify(accumulatedText))
              } catch (parseErr) {
                // ── STAGE 8b: JSON.parse failed ────────────────────────
                console.error("[SSE-STAGE-8b] JSON.parse THREW — dataStr was:", JSON.stringify(dataStr), "error:", parseErr)
                accumulatedText += dataStr
                console.warn("[SSE-STAGE-8b] fallback: appending raw dataStr to accumulatedText:", JSON.stringify(dataStr))
              }

              // ── STAGE 10: setMessages call ─────────────────────────
              console.log("[SSE-STAGE-10] calling setMessages — botMsgId:", botMsgId, "content will be:", JSON.stringify(accumulatedText))
              setMessages((prev) => {
                const updated = prev.map((msg) =>
                  msg.id === botMsgId ? { ...msg, content: accumulatedText } : msg
                )
                const botMsg = updated.find((m) => m.id === botMsgId)
                console.log("[SSE-STAGE-10] setMessages updater ran — bot msg content:", JSON.stringify(botMsg?.content))
                return updated
              })
            } else {
              console.warn("[SSE-STAGE-7] chunk/message event but dataStr is empty")
            }
          }
        }
      }

      // ── STAGE 11: leftover buffer after stream ends ──────────────────────
      console.log("[SSE-STAGE-11] loop ended — isDone:", isDone, "remaining buffer:", JSON.stringify(buffer))

      if (!isDone && buffer.trim()) {
        console.log("[SSE-STAGE-11] processing leftover buffer")
        const lines = buffer.split(/\r?\n/)
        let eventType = "message"
        let dataStr = ""

        for (const line of lines) {
          if (line.startsWith("event:")) {
            eventType = line.slice(6).trim()
          } else if (line.startsWith("data:")) {
            dataStr = line.slice(5).trim()
          }
        }

        console.log("[SSE-STAGE-11] leftover eventType:", eventType, "dataStr:", dataStr)

        if (eventType === "chunk" || eventType === "message") {
          if (dataStr) {
            try {
              const parsed = JSON.parse(dataStr)
              if (parsed && typeof parsed.text === "string") {
                accumulatedText += parsed.text
              }
            } catch {
              accumulatedText += dataStr
            }

            setMessages((prev) =>
              prev.map((msg) => (msg.id === botMsgId ? { ...msg, content: accumulatedText } : msg))
            )
          }
        }
      }

      // ── STAGE 12: stream complete ─────────────────────────────────────────
      console.log("[SSE-STAGE-12] STREAM COMPLETE — final accumulatedText:", JSON.stringify(accumulatedText))
    } catch (err) {
      // ── STAGE 13: outer catch (stream failed) ─────────────────────────────
      console.error("[SSE-STAGE-13] OUTER CATCH — error:", err)
      console.log("[SSE-STAGE-13] falling back to sync /api/v1/ai/chat endpoint")
      try {
        const payload: any = { message: userMsg.content }
        if (selectedNoteId && selectedNoteId !== "all") payload.note_id = selectedNoteId
        const res = await apiClient.post("/api/v1/ai/chat", payload)
        const text = res.data?.data?.response || res.data?.response || "I answered based on your notes."
        console.log("[SSE-STAGE-13] fallback response text:", JSON.stringify(text))
        setMessages((prev) =>
          prev.map((msg) => (msg.id === botMsgId ? { ...msg, content: text } : msg))
        )
      } catch (fallbackErr: any) {
        console.error("[SSE-STAGE-13] fallback ALSO failed:", fallbackErr)
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === botMsgId
              ? { ...msg, content: "Sorry, I ran into an error connecting to Ollama AI. Please ensure the local Ollama service is running." }
              : msg
          )
        )
      }
    } finally {
      setIsLoading(false)
    }
  }

  const suggestionPills = [
    "Summarize key definitions",
    "What are the main concepts?",
    "Explain this like I'm 5",
    "Create 3 study questions",
  ]

  return (
    <div className="max-w-5xl mx-auto flex flex-col h-[calc(100vh-6.5rem)] pb-4">
      {/* Target Selector Bar */}
      <div className="glass-panel rounded-[24px] p-4 border border-blue-500/30 mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-[0_0_25px_rgba(59,130,246,0.25)]">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-blue-500/15 text-cyan-400 border border-cyan-500/30 shadow-[0_0_15px_rgba(6,182,212,0.3)]">
            <Bot className="h-6 w-6" />
          </div>
          <div>
            <h1 className="font-extrabold text-lg text-white flex items-center gap-2">
              Targeted AI Chat Workspace
            </h1>
            <p className="text-xs text-cyan-300 font-semibold">Ollama Llama 3.2 • RAG Document Querying</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <BookOpen className="h-4 w-4 text-cyan-400" />
          <Select value={selectedNoteId} onValueChange={setSelectedNoteId}>
            <SelectTrigger className="w-64 bg-slate-950/80 border-blue-500/30 text-xs font-semibold h-10 rounded-xl">
              <SelectValue placeholder={notesLoading ? "Loading notes..." : "Choose Study File..."} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">🌐 All Uploaded Notes (RAG Global)</SelectItem>
              {notes.length > 0 ? (
                notes.map((n: StudyNote) => (
                  <SelectItem key={n.id} value={n.id}>
                    📄 {n.title} ({n.file_type?.toUpperCase() || "DOC"})
                  </SelectItem>
                ))
              ) : (
                <SelectItem value="none" disabled>
                  No processed notes found
                </SelectItem>
              )}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto space-y-4 pr-2 scrollbar-hide">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex items-start gap-3 ${msg.role === "user" ? "flex-row-reverse" : "flex-row"}`}
          >
            <div
              className={`p-2.5 rounded-2xl text-white shadow-md ${
                msg.role === "user"
                  ? "bg-gradient-to-tr from-blue-600 to-cyan-500"
                  : "bg-slate-950 border border-slate-800 text-cyan-400"
              }`}
            >
              {msg.role === "user" ? <User className="h-5 w-5" /> : <Bot className="h-5 w-5" />}
            </div>

            <div
              className={`glass-panel rounded-[24px] p-5 max-w-[85%] border text-xs leading-relaxed relative group ${
                msg.role === "user"
                  ? "border-cyan-500/40 bg-slate-900/90 text-slate-100"
                  : "border-slate-800 bg-slate-950/80 text-slate-200"
              }`}
            >
              {msg.content && (
                <button
                  onClick={() => copyToClipboard(msg.content, msg.id)}
                  className="absolute top-3 right-3 p-1.5 rounded-lg bg-slate-900 text-slate-400 hover:text-cyan-300 opacity-0 group-hover:opacity-100 transition-opacity"
                  title="Copy response"
                >
                  {copiedId === msg.id ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                </button>
              )}

              <div className="font-sans pr-6 text-xs leading-relaxed space-y-2">
                {msg.content ? (
                  <ReactMarkdown
                    components={{
                      p: ({ children }) => <p className="mb-2 last:mb-0 leading-relaxed whitespace-pre-wrap">{children}</p>,
                      ul: ({ children }) => <ul className="list-disc list-inside space-y-1 my-2 text-slate-200">{children}</ul>,
                      ol: ({ children }) => <ol className="list-decimal list-inside space-y-1 my-2 text-slate-200">{children}</ol>,
                      li: ({ children }) => <li className="text-slate-200">{children}</li>,
                      strong: ({ children }) => <strong className="font-bold text-cyan-300">{children}</strong>,
                      code: ({ className, children, ...props }: any) => (
                        <code
                          className="bg-slate-900 text-cyan-300 px-1.5 py-0.5 rounded text-[11px] font-mono border border-slate-800"
                          {...props}
                        >
                          {children}
                        </code>
                      ),
                    }}
                  >
                    {msg.content}
                  </ReactMarkdown>
                ) : (
                  isLoading && <span className="text-slate-400 italic">Thinking & querying local AI model...</span>
                )}
              </div>
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Suggestion Pills */}
      <div className="flex items-center gap-2 overflow-x-auto py-2.5 scrollbar-hide">
        {suggestionPills.map((pill, i) => (
          <button
            key={i}
            onClick={() => handleSend(pill)}
            className="px-3.5 py-1.5 rounded-xl bg-slate-950/80 border border-blue-500/30 text-[11px] font-semibold text-slate-300 hover:text-cyan-300 hover:border-cyan-500/50 whitespace-nowrap transition-all"
          >
            <Sparkles className="h-3 w-3 inline mr-1.5 text-cyan-400" />
            {pill}
          </button>
        ))}
      </div>

      {/* Input Bar */}
      <div className="glass-panel rounded-[24px] p-2 border border-blue-500/30 flex items-center gap-2">
        <Input
          placeholder="Ask any question about your study documents..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSend()}
          className="bg-transparent border-0 focus-visible:ring-0 text-xs text-slate-100 placeholder:text-slate-500 h-11"
        />
        <Button
          onClick={() => handleSend()}
          disabled={isLoading || !input.trim()}
          className="h-10 px-5 rounded-xl font-bold text-xs bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-500 text-white shadow-[0_0_20px_rgba(6,182,212,0.35)] hover:scale-105 transition-all"
        >
          {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
        </Button>
      </div>
    </div>
  )
}
