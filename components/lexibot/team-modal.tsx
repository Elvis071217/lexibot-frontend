"use client";

import React from "react";
import { X, Cpu, Database, Layout, Lightbulb, Github, Linkedin } from "lucide-react";

interface TeamModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const teamMembers = [
  {
    name: "YONG WEN GUAN",
    title: "AI Backend Architect & Team Lead",
    icon: <Cpu className="w-5 h-5 text-blue-400" />,
    role: "Designed the core multi-agent reasoning engine, implemented the Retrieval-Augmented Generation (RAG) pipeline with Cohere Reranker, and engineered the Python/FastAPI backend infrastructure.",
    color: "from-blue-500/20 to-transparent"
  },
  {
    name: "KHAW JIA LE",
    title: "Legal Data Engineer & Analyst",
    icon: <Database className="w-5 h-5 text-emerald-400" />,
    role: "Curated, cleaned, and structured the comprehensive Malaysian legal database, including 800+ Acts of Parliament, landmark Case Laws, and official statutory fee structures for precise AI retrieval.",
    color: "from-emerald-500/20 to-transparent"
  },
  {
    name: "ELVIS HENG ZI YOU",
    title: "Frontend Developer & UI/UX Designer",
    icon: <Layout className="w-5 h-5 text-purple-400" />,
    role: "Architected the seamless Next.js/React web interface, implemented dynamic prompt-routing for 5 functional channels, and engineered the client-side PDF generation for legal documents.",
    color: "from-purple-500/20 to-transparent"
  },
  {
    name: "KHOR YI WEI",
    title: "Product Manager & Legal Strategy",
    icon: <Lightbulb className="w-5 h-5 text-orange-400" />,
    role: "Defined the product scope, ensured compliance with Malaysian legal standards (LPA 1976), crafted the strategic pitch deck, and oversaw the user experience to ensure actionable legal outcomes.",
    color: "from-orange-500/20 to-transparent"
  }
];

export function TeamModal({ isOpen, onClose }: TeamModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
      <div className="bg-zinc-950 border border-zinc-800 w-full max-w-4xl max-h-[90vh] rounded-3xl shadow-2xl flex flex-col overflow-hidden">
        
        {/* Header */}
        <div className="p-8 border-b border-zinc-800 flex justify-between items-center bg-zinc-900/30">
          <div>
            <h2 className="text-3xl font-extrabold text-white tracking-tight">Meet the Team</h2>
            <p className="text-zinc-500 mt-1">The innovators behind the LexiBot Legal Intelligence</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-zinc-800 rounded-full transition-colors text-zinc-400 hover:text-white">
            <X size={28} />
          </button>
        </div>

        {/* Content - 2x2 Grid */}
        <div className="p-8 overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-6 custom-scrollbar">
          {teamMembers.map((member, idx) => (
            <div 
              key={idx} 
              className={`relative group p-6 rounded-2xl border border-zinc-800 bg-zinc-900/40 hover:border-zinc-700 transition-all duration-300 bg-gradient-to-br ${member.color}`}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="p-3 bg-zinc-950 rounded-xl border border-zinc-800 group-hover:border-zinc-600 transition-colors">
                  {member.icon}
                </div>
              </div>
              
              <h3 className="text-xl font-bold text-white mb-1 tracking-tight">{member.name}</h3>
              <p className="text-sm font-semibold text-blue-400/90 mb-4 uppercase tracking-wider">{member.title}</p>
              
              <div className="h-px w-12 bg-zinc-700 mb-4 group-hover:w-full transition-all duration-500" />
              
              <p className="text-sm text-zinc-400 leading-relaxed italic">
                "{member.role}"
              </p>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-zinc-800 text-center bg-zinc-900/20">
          <p className="text-xs text-zinc-600 font-medium tracking-widest uppercase">
            AI Innovation Challenge 2026 • Finalists
          </p>
        </div>
      </div>
    </div>
  );
}