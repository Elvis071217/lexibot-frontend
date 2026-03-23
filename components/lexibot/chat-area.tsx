"use client"

import { useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import {
  Send,
  Paperclip,
  Sparkles,
  Scale,
  FileText,
  Briefcase,
  HelpCircle,
  ArrowRight,
  Copy,
  ThumbsUp,
  ThumbsDown,
  RotateCcw,
  Check,
  User,
  X,
  FileIcon,
  ChevronLeft,
  ChevronDown,
  GripVertical,
  MessageSquarePlus
} from "lucide-react"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

// Types
interface Message {
  id: string
  role: "user" | "assistant"
  content: string
  isLoading?: boolean
  timestamp: Date
  hasDocument?: boolean
}

interface AttachedFile {
  name: string
  size: string
}

type ViewState = "welcome" | "chat" | "document"

interface ChatAreaProps {
  currentView: ViewState
  setCurrentView: (view: ViewState) => void
}

// Suggested prompts data
const suggestedPrompts = [
  {
    icon: FileText,
    title: "Review this employment contract for risks",
    description: "Upload your contract and get a comprehensive risk analysis with flagged clauses",
    gradient: "from-emerald-500/10 to-teal-500/10",
    iconBg: "bg-emerald-500/10",
    iconColor: "text-emerald-400",
    borderColor: "hover:border-emerald-500/50",
    glowColor: "hover:shadow-[0_0_30px_rgba(16,185,129,0.2)]",
  },
  {
    icon: Briefcase,
    title: "Explain Malaysian Labor Law on termination",
    description: "Understand the legal requirements, notice periods, and employee rights",
    gradient: "from-blue-500/10 to-indigo-500/10",
    iconBg: "bg-blue-500/10",
    iconColor: "text-blue-400",
    borderColor: "hover:border-blue-500/50",
    glowColor: "hover:shadow-[0_0_30px_rgba(59,130,246,0.2)]",
  },
  {
    icon: HelpCircle,
    title: "Does this clause seem fair?",
    description: "Paste any contract clause for a balanced fairness assessment",
    gradient: "from-amber-500/10 to-orange-500/10",
    iconBg: "bg-amber-500/10",
    iconColor: "text-amber-400",
    borderColor: "hover:border-amber-500/50",
    glowColor: "hover:shadow-[0_0_30px_rgba(245,158,11,0.2)]",
  },
]

// Demo messages for active chat state
const demoMessages: Message[] = [
  {
    id: "1",
    role: "user",
    content: "Can you review this non-disclosure agreement and identify any potential risks for the receiving party?",
    timestamp: new Date(Date.now() - 1000 * 60 * 5),
    hasDocument: true,
  },
  {
    id: "2",
    role: "assistant",
    content: `## NDA Risk Analysis for Receiving Party

After reviewing the Non-Disclosure Agreement, I've identified several key risk areas that warrant attention:

### High Priority Concerns

**1. Broad Definition of Confidential Information**
The current definition is overly expansive and could include information that is:
- Already publicly available
- Independently developed by your organization
- Received from third parties without restriction

**2. Unlimited Duration Clause**
The confidentiality obligations extend *indefinitely*, which is unusual. Most NDAs specify a 2-5 year term.

**3. One-Sided Indemnification**
- You are required to indemnify the disclosing party for *any* breach
- No reciprocal protection is provided
- Consider negotiating mutual indemnification terms

### Recommendations

1. **Request carve-outs** for publicly available information
2. **Negotiate a time limit** of 3-5 years for confidentiality obligations  
3. **Add mutual indemnification** language
4. **Include a materiality threshold** for breach notifications

Would you like me to draft suggested revisions for any of these clauses?`,
    timestamp: new Date(Date.now() - 1000 * 60 * 4),
  },
]

// Welcome View Component
function WelcomeView({ onPromptClick }: { onPromptClick: (prompt: string) => void }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-6 pb-44 md:pb-44">
      <div className="w-full max-w-3xl space-y-8 md:space-y-12">
        {/* Welcome Title */}
        <div className="text-center space-y-2">
          <h1 className="text-xl md:text-4xl font-light tracking-tight text-zinc-100">
            Hello, how can I assist you today?
          </h1>
          <p className="text-sm text-zinc-500">
            Upload documents for review or ask any legal question
          </p>
        </div>

        {/* Bento Box Suggested Prompts */}
        <div className="grid grid-cols-1 gap-2.5 md:gap-4 md:grid-cols-3 pb-36 md:pb-40">
          {suggestedPrompts.map((prompt, index) => (
            <button
              key={index}
              onClick={() => onPromptClick(prompt.title)}
              className={cn(
                "group relative flex flex-col items-start gap-2 md:gap-4 rounded-2xl border border-zinc-800 p-3 md:p-6 text-left transition-all duration-300",
                "bg-gradient-to-br hover:scale-[1.02] hover:-translate-y-0.5",
                prompt.gradient,
                prompt.borderColor,
                prompt.glowColor
              )}
            >
              <div className={cn(
                "flex h-11 w-11 items-center justify-center rounded-xl backdrop-blur-sm transition-all duration-300 group-hover:scale-110",
                prompt.iconBg
              )}>
                <prompt.icon className={cn("h-5 w-5", prompt.iconColor)} />
              </div>
              <div className="space-y-1.5">
                <h3 className="text-sm font-medium leading-snug text-zinc-100">
                  {prompt.title}
                </h3>
                <p className="text-xs md:text-sm leading-relaxed text-zinc-500">
                  {prompt.description}
                </p>
              </div>
              <div className="absolute bottom-3 md:bottom-4 right-3 md:right-4 opacity-0 transition-all duration-300 group-hover:opacity-100 group-hover:translate-x-0.5">
                <ArrowRight className={cn("h-4 w-4", prompt.iconColor)} />
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

// Message Action Toolbar
function MessageToolbar({ onCopy }: { onCopy: () => void }) {
  const [copied, setCopied] = useState(false)
  const [liked, setLiked] = useState<boolean | null>(null)

  const handleCopy = () => {
    onCopy()
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="flex items-center gap-1 mt-3 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
      <button
        onClick={handleCopy}
        className="flex h-7 w-7 items-center justify-center rounded-lg text-zinc-500 transition-all hover:bg-zinc-800 hover:text-zinc-300"
        aria-label="Copy response"
      >
        {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
      </button>
      <button
        onClick={() => setLiked(true)}
        className={cn(
          "flex h-7 w-7 items-center justify-center rounded-lg transition-all hover:bg-zinc-800",
          liked === true ? "text-emerald-400" : "text-zinc-500 hover:text-zinc-300"
        )}
        aria-label="Good response"
      >
        <ThumbsUp className="h-3.5 w-3.5" />
      </button>
      <button
        onClick={() => setLiked(false)}
        className={cn(
          "flex h-7 w-7 items-center justify-center rounded-lg transition-all hover:bg-zinc-800",
          liked === false ? "text-red-400" : "text-zinc-500 hover:text-zinc-300"
        )}
        aria-label="Bad response"
      >
        <ThumbsDown className="h-3.5 w-3.5" />
      </button>
      <button
        className="flex h-7 w-7 items-center justify-center rounded-lg text-zinc-500 transition-all hover:bg-zinc-800 hover:text-zinc-300"
        aria-label="Regenerate response"
      >
        <RotateCcw className="h-3.5 w-3.5" />
      </button>
    </div>
  )
}

// Blinking Cursor for Loading State
function BlinkingCursor() {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className="text-zinc-400">LexiBot is thinking</span>
      <span className="flex gap-0.5">
        <span className="h-1.5 w-1.5 rounded-full bg-zinc-400 animate-bounce" style={{ animationDelay: "0ms" }} />
        <span className="h-1.5 w-1.5 rounded-full bg-zinc-400 animate-bounce" style={{ animationDelay: "150ms" }} />
        <span className="h-1.5 w-1.5 rounded-full bg-zinc-400 animate-bounce" style={{ animationDelay: "300ms" }} />
      </span>
    </span>
  )
}

// Simple markdown formatter
function formatMarkdown(content: string): string {
  return content
    .replace(/^## (.+)$/gm, '<h2>$1</h2>')
    .replace(/^### (.+)$/gm, '<h3>$1</h3>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/^- (.+)$/gm, '<li>$1</li>')
    .replace(/(<li>.*<\/li>\n?)+/g, '<ul>$&</ul>')
    .replace(/^(\d+)\. (.+)$/gm, '<li>$2</li>')
    .replace(/\n\n/g, '</p><p>')
    .replace(/^(?!<[hul])/gm, '<p>')
    .replace(/(?<![>])$/gm, '</p>')
    .replace(/<p><\/p>/g, '')
    .replace(/<p>(<[hul])/g, '$1')
    .replace(/(<\/[hul].*>)<\/p>/g, '$1')
}

// Active Chat View Component
function ActiveChatView({ messages, isLoading }: { messages: Message[]; isLoading: boolean }) {
  const handleCopy = (content: string) => {
    navigator.clipboard.writeText(content)
  }

  return (
    <ScrollArea className="flex-1 px-6 pb-32 md:pb-48">
      <div className="mx-auto max-w-3xl space-y-6 py-6">
        {messages.map((message) => (
          <div
            key={message.id}
            className={cn(
              "flex gap-4",
              message.role === "user" ? "justify-end" : "justify-start"
            )}
          >
            {/* AI Avatar */}
            {message.role === "assistant" && (
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-zinc-700 to-zinc-800 ring-1 ring-zinc-700/50">
                <Scale className="h-4 w-4 text-zinc-300" />
              </div>
            )}

            {/* Message Bubble */}
            <div
              className={cn(
                "group relative max-w-[85%] rounded-2xl px-4 py-3",
                message.role === "user"
                  ? "bg-zinc-800 text-zinc-100"
                  : "bg-zinc-900/50 border border-zinc-800/60"
              )}
            >
              {message.isLoading ? (
                <BlinkingCursor />
              ) : (
                <>
                  {/* Document attachment indicator */}
                  {message.hasDocument && message.role === "user" && (
                    <div className="mb-2 flex items-center gap-2 rounded-lg bg-zinc-700/50 px-2.5 py-1.5 w-fit">
                      <FileIcon className="h-3.5 w-3.5 text-blue-400" />
                      <span className="text-xs text-zinc-300">contract_NDA.pdf</span>
                    </div>
                  )}
                  
                  {/* Markdown-style formatted content */}
                  <div className={cn(
                    "text-sm leading-relaxed",
                    message.role === "assistant" && "prose prose-invert prose-sm max-w-none prose-headings:text-zinc-100 prose-headings:font-semibold prose-h2:text-base prose-h2:mt-4 prose-h2:mb-2 prose-h3:text-sm prose-h3:mt-3 prose-h3:mb-1.5 prose-p:text-zinc-300 prose-strong:text-zinc-200 prose-ul:text-zinc-300 prose-li:marker:text-zinc-500"
                  )}>
                    {message.role === "assistant" ? (
                      <div dangerouslySetInnerHTML={{ __html: formatMarkdown(message.content) }} />
                    ) : (
                      <p>{message.content}</p>
                    )}
                  </div>

                  {/* Action Toolbar for AI responses */}
                  {message.role === "assistant" && (
                    <MessageToolbar onCopy={() => handleCopy(message.content)} />
                  )}
                </>
              )}
            </div>

            {/* User Avatar */}
            {message.role === "user" && (
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-blue-700 ring-1 ring-blue-500/30">
                <User className="h-4 w-4 text-white" />
              </div>
            )}
          </div>
        ))}

        {/* Loading State */}
        {isLoading && (
          <div className="flex gap-4 justify-start">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-zinc-700 to-zinc-800 ring-1 ring-zinc-700/50">
              <Scale className="h-4 w-4 text-zinc-300" />
            </div>
            <div className="rounded-2xl bg-zinc-900/50 border border-zinc-800/60 px-4 py-3">
              <BlinkingCursor />
            </div>
          </div>
        )}
      </div>
    </ScrollArea>
  )
}

// Interactive Highlight Component
function InteractiveHighlight({ 
  children, 
  riskLevel 
}: { 
  children: React.ReactNode
  riskLevel: "high" | "medium" 
}) {
  const [isHovered, setIsHovered] = useState(false)
  
  const bgColor = riskLevel === "high" ? "bg-red-100" : "bg-amber-100"
  const hoverBgColor = riskLevel === "high" ? "hover:bg-red-200" : "hover:bg-amber-200"
  const borderColor = riskLevel === "high" ? "border-red-500" : "border-amber-500"
  const textColor = riskLevel === "high" ? "text-red-700" : "text-amber-700"
  const iconBg = riskLevel === "high" ? "bg-red-500" : "bg-amber-500"

  return (
    <span 
      className={cn(
        "relative inline cursor-pointer transition-all duration-200",
        bgColor,
        hoverBgColor,
        "border-l-4",
        borderColor,
        "pl-3 py-1"
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {children}
      {isHovered && (
        <span 
          className={cn(
            "absolute -right-7 top-1/2 -translate-y-1/2 flex h-5 w-5 items-center justify-center rounded-full shadow-lg transition-all duration-200 animate-in fade-in zoom-in-95",
            iconBg
          )}
        >
          <MessageSquarePlus className="h-3 w-3 text-white" />
        </span>
      )}
    </span>
  )
}

// Document Viewer Component (Mock PDF Viewer)
function DocumentViewer({ onClose }: { onClose: () => void }) {
  return (
    <div className="flex h-full flex-col bg-zinc-900/50">
      {/* Document Header */}
      <div className="flex h-14 shrink-0 items-center justify-between border-b border-zinc-800 px-4">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-500/10">
            <FileIcon className="h-4 w-4 text-red-400" />
          </div>
          <div>
            <h3 className="text-sm font-medium text-zinc-100">contract_NDA.pdf</h3>
            <p className="text-[10px] text-zinc-500">Page 1 of 5</p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-zinc-100"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Document Content */}
      <ScrollArea className="flex-1 p-6">
        <div className="mx-auto max-w-lg space-y-6 rounded-lg bg-white p-8 shadow-2xl">
          {/* Mock Legal Document */}
          <div className="text-center border-b border-zinc-200 pb-4">
            <h1 className="text-lg font-bold text-zinc-900 uppercase tracking-wide">
              Non-Disclosure Agreement
            </h1>
            <p className="mt-1 text-xs text-zinc-500">Confidentiality and Non-Disclosure</p>
          </div>

          <div className="space-y-4 text-xs leading-relaxed text-zinc-800">
            <p>
              This Non-Disclosure Agreement (the &quot;Agreement&quot;) is entered into as of the date last signed below by and between:
            </p>

            <p className="font-medium text-zinc-900">
              DISCLOSING PARTY: TechCorp Solutions Sdn Bhd
            </p>
            <p className="font-medium text-zinc-900">
              RECEIVING PARTY: [Your Company Name]
            </p>

            <div className="mt-6">
              <h2 className="font-bold text-zinc-900 mb-2">1. DEFINITION OF CONFIDENTIAL INFORMATION</h2>
              <p>
                For purposes of this Agreement, &quot;Confidential Information&quot; means{" "}
                <InteractiveHighlight riskLevel="medium">
                  <span className="font-semibold text-amber-700">any and all information</span>
                </InteractiveHighlight>
                {" "}or data, whether written, oral, electronic, or visual, that has or could have commercial value or other utility in the business in which Disclosing Party is engaged.
              </p>
            </div>

            <div className="mt-4">
              <h2 className="font-bold text-zinc-900 mb-2">2. DURATION OF OBLIGATIONS</h2>
              <p>
                The obligations of the Receiving Party under this Agreement shall{" "}
                <InteractiveHighlight riskLevel="high">
                  <span className="font-semibold text-red-700">continue indefinitely</span>
                </InteractiveHighlight>
                {" "}and survive the termination of this Agreement.
              </p>
            </div>

            <div className="mt-4">
              <h2 className="font-bold text-zinc-900 mb-2">3. INDEMNIFICATION</h2>
              <p>
                The Receiving Party agrees to{" "}
                <InteractiveHighlight riskLevel="high">
                  <span className="font-semibold text-red-700">indemnify and hold harmless</span>
                </InteractiveHighlight>
                {" "}the Disclosing Party against any and all losses, damages, claims, or expenses arising from any breach of this Agreement.
              </p>
            </div>

            <div className="mt-4">
              <h2 className="font-bold text-zinc-900 mb-2">4. RETURN OF MATERIALS</h2>
              <p>
                Upon termination of this Agreement or upon request by the Disclosing Party, the Receiving Party shall promptly return all documents and materials containing Confidential Information.
              </p>
            </div>

            <div className="mt-4">
              <h2 className="font-bold text-zinc-900 mb-2">5. GOVERNING LAW</h2>
              <p>
                This Agreement shall be governed by and construed in accordance with the laws of Malaysia.
              </p>
            </div>
          </div>

          {/* Legend */}
          <div className="mt-6 pt-4 border-t border-zinc-200">
            <p className="text-[10px] font-medium text-zinc-500 mb-2">AI-Highlighted Risk Areas (hover to comment):</p>
            <div className="flex gap-4 text-[10px]">
              <div className="flex items-center gap-1.5">
                <div className="h-2.5 w-2.5 rounded bg-red-500" />
                <span className="text-zinc-600">High Risk</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="h-2.5 w-2.5 rounded bg-amber-500" />
                <span className="text-zinc-600">Medium Risk</span>
              </div>
            </div>
          </div>
        </div>
      </ScrollArea>
    </div>
  )
}

// Interactive Vertical Divider
function ResizableDivider() {
  return (
    <div className="relative flex w-px items-center justify-center bg-zinc-700 group cursor-col-resize hover:bg-zinc-600 transition-colors">
      {/* Pill-shaped drag handle */}
      <div className="absolute flex h-12 w-4 items-center justify-center rounded-full bg-zinc-800 border border-zinc-700 shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 hover:bg-zinc-700">
        <GripVertical className="h-4 w-4 text-zinc-400" />
      </div>
    </div>
  )
}

// Split Screen View Component (State 3)
function SplitScreenView({ 
  messages, 
  isLoading, 
  onCloseDocument 
}: { 
  messages: Message[]
  isLoading: boolean
  onCloseDocument: () => void 
}) {
  return (
    <div className="flex flex-1">
      {/* Left Panel - Document Viewer */}
      <div className="w-1/2">
        <DocumentViewer onClose={onCloseDocument} />
      </div>
      
      {/* Interactive Vertical Divider */}
      <ResizableDivider />
      
      {/* Right Panel - Chat */}
      <div className="flex w-1/2 flex-col">
        <ActiveChatView messages={messages} isLoading={isLoading} />
      </div>
    </div>
  )
}

// Universal Input Component
function UniversalInput({
  message,
  setMessage,
  onSend,
  attachedFile,
  onRemoveFile,
  onAttachFile,
  currentView,
  setCurrentView,
}: {
  message: string
  setMessage: (msg: string) => void
  onSend: () => void
  attachedFile: AttachedFile | null
  onRemoveFile: () => void
  onAttachFile: () => void
  currentView: ViewState
  setCurrentView: (v: ViewState) => void
}) {
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      onAttachFile()
      setCurrentView("document")
    }
  }

  // Note on mobile tap blocking: make this div only wrap the input. No full-screen invisible overlays.
  // Also, add z-50 so input floats above, but does not block interactions above where not needed.
  return (
    <div className="w-full z-50 px-6 pb-5 pt-8 bg-gradient-to-t from-zinc-950 via-zinc-950/95 to-transparent fixed md:absolute bottom-0 left-0 right-0">
      <div className="mx-auto max-w-3xl">
        <div className="relative flex flex-col rounded-2xl border border-blue-500/40 bg-zinc-900/90 shadow-2xl shadow-black/50 shadow-[0_0_25px_rgba(59,130,246,0.12)] backdrop-blur-xl transition-all duration-300 focus-within:border-blue-500/60 focus-within:shadow-[0_0_35px_rgba(59,130,246,0.2)]">
          
          {/* Attached File Indicator */}
          {attachedFile && (
            <div className="flex items-center gap-2 px-4 pt-3">
              <div className="flex items-center gap-2 rounded-full bg-zinc-800 pl-2 pr-1 py-1 text-xs">
                <FileIcon className="h-3.5 w-3.5 text-blue-400" />
                <span className="text-zinc-300">{attachedFile.name}</span>
                <span className="text-zinc-500">{attachedFile.size}</span>
                <button
                  onClick={onRemoveFile}
                  className="flex h-5 w-5 items-center justify-center rounded-full text-zinc-400 transition-colors hover:bg-zinc-700 hover:text-zinc-200"
                  aria-label="Remove file"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            </div>
          )}

          {/* Input Row */}
          <div className="flex items-center gap-3 px-4 py-3">
            {/* Paperclip Upload Button */}
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.docx,.doc,.txt"
              onChange={handleFileSelect}
              className="hidden"
            />
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-zinc-800 text-zinc-400 transition-all duration-200 hover:bg-zinc-700 hover:text-zinc-200 hover:scale-105"
              aria-label="Upload file"
            >
              <Paperclip className="h-5 w-5" />
            </button>

            {/* Text Input */}
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault()
                  onSend()
                }
              }}
              placeholder="Upload a document (PDF, DOCX) or ask a legal question..."
              rows={1}
              className="flex-1 resize-none bg-transparent py-2 text-base md:text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none"
              style={{ minHeight: '24px', maxHeight: '120px' }}
              onInput={(e) => {
                const target = e.target as HTMLTextAreaElement
                target.style.height = 'auto'
                target.style.height = `${Math.min(target.scrollHeight, 120)}px`
              }}
            />

            {/* Send Button */}
            <Button
              size="sm"
              onClick={onSend}
              className={cn(
                "h-10 shrink-0 gap-2 rounded-xl px-5 font-medium transition-all duration-200",
                message || attachedFile
                  ? "bg-zinc-100 text-zinc-900 hover:bg-white shadow-lg shadow-white/10 hover:shadow-white/20"
                  : "bg-zinc-800 text-zinc-500 cursor-not-allowed"
              )}
              disabled={!message && !attachedFile}
            >
              <Send className="h-4 w-4" />
              <span>Send</span>
            </Button>
          </div>
        </div>

        {/* Disclaimer */}
        <p className="mt-4 text-center text-[11px] leading-relaxed text-zinc-600">
          LexiBot is an AI research prototype for educational purposes and does not constitute legal advice. Always consult a qualified human lawyer.
        </p>
      </div>
    </div>
  )
}

// Model Selector Dropdown
function ModelSelector() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button 
          variant="ghost" 
          size="sm" 
          className="h-8 gap-1.5 border border-zinc-700 bg-zinc-800/50 px-3 text-xs text-zinc-300 hover:text-zinc-100 hover:bg-zinc-800 hover:border-zinc-600"
        >
          <Sparkles className="h-3.5 w-3.5 text-blue-400" />
          <span>GPT-5 Legal</span>
          <ChevronDown className="h-3 w-3 text-zinc-500" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent 
        align="end" 
        className="w-48 bg-zinc-900 border-zinc-800"
      >
        <DropdownMenuItem className="gap-2 text-xs focus:bg-zinc-800">
          <Sparkles className="h-3.5 w-3.5 text-blue-400" />
          <span>GPT-5 Legal</span>
          <Check className="ml-auto h-3.5 w-3.5 text-emerald-400" />
        </DropdownMenuItem>
        <DropdownMenuItem className="gap-2 text-xs focus:bg-zinc-800">
          <Sparkles className="h-3.5 w-3.5 text-zinc-400" />
          <span>GPT-4 Turbo</span>
        </DropdownMenuItem>
        <DropdownMenuItem className="gap-2 text-xs focus:bg-zinc-800">
          <Sparkles className="h-3.5 w-3.5 text-zinc-400" />
          <span>Claude 3.5 Sonnet</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

// User Profile Avatar
function UserProfileAvatar() {
  return (
    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-zinc-700 to-zinc-800 ring-1 ring-zinc-600 text-xs font-semibold text-zinc-200 cursor-pointer hover:ring-zinc-500 transition-all">
      A
    </div>
  )
}

// Main ChatArea Component - now accepts currentView and setCurrentView as props
export function ChatArea({ currentView, setCurrentView }: ChatAreaProps) {
  const [message, setMessage] = useState("")
  const [messages, setMessages] = useState<Message[]>(demoMessages)
  const [isLoading, setIsLoading] = useState(false)
  const [attachedFile, setAttachedFile] = useState<AttachedFile | null>(null)

  const handlePromptClick = (prompt: string) => {
    setMessage(prompt)
  }

  const handleAttachFile = () => {
    setAttachedFile({
      name: "contract_NDA.pdf",
      size: "245 KB"
    })
  }

  const handleRemoveFile = () => {
    setAttachedFile(null)
  }

  const handleSend = () => {
    if (!message.trim() && !attachedFile) return

    // Add user message
    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: message || "Please analyze this document",
      timestamp: new Date(),
      hasDocument: !!attachedFile,
    }
    setMessages([...messages, userMessage])
    setMessage("")

    // If file was attached, switch to document view
    if (attachedFile) {
      setCurrentView("document")
    } else if (currentView === "welcome") {
      setCurrentView("chat")
    }

    setAttachedFile(null)
    setIsLoading(true)

    // Simulate AI response
    setTimeout(() => {
      setIsLoading(false)
      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: "Thank you for your question. I'm analyzing the legal aspects and will provide you with a comprehensive response shortly.\n\n### Key Points\n\n- **Point 1**: Initial assessment complete\n- **Point 2**: Reviewing relevant legal frameworks\n- **Point 3**: Preparing detailed recommendations",
        timestamp: new Date(),
      }
      setMessages(prev => [...prev, aiMessage])
    }, 2000)
  }

  const handleCloseDocument = () => {
    setCurrentView("chat")
  }

  return (
    <main className="relative flex flex-1 flex-col bg-zinc-950">
      {/* Header */}
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-zinc-800/60 px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-zinc-700 to-zinc-800">
            <Scale className="h-4 w-4 text-zinc-300" />
          </div>
          <div>
            <h1 className="text-sm font-medium text-zinc-100">Legal Assistant</h1>
            <div className="flex items-center gap-1.5">
              <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[10px] text-zinc-500">Online</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {currentView === "document" && (
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={handleCloseDocument}
              className="h-8 text-xs text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/50"
            >
              <ChevronLeft className="mr-1 h-3.5 w-3.5" />
              Close Document
            </Button>
          )}
          <ModelSelector />
          <UserProfileAvatar />
        </div>
      </header>

      {/* Dynamic Content Area */}
      {currentView === "welcome" ? (
        <WelcomeView onPromptClick={handlePromptClick} />
      ) : currentView === "document" ? (
        <SplitScreenView
          messages={messages}
          isLoading={isLoading}
          onCloseDocument={handleCloseDocument}
        />
      ) : (
        <ActiveChatView messages={messages} isLoading={isLoading} />
      )}

      {/* Universal Floating Input Box */}
      <UniversalInput
        message={message}
        setMessage={setMessage}
        onSend={handleSend}
        attachedFile={attachedFile}
        onRemoveFile={handleRemoveFile}
        onAttachFile={handleAttachFile}
        currentView={currentView}
        setCurrentView={setCurrentView}
      />
    </main>
  )
}
