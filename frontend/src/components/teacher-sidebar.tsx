"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  LayoutDashboard, Users, BookOpen, FileText, BarChart3, GraduationCap,
  ChevronLeft, ChevronRight, LogOut, User, ArrowLeft,
} from "lucide-react"
import { useAuth } from "@/hooks/use-auth"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

const navItems = [
  { href: "/teacher", label: "Dashboard", icon: LayoutDashboard },
  { href: "/teacher/students", label: "Students", icon: Users },
  { href: "/teacher/classes", label: "Classes", icon: BookOpen },
  { href: "/teacher/content", label: "Content", icon: FileText },
  { href: "/teacher/analytics", label: "Analytics", icon: BarChart3 },
]

export function TeacherSidebar() {
  const pathname = usePathname()
  const { user, logout } = useAuth()
  const [collapsed, setCollapsed] = useState(false)

  return (
    <aside className={cn("flex flex-col border-r bg-card transition-all duration-300", collapsed ? "w-16" : "w-60")}>
      <div className="flex h-14 items-center gap-2 border-b px-4">
        <GraduationCap className="h-6 w-6 text-primary shrink-0" />
        {!collapsed && <span className="font-bold truncate">Teacher Portal</span>}
        <Button variant="ghost" size="icon" className="ml-auto h-6 w-6" onClick={() => setCollapsed(!collapsed)}>
          {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </Button>
      </div>

      <ScrollArea className="flex-1 py-2">
        <nav className="flex flex-col gap-1 px-2">
          <Link href="/dashboard" className="mb-2">
            <Button variant="ghost" className={cn("w-full justify-start gap-3 text-muted-foreground", collapsed && "justify-center px-2")}>
              <ArrowLeft className="h-4 w-4 shrink-0" />
              {!collapsed && <span className="truncate">Student View</span>}
            </Button>
          </Link>
          {navItems.map(({ href, label, icon: Icon }) => {
            const active = pathname === href || pathname.startsWith(href + "/")
            return (
              <Link key={href} href={href} title={collapsed ? label : undefined}>
                <Button variant={active ? "secondary" : "ghost"} className={cn("w-full justify-start gap-3", collapsed && "justify-center px-2")}>
                  <Icon className="h-4 w-4 shrink-0" />
                  {!collapsed && <span className="truncate">{label}</span>}
                </Button>
              </Link>
            )
          })}
        </nav>
      </ScrollArea>

      <div className="border-t p-2">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className={cn("w-full gap-3", collapsed && "justify-center px-2")}>
              <Avatar className="h-7 w-7">
                <AvatarImage src={user?.avatarUrl} />
                <AvatarFallback className="text-xs">{user?.fullName?.charAt(0) || "U"}</AvatarFallback>
              </Avatar>
              {!collapsed && <span className="truncate text-sm">{user?.fullName || "User"}</span>}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>{user?.email}</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href="/dashboard/settings"><User className="mr-2 h-4 w-4" /> Profile & Settings</Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={logout} className="text-destructive">
              <LogOut className="mr-2 h-4 w-4" /> Sign Out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </aside>
  )
}
