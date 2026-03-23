"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"
import { 
  Plus, 
  MessageSquare, 
  ChevronLeft, 
  ChevronRight,
  Scale,
  FileText,
  Shield,
  Home,
  Settings,
  Sparkles,
  MoreHorizontal,
  Pencil,
  Trash2
} from "lucide-react"

interface SidebarProps {
  isCollapsed: boolean
  onToggle: () => void
  setCurrentView: (view: "welcome" | "chat" | "document") => void;
}

const recentChats = [
  { id: 1, title: "Employment Contract Review", icon: FileText, date: "2 hours ago" },
  { id: 2, title: "Non-Disclosure Agreement Analysis", icon: Shield, date: "Yesterday" },
  { id: 3, title: "Tenancy Agreement Risks", icon: Home, date: "3 days ago" },
  { id: 4, title: "Intellectual Property Clause", icon: Scale, date: "1 week ago" },
  { id: 5, title: "Partnership Agreement Review", icon: FileText, date: "1 week ago" },
]

export function Sidebar({ isCollapsed, onToggle, setCurrentView }: SidebarProps) {
  // Default to chat id 2 (Non-Disclosure Agreement Analysis) as active
  const [activeChat, setActiveChat] = useState<number>(2)
  const [hoveredChat, setHoveredChat] = useState<number | null>(null)

  return (
    <aside
      className={cn(
        "hidden md:flex relative h-full flex-col border-r border-zinc-800 bg-zinc-950/80 backdrop-blur-md transition-all duration-300 ease-in-out",
        isCollapsed ? "w-16" : "w-72"
      )}
    >
      {/* Toggle Button */}
      <button
        onClick={onToggle}
        className="absolute -right-3 top-6 z-50 flex h-6 w-6 items-center justify-center rounded-full border border-zinc-700 bg-zinc-900 text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-zinc-200"
      >
        {isCollapsed ? (
          <ChevronRight className="h-3.5 w-3.5" />
        ) : (
          <ChevronLeft className="h-3.5 w-3.5" />
        )}
      </button>

      {/* Logo Area */}
      <div className={cn(
        "flex items-center border-b border-zinc-800/60 px-4 py-5",
        isCollapsed && "justify-center px-2"
      )}>
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-zinc-100 to-zinc-300 shadow-lg shadow-white/5">
            <Scale className="h-5 w-5 text-zinc-900" />
          </div>
          {!isCollapsed && (
            <div className="flex flex-col">
              <span className="text-base font-semibold tracking-tight text-zinc-100">
                LexiBot
              </span>
              <span className="text-[10px] font-medium uppercase tracking-[0.15em] text-zinc-500">
                AI Innovation Challenge
              </span>
            </div>
          )}
        </div>
      </div>

      {/* New Case Button */}
      <div className={cn(
        "p-4",
        isCollapsed && "px-2"
      )}>
        <Button
          className={cn(
            "w-full gap-2 bg-zinc-100 text-zinc-900 font-medium transition-all hover:bg-white",
            "border border-blue-500/50 shadow-[0_0_15px_rgba(59,130,246,0.3)] hover:shadow-[0_0_25px_rgba(59,130,246,0.5)]",
            isCollapsed && "px-0"
          )}
          onClick={() => setCurrentView('welcome')}
        >
          <Plus className="h-4 w-4" />
          {!isCollapsed && <span>New Legal Case</span>}
        </Button>
      </div>

      {/* Recent Chats */}
      <div className="flex-1 overflow-hidden">
        {!isCollapsed && (
          <div className="flex items-center gap-2 px-4 py-2">
            <MessageSquare className="h-3.5 w-3.5 text-zinc-500" />
            <span className="text-[10px] font-semibold uppercase tracking-[0.15em] text-zinc-500">
              Recent Chats
            </span>
          </div>
        )}
        <ScrollArea className="h-[calc(100vh-280px)]">
          <div className={cn("space-y-0.5", isCollapsed ? "px-2" : "px-2")}>
            {recentChats.map((chat) => (
              <div
                key={chat.id}
                className="relative"
                onMouseEnter={() => setHoveredChat(chat.id)}
                onMouseLeave={() => setHoveredChat(null)}
              >
                <button
                  onClick={() => setActiveChat(chat.id)}
                  className={cn(
                    "group flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-all duration-150",
                    activeChat === chat.id
                      ? "bg-zinc-800/50 text-zinc-100"
                      : "text-zinc-400 hover:bg-zinc-800/30 hover:text-zinc-200",
                    isCollapsed && "justify-center px-2"
                  )}
                >
                  <chat.icon className={cn(
                    "h-4 w-4 shrink-0 transition-colors",
                    activeChat === chat.id 
                      ? "text-zinc-200" 
                      : "text-zinc-500 group-hover:text-zinc-300"
                  )} />
                  {!isCollapsed && (
                    <div className="flex flex-1 flex-col overflow-hidden pr-6">
                      <span className="truncate text-sm font-medium">{chat.title}</span>
                      <span className="text-[10px] text-zinc-500">{chat.date}</span>
                    </div>
                  )}
                </button>

                {/* Three Dots Menu - Appears on Hover */}
                {!isCollapsed && hoveredChat === chat.id && (
                  <div className="absolute right-3 top-1/2 -translate-y-1/2">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <button 
                          className="flex h-6 w-6 items-center justify-center rounded-md bg-zinc-700/80 text-zinc-400 transition-colors hover:bg-zinc-600 hover:text-zinc-200"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <MoreHorizontal className="h-3.5 w-3.5" />
                        </button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent 
                        align="end" 
                        className="w-36 bg-zinc-900 border-zinc-700"
                      >
                        <DropdownMenuItem className="gap-2 text-zinc-300 focus:bg-zinc-800 focus:text-zinc-100 cursor-pointer">
                          <Pencil className="h-3.5 w-3.5" />
                          <span>Rename</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem className="gap-2 text-red-400 focus:bg-zinc-800 focus:text-red-300 cursor-pointer">
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Delete</span>
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                )}
              </div>
            ))}
          </div>
        </ScrollArea>
      </div>

      {/* Footer */}
      <div className={cn(
        "border-t border-zinc-800/60 p-4",
        isCollapsed && "px-2"
      )}>
        <button
          className={cn(
            "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-zinc-400 transition-colors hover:bg-zinc-800/30 hover:text-zinc-200",
            isCollapsed && "justify-center px-2"
          )}
        >
          <Settings className="h-4 w-4 shrink-0" />
          {!isCollapsed && <span className="text-sm font-medium">Settings</span>}
        </button>
        <div className={cn(
          "mt-3 flex items-center gap-2 rounded-lg bg-zinc-800/30 px-3 py-2",
          isCollapsed && "justify-center px-2"
        )}>
          <Sparkles className="h-3.5 w-3.5 text-blue-400" />
          {!isCollapsed && (
            <span className="text-[10px] font-medium uppercase tracking-wider text-zinc-500">
              Powered by AI
            </span>
          )}
        </div>
      </div>
    </aside>
  )
}
