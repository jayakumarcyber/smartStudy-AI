"use client"

import { useState, useEffect } from "react"
import { useMutation } from "@tanstack/react-query"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { toast } from "@/hooks/use-toast"
import { useAuth } from "@/hooks/use-auth"
import { authService } from "@/services/auth-service"
import { Loader2, User, Shield, Eye, EyeOff, Settings, Sparkles, Cpu } from "lucide-react"

export default function SettingsPage() {
  const { user, refreshProfile } = useAuth()
  const [fullName, setFullName] = useState("")
  const [avatarUrl, setAvatarUrl] = useState("")
  const [currentPassword, setCurrentPassword] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)

  useEffect(() => {
    if (user) {
      setFullName(user.fullName || "")
      setAvatarUrl(user.avatarUrl || "")
    }
  }, [user])

  const profileMutation = useMutation({
    mutationFn: async (data: { fullName?: string; avatarUrl?: string }) => {
      await authService.updateProfile(data)
    },
    onSuccess: () => {
      refreshProfile()
      toast({ title: "Profile updated", variant: "success" })
    },
    onError: () => toast({ title: "Failed to update profile", variant: "destructive" }),
  })

  const passwordMutation = useMutation({
    mutationFn: async (data: { currentPassword: string; newPassword: string }) => {
      await authService.changePassword(data)
    },
    onSuccess: () => {
      setCurrentPassword("")
      setNewPassword("")
      toast({ title: "Password changed", variant: "success" })
    },
    onError: () => toast({ title: "Failed to change password", variant: "destructive" }),
  })

  return (
    <div className="space-y-8 max-w-3xl mx-auto pb-12">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-white flex items-center gap-2">
          <Settings className="h-7 w-7 text-cyan-400" /> Account Settings & AI Config
        </h1>
        <p className="text-sm text-slate-400">Manage student credentials, security options, and AI engine preferences</p>
      </div>

      <Tabs defaultValue="profile" className="space-y-6">
        <TabsList className="bg-slate-950 border border-slate-800 p-1 rounded-xl">
          <TabsTrigger value="profile" className="text-xs rounded-lg data-[state=active]:bg-cyan-500/20 data-[state=active]:text-cyan-300">
            <User className="h-4 w-4 mr-2" /> Profile Info
          </TabsTrigger>
          <TabsTrigger value="ai" className="text-xs rounded-lg data-[state=active]:bg-purple-500/20 data-[state=active]:text-purple-300">
            <Cpu className="h-4 w-4 mr-2" /> AI Provider Config
          </TabsTrigger>
          <TabsTrigger value="security" className="text-xs rounded-lg data-[state=active]:bg-blue-500/20 data-[state=active]:text-blue-300">
            <Shield className="h-4 w-4 mr-2" /> Security
          </TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="space-y-6">
          <div className="glass-panel rounded-[28px] p-6 md:p-8 border border-slate-800 space-y-5">
            <h3 className="text-lg font-extrabold text-white">Student Information</h3>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label className="text-xs font-semibold text-slate-400">Email Address</Label>
                <Input value={user?.email || ""} disabled className="bg-slate-950/80 border-slate-800 text-slate-400 text-xs h-10 rounded-xl" />
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-semibold text-slate-400">Username</Label>
                <Input value={user?.username || ""} disabled className="bg-slate-950/80 border-slate-800 text-slate-400 text-xs h-10 rounded-xl" />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="fullName" className="text-xs font-semibold text-slate-300">Full Name</Label>
              <Input id="fullName" value={fullName} onChange={(e) => setFullName(e.target.value)} className="bg-slate-950 border-slate-800 text-slate-100 text-xs h-10 rounded-xl" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="avatarUrl" className="text-xs font-semibold text-slate-300">Avatar Image URL</Label>
              <Input id="avatarUrl" value={avatarUrl} onChange={(e) => setAvatarUrl(e.target.value)} placeholder="https://example.com/avatar.jpg" className="bg-slate-950 border-slate-800 text-slate-100 text-xs h-10 rounded-xl" />
            </div>

            <Button onClick={() => profileMutation.mutate({ fullName, avatarUrl })} disabled={profileMutation.isPending} className="h-11 px-6 text-xs font-bold cyber-gradient-bg text-white rounded-xl shadow-md">
              {profileMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              Save Profile Changes
            </Button>
          </div>
        </TabsContent>

        <TabsContent value="ai" className="space-y-6">
          <div className="glass-panel rounded-[28px] p-6 md:p-8 border border-slate-800 space-y-4">
            <div className="flex items-center gap-2">
              <Cpu className="h-5 w-5 text-cyan-400" />
              <h3 className="text-lg font-extrabold text-white">Local Ollama AI Integration</h3>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              SmartStudy AI uses local Ollama (<span className="text-cyan-400 font-semibold">llama3.2</span>) as its primary LLM provider at <code className="text-purple-400 font-mono">http://localhost:11434</code> with automated RAG fallback.
            </p>

            <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-2 text-xs">
              <div className="flex justify-between"><span className="text-slate-400">Primary Provider</span><span className="text-cyan-400 font-bold">Ollama (Local LLM)</span></div>
              <div className="flex justify-between"><span className="text-slate-400">Configured Model</span><span className="text-purple-400 font-bold">llama3.2:latest</span></div>
              <div className="flex justify-between"><span className="text-slate-400">Vector Store Engine</span><span className="text-emerald-400 font-bold">SQLite Vector Store</span></div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="security" className="space-y-6">
          <div className="glass-panel rounded-[28px] p-6 md:p-8 border border-slate-800 space-y-5">
            <h3 className="text-lg font-extrabold text-white">Change Password</h3>

            <div className="space-y-2">
              <Label htmlFor="currentPassword" className="text-xs font-semibold text-slate-300">Current Password</Label>
              <Input id="currentPassword" type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} className="bg-slate-950 border-slate-800 text-slate-100 text-xs h-10 rounded-xl" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="newPassword" className="text-xs font-semibold text-slate-300">New Password</Label>
              <div className="relative">
                <Input id="newPassword" type={showPassword ? "text" : "password"} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} minLength={8} className="bg-slate-950 border-slate-800 text-slate-100 text-xs h-10 rounded-xl pr-10" />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300">
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <Button onClick={() => passwordMutation.mutate({ currentPassword, newPassword })} disabled={passwordMutation.isPending || !currentPassword || !newPassword} className="h-11 px-6 text-xs font-bold cyber-gradient-bg text-white rounded-xl shadow-md">
              {passwordMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              Change Password
            </Button>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
