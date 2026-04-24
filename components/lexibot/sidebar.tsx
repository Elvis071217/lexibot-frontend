"use client"

import { useState } from "react"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import {
  CircleHelp,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  MessageSquare,
  Scale,
  BookText,
  Users,
  FileCheck2,
  PenSquare,
  Calculator,
  FileText,
  Shield,
  Home,
  Settings,
  Sparkles,
  Trash2,
  User,
  Globe,
  ShieldCheck,
  Mail,
} from "lucide-react"

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

import type { Channel } from "../../app/page"

// Main Tool Channels - 5 distinct ones, SYNC IDs with spec
const mainChannels = [
  {
    id: "education",
    label: "Legal Education",
    icon: BookText,
  },
  {
    id: "labor",
    label: "Labor Assistant", // Changed from "Labor Focus Pro" to "Labor Assistant"
    icon: Users,
  },
  {
    id: "contract",
    label: "Contract Review",
    icon: FileCheck2,
  },
  {
    id: "letter",
    label: "Letter Drafter",
    icon: PenSquare,
  },
  {
    id: "calculator",
    label: "Fee Calculator",
    icon: Calculator,
  },
]

// Recent chat items (History)
const recentChats = [
  { id: 1, title: "Employment Contract Review", icon: FileText },
  { id: 2, title: "Non-Disclosure Agreement Analysis", icon: Shield },
  { id: 3, title: "Tenancy Agreement Risks", icon: Home },
  { id: 4, title: "Intellectual Property Clause", icon: Scale },
  { id: 5, title: "Partnership Agreement Review", icon: FileText },
]

// SidebarProps: Finalized - add onOpenContact
interface SidebarProps {
  isCollapsed: boolean
  onToggle: () => void
  onOpenFaq?: () => void
  onOpenTerms?: () => void
  onOpenTeam?: () => void
  onOpenContact?: () => void
  activeChannel: Channel
  onSwitchChannel: (channel: Channel) => void
  onOpenAccount: () => void
  onNewCase: () => void
}

