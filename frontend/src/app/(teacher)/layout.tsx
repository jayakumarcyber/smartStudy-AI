"use client"

import { TeacherRoute } from "@/components/auth/teacher-route"
import { TeacherSidebar } from "@/components/teacher-sidebar"

export default function TeacherLayout({ children }: { children: React.ReactNode }) {
  return (
    <TeacherRoute>
      <div className="flex h-screen overflow-hidden">
        <TeacherSidebar />
        <main className="flex-1 overflow-auto">
          {children}
        </main>
      </div>
    </TeacherRoute>
  )
}
