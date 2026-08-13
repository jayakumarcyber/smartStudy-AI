import apiClient from "@/lib/api-client"

export interface StudyNote {
  id: string
  title: string
  original_filename?: string
  originalFilename?: string
  file_type: string
  fileType?: string
  file_size?: number
  fileSize?: number
  status: string
  processing_status: string
  processingStatus?: string
  content_text: string
  contentText?: string
  extracted_text: string
  extractedText?: string
  summary_brief?: string
  summaryBrief?: string
  is_favorite?: boolean
  isFavorite?: boolean
  created_at?: string
  createdAt?: string
}

export class NotesService {
  /**
   * Fetches uploaded study notes from the canonical /api/v1/notes (or /api/v1/files) API.
   * ALWAYS returns a valid Array of StudyNote objects (never throws or returns non-array object).
   */
  static async fetchNotes(): Promise<StudyNote[]> {
    try {
      let res: any
      try {
        res = await apiClient.get("/api/v1/notes")
      } catch (err) {
        console.warn("[NotesService] /api/v1/notes failed, falling back to /api/v1/files:", err)
        res = await apiClient.get("/api/v1/files")
      }

      const response = res?.data
      console.log("[Notes API Response]:", response)

      // Safe normalization helper to guarantee rawList is an array
      const rawList: any[] = Array.isArray(response)
        ? response
        : Array.isArray(response?.documents)
          ? response.documents
          : Array.isArray(response?.data)
            ? response.data
            : Array.isArray(response?.items)
              ? response.items
              : Array.isArray(response?.notes)
                ? response.notes
                : Array.isArray(response?.files)
                  ? response.files
                  : []

      console.log("[Notes List Raw]:", rawList)

      const mappedNotes: StudyNote[] = rawList.map((item: any) => {
        const id = String(item.id || item._id || "")
        const title = String(item.title || item.original_filename || item.originalFilename || "Untitled Note")
        const file_type = String(item.file_type || item.fileType || item.mime_type || "pdf").toLowerCase()
        const file_size = Number(item.file_size || item.fileSize || 0)

        const rawStatus = String(item.processing_status || item.processingStatus || item.status || "completed").toLowerCase()
        const processing_status = (rawStatus === "processed" || rawStatus === "ready" || rawStatus === "completed" || !item.status)
          ? "completed"
          : rawStatus

        const extracted_text = String(
          item.extracted_text || item.extractedText || item.content_text || item.contentText || item.raw_text || ""
        ).trim()

        const summary_brief = item.summary_brief || item.summaryBrief || item.summary || ""
        const is_favorite = Boolean(item.is_favorite ?? item.isFavorite ?? false)
        const created_at = item.created_at || item.createdAt

        return {
          id,
          title,
          original_filename: item.original_filename || item.originalFilename || title,
          originalFilename: item.original_filename || item.originalFilename || title,
          file_type,
          fileType: file_type,
          file_size,
          fileSize: file_size,
          status: processing_status,
          processing_status,
          processingStatus: processing_status,
          content_text: extracted_text,
          contentText: extracted_text,
          extracted_text,
          extractedText: extracted_text,
          summary_brief,
          summaryBrief: summary_brief,
          is_favorite,
          isFavorite: is_favorite,
          created_at,
          createdAt: created_at,
        }
      })

      const filteredNotes = mappedNotes.filter((note) => {
        const hasId = Boolean(note.id && note.id.trim().length > 0)
        const hasTitle = Boolean(note.title && note.title.trim().length > 0)
        const isCompleted = note.processing_status === "completed"
        const hasText = Boolean(note.extracted_text && note.extracted_text.length > 0)
        return hasId && hasTitle && isCompleted && hasText
      })

      console.log("[Notes Loaded & Filtered]:", filteredNotes)
      return filteredNotes
    } catch (globalErr) {
      console.error("[NotesService.fetchNotes] Critical Exception caught:", globalErr)
      return []
    }
  }
}
