"use client"

import { ProtectedRoute } from "@/components/auth/protected-route"
import { Sidebar } from "@/components/sidebar"
import { CyberHeader } from "@/components/cyber-header"
import { CyberCanvasEngine } from "@/components/cyber-canvas-engine"

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <ProtectedRoute>
      <div className="relative flex h-screen overflow-hidden bg-[#04070A] text-[#F7F8FA] font-sans antialiased selection:bg-[#00FFB2]/30 selection:text-[#00FFB2]">
        {/* Animated Cyber Aurora Particle & Glow Engine */}
        <CyberCanvasEngine />

        {/* Commercial Glass Sidebar */}
        <Sidebar />

        {/* Main Workspace Column */}
        <div className="relative z-10 flex flex-1 flex-col overflow-hidden">
          <CyberHeader />
          <main className="flex-1 overflow-auto p-4 md:p-8 scrollbar-hide bg-noise">
            {children}
          </main>
        </div>
      </div>
    </ProtectedRoute>
  )
}
