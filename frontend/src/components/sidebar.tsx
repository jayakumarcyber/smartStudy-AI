"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  LayoutDashboard, FileText, MessageSquare, Brain, Layers, Share2, History, Sparkles,
  ChevronLeft, ChevronRight, LogOut, FileDown, Languages, Video, FileSliders,
  Target, BarChart3, Database
} from "lucide-react"
import { useAuth } from "@/hooks/use-auth"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

const navItems: { href: string; label: string; icon: React.ComponentType<{ className?: string }>; divider?: boolean }[] = [
  { href: "/dashboard", label: "Command Console", icon: LayoutDashboard },
  { href: "/dashboard/notes", label: "Study Upload Center", icon: FileText },
  { href: "/dashboard/chat", label: "Targeted AI Chat", icon: MessageSquare },
  { href: "/dashboard/summary", label: "AI Summarizer", icon: FileText },
  { href: "/dashboard/quiz", label: "Quiz Arena", icon: Brain },
  { href: "/dashboard/flashcards", label: "3D Flashcards", icon: Layers },
  { href: "/dashboard/mind-map", label: "Visual Mind Map", icon: Share2 },
  { href: "/dashboard/translation", label: "Translation Studio", icon: Languages },
  { href: "/dashboard/learning-path", label: "Learning Path", icon: Target },
  { href: "/dashboard/presentation", label: "PPT Generator", icon: FileSliders, divider: true },
  { href: "/dashboard/pdf", label: "PDF Generator", icon: FileDown },
  { href: "/dashboard/video", label: "Video Studio", icon: Video },
  { href: "/dashboard/history", label: "Activity History", icon: History, divider: true },
  { href: "/dashboard/progress-tracking", label: "Analytics", icon: BarChart3 },
]

export function Sidebar() {
  const pathname = usePathname()
  const { user, logout } = useAuth()
  const [collapsed, setCollapsed] = useState(false)

  return (
    <aside className={cn("relative z-20 flex flex-col border-r border-[#00FFB2]/15 bg-[#070C12]/92 backdrop-blur-2xl transition-all duration-300 shadow-[0_0_40px_rgba(0,0,0,0.8)]", collapsed ? "w-16" : "w-64")}>
      {/* Branding Header */}
      <div className="flex h-16 items-center gap-3 border-b border-[#00FFB2]/15 px-4">
        <div className="p-2 rounded-xl bg-gradient-to-br from-[#00FFB2] via-[#00D084] to-[#35FFD0] text-[#04070A] shadow-[0_0_20px_rgba(0,255,178,0.4)] shrink-0">
          <Sparkles className="h-5 w-5 animate-pulse" />
        </div>
        {!collapsed && (
          <div className="flex flex-col min-w-0">
            <span className="font-space font-extrabold text-base tracking-tight text-[#F7F8FA] flex items-center gap-1">
              SmartStudy <span className="text-[#00FFB2]">AI</span>
            </span>
            <span className="text-[9px] font-mono tracking-widest text-[#9CA3AF] uppercase -mt-0.5">
              RAG Workspace
            </span>
          </div>
        )}
        <Button
          variant="ghost"
          size="icon"
          className="ml-auto h-7 w-7 text-[#9CA3AF] hover:text-[#00FFB2] hover:bg-[#00FFB2]/10 rounded-lg"
          onClick={() => setCollapsed(!collapsed)}
        >
          {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </Button>
      </div>

      {/* Navigation Links */}
      <ScrollArea className="flex-1 py-3">
        <nav className="flex flex-col gap-1 px-3">
          {navItems.map(({ href, label, icon: Icon, divider }) => {
            const active = pathname === href || pathname.startsWith(href + "/")
            return (
              <div key={href}>
                {divider && !collapsed && <div className="my-2 border-t border-white/10" />}
                <Link href={href} title={collapsed ? label : undefined}>
                  <Button
                    variant="ghost"
                    className={cn(
                      "w-full justify-start gap-3 h-10 rounded-xl text-xs font-semibold transition-all duration-250",
                      active
                        ? "bg-[#00FFB2]/12 border border-[#00FFB2]/40 text-[#00FFB2] shadow-[0_0_20px_rgba(0,255,178,0.2)] font-bold"
                        : "text-[#9CA3AF] hover:text-[#F7F8FA] hover:bg-white/[0.06]",
                      collapsed && "justify-center px-2"
                    )}
                  >
                    <Icon className={cn("h-4 w-4 shrink-0 transition-transform duration-200 group-hover:scale-110", active ? "text-[#00FFB2]" : "text-[#9CA3AF]")} />
                    {!collapsed && (
                      <div className="flex items-center gap-2 min-w-0 flex-1">
                        <span className="truncate">{label}</span>
                      </div>
                    )}
                  </Button>
                </Link>
              </div>
            )
          })}
        </nav>
      </ScrollArea>

      {/* Database Telemetry Badge */}
      {!collapsed && (
        <div className="px-4 py-2 border-t border-white/10 bg-black/40">
          <div className="flex items-center gap-2 text-[10px] text-[#9CA3AF] font-mono">
            <Database className="h-3 w-3 text-[#00FFB2]" />
            <span>pgvector RAG Store Ready</span>
          </div>
        </div>
      )}

      {/* Profile Footer */}
      <div className="border-t border-[#00FFB2]/15 p-3 bg-black/60">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="relative">
              <Avatar className="h-8 w-8 border border-[#00FFB2]/40 shrink-0">
                <AvatarImage src={user?.avatarUrl} />
                <AvatarFallback className="bg-[#070C12] text-xs text-[#00FFB2] font-bold">
                  {user?.fullName?.charAt(0) || "U"}
                </AvatarFallback>
              </Avatar>
              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-[#00FFB2] border-2 border-[#070C12]" />
            </div>
            {!collapsed && (
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#F7F8FA] truncate">{user?.fullName || "Student User"}</p>
                <p className="text-[10px] text-[#9CA3AF] truncate">{user?.email || "Account"}</p>
              </div>
            )}
          </div>

          {!collapsed && (
            <Button
              variant="ghost"
              size="icon"
              onClick={logout}
              className="h-8 w-8 text-[#9CA3AF] hover:text-red-400 hover:bg-red-500/10 rounded-lg"
              title="Sign Out"
            >
              <LogOut className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>
    </aside>
  )
}
