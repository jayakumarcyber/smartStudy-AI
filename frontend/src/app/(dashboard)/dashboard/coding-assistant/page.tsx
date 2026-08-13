"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Loader2, Terminal } from "lucide-react"
import { toast } from "@/hooks/use-toast"
import apiClient from "@/lib/api-client"

export default function CodingAssistantPage() {
  const [isLoading, setIsLoading] = useState(false)
  const [result, setResult] = useState<string | null>(null)

  // Shared
  const [language, setLanguage] = useState("python")
  const [code, setCode] = useState("")

  // Explain
  // (uses code + language)

  // Generate
  const [description, setDescription] = useState("")
  const [framework, setFramework] = useState("")

  // Debug
  const [errorMessage, setErrorMessage] = useState("")

  // Review
  const [focusArea, setFocusArea] = useState("performance")

  const handleExplain = async () => {
    if (!code.trim()) { toast({ title: "Error", description: "Paste code to explain", variant: "destructive" }); return }
    setIsLoading(true)
    try {
      const res = await apiClient.post("/api/v1/premium/coding/explain", { code, language })
      setResult(res.data.explanation || "Explanation generated.")
      toast({ title: "Success", variant: "success" })
    } catch (err: unknown) { const msg = err instanceof Error ? err.message : "Something went wrong"; toast({ title: "Error", description: msg, variant: "destructive" }) }
    finally { setIsLoading(false) }
  }

  const handleGenerate = async () => {
    if (!description.trim()) { toast({ title: "Error", description: "Enter a description", variant: "destructive" }); return }
    setIsLoading(true)
    try {
      const res = await apiClient.post("/api/v1/premium/coding/generate", { description, language, framework: framework || undefined })
      setResult(res.data.code || "Code generated.")
      toast({ title: "Success", variant: "success" })
    } catch (err: unknown) { const msg = err instanceof Error ? err.message : "Something went wrong"; toast({ title: "Error", description: msg, variant: "destructive" }) }
    finally { setIsLoading(false) }
  }

  const handleDebug = async () => {
    if (!code.trim()) { toast({ title: "Error", description: "Paste code to debug", variant: "destructive" }); return }
    setIsLoading(true)
    try {
      const res = await apiClient.post("/api/v1/premium/coding/debug", { code, language, errorMessage: errorMessage || undefined })
      setResult(res.data.debug || "Debug analysis generated.")
      toast({ title: "Success", variant: "success" })
    } catch (err: unknown) { const msg = err instanceof Error ? err.message : "Something went wrong"; toast({ title: "Error", description: msg, variant: "destructive" }) }
    finally { setIsLoading(false) }
  }

  const handleReview = async () => {
    if (!code.trim()) { toast({ title: "Error", description: "Paste code to review", variant: "destructive" }); return }
    setIsLoading(true)
    try {
      const res = await apiClient.post("/api/v1/premium/coding/review", { code, language, focusArea })
      setResult(res.data.review || "Code review generated.")
      toast({ title: "Success", variant: "success" })
    } catch (err: unknown) { const msg = err instanceof Error ? err.message : "Something went wrong"; toast({ title: "Error", description: msg, variant: "destructive" }) }
    finally { setIsLoading(false) }
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <Terminal className="h-7 w-7 text-primary" /> Coding Assistant
        </h1>
        <p className="text-muted-foreground">Explain, generate, debug, and review code with AI</p>
      </div>
      <Tabs defaultValue="explain">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="explain">Explain Code</TabsTrigger>
          <TabsTrigger value="generate">Generate Code</TabsTrigger>
          <TabsTrigger value="debug">Debug Code</TabsTrigger>
          <TabsTrigger value="review">Review Code</TabsTrigger>
        </TabsList>

        <div className="flex items-center gap-4 my-4">
          <div className="w-48">
            <Select value={language} onValueChange={setLanguage}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="python">Python</SelectItem>
                <SelectItem value="javascript">JavaScript</SelectItem>
                <SelectItem value="typescript">TypeScript</SelectItem>
                <SelectItem value="java">Java</SelectItem>
                <SelectItem value="cpp">C++</SelectItem>
                <SelectItem value="go">Go</SelectItem>
                <SelectItem value="rust">Rust</SelectItem>
                <SelectItem value="sql">SQL</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <TabsContent value="explain">
          <Card>
            <CardHeader><CardTitle>Explain Code</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2"><Label>Code *</Label><textarea value={code} onChange={(e) => setCode(e.target.value)} className="w-full h-40 p-3 rounded-md border bg-background font-mono text-sm resize-y" placeholder="Paste your code here..." /></div>
              <Button className="w-full" onClick={handleExplain} disabled={isLoading}>{isLoading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}Explain</Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="generate">
          <Card>
            <CardHeader><CardTitle>Generate Code</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2"><Label>Description *</Label><textarea value={description} onChange={(e) => setDescription(e.target.value)} className="w-full h-32 p-3 rounded-md border bg-background font-mono text-sm resize-y" placeholder="Describe what you want to build..." /></div>
              <div className="space-y-2"><Label>Framework (optional)</Label><Select value={framework} onValueChange={setFramework}><SelectTrigger><SelectValue placeholder="None" /></SelectTrigger><SelectContent><SelectItem value="react">React</SelectItem><SelectItem value="nextjs">Next.js</SelectItem><SelectItem value="django">Django</SelectItem><SelectItem value="flask">Flask</SelectItem><SelectItem value="express">Express.js</SelectItem><SelectItem value="spring">Spring Boot</SelectItem></SelectContent></Select></div>
              <Button className="w-full" onClick={handleGenerate} disabled={isLoading}>{isLoading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}Generate</Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="debug">
          <Card>
            <CardHeader><CardTitle>Debug Code</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2"><Label>Code *</Label><textarea value={code} onChange={(e) => setCode(e.target.value)} className="w-full h-40 p-3 rounded-md border bg-background font-mono text-sm resize-y" placeholder="Paste your code here..." /></div>
              <div className="space-y-2"><Label>Error Message (optional)</Label><textarea value={errorMessage} onChange={(e) => setErrorMessage(e.target.value)} className="w-full h-20 p-3 rounded-md border bg-background font-mono text-sm resize-y" placeholder="Paste any error output..." /></div>
              <Button className="w-full" onClick={handleDebug} disabled={isLoading}>{isLoading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}Debug</Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="review">
          <Card>
            <CardHeader><CardTitle>Review Code</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2"><Label>Code *</Label><textarea value={code} onChange={(e) => setCode(e.target.value)} className="w-full h-40 p-3 rounded-md border bg-background font-mono text-sm resize-y" placeholder="Paste your code here..." /></div>
              <div className="space-y-2"><Label>Focus Area</Label><Select value={focusArea} onValueChange={setFocusArea}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="performance">Performance</SelectItem><SelectItem value="security">Security</SelectItem><SelectItem value="style">Code Style</SelectItem><SelectItem value="best-practices">Best Practices</SelectItem><SelectItem value="all">All</SelectItem></SelectContent></Select></div>
              <Button className="w-full" onClick={handleReview} disabled={isLoading}>{isLoading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}Review</Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {result && (
        <Card>
          <CardHeader><CardTitle>Result</CardTitle></CardHeader>
          <CardContent>
            <pre className="p-4 rounded-md bg-muted overflow-x-auto text-sm whitespace-pre-wrap font-mono"><code>{result}</code></pre>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
