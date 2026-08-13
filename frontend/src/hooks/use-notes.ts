import { useQuery } from "@tanstack/react-query"
import { NotesService, type StudyNote } from "@/services/notes-service"

export type { StudyNote }

export function useNotes() {
  return useQuery<StudyNote[]>({
    queryKey: ["notes"],
    queryFn: async () => {
      return await NotesService.fetchNotes()
    },
    staleTime: 1000 * 5, // 5 seconds stale time for responsive notes list updates
    refetchOnWindowFocus: true,
  })
}
