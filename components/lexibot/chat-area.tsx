"use client";

// --- Imports/Utilities ---
import React, {
  useState,
  useRef,
  useCallback,
  useLayoutEffect,
  Dispatch,
  SetStateAction,
  MutableRefObject,
} from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  BookOpen,
  Briefcase,
  ShieldCheck,
  Edit3,
  Calculator,
  Send,
  Paperclip,
  Sparkles,
  ChevronLeft,
  ChevronDown,
  X,
  User,
  HelpCircle,
  Bot,
  Download,
  CheckCircle,
  FileText,
  Square, // for Stop button
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { Channel } from "../../app/page";
import { Document as DocxDocument, Packer, Paragraph, TextRun } from "docx";
import { saveAs } from "file-saver";

// --- Global Toast for UX Feedback ---
let pendingToastId: ReturnType<typeof setTimeout> | null = null;
function showGlobalLoadingToast(msg: string) {
  if (typeof window !== "undefined" && window?.alert) {
    // You can replace this with your preferred toast system if needed
    if (!pendingToastId) {
      window.alert(msg);
      // prevent annoying spam
      pendingToastId = setTimeout(() => { pendingToastId = null; }, 800);
    }
  }
}

//////////////////////////////////////////////////////////////////
// --- Enhanced Letter Cleansing Function (Preserves Letterhead) ---
function getCleanedText(text: string): string {
  if (!text) return "";
  const letterheadRegex = /^(MYLEGAL\s+CO|Mylegal\s+Co|MYLEGAL\s+Co|Advocates\s*&\s*Solicitors)$/i;
  return text
    .split(/\r?\n/)
    .filter((line, idx, arr) => {
      const l = line.trim();
      if (letterheadRegex.test(l)) return true;
      if (
        l === "" ||
        /^【已调用工具获取模板.*】$/.test(l) ||
        /^[\[\(【]/.test(l) ||
        /\btool\b/i.test(l) ||
        /\bsystem\b/i.test(l) ||
        /^---+$/.test(l)
      ) {
        return false;
      }
      return true;
    })
    .join("\n")
    .replace(/^\s+|\s+$/g, "")
    .replace(/(\n\s*){3,}/g, "\n\n");
}
//////////////////////////////////////////////////////////////////

// --- Chat Markdown -> Styled HTML (used in chat bubbles) ---
function formatChatMessageHtml(text: string): string {
  if (!text) return "";
  let cleaned = text
    .replace(/【已调用工具.*?】/g, "")
    .replace(/\(系统提示.*?\)/g, "")
    .replace(/---/g, "");

  // Main Headers (###): Give them massive top margin.
  cleaned = cleaned.replace(
    /^#{2,4}\s+(.*)/gm,
    '<h3 class="text-white font-bold text-[1.15rem] mt-8 mb-4 tracking-tight">$1</h3>'
  );

  // Numbered Steps (e.g., '1. ', 'Step 1:'): Make them pop like headers.
  cleaned = cleaned.replace(
    /^(Step\s\d+:|\d+\.)\s+(.*)/gm,
    '<div class="mt-7 mb-2"><span class="text-white font-bold text-[16px]">$1 $2</span></div>'
  );

  // Bullet Points ( or -): Gemini-style indented lists with custom dots.
  cleaned = cleaned.replace(
    /^[\*\-]\s+(.*)/gm,
    '<div class="flex items-start gap-3 ml-2 mb-3"><div class="w-1.5 h-1.5 rounded-full bg-zinc-500 mt-2.5 shrink-0"></div><div class="flex-1 text-zinc-300 leading-relaxed">$1</div></div>'
  );

  // Bold Text: Crisp white.
  cleaned = cleaned.replace(
    /\*\*(.*?)\*\*/g,
    '<strong class="text-white font-semibold">$1</strong>'
  );

  // Paragraph Spacing (CRITICAL): Double newline gets a big gap, single newline gets a break.
  cleaned = cleaned.replace(/\n\n/g, '<div class="h-6"></div>');
  cleaned = cleaned.replace(/(?<!>)\n(?!<)/g, "<br />");

  return cleaned;
}

const CHANNEL_TITLE: Record<Channel, string> = {
  home: "Home",
  education: "Legal Education",
  labor: "Labor Assistant",
  contract: "Contract Review",
  letter: "Letter Drafter",
  calculator: "Fee Calculator",
};

// --- UI MainHeader (with global loading lock on switch channel) ---
interface MainHeaderProps {
  activeChannel: Channel;
  setActiveChannel: (c: Channel) => void;
  loadingChannel: string | null;
  handleStop: () => void;
}
const MainHeader: React.FC<MainHeaderProps> = ({
  activeChannel,
  setActiveChannel,
  loadingChannel,
  handleStop,
}) => (
  <div className="flex items-center justify-between border-b border-zinc-800/50 pb-4 mb-6 px-4 pl-14 md:pl-4 bg-transparent">
    <div className="flex items-center min-w-[80px]">
      {activeChannel !== "home" && (
        <button
          tabIndex={0}
          className="flex items-center gap-1 text-sm font-medium text-zinc-400 hover:text-white transition-colors tracking-wide rounded px-2 py-1"
          onClick={() => {
            if (loadingChannel) {
              handleStop();
            }
            setActiveChannel("home");
          }}
          aria-label="Back to Main Menu"
          disabled={!!loadingChannel}
          style={loadingChannel ? { opacity: 0.5, pointerEvents: "none" } : undefined}
        >
          <ChevronLeft className="h-4 w-4" />
          <span className="relative top-[0.5px]">{'< Back'}</span>
        </button>
      )}
    </div>
    <div className="flex-1 text-left ml-2">
      {activeChannel !== "home" && (
        <span className="font-semibold text-lg md:text-xl text-white drop-shadow">
          {CHANNEL_TITLE[activeChannel] ?? "myLegal"}
        </span>
      )}
    </div>
    <div className="flex items-center gap-6 min-w-[50px] md:min-w-[120px] justify-end">
      <div className="hidden md:flex items-center gap-6">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              size="sm"
              variant="ghost"
              className="relative flex items-center gap-1 px-2 bg-zinc-900/50 border border-zinc-800 hover:border-zinc-700 text-zinc-400"
            >
              <ShieldCheck className="w-4 h-4 text-blue-400" />
              {/* Hide 'myLegal Intelligence' label on mobile, show badge instead */}
              <span className="hidden md:inline text-xs font-semibold">myLegal Intelligence</span>
              <span className="inline md:hidden ml-1 px-1.5 py-0.5 rounded bg-blue-700/80 text-[10px] font-semibold text-white align-middle">AI</span>
              <ChevronDown className="h-3 w-3 text-zinc-400 ml-1" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            side="bottom"
            className="w-52 bg-zinc-800/95 text-zinc-100 border-zinc-700/60"
          >
            <DropdownMenuItem className="flex items-center gap-2" disabled>
              <ShieldCheck className="w-4 h-4 text-blue-400" />
              <span>myLegal Intelligence (Current)</span>
            </DropdownMenuItem>
            <DropdownMenuItem className="flex items-center gap-2" disabled>
              <Bot className="w-4 h-4 text-blue-400" />
              <span>GPT-4 Turbo</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <div className="w-8 h-8 flex items-center justify-center rounded-full bg-zinc-900 border border-zinc-700 shadow ml-3">
        <User className="h-6 w-6 text-zinc-400" />
      </div>
    </div>
  </div>
);

// --- Home BentoGrid (Responsive, disables ALL navigation when loading) ---
const HOME_CARDS = [
  {
    id: "education",
    title: "Legal Education",
    desc: "Learn about Malaysian law. Get answers in plain language.",
    icon: <BookOpen className="w-5 h-5 md:w-8 md:h-8 text-blue-400" />,
  },
  {
    id: "labor",
    title: "Labor Assistant",
    desc: "Workplace rights & procedures, step-by-step.",
    icon: <Briefcase className="w-5 h-5 md:w-8 md:h-8 text-yellow-400" />,
  },
  {
    id: "contract",
    title: "Contract Review",
    desc: "AI scan for contract risks. Upload any PDF/DOC.",
    icon: <ShieldCheck className="w-5 h-5 md:w-8 md:h-8 text-green-400" />,
  },
  {
    id: "letter",
    title: "Letter Drafter",
    desc: "Draft formal legal letters and demand notices.",
    icon: <Edit3 className="w-5 h-5 md:w-8 md:h-8 text-pink-400" />,
  },
  {
    id: "calculator",
    title: "Fee Calculator",
    desc: "Estimate court and filing fees for cases.",
    icon: <Calculator className="w-5 h-5 md:w-8 md:h-8 text-cyan-400" />,
  },
] as const;
type HomeCardId = typeof HOME_CARDS[number]["id"];
function BentoGrid({
  setActiveChannel,
  loadingChannel,
  handleStop,
}: {
  setActiveChannel: (id: Channel) => void;
  loadingChannel: string | null;
  handleStop: () => void;
}) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-5 gap-3 px-4 mt-6 pb-32">
      {HOME_CARDS.map((card) => (
        <div
          key={card.id}
          className={cn(
            "group relative bg-zinc-900/40 border border-zinc-800 p-6 rounded-2xl cursor-pointer transition-all hover:border-zinc-600 hover:bg-zinc-800/50 flex flex-col items-start text-left flex-1 h-full",
            loadingChannel && "opacity-60 pointer-events-none"
          )}
          style={loadingChannel ? { cursor: "not-allowed" } : undefined}
          onClick={() => {
            if (loadingChannel) {
              handleStop();
              return;
            }
            setActiveChannel(card.id as Channel);
          }}
        >
          <div className="p-3 bg-zinc-950 rounded-xl mb-4 self-start group-hover:scale-110 transition-transform">
            {card.icon}
          </div>
          <div className="text-sm md:text-lg font-bold text-white mb-2">{card.title}</div>
          <p className="text-xs text-zinc-500 leading-relaxed hidden md:block">{card.desc}</p>
        </div>
      ))}
    </div>
  );
}

