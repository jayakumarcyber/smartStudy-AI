"use client"

import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { MotionDiv } from "@/components/motion-div"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Search, ExternalLink } from "lucide-react"
import apiClient from "@/lib/api-client"

interface SearchResult {
  id: string
  title: string
  snippet: string
  url?: string
  updated_at?: string
  contentType: string
}

export default function SmartSearchPage() {
  const [query, setQuery] = useState("")
  const [searchTriggered, setSearchTriggered] = useState(false)

  const { data, isLoading } = useQuery({
    queryKey: ["smart-search", query],
    queryFn: async () => {
      const res = await apiClient.get("/api/v1/search", { params: { query } })
      return res.data
    },
    enabled: searchTriggered && query.trim().length > 0,
  })

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (query.trim()) setSearchTriggered(true)
  }

  const resultsList: SearchResult[] = data
    ? Object.entries(data).flatMap(([type, items]: [string, any]) =>
        (Array.isArray(items) ? items : []).map((item) => ({ ...item, contentType: type }))
      )
    : []

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <Search className="h-8 w-8 text-primary" /> Smart Content Search Engine
        </h1>
        <p className="text-muted-foreground mt-1">Search instantly across all uploaded study notes, generated quizzes, flashcards, and chat history</p>
      </div>

      <Card className="border-2 border-primary/20 shadow-md">
        <CardContent className="p-4">
          <form onSubmit={handleSearch} className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Type any formula, concept, keyword, or note title..."
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value)
                  if (e.target.value.trim().length > 2) setSearchTriggered(true)
                }}
                className="pl-10 text-sm font-medium border-0 focus-visible:ring-0"
              />
            </div>
            <Button type="submit" disabled={!query.trim() || isLoading} className="font-bold px-6">
              {isLoading ? "Searching..." : "Search"}
            </Button>
          </form>
        </CardContent>
      </Card>

      {isLoading && (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-20 w-full rounded-xl" />
          ))}
        </div>
      )}

      {searchTriggered && !isLoading && resultsList.length === 0 && (
        <Card className="py-16 text-center border-dashed">
          <CardContent className="space-y-3">
            <Search className="h-12 w-12 mx-auto text-muted-foreground/40" />
            <h3 className="text-lg font-bold">No matching results found for &ldquo;{query}&rdquo;</h3>
            <p className="text-sm text-muted-foreground">Try searching for keywords present in your uploaded study notes.</p>
          </CardContent>
        </Card>
      )}

      {resultsList.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-wider">
              Search Results ({resultsList.length})
            </h3>
          </div>

          <div className="grid gap-3">
            {resultsList.map((item, i) => (
              <MotionDiv
                key={item.id || i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
              >
                <Card className="hover:border-primary/50 transition-all cursor-pointer shadow-sm">
                  <CardContent className="p-4 flex items-center justify-between gap-4">
                    <div className="space-y-1 flex-1">
                      <div className="flex items-center space-x-2">
                        <Badge variant="outline" className="text-[10px] uppercase font-mono font-bold">
                          {item.contentType || "NOTE"}
                        </Badge>
                        <h4 className="font-bold text-base hover:text-primary transition-colors">{item.title}</h4>
                      </div>
                      <p className="text-xs text-muted-foreground line-clamp-2 bg-muted/40 p-2 rounded-lg font-mono">
                        {item.snippet}
                      </p>
                    </div>

                    <Button size="icon" variant="ghost" className="shrink-0 text-muted-foreground">
                      <ExternalLink className="h-4 w-4" />
                    </Button>
                  </CardContent>
                </Card>
              </MotionDiv>
            ))}
          </div>
        </div>
      )}

      {!searchTriggered && (
        <div className="text-center py-16 border rounded-2xl bg-card space-y-3">
          <Search className="h-14 w-14 mx-auto text-primary/30" />
          <h3 className="text-lg font-bold">Instant Vector & Text Search</h3>
          <p className="text-sm text-muted-foreground max-w-md mx-auto">
            Type any question or keyword above to find exact matching paragraphs in your uploaded notes.
          </p>
        </div>
      )}
    </div>
  )
}
