"use client";

import React from "react";
import { X, Mail, Github, Instagram, Phone, MessageSquare, ExternalLink } from "lucide-react";

interface ContactModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const contactMethods = [
  {
    name: "Email Address",
    value: "mylegal072@gmail.com",
    icon: <Mail className="w-5 h-5 text-blue-400" />,
    link: "mailto:mylegal072@gmail.com",
    label: "Official Correspondence"
  },
  {
    name: "GitHub Repository",
    value: "wengua326/legal-ai-project",
    icon: <Github className="w-5 h-5 text-white" />,
    link: "https://github.com/wengua326/legal-ai-project",
    label: "Source Code & Bug Reports"
  },
  {
    name: "Instagram",
    value: "@myLegal07",
    icon: <Instagram className="w-5 h-5 text-pink-400" />,
    link: "https://instagram.com/myLegal07",
    label: "Follow Our Journey"
  },
  {
    name: "Contact Number",
    value: "011-5699 6457",
    icon: <Phone className="w-5 h-5 text-emerald-400" />,
    link: "tel:+601156996457",
    label: "Immediate Support"
  }
];

export function ContactModal({ isOpen, onClose }: ContactModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
      <div className="bg-zinc-950 border border-zinc-800 w-full max-w-lg rounded-3xl shadow-2xl flex flex-col overflow-hidden">
        
        {/* Header */}
        <div className="p-8 border-b border-zinc-800 flex justify-between items-center bg-zinc-900/30">
          <div>
            <h2 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
              <MessageSquare className="text-blue-500" /> Get in Touch
            </h2>
            <p className="text-zinc-500 text-sm mt-1">Have questions or found a bug? Let us know.</p>
          </div>
          <button onClick={onClose} className="text-zinc-400 hover:text-white transition p-2 hover:bg-zinc-800 rounded-full">
            <X size={24} />
          </button>
        </div>

        {/* Content - Vertical list of cards */}
        <div className="p-6 space-y-3">
          {contactMethods.map((method, idx) => (
            <a 
              href={method.link} 
              target="_blank" 
              rel="noopener noreferrer"
              key={idx}
              className="flex items-center justify-between p-4 rounded-2xl border border-zinc-800 bg-zinc-900/40 hover:bg-zinc-800/60 hover:border-zinc-700 transition-all group"
            >
              <div className="flex items-center gap-4">
                <div className="p-3 bg-zinc-950 rounded-xl border border-zinc-800 group-hover:border-zinc-600 transition-colors">
                  {method.icon}
                </div>
                <div>
                  <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold">{method.label}</p>
                  <p className="text-zinc-200 font-medium">{method.value}</p>
                </div>
              </div>
              <ExternalLink size={16} className="text-zinc-600 group-hover:text-zinc-400 transition-colors" />
            </a>
          ))}
        </div>

        {/* Info Box */}
        <div className="px-6 pb-8">
          <div className="p-4 bg-blue-500/5 border border-blue-500/10 rounded-2xl">
            <p className="text-xs text-zinc-400 leading-relaxed text-center italic">
              "Building the future of accessible legal intelligence in Malaysia."
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-zinc-800 text-center bg-zinc-900/20">
          <p className="text-[10px] text-zinc-600 font-medium tracking-widest uppercase">
            LexiBot Support Node • 2026
          </p>
        </div>
      </div>
    </div>
  );
}