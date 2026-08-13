"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Loader2, Compass } from "lucide-react"
import { toast } from "@/hooks/use-toast"
import apiClient from "@/lib/api-client"

export default function CareerGuidancePage() {
  const [isLoading, setIsLoading] = useState(false)
  const [result, setResult] = useState<string | null>(null)

  // Assess Profile
  const [skills, setSkills] = useState("")
  const [interests, setInterests] = useState("")
  const [education, setEducation] = useState("")
  const [experience, setExperience] = useState("")
  const [industries, setIndustries] = useState("")

  // Career Recommendations
  const [profileId, setProfileId] = useState("")

  // Learning Path
  const [targetRole, setTargetRole] = useState("")
  const [currentSkills, setCurrentSkills] = useState("")
  const [timeframe, setTimeframe] = useState("6")

  const handleAssess = async () => {
    if (!skills || !interests) { toast({ title: "Error", description: "Fill skills and interests", variant: "destructive" }); return }
    setIsLoading(true)
    try {
      const res = await apiClient.post("/api/v1/premium/career/assess", { skills: skills.split(",").map((s) => s.trim()), interests: interests.split(",").map((i) => i.trim()), education, experience, industries: industries.split(",").map((i) => i.trim()).filter(Boolean) })
      setResult(res.data.assessment || "Profile assessed.")
      toast({ title: "Success", description: "Profile assessed!", variant: "success" })
    } catch (err: unknown) { const msg = err instanceof Error ? err.message : "Something went wrong"; toast({ title: "Error", description: msg, variant: "destructive" }) }
    finally { setIsLoading(false) }
  }

  const handleRecommendations = async () => {
    setIsLoading(true)
    try {
      const res = await apiClient.post("/api/v1/premium/career/recommendations", { profileId: profileId || undefined, skills: skills.split(",").map((s) => s.trim()), interests: interests.split(",").map((i) => i.trim()), education, experience })
      setResult(res.data.recommendations || "Recommendations generated.")
      toast({ title: "Success", description: "Recommendations ready!", variant: "success" })
    } catch (err: unknown) { const msg = err instanceof Error ? err.message : "Something went wrong"; toast({ title: "Error", description: msg, variant: "destructive" }) }
    finally { setIsLoading(false) }
  }

  const handleLearningPath = async () => {
    if (!targetRole) { toast({ title: "Error", description: "Enter a target role", variant: "destructive" }); return }
    setIsLoading(true)
    try {
      const res = await apiClient.post("/api/v1/premium/career/learning-path", { targetRole, currentSkills: currentSkills.split(",").map((s) => s.trim()), timeframe: Number(timeframe) })
      setResult(res.data.path || "Learning path generated.")
      toast({ title: "Success", description: "Learning path created!", variant: "success" })
    } catch (err: unknown) { const msg = err instanceof Error ? err.message : "Something went wrong"; toast({ title: "Error", description: msg, variant: "destructive" }) }
    finally { setIsLoading(false) }
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <Compass className="h-7 w-7 text-primary" /> Career Guidance
        </h1>
        <p className="text-muted-foreground">Assess your profile, get career recommendations, and plan your learning</p>
      </div>
      <Tabs defaultValue="assess">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="assess">Assess Profile</TabsTrigger>
          <TabsTrigger value="recommend">Career Recommendations</TabsTrigger>
          <TabsTrigger value="path">Learning Path</TabsTrigger>
        </TabsList>
        <TabsContent value="assess">
          <Card>
            <CardHeader><CardTitle>Assess Profile</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2"><Label>Skills *</Label><Input value={skills} onChange={(e) => setSkills(e.target.value)} placeholder="e.g. Python, Data Analysis, Communication" /></div>
              <div className="space-y-2"><Label>Interests *</Label><Input value={interests} onChange={(e) => setInterests(e.target.value)} placeholder="e.g. AI, Healthcare, Education" /></div>
              <div className="space-y-2"><Label>Education</Label><Input value={education} onChange={(e) => setEducation(e.target.value)} placeholder="e.g. B.Tech Computer Science" /></div>
              <div className="space-y-2"><Label>Experience</Label><Input value={experience} onChange={(e) => setExperience(e.target.value)} placeholder="e.g. 2 years as a Developer" /></div>
              <div className="space-y-2"><Label>Industries of Interest</Label><Input value={industries} onChange={(e) => setIndustries(e.target.value)} placeholder="e.g. Technology, Finance" /></div>
              <Button className="w-full" onClick={handleAssess} disabled={isLoading}>
                {isLoading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}Assess Profile
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="recommend">
          <Card>
            <CardHeader><CardTitle>Career Recommendations</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2"><Label>Profile ID (optional)</Label><Input value={profileId} onChange={(e) => setProfileId(e.target.value)} placeholder="Enter saved profile ID or fill below" /></div>
              <p className="text-sm text-muted-foreground">Or use the profile fields from the Assess tab:</p>
              <Button className="w-full" onClick={handleRecommendations} disabled={isLoading}>
                {isLoading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}Get Recommendations
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="path">
          <Card>
            <CardHeader><CardTitle>Learning Path</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2"><Label>Target Role *</Label><Input value={targetRole} onChange={(e) => setTargetRole(e.target.value)} placeholder="e.g. Data Scientist" /></div>
              <div className="space-y-2"><Label>Current Skills</Label><Input value={currentSkills} onChange={(e) => setCurrentSkills(e.target.value)} placeholder="e.g. Python, SQL" /></div>
              <div className="space-y-2"><Label>Timeframe (months)</Label><Input type="number" value={timeframe} onChange={(e) => setTimeframe(e.target.value)} /></div>
              <Button className="w-full" onClick={handleLearningPath} disabled={isLoading}>
                {isLoading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}Generate Path
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
      {result && (
        <Card>
          <CardHeader><CardTitle>Result</CardTitle></CardHeader>
          <CardContent>
            <p className="text-sm whitespace-pre-wrap">{result}</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
