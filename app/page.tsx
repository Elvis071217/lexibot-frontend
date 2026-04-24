"use client"

import { useState, useEffect, useRef } from "react";
import { Sidebar } from "@/components/lexibot/sidebar";
import { ChatArea } from "@/components/lexibot/chat-area";
import { FaqModal } from "@/components/lexibot/faq-modal";
import { TermsOfServiceModal } from '@/components/lexibot/terms-modal';
import { TeamModal } from '@/components/lexibot/team-modal';
import { ContactModal } from '@/components/lexibot/contact-modal';
import { Menu } from "lucide-react";

export type Channel = 'home' | 'education' | 'labor' | 'contract' | 'letter' | 'calculator';

// ------- Updated Message Interface (matches instructions) -------
export interface Message {
  role: 'user' | 'assistant' | 'system';
  content: string;
  answer?: string;
  fact_memo?: string;
  timestamp?: string | Date;
}

const CHANNEL_LIST: Channel[] = ['home', 'education', 'labor', 'contract', 'letter', 'calculator'];

export default function LexiBotApp() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [sidebarMobileOpen, setSidebarMobileOpen] = useState(false);
  const [activeChannel, setActiveChannel] = useState<Channel>('home');
  // FAQ modal is purely an independent overlay state
  const [isFaqOpen, setIsFaqOpen] = useState(false);
  // NEW: Terms of Service modal state
  const [isTermsOpen, setIsTermsOpen] = useState(false);
  // NEW: Team modal state
  const [isTeamOpen, setIsTeamOpen] = useState(false);
  // NEW: Contact modal state
  const [isContactOpen, setIsContactOpen] = useState(false);

  // Channel-isolated message state
  const [allMessages, setAllMessages] = useState<Record<Channel, Message[]>>({
    home: [],
    education: [],
    labor: [],
    contract: [],
    letter: [],
    calculator: [],
  });

  // LIFTED STATE/REFS FOR CROSS-CHANNEL ABORT LOGIC
  const [loadingChannel, setLoadingChannel] = useState<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Add Stop Function
  const handleStop = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      setLoadingChannel(null);
    }
  };

  // Add Smart Switch Function
  const handleSwitchChannel = (newChannel: Channel) => {
    if (loadingChannel) {
      handleStop(); // Abort ongoing request before switching
    }
    setActiveChannel(newChannel);
    setSidebarMobileOpen(false); // Always close mobile sidebar on navigation
  };

  // Always show ONLY this channel's messages
  const currentMessages = allMessages[activeChannel] || [];

  // Channel-isolated updater
  const updateMessages = (newMessages: Message[] | ((prev: Message[]) => Message[])) => {
    setAllMessages((prev) => ({
      ...prev,
      [activeChannel]:
        typeof newMessages === "function"
          ? newMessages(prev[activeChannel] || [])
          : newMessages,
    }));
  };

  // On mount, always force dark mode
  useEffect(() => {
    if (typeof window !== "undefined" && typeof document !== "undefined") {
      document.documentElement.classList.add('dark');
    }
  }, []);

  // FINAL LAYOUT FIX: Single flex root, sidebar not wrapped, hamburger button z-[60], <main> min-w-0 w-full, etc.
  return (
    <div className="flex h-screen w-screen overflow-hidden bg-zinc-950 text-zinc-100 transition-colors duration-300">
      {/* Hamburger Menu: visible ONLY on mobile, triggers Sidebar overlay */}
      {!sidebarMobileOpen && (
        <button
          aria-label="Open sidebar"
          onClick={() => setSidebarMobileOpen(true)}
          className="fixed top-4 left-4 z-[60] md:hidden flex items-center justify-center rounded-md p-2 bg-zinc-900/80 hover:bg-zinc-800 transition"
          type="button"
          tabIndex={0}
        >
          <Menu className="h-7 w-7 text-zinc-100" />
        </button>
      )}
      {/* Sidebar: rendered directly, no wrapper */}
      <Sidebar
        isCollapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
        activeChannel={activeChannel}
        onSwitchChannel={handleSwitchChannel}
        onOpenFaq={() => setIsFaqOpen(true)}
        onOpenAccount={() => handleSwitchChannel('home')}
        onNewCase={() => updateMessages([])}
        onOpenTerms={() => setIsTermsOpen(true)}
        onOpenTeam={() => setIsTeamOpen(true)}
        onOpenContact={() => setIsContactOpen(true)}
        isSidebarOpenOnMobile={sidebarMobileOpen}
        setSidebarOpenOnMobile={setSidebarMobileOpen}
      />
      {/* Main Content Area */}
      <main className="flex-1 relative h-full w-full min-w-0">
        <ChatArea
          activeChannel={activeChannel}
          setActiveChannel={handleSwitchChannel}
          loadingChannel={loadingChannel}
          setLoadingChannel={setLoadingChannel}
          abortControllerRef={abortControllerRef}
          handleStop={handleStop}
          messages={currentMessages}
          setMessages={updateMessages}
        />
        {/* Overlay modals */}
        <FaqModal
          isOpen={isFaqOpen}
          onClose={() => setIsFaqOpen(false)}
        />
        <TermsOfServiceModal
          isOpen={isTermsOpen}
          onClose={() => setIsTermsOpen(false)}
        />
        <TeamModal
          isOpen={isTeamOpen}
          onClose={() => setIsTeamOpen(false)}
        />
        <ContactModal
          isOpen={isContactOpen}
          onClose={() => setIsContactOpen(false)}
        />
      </main>
    </div>
  );
}