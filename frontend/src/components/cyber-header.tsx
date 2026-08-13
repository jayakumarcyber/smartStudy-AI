"use client"

import Link from "next/link"
import { Search, Sparkles, Flame, Zap, Command, LogOut, Settings } from "lucide-react"
import { useAuth } from "@/hooks/use-auth"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export function CyberHeader() {
  const { user, logout } = useAuth()

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#00FFB2]/15 bg-[#070C12]/80 px-6 backdrop-blur-2xl shadow-[0_4px_30px_rgba(0,0,0,0.5)]">
      {/* Search Bar */}
      <div className="flex items-center gap-4 flex-1 max-w-md">
        <button
          onClick={() => {
            const searchInput = document.getElementById("global-search-input")
            if (searchInput) searchInput.focus()
          }}
          className="w-full flex items-center justify-between h-10 px-4 rounded-xl bg-black/60 border border-[#00FFB2]/20 text-xs text-[#9CA3AF] hover:border-[#00FFB2]/50 hover:text-[#F7F8FA] transition-all shadow-inner group"
        >
          <span className="flex items-center gap-2">
            <Search className="h-4 w-4 text-[#00FFB2] group-hover:scale-110 transition-transform" />
            <span>Search notes, quizzes, flashcards, AI chats...</span>
          </span>
          <kbd className="hidden sm:inline-flex items-center gap-0.5 px-2 py-0.5 rounded bg-white/10 text-[10px] font-mono text-[#00FFB2] border border-white/10">
            <Command className="h-3 w-3" /> K
          </kbd>
        </button>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-3">
        {/* Multi-LLM Telemetry Badge */}
        <div className="hidden md:flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#00FFB2]/10 border border-[#00FFB2]/30 text-[#00FFB2] text-xs font-mono font-bold shadow-[0_0_15px_rgba(0,255,178,0.2)]">
          <span className="h-2 w-2 rounded-full bg-[#00FFB2] animate-ping" />
          <Sparkles className="h-3.5 w-3.5 text-[#00FFB2]" />
          <span>RAG & Multi-LLM Active</span>
        </div>

        {/* Streak Flame */}
        <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#00D084]/15 border border-[#00D084]/35 text-[#00D084] text-xs font-extrabold shadow-[0_0_15px_rgba(0,208,132,0.2)]">
          <Flame className="h-3.5 w-3.5 text-[#00D084] animate-bounce" />
          <span>3 Days Streak</span>
        </div>

        {/* XP Badge */}
        <div className="hidden lg:flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#35FFD0]/15 border border-[#35FFD0]/35 text-[#35FFD0] text-xs font-extrabold shadow-[0_0_15px_rgba(53,255,208,0.2)]">
          <Zap className="h-3.5 w-3.5 text-[#35FFD0]" />
          <span>450 XP</span>
        </div>

        {/* User Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-10 w-10 rounded-xl p-0 hover:bg-[#00FFB2]/10 border border-[#00FFB2]/20">
              <Avatar className="h-8 w-8 border border-[#00FFB2]/40">
                <AvatarImage src={user?.avatarUrl} />
                <AvatarFallback className="bg-[#070C12] text-xs text-[#00FFB2] font-extrabold">
                  {user?.fullName?.charAt(0) || "U"}
                </AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-60 bg-[#070C12]/95 backdrop-blur-2xl border-[#00FFB2]/30 text-[#F7F8FA] rounded-2xl p-2 shadow-2xl">
            <DropdownMenuLabel className="text-xs text-[#9CA3AF] font-semibold px-2 py-1.5">
              {user?.email || "student@smartstudy.ai"}
            </DropdownMenuLabel>
            <DropdownMenuSeparator className="bg-white/10" />
            <DropdownMenuItem asChild className="text-xs rounded-xl focus:bg-[#00FFB2]/10 focus:text-[#00FFB2]">
              <Link href="/dashboard/settings" className="flex items-center gap-2">
                <Settings className="h-4 w-4 text-[#00FFB2]" /> Settings & Config
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator className="bg-white/10" />
            <DropdownMenuItem onClick={logout} className="text-xs text-red-400 focus:bg-red-500/10 rounded-xl">
              <LogOut className="h-4 w-4 mr-2" /> Sign Out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
