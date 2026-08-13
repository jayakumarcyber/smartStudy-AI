"use client"

import { useState } from "react"
import { useMutation } from "@tanstack/react-query"
import { MotionDiv } from "@/components/motion-div"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { Badge } from "@/components/ui/badge"
import { Sparkles, Target, Clock, CheckCircle2, Calendar, Award } from "lucide-react"
import apiClient from "@/lib/api-client"

export default function LearningPathPage() {
  const [goal, setGoal] = useState("")
  const [currentLevel, setCurrentLevel] = useState("Intermediate")
  const [hoursPerDay, setHoursPerDay] = useState("2")
  const [deadline, setDeadline] = useState("4")
  const [subjects, setSubjects] = useState("")

  const mutation = useMutation({
    mutationFn: async () => {
      const res = await apiClient.post("/api/v1/learning-path", {
        goal: `${goal} (Level: ${currentLevel}, Deadline: ${deadline} weeks)`,
        subjects: subjects || "General Studies",
        available_time: parseInt(hoursPerDay) * 7,
        learning_style: "visual",
        num_milestones: parseInt(deadline),
      })
      return res.data
    },
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    mutation.mutate()
  }

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-space font-extrabold flex items-center gap-2 text-[#F7F8FA]">
          <Target className="h-8 w-8 text-[#00FFB2]" /> Personalized AI Learning Roadmap
        </h1>
        <p className="text-[#00FFB2] text-sm font-semibold mt-1">Generate a custom daily & weekly study plan tailored to your goal, current level, and deadline</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Setup Form */}
        <Card className="lg:col-span-1 glass-card-green rounded-[28px] border border-[#00FFB2]/30 shadow-[0_0_30px_rgba(0,255,178,0.15)] text-[#F7F8FA]">
          <CardHeader>
            <CardTitle className="text-lg font-space font-bold text-[#F7F8FA]">Roadmap Inputs</CardTitle>
            <CardDescription className="text-xs text-[#9CA3AF]">Specify your learning target and constraints</CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="goal" className="font-space font-bold text-xs uppercase tracking-wider text-[#F7F8FA]">
                  Target Learning Goal
                </Label>
                <Textarea
                  id="goal"
                  placeholder="e.g. Master Machine Learning algorithms, Learn Data Structures in Python..."
                  value={goal}
                  onChange={(e) => setGoal(e.target.value)}
                  className="min-h-[90px] text-xs bg-black/60 border-[#00FFB2]/30 text-[#F7F8FA] focus:border-[#00FFB2] rounded-xl"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="subjects" className="font-space font-bold text-xs uppercase tracking-wider text-[#F7F8FA]">
                  Subject / Topic
                </Label>
                <Input
                  id="subjects"
                  placeholder="e.g. Computer Science, Chemistry"
                  value={subjects}
                  onChange={(e) => setSubjects(e.target.value)}
                  className="bg-black/60 border-[#00FFB2]/30 text-xs text-[#F7F8FA] focus:border-[#00FFB2] rounded-xl"
                />
              </div>

              <div className="space-y-2">
                <Label className="font-space font-bold text-xs uppercase tracking-wider text-[#F7F8FA]">Current Knowledge Level</Label>
                <Select value={currentLevel} onValueChange={setCurrentLevel}>
                  <SelectTrigger className="bg-black/60 border-[#00FFB2]/30 text-xs font-semibold h-11 rounded-xl text-[#F7F8FA]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-[#070C12] border-[#00FFB2]/30 text-[#F7F8FA]">
                    <SelectItem value="Beginner">🌱 Beginner</SelectItem>
                    <SelectItem value="Intermediate">🌿 Intermediate</SelectItem>
                    <SelectItem value="Advanced">🌳 Advanced</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label htmlFor="hours" className="font-space font-bold text-xs uppercase tracking-wider text-[#F7F8FA]">
                    Hours / Day
                  </Label>
                  <Input
                    id="hours"
                    type="number"
                    min={1}
                    max={12}
                    value={hoursPerDay}
                    onChange={(e) => setHoursPerDay(e.target.value)}
                    className="bg-black/60 border-[#00FFB2]/30 text-xs text-[#F7F8FA] focus:border-[#00FFB2] rounded-xl"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="deadline" className="font-space font-bold text-xs uppercase tracking-wider text-[#F7F8FA]">
                    Weeks Left
                  </Label>
                  <Input
                    id="deadline"
                    type="number"
                    min={1}
                    max={52}
                    value={deadline}
                    onChange={(e) => setDeadline(e.target.value)}
                    className="bg-black/60 border-[#00FFB2]/30 text-xs text-[#F7F8FA] focus:border-[#00FFB2] rounded-xl"
                  />
                </div>
              </div>

              <Button type="submit" disabled={mutation.isPending || !goal.trim()} className="w-full text-sm font-bold py-6 btn-primary-green rounded-xl">
                <Sparkles className="h-4 w-4 mr-2" />
                {mutation.isPending ? "Generating Roadmap..." : "Generate AI Learning Path"}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Roadmap Display */}
        <div className="lg:col-span-2 space-y-4">
          {mutation.isPending && (
            <Card className="glass-card rounded-[28px] p-6 space-y-4 border border-[#00FFB2]/30">
              <Skeleton className="h-6 w-3/4 bg-white/10" />
              <Skeleton className="h-4 w-full bg-white/10" />
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-24 w-full rounded-xl bg-white/10" />
              ))}
            </Card>
          )}

          {mutation.data && (
            <MotionDiv initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
              <Card className="glass-card rounded-[28px] border border-[#00FFB2]/30">
                <CardHeader>
                  <CardTitle className="text-xl font-space font-bold flex items-center gap-2 text-[#F7F8FA]">
                    <Award className="h-6 w-6 text-[#00FFB2]" /> Roadmap Overview
                  </CardTitle>
                </CardHeader>

                <CardContent className="space-y-3">
                  <p className="text-sm text-[#F7F8FA] font-light leading-relaxed font-jakarta">{mutation.data.overview}</p>

                  <div className="flex flex-wrap gap-2 pt-2">
                    <Badge className="text-xs font-mono bg-[#00FFB2]/15 text-[#00FFB2] border-[#00FFB2]/40">
                      <Clock className="h-3.5 w-3.5 mr-1 text-[#00FFB2]" /> Duration: {mutation.data.estimated_duration || `${deadline} Weeks`}
                    </Badge>
                    <Badge className="text-xs font-mono bg-[#35FFD0]/15 text-[#35FFD0] border-[#35FFD0]/40">
                      <Calendar className="h-3.5 w-3.5 mr-1 text-[#35FFD0]" /> Daily Target: {hoursPerDay} Hours / Day
                    </Badge>
                  </div>
                </CardContent>
              </Card>

              {/* Milestones Breakdown */}
              <div className="space-y-3">
                <h3 className="text-lg font-space font-bold flex items-center text-[#F7F8FA]">
                  <CheckCircle2 className="h-5 w-5 mr-2 text-[#00E676]" /> Weekly Plan & Daily Milestones
                </h3>

                {(mutation.data.milestones || []).map((m: any, i: number) => (
                  <Card key={i} className="glass-card rounded-[22px] border border-[#00FFB2]/20 hover:border-[#00FFB2]/50 transition-all">
                    <CardContent className="p-5 space-y-2">
                      <div className="flex items-center justify-between">
                        <Badge className="bg-[#00FFB2] text-[#04070A] font-mono font-bold">
                          Week {m.week || i + 1}
                        </Badge>
                        {m.estimated_hours && (
                          <span className="text-xs text-[#00FFB2] font-mono font-semibold">
                            Est. {m.estimated_hours} Hours
                          </span>
                        )}
                      </div>

                      <h4 className="font-space font-bold text-base text-[#F7F8FA]">{m.title}</h4>
                      <p className="text-xs text-[#9CA3AF] leading-relaxed font-light">{m.description}</p>

                      {m.topics?.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-2">
                          {m.topics.map((t: string, j: number) => (
                            <Badge key={j} className="text-[11px] bg-black/60 text-[#00FFB2] border-[#00FFB2]/30">
                              {t}
                            </Badge>
                          ))}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </MotionDiv>
          )}

          {!mutation.data && !mutation.isPending && (
            <Card className="glass-card rounded-[28px] py-16 text-center border-dashed border-[#00FFB2]/30">
              <CardContent className="space-y-3">
                <Sparkles className="h-12 w-12 mx-auto text-[#00FFB2]" />
                <h3 className="text-lg font-space font-bold text-[#F7F8FA]">No Roadmap Generated Yet</h3>
                <p className="text-xs text-[#9CA3AF] max-w-md mx-auto font-light">
                  Fill in your study goal, knowledge level, and daily commitment on the left to build a structured AI roadmap.
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
