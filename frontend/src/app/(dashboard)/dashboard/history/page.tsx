"use client"

import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { MotionDiv } from "@/components/motion-div"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { History, FileText, Download, Clock } from "lucide-react"
import apiClient from "@/lib/api-client"

interface HistoryItem {
  id: string
  content_type: string
  title: string
  note_id?: string
  note_title?: string
  content?: any
  file_path?: string
  created_at: string
}

export default function HistoryPage() {
  const [filterType, setFilterType] = useState<string>("all")

  const { data: historyResponse, isLoading } = useQuery({
    queryKey: ["history", filterType],
    queryFn: async () => {
      const params: Record<string, string> = {}
      if (filterType !== "all") params.content_type = filterType
      const res = await apiClient.get("/api/v1/history", { params })
      return res.data
    },
  })

  const items: any[] = historyResponse?.items || []

  const getTypeBadge = (type?: string) => {
    if (!type) return "bg-black/60 text-[#9CA3AF] border-white/10"
    const t = type.toLowerCase()
    if (t.includes("quiz")) return "bg-[#00FFB2]/20 text-[#00FFB2] border-[#00FFB2]/40"
    if (t.includes("flash")) return "bg-[#35FFD0]/20 text-[#35FFD0] border-[#35FFD0]/40"
    if (t.includes("summary")) return "bg-[#00D084]/20 text-[#00D084] border-[#00D084]/40"
    if (t.includes("mindmap")) return "bg-[#00FFB2]/20 text-[#00FFB2] border-[#00FFB2]/40"
    if (t.includes("presentation")) return "bg-[#35FFD0]/20 text-[#35FFD0] border-[#35FFD0]/40"
    if (t.includes("pdf")) return "bg-[#00D084]/20 text-[#00D084] border-[#00D084]/40"
    if (t.includes("video")) return "bg-[#00E676]/20 text-[#00E676] border-[#00E676]/40"
    return "bg-black/60 text-[#9CA3AF] border-white/10"
  }

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return "Recently"
    try {
      const d = new Date(dateStr)
      if (isNaN(d.getTime())) return "Recently"
      return d.toLocaleDateString()
    } catch {
      return "Recently"
    }
  }

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-space font-extrabold flex items-center gap-2 text-[#F7F8FA]">
            <History className="h-8 w-8 text-[#00FFB2]" /> Activity & Generation History
          </h1>
          <p className="text-[#00FFB2] text-sm font-semibold mt-1">Review past AI generated quizzes, flashcards, summaries, and presentations</p>
        </div>

        <div className="flex items-center space-x-2 overflow-x-auto pb-1">
          {["all", "summary", "quiz", "flashcards", "mindmap", "presentation", "pdf", "video"].map((t) => (
            <Button
              key={t}
              size="sm"
              variant={filterType === t ? "default" : "outline"}
              className={`text-xs capitalize font-semibold rounded-xl ${
                filterType === t
                  ? "btn-primary-green"
                  : "btn-glass-green"
              }`}
              onClick={() => setFilterType(t)}
            >
              {t}
            </Button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        {isLoading ? (
          [1, 2, 3, 4, 5].map((i) => <Skeleton key={i} className="h-20 w-full rounded-2xl bg-white/10" />)
        ) : items.length === 0 ? (
          <Card className="glass-card rounded-[28px] py-16 text-center border-dashed border-[#00FFB2]/30 text-[#F7F8FA]">
            <CardContent className="space-y-3">
              <History className="h-12 w-12 mx-auto text-[#9CA3AF]" />
              <h3 className="text-lg font-space font-bold text-[#F7F8FA]">No History Recorded</h3>
              <p className="text-xs text-[#9CA3AF] max-w-md mx-auto font-light">
                Generate quizzes, flashcards, or summaries from your uploaded notes to view persistent study history.
              </p>
            </CardContent>
          </Card>
        ) : (
          items.map((item, i) => {
            const cType = item.contentType || item.content_type || "general"
            const nTitle = item.noteTitle || item.note_title
            const created = item.createdAt || item.created_at
            const filePath = item.filePath || item.file_path

            return (
              <MotionDiv
                key={item.id || i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
              >
                <Card className="glass-card rounded-[22px] border border-[#00FFB2]/20 hover:border-[#00FFB2]/50 transition-all text-[#F7F8FA]">
                  <CardContent className="p-4 flex items-center justify-between gap-4">
                    <div className="flex items-center space-x-3">
                      <div className="p-3 rounded-xl bg-black/60 border border-[#00FFB2]/30 text-[#00FFB2]">
                        <FileText className="h-5 w-5" />
                      </div>
                      <div>
                        <div className="flex items-center space-x-2">
                          <Badge className={`text-[10px] font-mono font-bold uppercase ${getTypeBadge(cType)}`}>
                            {cType}
                          </Badge>
                          <h4 className="font-space font-bold text-base text-[#F7F8FA]">{item.title}</h4>
                        </div>
                        <p className="text-xs text-[#9CA3AF] mt-0.5 font-light">
                          {nTitle ? `Linked Note: ${nTitle}` : "Study Material"}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-4 shrink-0 font-mono">
                      <span className="text-xs text-[#9CA3AF] flex items-center">
                        <Clock className="h-3.5 w-3.5 mr-1 text-[#00FFB2]" />
                        {formatDate(created)}
                      </span>

                      {filePath && (
                        <a href={`/api/v1/files/download/${filePath}`} download>
                          <Button size="icon" variant="outline" className="h-8 w-8 btn-glass-green rounded-xl">
                            <Download className="h-4 w-4" />
                          </Button>
                        </a>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </MotionDiv>
            )
          })
        )}
      </div>
    </div>
  )
}
