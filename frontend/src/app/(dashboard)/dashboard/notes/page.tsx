"use client"

import { useState, useRef } from "react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useNotes, StudyNote } from "@/hooks/use-notes"
import { MotionDiv } from "@/components/motion-div"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Progress } from "@/components/ui/progress"
import { toast } from "@/hooks/use-toast"
import apiClient from "@/lib/api-client"
import {
  FileText, Search, UploadCloud, Trash2,
  Star, BookOpen, MessageSquare, Brain, Eye, FileCode, File
} from "lucide-react"
import Link from "next/link"
import { CyberLoader } from "@/components/ui/cyber-loader"

export default function NotesPage() {
  const queryClient = useQueryClient()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [searchQuery, setSearchQuery] = useState("")
  const [activeTab, setActiveTab] = useState("all")
  const [selectedDoc, setSelectedDoc] = useState<StudyNote | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)

  // Use unified useNotes hook
  const { data: notesData, isLoading } = useNotes()
  const notesList: StudyNote[] = Array.isArray(notesData)
    ? notesData
    : Array.isArray((notesData as any)?.data)
      ? (notesData as any).data
      : Array.isArray((notesData as any)?.items)
        ? (notesData as any).items
        : Array.isArray((notesData as any)?.documents)
          ? (notesData as any).documents
          : []

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiClient.delete(`/api/v1/files/${id}`)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notes"] })
      toast({ title: "Document deleted" })
      if (selectedDoc) setSelectedDoc(null)
    },
  })

  const toggleFavoriteMutation = useMutation({
    mutationFn: async ({ id, isFav }: { id: string; isFav: boolean }) => {
      await apiClient.put(`/api/v1/files/${id}`, { is_favorite: !isFav })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notes"] })
    },
  })

  const handleFileUpload = async (file: File) => {
    setIsUploading(true)
    setUploadProgress(15)

    const pInterval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 90) {
          clearInterval(pInterval)
          return 90
        }
        return prev + 15
      })
    }, 400)

    try {
      const formData = new FormData()
      formData.append("file", file)
      formData.append("title", file.name.replace(/\.[^/.]+$/, ""))

      await apiClient.post("/api/v1/files/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      })

      clearInterval(pInterval)
      setUploadProgress(100)
      toast({ title: "File uploaded successfully!", description: `${file.name} is indexed into vector store.` })
      queryClient.invalidateQueries({ queryKey: ["notes"] })
    } catch (err: any) {
      clearInterval(pInterval)
      toast({ title: "Upload failed", description: err?.response?.data?.detail || "Error uploading file", variant: "destructive" })
    } finally {
      setTimeout(() => {
        setIsUploading(false)
        setUploadProgress(0)
      }, 600)
    }
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileUpload(e.dataTransfer.files[0])
    }
  }

  const getStageLabel = (progress: number) => {
    if (progress < 30) return "Uploading File to Storage..."
    if (progress < 60) return "Extracting Text & OCR Engine..."
    if (progress < 85) return "Generating Embeddings & Vector Indexing..."
    if (progress < 99) return "Generating AI Summaries..."
    return "Completed!"
  }

  const filteredNotes = notesList.filter((n: StudyNote) => {
    const matchesSearch = n.title.toLowerCase().includes(searchQuery.toLowerCase())
    if (activeTab === "favorites") {
      return matchesSearch && (n.is_favorite || n.isFavorite)
    }
    return matchesSearch
  })

  const formatFileSize = (bytes?: number) => {
    if (!bytes || bytes === 0) return "1.2 KB"
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  }

  const getDocIcon = (type?: string) => {
    const t = (type || "").toLowerCase()
    if (t.includes("pdf")) return <FileText className="h-6 w-6 text-[#00FFB2]" />
    if (t.includes("doc") || t.includes("docx")) return <FileText className="h-6 w-6 text-[#35FFD0]" />
    if (t.includes("txt") || t.includes("md")) return <FileCode className="h-6 w-6 text-[#00D084]" />
    return <File className="h-6 w-6 text-[#00E676]" />
  }

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-space font-extrabold tracking-tight text-[#F7F8FA] flex items-center gap-2">
            <BookOpen className="h-7 w-7 text-[#00FFB2]" /> Study Upload Center
          </h1>
          <p className="text-sm text-[#9CA3AF] font-light">
            Upload lecture notes, PDFs, slides, and textbooks for automated vector store AI indexing
          </p>
        </div>
      </div>

      {/* Drag & Drop Upload Zone */}
      <MotionDiv
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card-green rounded-[28px] p-8 border-2 border-dashed border-[#00FFB2]/40 hover:border-[#00FFB2]/70 transition-all duration-300 relative overflow-hidden text-center group cursor-pointer shadow-[0_0_30px_rgba(0,255,178,0.15)]"
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
      >
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          accept=".pdf,.docx,.doc,.txt,.md"
          onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0])}
        />

        <div className="flex flex-col items-center justify-center space-y-4 relative z-10">
          <div className="p-4 rounded-2xl bg-[#00FFB2]/15 border border-[#00FFB2]/30 text-[#00FFB2] shadow-[0_0_25px_rgba(0,255,178,0.3)] group-hover:scale-110 transition-transform">
            <UploadCloud className="h-10 w-10 animate-pulse" />
          </div>

          <div className="space-y-1">
            <h3 className="text-lg font-space font-extrabold text-[#F7F8FA]">
              Drag & Drop your study files here
            </h3>
            <p className="text-xs text-[#9CA3AF] font-light">
              Supports <span className="text-[#00FFB2] font-mono font-semibold">PDF, DOCX, TXT, MD</span> up to 100MB
            </p>
          </div>

          <Button type="button" className="h-11 px-6 rounded-xl text-xs font-bold btn-primary-green">
            Browse Computer
          </Button>

          {isUploading && (
            <div className="w-full max-w-md space-y-2 mt-4 font-mono">
              <div className="flex justify-between text-xs font-bold text-[#00FFB2]">
                <span>{getStageLabel(uploadProgress)}</span>
                <span>{uploadProgress}%</span>
              </div>
              <Progress value={uploadProgress} className="h-2 bg-black/60" />
            </div>
          )}
        </div>
      </MotionDiv>

      {/* Filter Tabs & Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#9CA3AF]" />
          <Input
            id="global-search-input"
            placeholder="Search study documents..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 bg-black/60 border-[#00FFB2]/20 text-[#F7F8FA] placeholder:text-[#9CA3AF] focus:border-[#00FFB2] h-10 text-xs rounded-xl"
          />
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-auto">
          <TabsList className="bg-black/60 border border-[#00FFB2]/20 p-1 rounded-xl">
            <TabsTrigger value="all" className="text-xs rounded-lg data-[state=active]:bg-[#00FFB2]/20 data-[state=active]:text-[#00FFB2]">
              All Files ({notesList.length})
            </TabsTrigger>
            <TabsTrigger value="favorites" className="text-xs rounded-lg data-[state=active]:bg-[#35FFD0]/20 data-[state=active]:text-[#35FFD0]">
              Favorites
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {/* Document Grid */}
      {isLoading ? (
        <CyberLoader label="Fetching indexed study documents..." />
      ) : filteredNotes.length === 0 ? (
        <div className="glass-card rounded-[28px] py-16 text-center space-y-3 border border-[#00FFB2]/15">
          <BookOpen className="h-12 w-12 mx-auto text-[#9CA3AF]" />
          <h3 className="text-lg font-space font-bold text-[#F7F8FA]">No study files uploaded yet</h3>
          <p className="text-xs text-[#9CA3AF] max-w-md mx-auto font-light">
            Upload your lecture notes, slides, or documents above to start generating quizzes, flashcards, and AI summaries.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filteredNotes.map((doc: StudyNote, idx: number) => {
            const isFav = doc.is_favorite || doc.isFavorite
            const fSize = doc.file_size || doc.fileSize
            const cDate = doc.created_at || doc.createdAt

            return (
              <MotionDiv
                key={doc.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: idx * 0.04 }}
                className="glass-card rounded-[22px] p-5 border border-[#00FFB2]/20 hover:border-[#00FFB2]/50 flex flex-col justify-between space-y-4 relative group"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <div className="p-3 rounded-2xl bg-black/60 border border-[#00FFB2]/30">
                        {getDocIcon(doc.file_type || doc.fileType)}
                      </div>
                      <div>
                        <h4 className="font-space font-bold text-sm text-[#F7F8FA] line-clamp-1 group-hover:text-[#00FFB2] transition-colors">
                          {doc.title}
                        </h4>
                        <div className="flex items-center gap-2 text-[11px] text-[#9CA3AF] mt-0.5 font-mono">
                          <span>{formatFileSize(fSize)}</span>
                          <span>•</span>
                          <span>{cDate ? new Date(cDate).toLocaleDateString() : "Uploaded"}</span>
                        </div>
                      </div>
                    </div>

                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-[#9CA3AF] hover:text-amber-400"
                      onClick={() => toggleFavoriteMutation.mutate({ id: doc.id, isFav: !!isFav })}
                    >
                      <Star className={`h-4 w-4 ${isFav ? "fill-amber-400 text-amber-400" : ""}`} />
                    </Button>
                  </div>

                  <p className="text-xs text-[#9CA3AF] line-clamp-2 leading-relaxed font-light font-jakarta">
                    {doc.summary_brief || doc.summaryBrief || doc.content_text || doc.extracted_text || "Vector indexed and ready for AI processing."}
                  </p>
                </div>

                <div className="pt-3 border-t border-white/10 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setSelectedDoc(doc)}
                      className="h-8 px-3 text-xs btn-glass-green rounded-xl"
                    >
                      <Eye className="h-3.5 w-3.5 mr-1 text-[#00FF95]" /> Preview
                    </Button>
                    <Link href={`/dashboard/chat?noteId=${doc.id}`}>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-[#9CA3AF] hover:text-[#00FFB2] rounded-xl">
                        <MessageSquare className="h-4 w-4" />
                      </Button>
                    </Link>
                  </div>

                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-[#9CA3AF] hover:text-red-400 rounded-xl"
                    onClick={() => deleteMutation.mutate(doc.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </MotionDiv>
            )
          })}
        </div>
      )}

      {/* Detail Preview Modal */}
      <Dialog open={!!selectedDoc} onOpenChange={() => setSelectedDoc(null)}>
        <DialogContent className="max-w-2xl bg-[#070C12]/95 border-[#00FFB2]/30 backdrop-blur-2xl text-[#F7F8FA] rounded-[28px] max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-space font-bold flex items-center gap-2">
              <FileText className="h-5 w-5 text-[#00FFB2]" /> {selectedDoc?.title}
            </DialogTitle>
            <DialogDescription className="text-xs text-[#9CA3AF]">
              Uploaded document overview and extracted text contents
            </DialogDescription>
          </DialogHeader>

          {selectedDoc && (
            <div className="space-y-4 pt-2">
              <div className="p-4 rounded-2xl bg-black/60 border border-[#00FFB2]/20 space-y-2">
                <h5 className="text-xs font-mono font-bold text-[#00FFB2] uppercase tracking-wider">AI Summary</h5>
                <p className="text-xs text-[#F7F8FA] leading-relaxed font-light">
                  {selectedDoc.summary_brief || selectedDoc.summaryBrief || "No summary generated."}
                </p>
              </div>

              <div className="space-y-1.5">
                <h5 className="text-xs font-mono font-bold text-[#9CA3AF] uppercase tracking-wider">Extracted Text Content</h5>
                <div className="p-4 rounded-2xl bg-black/80 border border-white/10 text-xs text-[#F7F8FA] max-h-60 overflow-y-auto font-mono whitespace-pre-wrap">
                  {selectedDoc.content_text || selectedDoc.extracted_text || "No extracted text."}
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <Link href={`/dashboard/chat?noteId=${selectedDoc.id}`} className="flex-1">
                  <Button className="w-full h-11 text-xs font-bold btn-primary-green rounded-xl">
                    <MessageSquare className="h-4 w-4 mr-2" /> Chat with Document
                  </Button>
                </Link>
                <Link href={`/dashboard/quiz?noteId=${selectedDoc.id}`} className="flex-1">
                  <Button variant="outline" className="w-full h-11 text-xs font-bold btn-glass-green rounded-xl">
                    <Brain className="h-4 w-4 mr-2" /> Generate Quiz
                  </Button>
                </Link>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