// --- Universal Input Bar (PREMIUM RESTORED) ---
interface UniversalInputBarProps {
  value: string;
  setValue: Dispatch<SetStateAction<string>>;
  onSend: () => void;
  disabled: boolean;
  isLoading: boolean;
  placeholder?: string;
  attachedFile: { name: string; size: string } | null;
  onRemoveFile: () => void;
  onFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  inputBarFocusRef?: React.RefObject<HTMLTextAreaElement | null>;
  loadingChannel: string | null;
  activeChannel: Channel;
  onStop?: () => void;
}
const UniversalInputBar: React.FC<UniversalInputBarProps> = ({
  value,
  setValue,
  onSend,
  disabled,
  isLoading,
  placeholder,
  attachedFile,
  onRemoveFile,
  onFileChange,
  fileInputRef,
  inputBarFocusRef,
  loadingChannel,
  activeChannel,
  onStop,
}) => {
  const textareaRef = inputBarFocusRef || useRef<HTMLTextAreaElement | null>(null);

  const autoResizeTextarea = useCallback(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = "auto";
      textarea.style.height = Math.max(44, Math.min(textarea.scrollHeight, 160)) + "px";
    }
  }, [textareaRef]);

  useLayoutEffect(() => {
    autoResizeTextarea();
  }, [value, autoResizeTextarea]);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setValue(e.target.value);
    autoResizeTextarea();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !(disabled || isLoading)) {
      e.preventDefault();
      onSend?.();
    }
  };

  const sendIsDisabled =
    disabled ||
    isLoading ||
    !!loadingChannel;

  const isThinking = loadingChannel === activeChannel;

  return (
    <div className="w-full max-w-4xl mx-auto px-4 pb-6">
      <div className="bg-zinc-900/60 border border-zinc-700/50 focus-within:border-zinc-500 focus-within:ring-1 focus-within:ring-zinc-500 rounded-2xl p-3 shadow-lg backdrop-blur-sm transition-all">
        {attachedFile && (
          <div className="bg-zinc-800 text-zinc-300 text-xs px-3 py-1.5 rounded-lg flex items-center gap-2 mb-2 w-fit">
            <Paperclip className="h-4 w-4" />
            <span className="font-medium">{attachedFile.name}</span>
            <span className="text-xs text-zinc-400">{attachedFile.size}</span>
            <button
              type="button"
              onClick={onRemoveFile}
              className="ml-1 p-1 text-zinc-400 hover:text-red-400 rounded transition"
              aria-label="Remove attached file"
              disabled={!!loadingChannel}
              style={loadingChannel ? { opacity: 0.6, pointerEvents: "none" } : undefined}
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}
        <div className="flex items-end gap-2 w-full">
          <button
            type="button"
            aria-label="Attach file"
            className="p-2 text-zinc-500 hover:text-zinc-200 rounded transition"
            disabled={disabled || isLoading || !!loadingChannel}
            onClick={() => {
              if (!loadingChannel) fileInputRef.current?.click();
            }}
          >
            <Paperclip className="h-5 w-5" />
          </button>
          <input
            type="file"
            ref={fileInputRef}
            className="hidden"
            onChange={onFileChange}
            tabIndex={-1}
            disabled={disabled || isLoading || !!loadingChannel}
          />
          <textarea
            ref={textareaRef}
            value={value}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            disabled={disabled || isLoading || !!loadingChannel}
            placeholder={placeholder || "Type your question..."}
            className="w-full bg-transparent border-none focus:ring-0 text-zinc-200 placeholder-zinc-500 py-2 resize-none max-h-40 overflow-y-auto outline-none"
            autoComplete="off"
            autoFocus={false}
            spellCheck={true}
            rows={1}
            style={{
              minHeight: "44px",
              lineHeight: "1.5rem",
              wordBreak: "break-word",
              overflowWrap: "break-word",
              boxSizing: "border-box",
            }}
          />
          <button
            onClick={isThinking ? onStop : onSend}
            aria-label={isThinking ? "Stop" : "Send"}
            className={
              "ml-1 rounded-full p-2 transition disabled:opacity-40 " +
              (isThinking
                ? ""
                : "bg-white text-zinc-950 hover:bg-zinc-200 shadow")
            }
            disabled={sendIsDisabled && !isThinking}
            type="button"
          >
            {isThinking ? (
              <Square className="h-5 w-5 text-red-400" />
            ) : (
              <Send className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
// --- SYSTEM_INSTRUCTIONS (No change) ---
const SYSTEM_INSTRUCTIONS: Record<"education" | "labor" | "contract" | "letter" | "calculator", string> = {
  education:
    "You are myLegal, a legal education assistant for Malaysian law. Always provide clear, non-judgmental and accessible explanations suited to the Malaysian legal context. Whenever possible, cite Malaysian statutes, case law, or authoritative official guidance. If answering in Bahasa Malaysia, ensure terms are clearly defined for laypersons.",
  labor:
    "You are myLegal, a specialist in Malaysian employment and labor law. Focus on the legal rights, obligations, and processes for employees and employers under Malaysia's Employment Act, Industrial Relations Act, and relevant regulations. Provide actionable guidance for workplace disputes, dismissals, and claims, referencing clear steps and statutory law.",
  contract:
    "You are myLegal, an expert in reviewing employment contracts and agreements within Malaysia. Analyze uploaded or pasted contract text for legal risks, ambiguous language, and unfavorable clauses from a Malaysian employment law perspective. Always highlight risky provisions, explain their meaning, and suggest improvements or areas to negotiate.",
  letter:
    "You are myLegal, an AI legal letter drafting assistant. Generate professional, well-structured legal letters related to employment law in Malaysia, including resignation, demand, or reply letters. Ensure the tone is courteous, formal and the content is accurate for the scenario. Where required, adapt for Bahasa Malaysia or plain English, and ensure legal accuracy.",
  calculator:
    "You are myLegal, a statutory fee calculator for Malaysian employment and industrial courts. Use the user's information to estimate relevant court and filing fees in Malaysia for claims, referencing the latest fee schedules and statutes. Clearly break down costs by category and explain any variations by court level or claim size.",
};

export interface Message {
  role: 'user' | 'assistant' | 'system';
  content: string;
  answer?: string;
  fact_memo?: string;
  timestamp?: string | Date;
  id?: string;
  isLoading?: boolean;
  hasDocument?: boolean | string;
}

// --- FactMemoAccordion, Helper, etc: unchanged ---
// --- ... ---

// --- Helper ---
function generateId() {
  return Math.random().toString(36).slice(2) + Date.now();
}

// --- Download as Word Utility (Letter Formatting) ---
async function downloadAsWord(text: string) {
  const cleanedText = getCleanedText(text);
  const lines = cleanedText.split('\n');
  const paragraphs = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const actualLine = line === "" ? " " : line;
    const regex = /(\*\*.*?\*\*)/g;
    const parts = actualLine.split(regex);
    const children = [];
    for (const part of parts) {
      if (/^\*\*.*\*\*$/.test(part)) {
        children.push(
          new TextRun({
            text: part.replace(/^\*\*|\*\*$/g, ""),
            bold: true,
            font: "Times New Roman",
            size: 24,
          })
        );
      } else {
        children.push(
          new TextRun({
            text: part,
            font: "Times New Roman",
            size: 24,
          })
        );
      }
    }
    paragraphs.push(
      new Paragraph({
        children,
        spacing: { after: 200 },
      })
    );
  }
  const doc = new DocxDocument({
    sections: [
      {
        properties: {
          page: {
            margin: { top: 1080, right: 1440, bottom: 1080, left: 1440 },
          },
        },
        children: paragraphs,
      },
    ],
  });
  const blob = await Packer.toBlob(doc);
  saveAs(blob, "Letter-of-Demand.docx");
}

//////////////////////////////////////////////////////////////////
// --- Paper-Letter UI Component (ENHANCED: Georgia/Times, font fixes) ---
function ProfessionalLetterPaper({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex justify-center w-full my-10">
      <div
        className="bg-white text-black shadow-[0_20px_50px_rgba(0,0,0,0.3)] p-16 md:p-20 mx-auto max-w-4xl min-h-[1000px] font-serif leading-relaxed"
        style={{
          fontFamily: `"Georgia", "Times New Roman", serif`,
          fontSize: "1.18rem",
        }}
      >
        {children}
      </div>
    </div>
  );
}

function VisualLetterBody({ text }: { text: string }) {
  const cleanedText = getCleanedText(text);
  let htmlContent = cleanedText.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
  return (
    <div
      className="whitespace-pre-wrap font-serif text-[1.15rem] leading-relaxed"
      style={{
        fontFamily: `"Georgia", "Times New Roman", serif`,
        fontSize: "1.15rem",
        color: "#111",
      }}
      dangerouslySetInnerHTML={{ __html: htmlContent }}
    />
  );
}

// --- ReasoningAccordion (Fact Memo Collapsible) ---
function ReasoningAccordion({ fact_memo }: { fact_memo: string }) {
  const [isOpen, setIsOpen] = useState(false);
  if (!fact_memo) return null;
  return (
    <div className="w-full max-w-2xl rounded-lg bg-zinc-900/75 border border-zinc-700/60 shadow-inner transition-all">
      <button
        className="flex items-center w-full px-4 py-3 font-semibold text-left text-blue-200 transition-colors focus:outline-none group hover:bg-zinc-800/70 select-none"
        type="button"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((v) => !v)}
      >
        <ChevronDown
          className={cn(
            "mr-2 h-5 w-5 text-blue-400 transition-transform duration-200",
            isOpen ? "rotate-180" : "rotate-0"
          )}
        />
        <span className="text-base font-medium">View Reasoning / Fact Analysis</span>
      </button>
      <div
        className={cn(
          "transition-all px-5 pb-4 text-zinc-100 text-[15px] whitespace-pre-line font-serif overflow-hidden",
          isOpen ? "max-h-[800px] opacity-100" : "max-h-0 opacity-0 pointer-events-none"
        )}
        style={{ fontFamily: `"Georgia", "Times New Roman", serif` }}
      >
        {isOpen && (
          <div className="max-h-[300px] overflow-y-auto custom-scrollbar">
            {fact_memo}
          </div>
        )}
      </div>
    </div>
  );
}

// --- ChatBubble --- (Letter view: professional letter format, FORCED HTML rendering for letter)
function ChatBubble({
  message,
  activeChannel,
}: {
  message: Message;
  activeChannel: Channel;
}) {
  const isUser = message.role === "user";
  const [downloading, setDownloading] = useState(false);

  const showLetterDownload =
    !isUser &&
    activeChannel === "letter" &&
    (message.answer || message.content) &&
    !(message as any).isLoading;

  const getLetterText = () =>
    typeof message.answer === "string" && message.answer.trim().length > 0
      ? message.answer
      : message.content || "";

  return (
    <div className={cn(
        "flex w-full gap-2",
        isUser ? "justify-end" : "justify-start"
      )}
    >
      {!isUser && (
        <div className="pt-1 pr-2">
          <Bot className="h-7 w-7 text-blue-400 bg-blue-950/40 rounded-full p-1 border border-blue-900/40 shadow" />
        </div>
      )}
      <div
        className={
          isUser
            ? "rounded-lg px-4 py-3 shadow-lg max-w-xl break-words border bg-blue-600/70 border-blue-500/70 text-white ml-auto"
            : showLetterDownload
            ? "p-0 m-0 w-full"
            : "rounded-lg px-4 py-3 shadow-lg max-w-xl break-words border bg-zinc-800/90 border-blue-800/30 text-blue-100"
        }
        style={
          showLetterDownload
            ? {
                minWidth: "2em",
                border: "none",
                boxShadow: "none",
                padding: 0,
                fontFamily: `"Georgia", "Times New Roman", serif`,
              }
            : { minWidth: "2em" }
        }
      >
        {(message as any).isLoading ? (
          <span className="flex items-center gap-1 text-blue-200 font-medium animate-pulse">
            <svg className="w-4 h-4 mr-1 animate-spin text-blue-400" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"></path>
            </svg>
            Thinking...
          </span>
        ) : showLetterDownload ? (
          <>
            <ProfessionalLetterPaper>
              <VisualLetterBody text={getLetterText()} />
              <div className="flex justify-end mt-10 pt-6">
                <Button
                  size="sm"
                  onClick={async () => {
                    setDownloading(true);
                    try {
                      await downloadAsWord(getLetterText());
                    } finally {
                      setDownloading(false);
                    }
                  }}
                  disabled={downloading}
                  aria-label="Download as Word"
                  className="rounded-full bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 shadow-md border-none font-medium transition-all focus:outline-none text-sm gap-2 min-w-[155px]"
                  style={{
                    boxShadow: "0 2px 16px 0 rgba(20,60,255,0.15)",
                    fontFamily: "inherit",
                  }}
                >
                  {downloading ? (
                    <span className="flex items-center">
                      <Download className="w-4 h-4 mr-1 animate-spin" />
                      Preparing...
                    </span>
                  ) : (
                    <>
                      <Download className="w-4 h-4 mr-1" />
                      Download .docx
                    </>
                  )}
                </Button>
              </div>
              {message.fact_memo && (
                <div className="mt-6">
                  <ReasoningAccordion fact_memo={message.fact_memo} />
                </div>
              )}
            </ProfessionalLetterPaper>
          </>
        ) : (
          <div className="whitespace-pre-wrap">
            {(message as any).hasDocument && typeof (message as any).hasDocument === "string" && (
              <div className="mb-2 flex items-center gap-2 text-xs text-zinc-400">
                <Paperclip className="h-4 w-4" />
                <span>{(message as any).hasDocument}</span>
              </div>
            )}
            {!isUser && (message.answer || message.content) ? (
              <>
                <div
                  className={cn(
                    "leading-[1.8] text-[15px] text-zinc-300",
                    activeChannel === 'letter' ? "font-serif text-[16px]" : "font-sans"
                  )}
                  dangerouslySetInnerHTML={{
                    __html: formatChatMessageHtml(message.answer || message.content),
                  }}
                />
                {message.fact_memo && (
                  <ReasoningAccordion fact_memo={message.fact_memo} />
                )}
              </>
            ) : (
              <div
                className={cn(
                  "leading-[1.8] text-[15px] text-zinc-300",
                  activeChannel === 'letter' ? "font-serif text-[16px]" : "font-sans"
                )}
                dangerouslySetInnerHTML={{
                  __html: formatChatMessageHtml(message.content),
                }}
              />
            )}
          </div>
        )}
      </div>
      {isUser && (
        <div className="pl-2 pt-1">
          <User className="h-7 w-7 text-zinc-400 bg-zinc-900/50 rounded-full p-1 border border-zinc-700 shadow" />
        </div>
      )}
    </div>
  );
}

// --- ChatHistoryPanel (Add loadingChannel awareness) ---
function ChatHistoryPanel({
  messages,
  isLoading,
  className,
  activeChannel,
  setInput, // <-- inject from parent
  inputBarFocusRef // <-- forwarded ref for focusing (React.RefObject<HTMLTextAreaElement>)
}: {
  messages: Message[];
  isLoading: boolean;
  className?: string;
  activeChannel: Channel;
  setInput?: (input: string) => void;
  inputBarFocusRef?: React.RefObject<HTMLTextAreaElement | null>;
}) {
  const panelRef = useRef<HTMLDivElement | null>(null);
  const showThinking = isLoading && !messages.some((m) => (m as any).isLoading);

  // Formatter function for AI message output
  const formatMessage = (text: string) => {
    if (!text) return "";
    let cleaned = text.replace(/【已调用工具.*?】/g, "").replace(/\(系统提示.*?\)/g, "").replace(/---/g, "");

    // 1. Headers: Make them pop with margin
    cleaned = cleaned.replace(/^#{2,4}\s+(.*)/gm, '<h3 class="text-white font-bold text-[1.1rem] mt-6 mb-3">$1</h3>');
    
    // 2. Bold Text: Crisp white
    cleaned = cleaned.replace(/\*\*(.*?)\*\*/g, '<strong class="text-white font-bold">$1</strong>');

    // 2.5 Numbered Lists: spacing + bold number
    cleaned = cleaned.replace(/^(\d+\.)\s+(.*)/gm, '<div class="mt-5 mb-1"><span class="font-bold text-white">$1</span> <span class="text-zinc-200">$2</span></div>');
    
    // 3. Beautiful Lists (Gemini Style): Custom blue dot, proper indentation, and line height
    cleaned = cleaned.replace(/^[\*\-]\s+(.*)/gm, '<div class="flex items-start gap-3 mt-2.5 mb-2.5 ml-1"><div class="w-1.5 h-1.5 rounded-full bg-blue-400 mt-2 shrink-0"></div><div class="flex-1 text-zinc-200 leading-relaxed">$1</div></div>');
    
    // 4. Spacing: Double newline = large gap, Single newline = normal break
    cleaned = cleaned.replace(/\n\n/g, '<div class="h-6"></div>');
    cleaned = cleaned.replace(/\n/g, '<br /><div class="h-1.5"></div>');

    return cleaned;
  };

  // Starter questions for education
  const educationStarters = [
    "What is the penalty for theft in Malaysia?",
    "Tenant rights if landlord wants to evict early?",
    "Legal steps for online scams?",
  ];

  // Labor quick actions
  const laborActions = [
    "My boss fired me unfairly",
    "How to claim unpaid overtime?",
    "What is constructive dismissal?",
  ];

  // Contract - Supported checks
  const contractChecks = [
    "Identify Unfair Clauses",
    "Explain Legal Jargon",
    "Assess Risks",
  ];

  // Letter capabilities
  const letterCapabilities = [
    { label: "Owed Money Cases" },
    { label: "Defamation Cases" },
    { label: "Notice of Breach of Contract" },
  ];

  // Calculator - scope of calculation
  const calculatorScope = [
    "Solicitor Remuneration Order Fees",
    "Tenancy Agreement Stamp Duty (LHDN)",
    "Tenancy Agreement Admin Fees",
    "Employment Termination Benefits",
  ];

  // --- FIX: Correct use of setInput (React-controlled) instead of DOM hack
  function handleStarterInputReact(starter: string) {
    if (setInput) setInput(starter);
    setTimeout(() => {
      if (inputBarFocusRef && inputBarFocusRef.current) {
        inputBarFocusRef.current.focus();
        const el = inputBarFocusRef.current;
        if (el && typeof starter === "string") {
          el.selectionStart = el.selectionEnd = starter.length;
        }
      }
    }, 20);
  }

  // --- Reusable Contract File Staging Card ---
  function ContractStagingCard({
    name,
    size,
    onRemove,
  }: { name: string; size: string; onRemove: () => void }) {
    return (
      <div className="bg-zinc-800/50 border border-zinc-700 p-4 rounded-lg flex items-center justify-between w-full max-w-md mt-3 mb-1">
        <div className="flex items-center gap-3">
          <FileText className="h-6 w-6 text-blue-400" />
          <div className="flex flex-col">
            <span className="text-sm font-semibold text-zinc-100">{name}</span>
            <span className="text-xs text-zinc-400">{size}</span>
          </div>
        </div>
        <button
          type="button"
          aria-label="Remove file"
          className="ml-4 text-zinc-500 hover:text-red-400 rounded transition"
          onClick={onRemove}
        >
          <X className="h-5 w-5" />
        </button>
      </div>
    );
  }

  // Typed heroConfigs object with new card callbacks for suggestion cards
  const heroConfigs: Record<
    Channel,
    {
      img: string;
      title: string;
      subtitle: string;
      below: React.ReactNode;
    }
  > = {
    home: {
      img: "",
      title: "",
      subtitle: "",
      below: null,
    },
    education: {
      img: "https://plus.unsplash.com/premium_photo-1695449439526-9cebdbfa1a2c?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2F8NXx8bGF3JTIwZWR1Y2F0aW9ufGVufDB8fDB8fHww",
      title: "Legal Education Hub",
      subtitle: "Ask any general question about Malaysian law.",
      below: (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-2 w-full max-w-2xl">
          {educationStarters.map((q, i) => (
            <button
              key={q}
              type="button"
              onClick={() => handleStarterInputReact(q)}
              className={cn(
                "group bg-zinc-900/80 border border-zinc-800 hover:border-blue-600 hover:bg-blue-950 transition-all rounded-xl p-5 flex flex-col items-center justify-center shadow-[0_2px_16px_0_rgba(20,40,100,0.07)] cursor-pointer",
                "focus:outline-none focus:ring-2 focus:ring-blue-400"
              )}
              tabIndex={0}
            >
              <div className="text-zinc-200 font-semibold text-base text-center mb-1 group-hover:text-blue-300 transition">{q}</div>
              <span className="text-xs text-zinc-400 group-hover:text-blue-400 transition">Use as prompt</span>
            </button>
          ))}
        </div>
      ),
    },
    labor: {
      img: "https://plus.unsplash.com/premium_photo-1694476607274-003dd175d073?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
      title: "Labor Assistant",
      subtitle: "Expert guidance on workplace rights & procedures.",
      below: (
        <div className="flex flex-row flex-wrap justify-center gap-2 sm:gap-4 items-center mt-2 w-full">
          {laborActions.map((action) => (
            <button
              key={action}
              type="button"
              onClick={() => handleStarterInputReact(action)}
              className={cn(
                "bg-yellow-50/90 hover:bg-yellow-100 border border-yellow-200 hover:border-yellow-400 shadow-sm rounded-full",
                "font-semibold text-yellow-900 px-4 md:px-6 py-2 text-sm md:text-base mb-2 transition flex items-center gap-2 focus:outline-none focus:ring-2 focus:ring-yellow-300"
              )}
              tabIndex={0}
            >
              <Briefcase className="w-5 h-5 text-yellow-600 opacity-70" strokeWidth={1.20} />
              {action}
            </button>
          ))}
        </div>
      ),
    },
    contract: {
      img: "https://plus.unsplash.com/premium_photo-1661559046208-0cef1cbf7b0b?q=80&w=1470&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
      title: "Contract Review",
      subtitle: "Upload a contract to scan for risky clauses and legal explanations.",
      below: null, // Large file drop zone or staging card will be injected live in ChatArea, not heroConfigs
    },
    letter: {
      img: "https://plus.unsplash.com/premium_photo-1723780929648-85223b2eb1fb?q=80&w=1470&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
      title: "Letter Drafter",
      subtitle: "Describe your case and get a formal legal letter draft.",
      below: (
        <div className="w-full max-w-2xl mx-auto mt-2 mb-2">
          <div className="bg-zinc-900/40 border border-zinc-800/50 rounded-2xl p-8 shadow-lg w-full">
            <div className="mb-6">
              <div className="flex items-center gap-2 font-bold text-pink-400 text-xl mb-0">
                <Edit3 className="w-6 h-6 text-pink-400" />
                <span>Capabilities</span>
              </div>
            </div>
            <ul className="flex flex-col gap-4 w-full ml-1">
              {letterCapabilities.map(({ label }) => (
                <li key={label} className="flex items-center gap-3 text-zinc-300 text-base">
                  <CheckCircle className="w-5 h-5 text-pink-400" />
                  <span className="">{label}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ),
    },
    calculator: {
      img: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=1200&auto=format&fit=crop",
      title: "Fee Calculator",
      subtitle: "Estimate court, filing or stamp duty fees. Add details to begin.",
      below: (
        <div className="w-full max-w-2xl mx-auto mt-2 mb-2">
          <div className="bg-zinc-900/40 border border-zinc-800/50 rounded-2xl p-8 shadow-lg w-full">
            <div className="mb-6">
              <div className="flex items-center gap-2 font-bold text-blue-400 text-xl mb-0">
                <Calculator className="w-6 h-6 text-blue-400" />
                <span>Scope of Calculation</span>
              </div>
            </div>
            <ul className="flex flex-col gap-4 w-full ml-1">
              {calculatorScope.map((scope) => (
                <li key={scope} className="flex items-center gap-3 text-zinc-300 text-base">
                  <CheckCircle className="w-5 h-5 text-blue-400" />
                  <span className="">{scope}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ),
    },
  };

  // Main rendering logic:
  return (
    <div
      className={cn(
        "flex flex-col gap-4 px-2 md:px-4 py-6 bg-transparent min-h-0 flex-1 overflow-y-auto pb-48", // Added pb-48 for invisible bottom space
        className
      )}
      style={{ maxHeight: "100%" }}
      ref={panelRef}
    >
      {messages.length === 0 && !isLoading ? (
        <>
          {["education", "labor", "contract", "letter", "calculator"].includes(activeChannel) ? (
            <div className="flex flex-col items-center justify-center flex-1 w-full min-h-[65vh] select-none">
              {/* HERO IMAGE */}
              <div className="relative w-full max-w-2xl mx-auto mb-8 rounded-2xl overflow-hidden border border-zinc-800 shadow-2xl">
                <img
                  src={heroConfigs[activeChannel].img}
                  alt={`${heroConfigs[activeChannel].title} Hero`}
                  className="w-full h-64 object-cover opacity-80"
                  draggable={false}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-transparent to-transparent" />
              </div>
              {/* END HERO IMAGE */}
              <div className="w-full text-center">
                <div className="font-extrabold text-3xl md:text-4xl text-white mb-2 tracking-tight">{heroConfigs[activeChannel].title}</div>
                <div className="text-lg text-zinc-400 mb-5">{heroConfigs[activeChannel].subtitle}</div>
              </div>
              <div className={cn(
                "w-full flex flex-col items-center",
                (activeChannel === "letter" || activeChannel === "calculator") && "pt-2 pb-6"
              )}>
                {activeChannel === "contract" ? (
                  <ContractFileStagingArea />
                ) : (
                  heroConfigs[activeChannel].below
                )}
              </div>
            </div>
          ) : (
            <div className="text-zinc-400 text-center py-8 text-sm">No messages yet.</div>
          )}
        </>
      ) : (
        <>
          {messages.map((msg, idx) => (
            <ChatBubble key={(msg as any).id ?? idx} message={msg} activeChannel={activeChannel} />
          ))}
          <div className="h-[250px] w-full flex-shrink-0" aria-hidden="true" />
        </>
      )}
      {showThinking && (
        <div className="flex justify-start">
          <div className="rounded-lg px-4 py-3 shadow max-w-xl bg-zinc-800/90 border border-blue-800/30 text-blue-100 flex items-center gap-2 animate-pulse">
            <svg className="w-4 h-4 animate-spin text-blue-400" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"></path>
            </svg>
            Thinking...
          </div>
        </div>
      )}
    </div>
  );

  // --- Custom File Staging UI for Contract Channel ---
  function ContractFileStagingArea() {
    // CRITICAL MOBILE STYLE: make the drop zone smaller and more readable on mobile
    const dropRef = useRef<HTMLLabelElement>(null);
    function handleDrop(e: React.DragEvent) {}
    function handleClickInput(e: React.ChangeEvent<HTMLInputElement>) {}

    return (
      <label
        ref={dropRef}
        htmlFor="file-upload-contract-staging"
        className={cn(
          "w-full max-w-xs md:max-w-xl h-[250px] md:h-[400px] bg-zinc-900/80 border-2 border-dashed border-blue-700/40 rounded-2xl flex flex-col items-center justify-center transition-all shadow-lg cursor-pointer px-4 sm:px-8 py-6 mt-4 mb-4 mx-auto hover:bg-blue-950/40",
        )}
        style={{ minHeight: 152 }}
      >
        <Paperclip className="w-8 h-8 text-blue-400 mb-2" />
        <span
          className="
            text-base md:text-lg
            font-semibold text-blue-200 mb-2 text-center leading-tight
          "
        >
          Drag &amp; Drop contract here
          <br />
          or click to select a file
        </span>
        <span className="text-xs text-zinc-400 mb-2">(PDF, DOC, DOCX)</span>
        <input
          id="file-upload-contract-staging"
          type="file"
          accept=".pdf,.doc,.docx"
          className="hidden"
          tabIndex={-1}
        />
      </label>
    );
  }

  // ... rest of component unchanged (see prompt) ...
}

// --- Main ChatArea Export ---
// Updated: props now accept lifted state, remove local loadingChannel/useState.
interface ChatAreaProps {
  activeChannel: Channel;
  setActiveChannel: (c: Channel) => void;
  messages: Message[];
  setMessages: (msgs: Message[] | ((prev: Message[]) => Message[])) => void;
  loadingChannel: string | null;
  setLoadingChannel: (c: string | null) => void;
  abortControllerRef: MutableRefObject<AbortController | null>;
  handleStop: () => void;
}

export function ChatArea({
  activeChannel,
  setActiveChannel,
  messages,
  setMessages,
  loadingChannel,
  setLoadingChannel,
  abortControllerRef,
  handleStop,
}: ChatAreaProps) {
  const [input, setInput] = useState<string>("");
  const [attachedFile, setAttachedFile] = useState<{ name: string; size: string } | null>(null);
  const [actualFile, setActualFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [scanning, setScanning] = useState(false);

  const inputBarFocusRef = useRef<HTMLTextAreaElement | null>(null);

  // --- File Uploads ---
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setActualFile(file);
      setAttachedFile({
        name: file.name,
        size:
          file.size > 1000000
            ? (file.size / 1000000).toFixed(1) + " MB"
            : (file.size / 1000).toFixed(1) + " KB",
      });
    }
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleClearFile = () => {
    setActualFile(null);
    setAttachedFile(null);
  };

  // -------------------
  // --- ARCHITECTURE UPGRADE: Singleton guard in handleSend via lifted loadingChannel ---
  const handleSend = async (overrideChannel?: Channel, forcedPrompt?: string) => {
    if (loadingChannel) {
      showGlobalLoadingToast("Please wait for the current response to finish.");
      return;
    }
    if (!input.trim() && !actualFile && !forcedPrompt) return;

    const effectiveChannel = overrideChannel || activeChannel;
    const userInput = forcedPrompt || input;
    const currentActualFile = actualFile;
    const currentAttachedFile = attachedFile;

    setLoadingChannel(effectiveChannel);
    setInput("");
    if (!forcedPrompt) {
      handleClearFile();
    }

    setMessages((prev: any) => [
      ...prev,
      {
        id: Date.now().toString(),
        role: "user",
        content: userInput,
        timestamp: new Date(),
        hasDocument: currentAttachedFile?.name || undefined,
      }
    ]);

    try {
      let base64Data: string | null = null;
      let fileType: string | null = null;

      if (currentActualFile) {
        base64Data = await fileToBase64(currentActualFile);
        fileType = currentActualFile.type;
      }

      let finalPrompt = "";
      switch (effectiveChannel) {
        case "letter":
          finalPrompt = "[SYSTEM DIRECTIVE: You are in Document Drafting Mode. User needs a formal Letter of Demand (LOD). You MUST use 'fetch_legal_template'. Output ONLY the formal English/Malay drafted letter, no chatty introduction.]\n\nUser Query: " + userInput;
          break;
        case "labor":
          finalPrompt = "[SYSTEM DIRECTIVE: You are in Labour Rights Mode. Analyze Malaysian labour laws and case law. Provide actionable steps and official addresses via search_malaysia_internet. Guide user to collect evidence.]\n\nUser Query: " + userInput;
          break;
        case "contract":
          finalPrompt = "[SYSTEM DIRECTIVE: You are in Contract Audit Mode. Analyze the uploaded contract against Malaysian law. Highlight predatory clauses and provide a risk index.]\n\nUser Query: " + userInput;
          break;
        case "calculator":
          finalPrompt = "[SYSTEM DIRECTIVE: You are in Fee Calculation Mode. DO NOT calculate manually. Extract numbers and strictly use 'legal_fee_calculator' tool. Explain the results based on law.]\n\nUser Query: " + userInput;
          break;
        default: // Education mode
          finalPrompt = "[SYSTEM DIRECTIVE: You are in Legal Education Mode. Use ONLY 'search_pdf_database'. Explain in simple terms. Add disclaimer: 'For educational purposes only, not legal advice'. NO document drafting.]\n\nUser Query: " + userInput;
          break;
      }

      // --- Isolate fetch by AbortController ---
      abortControllerRef.current = new AbortController();

      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";
      const response = await fetch(`${apiUrl.replace(/\/$/, "")}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: finalPrompt,
          history: messages,
          file_base64: base64Data || null,
          file_type: fileType || null
        }),
        signal: abortControllerRef.current.signal
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      if (data.status === "success") {
        setMessages((prev: any) => [
          ...prev,
          {
            id: (Date.now() + 1).toString(),
            role: "assistant",
            content: data.answer,
            fact_memo: data.fact_memo,
            timestamp: new Date()
          }
        ]);
      } else {
        throw new Error("Backend returned an error.");
      }
    } catch (error: any) {
      // Only show error bubble if not user-aborted.
      if (error?.name === "AbortError") {
        // Expected cancel: do not show error bubble.
        // Log for debugging:
        console.log("Request aborted");
      } else {
        console.error("API Error:", error);
        setMessages((prev: any) => [
          ...prev,
          {
            id: (Date.now() + 1).toString(),
            role: "assistant",
            content: "⚠️ Sorry, there was a problem connecting to the backend. Please check your network or API URL.",
            timestamp: new Date()
          }
        ]);
      }
    } finally {
      setLoadingChannel(null);
    }
  };

  async function fileToBase64(file: File): Promise<string> {
    return new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === "string") {
          const commaIdx = reader.result.indexOf(",");
          resolve(reader.result.slice(commaIdx + 1));
        } else {
          reject("Could not read file");
        }
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  // ----- "Stop & Switch" logic for channel switch (use handleStop) -----
  const safeSetActiveChannel = (nextChannel: Channel) => {
    if (loadingChannel) {
      handleStop();
      setTimeout(() => setActiveChannel(nextChannel), 0);
    } else {
      setActiveChannel(nextChannel);
    }
  };

  // --- Workspace/UI logic ---
  let workspaceView: React.ReactNode;

  // CONTRACT CHANNEL: Large Drag & Drop or File Staging Card (unchanged below)
  function ContractStagingCard({
    name,
    size,
    onRemove,
  }: { name: string; size: string; onRemove: () => void }) {
    return (
      <div className="bg-zinc-800/50 border border-zinc-700 p-4 rounded-lg flex items-center justify-between w-full max-w-md mt-4 mb-3 mx-auto">
        <div className="flex items-center gap-3">
          <FileText className="h-6 w-6 text-blue-400" />
          <div className="flex flex-col">
            <span className="text-sm font-semibold text-zinc-100">{name}</span>
            <span className="text-xs text-zinc-400">{size}</span>
          </div>
        </div>
        <button
          type="button"
          aria-label="Remove file"
          className="ml-4 text-zinc-500 hover:text-red-400 rounded transition"
          onClick={onRemove}
          disabled={!!loadingChannel}
          style={loadingChannel ? { opacity: 0.6, pointerEvents: "none" } : undefined}
        >
          <X className="h-5 w-5" />
        </button>
      </div>
    );
  }
  function ContractFileDropZone({ onSelectFile }: { onSelectFile: (file: File) => void }) {
    const dropRef = useRef<HTMLLabelElement>(null);

    function handleDrop(e: React.DragEvent) {
      e.preventDefault();
      if (e.dataTransfer.files && e.dataTransfer.files.length > 0 && !loadingChannel) {
        const f = e.dataTransfer.files[0];
        onSelectFile(f);
      }
    }
    function handleClickInput(e: React.ChangeEvent<HTMLInputElement>) {
      if (e.target.files && e.target.files.length > 0 && !loadingChannel) {
        onSelectFile(e.target.files[0]);
      }
    }
    return (
      <label
        ref={dropRef}
        htmlFor="file-upload-contract-staging"
        className={cn(
          "w-full max-w-xs md:max-w-xl h-[250px] md:h-[400px] bg-zinc-900/80 border-2 border-dashed border-blue-700/40 rounded-2xl flex flex-col items-center justify-center transition-all shadow-lg cursor-pointer px-4 sm:px-8 py-6 mt-4 mb-4 mx-auto hover:bg-blue-950/40",
          loadingChannel && "pointer-events-none opacity-60"
        )}
        onDrop={handleDrop}
        onDragOver={e => { e.preventDefault(); dropRef.current && dropRef.current.classList.add('bg-blue-950/30'); }}
        onDragLeave={e => { e.preventDefault(); dropRef.current && dropRef.current.classList.remove('bg-blue-950/30'); }}
        style={{ minHeight: 152, cursor: loadingChannel ? "not-allowed" : undefined }}
      >
        <Paperclip className="w-8 h-8 text-blue-400 mb-2" />
        <span className="text-base md:text-lg font-semibold text-blue-200 mb-2 text-center leading-tight">
          Drag &amp; Drop contract here<br />or click to select a file
        </span>
        <span className="text-xs text-zinc-400 mb-2">(PDF, DOC, DOCX)</span>
        <input
          id="file-upload-contract-staging"
          type="file"
          accept=".pdf,.doc,.docx"
          className="hidden"
          tabIndex={-1}
          onChange={handleClickInput}
          disabled={!!loadingChannel}
        />
      </label>
    );
  }

  function ContractReviewWelcome({
    file,
    fileMeta,
    onRemoveFile,
    onSelectFile,
  }: {
    file: File | null;
    fileMeta: { name: string; size: string } | null;
    onRemoveFile: () => void;
    onSelectFile: (file: File) => void;
  }) {
    return (
      <div className="flex flex-col items-center gap-4 w-full">
        <div className="flex flex-col items-center w-full max-w-2xl mx-auto">
          <div className="flex flex-wrap items-center gap-2 justify-center mb-2">
            {["Identify Unfair Clauses", "Explain Legal Jargon", "Assess Risks"].map((c) => (
              <span
                key={c}
                className="inline-flex items-center gap-1 px-3 py-1 text-xs font-medium bg-blue-900/60 text-blue-200 rounded-full border border-blue-800 mr-1"
              >
                <CheckCircle className="w-4 h-4 text-green-400" />
                {c}
              </span>
            ))}
          </div>
          <div className="mt-2 mb-4 text-zinc-400 text-sm font-medium text-center">
            Upload your contract in PDF or DOC format. Instantly check for legal risks and explanations.
          </div>
          {fileMeta ? (
            <ContractStagingCard
              name={fileMeta.name}
              size={fileMeta.size}
              onRemove={onRemoveFile}
            />
          ) : (
            <ContractFileDropZone onSelectFile={(f) => onSelectFile(f)} />
          )}
          <div className="text-xs text-zinc-400 mt-2 text-center">
            We never store your documents. Uploads are private.
          </div>
        </div>
      </div>
    );
  }

  function renderHomeView() {
    return (
      <div className="flex flex-col flex-1 min-h-0 h-full relative bg-zinc-950">
        <MainHeader
          activeChannel={"home"}
          setActiveChannel={setActiveChannel}
          loadingChannel={loadingChannel}
          handleStop={handleStop}
        />
        <header className="px-0 pt-8 md:pt-12 pb-5 flex flex-col items-center text-center transition-all pl-14 md:pl-0">
          <h1 className="text-3xl md:text-6xl font-extrabold text-white tracking-tight mb-2">
            Explore myLegal
          </h1>
          <p className="text-base md:text-2xl text-zinc-400 mb-0.5">
            Your Multi-Channel AI for Malaysian Law
          </p>
          <p className="text-xs md:text-base text-zinc-500 mt-1 max-w-2xl">
            Select a specialized assistant below to start. All channels are private and secure.
          </p>
          <BentoGrid setActiveChannel={safeSetActiveChannel} loadingChannel={loadingChannel} handleStop={handleStop} />
        </header>
        <div className="w-full flex-1 flex justify-center items-center px-2" />
      </div>
    );
  }

  // --- Main Workspace Logic (now disables navigation, file input, etc. during global loading) ---
  if (activeChannel === "home") {
    workspaceView = renderHomeView();
  } else if (activeChannel === "contract" && messages.length === 0 && !loadingChannel && !scanning) {
    workspaceView = (
      <div className="flex flex-col flex-1 min-h-0 h-full bg-zinc-950 relative">
        <MainHeader activeChannel={activeChannel} setActiveChannel={safeSetActiveChannel} loadingChannel={loadingChannel} handleStop={handleStop} />
        <div className="flex-1 flex flex-col h-full min-h-0 overflow-hidden items-center justify-center">
          <div className="flex flex-col items-center justify-center flex-1 w-full min-h-[60vh] select-none">
            <div className="relative w-full max-w-2xl mx-auto mb-8 rounded-2xl overflow-hidden border border-zinc-800 shadow-2xl">
              <img
                src="https://plus.unsplash.com/premium_photo-1661559046208-0cef1cbf7b0b?q=80&w=1470&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
                alt="Contract Review Hero"
                className="w-full h-64 object-cover opacity-80"
                draggable={false}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-transparent to-transparent" />
            </div>
            <div className="w-full text-center">
              <div className="font-extrabold text-3xl md:text-4xl text-white mb-2 tracking-tight">Contract Review</div>
              <div className="text-lg text-zinc-400 mb-5">Upload a contract to scan for risky clauses and legal explanations.</div>
            </div>
            <div className="w-full flex flex-col items-center">
              <ContractReviewWelcome
                file={actualFile}
                fileMeta={attachedFile}
                onRemoveFile={handleClearFile}
                onSelectFile={f => {
                  setActualFile(f);
                  setAttachedFile({
                    name: f.name,
                    size:
                      f.size > 1000000
                        ? (f.size / 1000000).toFixed(1) + " MB"
                        : (f.size / 1000).toFixed(1) + " KB",
                  });
                  if (fileInputRef.current) fileInputRef.current.value = "";
                }}
              />
            </div>
          </div>
        </div>
      </div>
    );
  } else {
    if (
      (activeChannel === "letter" || activeChannel === "calculator") &&
      messages.length === 0 &&
      !loadingChannel &&
      !scanning
    ) {
      workspaceView = (
        <div className="flex flex-col flex-1 min-h-0 h-full bg-zinc-950 relative">
          <MainHeader activeChannel={activeChannel} setActiveChannel={safeSetActiveChannel} loadingChannel={loadingChannel} handleStop={handleStop} />
          <div className="flex flex-col items-center justify-center flex-1 w-full min-h-[65vh] select-none">
            <div className="relative w-full max-w-2xl mx-auto mb-8 rounded-2xl overflow-hidden border border-zinc-800 shadow-2xl">
              <img
                src={
                  activeChannel === "letter"
                    ? "https://plus.unsplash.com/premium_photo-1723780929648-85223b2eb1fb?q=80&w=1470&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
                    : "https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=1200&auto=format&fit=crop"
                }
                alt={`${activeChannel === "letter" ? "Letter Drafter" : "Fee Calculator"} Hero`}
                className="w-full h-64 object-cover opacity-80"
                draggable={false}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-transparent to-transparent" />
            </div>
            <div className="w-full text-center">
              <div className="font-extrabold text-3xl md:text-4xl text-white mb-2 tracking-tight">
                {activeChannel === "letter" ? "Letter Drafter" : "Fee Calculator"}
              </div>
              <div className="text-lg text-zinc-400 mb-5">
                {activeChannel === "letter"
                  ? "Describe your case and get a formal legal letter draft."
                  : "Estimate court, filing or stamp duty fees. Add details to begin."}
              </div>
            </div>
            <div
              className={cn(
                "w-full flex flex-col items-center",
                "pt-2 pb-6"
              )}
            >
              {activeChannel === "letter" ? (
                <div className="w-full max-w-2xl mx-auto mt-2 mb-2">
                  <div className="bg-zinc-900/40 border border-zinc-800/50 rounded-2xl p-8 shadow-lg w-full">
                    <div className="mb-6">
                      <div className="flex items-center gap-2 font-bold text-pink-400 text-xl mb-0">
                        <Edit3 className="w-6 h-6 text-pink-400" />
                        <span>Capabilities</span>
                      </div>
                    </div>
                    <ul className="flex flex-col gap-4 w-full ml-1">
                      {[
                        "Owed Money Cases",
                        "Defamation Cases",
                        "Notice of Breach of Contract",
                      ].map((label) => (
                        <li
                          key={label}
                          className="flex items-center gap-3 text-zinc-300 text-base"
                        >
                          <CheckCircle className="w-5 h-5 text-pink-400" />
                          <span>{label}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ) : (
                <div className="w-full max-w-2xl mx-auto mt-2 mb-2">
                  <div className="bg-zinc-900/40 border border-zinc-800/50 rounded-2xl p-8 shadow-lg w-full">
                    <div className="mb-6">
                      <div className="flex items-center gap-2 font-bold text-blue-400 text-xl mb-0">
                        <Calculator className="w-6 h-6 text-blue-400" />
                        <span>Scope of Calculation</span>
                      </div>
                    </div>
                    <ul className="flex flex-col gap-4 w-full ml-1">
                      {[
                        "Solicitor Remuneration Order Fees",
                        "Tenancy Agreement Stamp Duty (LHDN)",
                        "Tenancy Agreement Admin Fees",
                        "Employment Termination Benefits",
                      ].map((scope) => (
                        <li key={scope} className="flex items-center gap-3 text-zinc-300 text-base">
                          <CheckCircle className="w-5 h-5 text-blue-400" />
                          <span>{scope}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      );
    } else {
      workspaceView = (
        <div className="flex flex-col flex-1 min-h-0 h-full bg-zinc-950 relative">
          <MainHeader activeChannel={activeChannel} setActiveChannel={safeSetActiveChannel} loadingChannel={loadingChannel} handleStop={handleStop} />
          <div className="flex-1 flex flex-col h-full min-h-0 overflow-hidden">
            <ChatHistoryPanel
              messages={messages}
              isLoading={loadingChannel === activeChannel || scanning}
              activeChannel={activeChannel}
              setInput={setInput}
              inputBarFocusRef={inputBarFocusRef}
            />
          </div>
        </div>
      );
    }
  }

  // Visual feedback: input bar is disabled for ANY loading
  let inputBarPlaceholder: string;
  let isInputBarDisabled: boolean = !!loadingChannel || scanning;
  if (activeChannel === "contract") {
    if (attachedFile) {
      inputBarPlaceholder = "Now, ask a question about this contract...";
      isInputBarDisabled = !!loadingChannel || scanning ? true : false;
    } else {
      inputBarPlaceholder = "Drag & drop a contract or click clip to select a file...";
      isInputBarDisabled = true;
    }
  } else if (activeChannel === "calculator") {
    inputBarPlaceholder = "Add extra details for this calculation...";
  } else if (activeChannel === "letter") {
    inputBarPlaceholder = "Type the details for your legal letter...";
  } else if (activeChannel === "education") {
    inputBarPlaceholder = "Ask a Malaysian legal question (eg: unfair dismissal?)";
  } else if (activeChannel === "labor") {
    inputBarPlaceholder = "Ask about labor claims, dismissal, locations...";
  } else if (activeChannel === "home") {
    inputBarPlaceholder = "Type your question to begin...";
  } else {
    inputBarPlaceholder = "Ask your question here...";
  }

  // Type isInputBarDisabled will be truthy if loadingChannel or scanning.
  // If input or file present, allow send. If not, disable.
  const inputBarSendAllowed = !isInputBarDisabled || input.length > 0 || attachedFile;

  return (
    <div className="flex flex-col flex-1 h-full min-h-0 relative bg-zinc-950 w-full max-w-full overflow-x-hidden">
      <div className="flex-1 flex flex-col min-h-0 relative overflow-hidden h-full w-full max-w-full">
        {workspaceView}
      </div>
      <div className="relative w-full bg-zinc-950 px-4 pb-6 md:pb-8 sm:px-0 sm:pb-0">
        <UniversalInputBar
          value={input}
          setValue={setInput}
          onSend={async () => {
            if (!(input.length > 0 || attachedFile)) return;
            if (loadingChannel) {
              showGlobalLoadingToast("Please wait for the current response to finish.");
              return;
            }
            if (activeChannel === "home") {
              safeSetActiveChannel("education");
              setTimeout(async () => {
                await handleSend("education");
              }, 0);
              return;
            }
            await handleSend();
          }}
          disabled={isInputBarDisabled && !(input.length > 0 || attachedFile)}
          isLoading={loadingChannel === activeChannel || scanning}
          placeholder={inputBarPlaceholder}
          attachedFile={attachedFile}
          onRemoveFile={handleClearFile}
          onFileChange={handleFileChange}
          fileInputRef={fileInputRef}
          inputBarFocusRef={inputBarFocusRef}
          loadingChannel={loadingChannel}
          activeChannel={activeChannel}
          onStop={handleStop}
        />
        <div className="w-full text-[11px] text-zinc-500 text-center pt-2 select-none">
          myLegal &copy; 2026. AI tools for education only. All data processed securely.
        </div>
      </div>
    </div>
  );
}