// Keep sidebar locked in Dark Mode style: force "dark" classes and styles
export function Sidebar({
  isCollapsed,
  onToggle,
  onOpenFaq,
  onOpenTerms,
  onOpenTeam,
  onOpenContact,
  activeChannel,
  onSwitchChannel,
  onOpenAccount,
  onNewCase,
}: SidebarProps) {
  // No theme logic - keep always dark
  const [historyCollapsed, setHistoryCollapsed] = useState<boolean>(false)
  const [hoveredChat, setHoveredChat] = useState<number | null>(null)

  // Handler for the "+ New Legal Case" button
  function handleNewLegalCase() {
    // Clear current view and switch to "home"
    onSwitchChannel('home')
    onNewCase()
  }

  return (
    <aside
      className={cn(
        // Force dark mode for all styling
        "flex flex-col border-r transition-all duration-300 select-none z-[100]",
        "bg-zinc-950 border-zinc-800",
        isCollapsed ? "w-[70px]" : "w-[260px]",
        "min-h-screen", // full height for mobile
        "max-w-full", // Don't overflow width on mobile
        "md:static fixed left-0 top-0 md:top-auto md:left-auto w-full md:w-auto", // Use full-width sidebar when collapsed on mobile if needed
      )}
      style={{
        // Ensure full width on mobile, default width on md+
        width: isCollapsed ? undefined : undefined,
      }}
    >
      {/* Logo Area + Toggle */}
      <div
        className={cn(
          "flex items-center border-b border-zinc-800/60",
          "px-3 py-3 md:px-4 md:py-5 relative", // Reduce padding on mobile
          isCollapsed && "justify-center px-2 py-5"
        )}
      >
        <div className="flex items-center gap-3 w-full min-w-0">
          <div
            className={cn(
              "flex h-9 w-9 items-center justify-center rounded-lg",
              "bg-zinc-800"
            )}
          >
            <Scale className="h-5 w-5 text-white" />
          </div>
          {!isCollapsed && (
            <div className="flex flex-col flex-1 min-w-0">
              {/* Branding: my (regular) Legal (bold) */}
              <span className="text-lg tracking-tight text-white">
                <span className="font-normal lowercase">my</span>
                <span className="font-bold text-white">Legal</span>
              </span>
              <span className="text-[10px] font-medium uppercase tracking-[0.15em] text-zinc-400">
                AI INNOVATION CHALLENGE
              </span>
            </div>
          )}
          {/* Toggle Button */}
          <button
            onClick={onToggle}
            className={cn(
              "ml-auto group flex h-8 w-8 items-center justify-center rounded-full border border-zinc-700 bg-zinc-900 text-zinc-400 transition-all",
              "hover:bg-zinc-800/70 hover:text-white active:scale-95",
              "!ml-2 md:ml-auto", // Ensure menu button never overlaps title
            )}
            style={{ minWidth: 32 }}
            aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            tabIndex={0}
          >
            {isCollapsed
              ? <ChevronRight className="h-4 w-4 transition-transform group-active:scale-90" />
              : <ChevronLeft className="h-4 w-4 transition-transform group-active:scale-90" />}
          </button>
        </div>
      </div>

      {/* "+ New Legal Case" Button */}
      {!isCollapsed && (
        <div className="border-b border-zinc-800 px-3 md:px-4 py-3 flex justify-between items-center">
          {/* Button with enhanced onClick logic */}
          <Button
            className={cn(
              "w-full flex items-center gap-2 px-3 py-2 rounded-md bg-blue-600 text-white hover:bg-blue-700 transition-all font-semibold shadow-sm text-sm",
              "active:scale-98 focus:outline-none",
              "w-[95%] mx-auto md:w-full" // Mobile width fix for input area
            )}
            onClick={handleNewLegalCase}
            tabIndex={0}
            type="button"
            role="button"
          >
            <Home className="h-4 w-4" />
            + New Legal Case
          </Button>
        </div>
      )}

      {/* TOP GROUP: MAIN TOOLS */}
      <div className={cn("py-2", "border-t border-zinc-800/50")}>
        {!isCollapsed && (
          <div className="flex items-center gap-2 px-3 md:px-4 pb-2 mb-1 select-none">
            <Sparkles className="h-3 w-3 text-blue-400" />
            <span className="text-[10px] tracking-wider font-semibold uppercase text-blue-400">
              Workspace
            </span>
          </div>
        )}
        <nav className={cn("w-full flex flex-col gap-1", isCollapsed ? "px-1.5" : "px-2")}>
          {mainChannels.map((item) => {
            const active = (activeChannel as string) === item.id;
            return (
              // OUTERMOST WRAPPER: onClick here
              <button
                key={item.id}
                className={cn(
                  "flex items-center rounded-md group transition-all relative",
                  isCollapsed
                    ? "justify-center h-10 w-10 mx-auto"
                    : "justify-start gap-2.5 w-full px-3 py-2.5",
                  active
                    ? "bg-blue-500/10 border border-blue-400 shadow-[0_0_0_2px_rgba(29,155,209,0.10)] text-blue-300"
                    : "hover:bg-zinc-800/40 text-zinc-400"
                )}
                onClick={() => onSwitchChannel(item.id as Channel)}
                tabIndex={0}
                aria-current={active ? "page" : undefined}
                type="button"
              >
                <span className="relative flex-shrink-0">
                  <item.icon
                    className={cn(
                      "shrink-0 transition-shadow",
                      isCollapsed ? "h-5 w-5" : "h-4 w-4",
                      active
                        ? "text-blue-400 [filter:drop-shadow(0_0_6px_rgba(59,130,246,0.8))]"
                        : "text-zinc-400"
                    )}
                  />
                </span>
                {!isCollapsed &&
                  <span className={cn(
                    "text-[13px] truncate text-left font-medium",
                    active ? "text-blue-300" : "text-zinc-200"
                  )}>
                    {item.label}
                  </span>
                }
              </button>
            )
          })}
        </nav>
      </div>

      {/* MIDDLE GROUP: HISTORY (Collapsible) */}
      <div className={cn("border-t border-zinc-800/50", "flex flex-col flex-1 relative min-h-[80px]")}>
        <div
          className={cn(
            "flex items-center cursor-pointer select-none px-3 md:px-4 py-1.5",
            isCollapsed && "justify-center px-1"
          )}
          onClick={() => setHistoryCollapsed(!historyCollapsed)}
          tabIndex={0}
        >
          <MessageSquare className="h-3 w-3 text-zinc-400" />
          {!isCollapsed && (
            <>
              <span className="ml-2 text-[10px] uppercase tracking-[0.15em] font-semibold text-zinc-400">
                Recent History
              </span>
              <span className="flex-1" />
            </>
          )}
          {(isCollapsed || historyCollapsed)
            ? <ChevronDown className="h-3 w-3 ml-auto text-zinc-500" />
            : <ChevronUp className="h-3 w-3 ml-auto text-zinc-500" />
          }
        </div>
        <div className={cn("overflow-hidden transition-all", historyCollapsed ? "h-0 opacity-0 pointer-events-none" : "h-auto opacity-100")}>
          <ScrollArea className="pr-0">
            <div className={cn(
              "flex flex-col",
              isCollapsed ? "px-1" : "px-2"
            )}>
              {recentChats.map((chat) => {
                const isActive = (activeChannel as string) === `history-${chat.id}`;
                return (
                  <div
                    key={chat.id}
                    className="relative"
                    onMouseEnter={() => setHoveredChat(chat.id)}
                    onMouseLeave={() => setHoveredChat(null)}
                  >
                    <button
                      onClick={() => onSwitchChannel(`history-${chat.id}` as Channel)}
                      className={cn(
                        "group flex items-center w-full rounded-md transition-all duration-150 font-medium",
                        isCollapsed
                          ? "justify-center h-8 my-0.5"
                          : "justify-start gap-2 w-full px-2 py-1.5 my-0.5",
                        isActive
                          ? "bg-zinc-800/40 text-white"
                          : "hover:bg-zinc-800/30 text-zinc-400"
                      )}
                      tabIndex={0}
                    >
                      <span className="relative flex-shrink-0">
                        <chat.icon
                          className={cn(
                            "shrink-0 transition-shadow",
                            isCollapsed ? "h-4 w-4" : "h-3.5 w-3.5",
                            isActive
                              ? "text-blue-400 [filter:drop-shadow(0_0_4px_rgba(59,130,246,0.8))]"
                              : "text-zinc-500"
                          )}
                        />
                      </span>
                      {!isCollapsed &&
                        <span className={cn(
                          "truncate text-xs",
                          isActive
                            ? "text-white"
                            : "text-zinc-400"
                        )}>{chat.title}</span>
                      }
                    </button>
                    {/* No overlay -- only one button for chats. No overlays blocking clicks. */}
                  </div>
                );
              })}
            </div>
          </ScrollArea>
        </div>
      </div>

      {/* BOTTOM GROUP: SYSTEM & Utility Menu */}
      <div
        className={cn(
          "border-t border-zinc-800/50 p-4",
          isCollapsed ? "px-2" : "",
          "flex flex-col gap-4 mt-auto z-[101] relative",
          "pb-6"
        )}
      >
        {/* FAQ */}
        <Dialog>
          <DialogTrigger asChild>
            <button
              className={cn(
                "flex w-full items-center gap-3 rounded-md px-3 py-2 transition-all font-medium",
                "text-zinc-400 hover:bg-zinc-800/50 hover:text-white active:scale-98 focus:outline-none",
                isCollapsed && "justify-center px-2 py-2.5"
              )}
              onClick={onOpenFaq}
              type="button"
              tabIndex={0}
            >
              <CircleHelp className="h-4 w-4 shrink-0 text-zinc-400" />
              {!isCollapsed && <span className="text-sm font-medium text-white">FAQ & Help</span>}
            </button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px] max-h-[85vh] overflow-y-auto bg-zinc-950 border border-zinc-800 text-zinc-100">
            <DialogHeader>
              <DialogTitle className="text-xl font-semibold text-white">Frequently Asked Questions</DialogTitle>
              <DialogDescription className="text-zinc-400">
                Learn more about how myLegal handles your data and legal queries.
              </DialogDescription>
            </DialogHeader>
            <div className="flex flex-col gap-6 py-4">
              <div>
                <h4 className="font-medium text-zinc-200 mb-1">Are my uploaded contracts and documents secure?</h4>
                <p className="text-sm text-zinc-500 leading-relaxed">
                  Yes. All uploaded documents are encrypted during transit and at rest. We do not use your sensitive legal documents to train public AI models. Your files are automatically deleted after your session ends.
                </p>
              </div>
              <div>
                <h4 className="font-medium text-zinc-200 mb-1">Can this AI replace a human lawyer?</h4>
                <p className="text-sm text-zinc-500 leading-relaxed">
                  No. myLegal is an AI research prototype designed for educational purposes. It can help flag potential risks, but it does NOT constitute official legal advice. Always consult a qualified human lawyer.
                </p>
              </div>
              <div>
                <h4 className="font-medium text-zinc-200 mb-1">What type of documents can I upload?</h4>
                <p className="text-sm text-zinc-500 leading-relaxed">
                  Currently, we support PDF, DOCX, and standard TXT files. For optimal performance, please ensure your document size does not exceed 10MB.
                </p>
              </div>
              <div>
                <h4 className="font-medium text-zinc-200 mb-1">Is the analysis specific to Malaysia?</h4>
                <p className="text-sm text-zinc-500 leading-relaxed">
                  myLegal is fine-tuned with general legal principles. You can specify a jurisdiction (e.g., 'According to Malaysian Labor Law') in your prompt, but please verify specific local statutes.
                </p>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Settings */}
        <Dialog>
          <DialogTrigger asChild>
            <button
              className={cn(
                "flex w-full items-center gap-3 rounded-md px-3 py-2 transition-all font-medium",
                "text-zinc-400 hover:bg-zinc-800/50 hover:text-white dark:hover:bg-zinc-800/60 active:scale-98 focus:outline-none",
                isCollapsed && "justify-center px-2 py-2.5",
                (activeChannel as string) === "settings" && "border border-blue-400 bg-blue-500/10 shadow-[0_0_0_2px_rgba(29,155,209,0.10)]"
              )}
              onClick={() => {
                try {
                  onSwitchChannel("settings" as Channel)
                } catch {
                  console.log("Settings button clicked (no channel assigned)")
                }
              }}
              type="button"
              tabIndex={0}
            >
              <Settings className="h-4 w-4 shrink-0 text-zinc-400" />
              {!isCollapsed && <span className="text-sm font-medium text-white">Settings</span>}
            </button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[450px] bg-zinc-950 border-zinc-800 text-zinc-100">
            <DialogHeader>
              <DialogTitle className="text-xl font-semibold text-white">System Settings</DialogTitle>
              <DialogDescription className="text-zinc-400">
                Configure your preferences and manage data for myLegal.
              </DialogDescription>
            </DialogHeader>
            <div className="flex flex-col gap-5 py-2">
              <div className="flex items-center justify-between rounded-md border border-zinc-800/60 p-3">
                <div className="flex items-center gap-3">
                  <Globe className="h-4 w-4 text-zinc-400" />
                  <div>
                    <label className="text-sm font-medium block text-white">Language</label>
                    <span className="text-xs text-zinc-400">AI Response language</span>
                  </div>
                </div>
                <select className="bg-zinc-900 border border-zinc-700 rounded-md text-sm p-1.5 focus:outline-none focus:ring-1 focus:ring-zinc-500 text-white">
                  <option value="en">English</option>
                  <option value="zh">中文</option>
                  <option value="ms">Bahasa Melayu</option>
                </select>
              </div>
              <div className="flex items-center justify-between rounded-md border border-red-900/20 bg-red-950/10 p-3">
                <div className="flex items-center gap-3">
                  <Trash2 className="h-4 w-4 text-red-500" />
                  <div>
                    <label className="text-sm font-medium text-red-500 block">Clear History</label>
                    <span className="text-xs text-red-500/70">Permanently delete all chats</span>
                  </div>
                </div>
                <button className="text-xs bg-red-500/10 text-red-500 hover:bg-red-500/20 px-3 py-1.5 rounded-md transition-all font-medium">
                  Delete
                </button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* --- PROFESSIONAL UTILITY MENU --- */}
        <div className="space-y-1">
          {/* Terms of Service */}
          <button
            className={cn(
              "flex w-full items-center gap-3 rounded-md px-3 py-2 transition-all font-medium",
              "text-zinc-400 hover:bg-zinc-800/50 hover:text-white active:scale-98 focus:outline-none",
              isCollapsed && "justify-center px-2 py-2.5"
            )}
            onClick={onOpenTerms}
            type="button"
            tabIndex={0}
          >
            <ShieldCheck className="h-4 w-4 shrink-0 text-zinc-400" />
            {!isCollapsed && <span className="text-sm font-medium text-white">Terms of Service</span>}
          </button>
          {/* Meet the Team */}
          <button
            className={cn(
              "flex w-full items-center gap-3 rounded-md px-3 py-2 transition-all font-medium",
              "text-zinc-400 hover:bg-zinc-800/50 hover:text-white active:scale-98 focus:outline-none",
              isCollapsed && "justify-center px-2 py-2.5"
            )}
            onClick={onOpenTeam}
            type="button"
            tabIndex={0}
          >
            <Users className="h-4 w-4 shrink-0 text-zinc-400" />
            {!isCollapsed && <span className="text-sm font-medium text-white">Meet the Team</span>}
          </button>
          {/* Contact Us */}
          <button
            className={cn(
              "flex w-full items-center gap-3 rounded-md px-3 py-2 transition-all font-medium",
              "text-zinc-400 hover:bg-zinc-800/50 hover:text-white active:scale-98 focus:outline-none",
              isCollapsed && "justify-center px-2 py-2.5"
            )}
            onClick={onOpenContact}
            type="button"
            tabIndex={0}
          >
            <Mail className="h-4 w-4 shrink-0 text-zinc-400" />
            {!isCollapsed && <span className="text-sm font-medium text-white">Contact Us</span>}
          </button>
        </div>
        {/* --- END PROFESSIONAL UTILITY MENU --- */}
      </div>
    </aside>
  )
}