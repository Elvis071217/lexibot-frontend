"use client"

import { useState, useEffect, useRef } from "react"
import { Sidebar } from "@/components/lexibot/sidebar"
import { ChatArea } from "@/components/lexibot/chat-area"
import { FaqModal } from "@/components/lexibot/faq-modal"
import { TermsOfServiceModal } from '@/components/lexibot/terms-modal';
import { TeamModal } from '@/components/lexibot/team-modal';
import { ContactModal } from '@/components/lexibot/contact-modal';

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
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [activeChannel, setActiveChannel] = useState<Channel>('home')
  // FAQ modal is purely an independent overlay state
  const [isFaqOpen, setIsFaqOpen] = useState(false)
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
    calculator: []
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
  };

  // Always show ONLY this channel's messages
  const currentMessages = allMessages[activeChannel] || [];

  // Channel-isolated updater
  const updateMessages = (newMessages: Message[] | ((prev: Message[]) => Message[])) => {
    setAllMessages(prev =>
      ({
        ...prev,
        [activeChannel]:
          typeof newMessages === "function"
            ? newMessages(prev[activeChannel] || [])
            : newMessages
      })
    );
  };

  // On mount, always force dark mode
  useEffect(() => {
    if (typeof window !== "undefined" && typeof document !== "undefined") {
      document.documentElement.classList.add('dark')
    }
  }, [])

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-zinc-950 text-zinc-100 transition-colors duration-300">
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
      />
      {/* ChatArea is ALWAYS rendered, regardless of FAQ overlay */}
      <ChatArea
        activeChannel={activeChannel}
        setActiveChannel={setActiveChannel}
        loadingChannel={loadingChannel}
        setLoadingChannel={setLoadingChannel}
        abortControllerRef={abortControllerRef}
        handleStop={handleStop}
        messages={currentMessages}
        setMessages={updateMessages}
      />
      {/* FaqModal absolutely always at the end, pure overlay, not a channel */}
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
    </div>
  )
}