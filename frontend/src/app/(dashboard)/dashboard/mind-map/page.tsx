"use client"

import { useState, useEffect } from "react"
import { useSearchParams } from "next/navigation"
import { useMutation } from "@tanstack/react-query"
import { useNotes, StudyNote } from "@/hooks/use-notes"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { toast } from "@/hooks/use-toast"
import apiClient from "@/lib/api-client"
import { Network, ZoomIn, ZoomOut, Loader2, BookOpen, ChevronRight, ChevronDown, Sparkles, ArrowRight, Download } from "lucide-react"
import { CyberLoader } from "@/components/ui/cyber-loader"

interface MindMapNode {
  label: string
  children?: MindMapNode[]
}

function RenderTreeNode({ node, depth = 0 }: { node: MindMapNode; depth?: number }) {
  const [expanded, setExpanded] = useState(true)
  const hasChildren = node.children && node.children.length > 0

  const badgeStyles = [
    "bg-[#00FFB2]/20 text-[#00FFB2] border-[#00FFB2]/50 text-sm font-space font-extrabold px-4 py-2 shadow-[0_0_20px_rgba(0,255,178,0.35)]",
    "bg-[#35FFD0]/15 text-[#35FFD0] border-[#35FFD0]/40 text-xs font-bold px-3.5 py-1.5 shadow-[0_0_15px_rgba(53,255,208,0.2)]",
    "bg-[#00D084]/15 text-[#00D084] border-[#00D084]/40 text-xs font-medium px-3 py-1",
    "bg-black/60 text-[#F7F8FA] border-white/10 text-xs px-2.5 py-1",
  ]

  return (
    <div className="space-y-2 relative" style={{ marginLeft: depth > 0 ? 32 : 0 }}>
      {depth > 0 && (
        <div className="absolute -left-6 top-4 w-5 h-0.5 bg-[#00FFB2]/40" />
      )}
      <div className="flex items-center space-x-2.5 group">
        {hasChildren && (
          <button
            onClick={() => setExpanded(!expanded)}
            className="p-1 rounded-lg bg-black/60 border border-[#00FFB2]/40 text-[#00FFB2] hover:text-[#35FFD0] transition-colors"
          >
            {expanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
          </button>
        )}
        <div
          className={`inline-flex items-center rounded-xl border backdrop-blur-md transition-all duration-300 ${
            badgeStyles[Math.min(depth, badgeStyles.length - 1)]
          }`}
        >
          {node.label}
        </div>
      </div>

      {hasChildren && expanded && (
        <div className="space-y-2 border-l-2 border-[#00FFB2]/30 pl-3.5 ml-3">
          {node.children!.map((child, idx) => (
            <RenderTreeNode key={idx} node={child} depth={depth + 1} />
          ))}
        </div>
      )}
    </div>
  )
}

export default function MindMapPage() {
  const searchParams = useSearchParams()
  const initialNoteId = searchParams.get("noteId") || ""

  const [selectedNote, setSelectedNote] = useState<string>(initialNoteId)
  const [mindMapData, setMindMapData] = useState<MindMapNode | null>(null)
  const [zoomLevel, setZoomLevel] = useState(100)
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
      const res = await apiClient.post("/api/v1/ai/mindmap", {
        note_id: selectedNote,
      })
      return res.data
    },
    onSuccess: (resData) => {
      const data = resData?.data || resData
      const rootNode = data?.root || data || { label: "Concept Map", children: [] }
      const fPath = data?.filePath || data?.file_path || resData?.filePath || resData?.file_path
      if (fPath) {
        setDownloadUrl(`/api/v1/files/download/${fPath}`)
      } else {
        setDownloadUrl(null)
      }
      setMindMapData(rootNode)
      toast({ title: "Mind Map generated!", description: "Visual node hierarchy created." })
    },
    onError: (err: any) => {
      toast({
        title: "Mind Map generation failed",
        description: err?.response?.data?.detail || "Ensure AI service is running.",
        variant: "destructive",
      })
    },
  })

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-12">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-space font-extrabold tracking-tight text-[#F7F8FA] flex items-center gap-2">
          <Network className="h-7 w-7 text-[#00FFB2]" /> Interactive Mind Map Generator
        </h1>
        <p className="text-sm text-[#00FFB2] font-semibold">
          Auto-construct visual node graphs & concept hierarchies from study materials
        </p>
      </div>

      {/* Control Studio */}
      {!mindMapData && (
        <div className="glass-card-green rounded-[28px] p-8 border border-[#00FFB2]/30 space-y-6 shadow-[0_0_35px_rgba(0,255,178,0.15)]">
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

          <Button
            onClick={() => selectedNote && generateMutation.mutate()}
            disabled={generateMutation.isPending || !selectedNote}
            className="w-full h-12 rounded-xl text-sm font-bold btn-primary-green"
          >
            {generateMutation.isPending ? (
              <Loader2 className="h-5 w-5 animate-spin mr-2" />
            ) : (
              <>
                Generate Mind Map <ArrowRight className="h-4 w-4 ml-2" />
              </>
            )}
          </Button>
        </div>
      )}

      {/* Loader */}
      {generateMutation.isPending && (
        <CyberLoader label="Extracting structural concept node tree with Multi-LLM RAG Engine..." />
      )}

      {/* Active Mind Map Canvas Container */}
      {mindMapData && !generateMutation.isPending && (
        <div className="glass-card rounded-[32px] p-8 border border-[#00FFB2]/40 bg-[#070C12]/90 space-y-6 relative overflow-hidden shadow-[0_0_40px_rgba(0,255,178,0.25)]">
          {/* Controls Bar */}
          <div className="flex items-center justify-between border-b border-[#00FFB2]/30 pb-4">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#00FFB2]" />
              <span className="font-space font-extrabold text-sm text-[#F7F8FA]">Interactive Concept Tree</span>
            </div>

            <div className="flex items-center gap-2">
              {downloadUrl && (
                <a href={downloadUrl} download>
                  <Button size="sm" className="h-8 text-xs btn-primary-green rounded-xl">
                    <Download className="h-3.5 w-3.5 mr-1" /> Download JSON
                  </Button>
                </a>
              )}
              <Button
                variant="outline"
                size="sm"
                onClick={() => setZoomLevel((z) => Math.max(50, z - 10))}
                className="h-8 w-8 p-0 btn-glass-green"
              >
                <ZoomOut className="h-4 w-4" />
              </Button>
              <span className="text-xs font-mono text-[#00FFB2] min-w-[40px] text-center">{zoomLevel}%</span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setZoomLevel((z) => Math.min(150, z + 10))}
                className="h-8 w-8 p-0 btn-glass-green"
              >
                <ZoomIn className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setMindMapData(null)}
                className="h-8 px-3 text-xs btn-glass-green rounded-xl"
              >
                New Map
              </Button>
            </div>
          </div>

          {/* Tree View */}
          <div className="overflow-auto p-4 max-h-[600px] scrollbar-hide">
            <div style={{ transform: `scale(${zoomLevel / 100})`, transformOrigin: "top left" }} className="transition-transform duration-200">
              <RenderTreeNode node={mindMapData} />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
