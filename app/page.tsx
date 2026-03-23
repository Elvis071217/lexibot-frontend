"use client"

import { useState } from "react"
import { Sidebar } from "@/components/lexibot/sidebar"
import { ChatArea } from "@/components/lexibot/chat-area"

export default function LexiBotApp() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [currentView, setCurrentView] = useState<"welcome" | "chat" | "document">("welcome")

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-zinc-950">
      <Sidebar
        isCollapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
        setCurrentView={setCurrentView}
      />
      <ChatArea 
        currentView={currentView} 
        setCurrentView={setCurrentView} 
      />
    </div>
  )
}