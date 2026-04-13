"use client";

import React from "react";
import { X, ShieldAlert } from "lucide-react";

interface TermsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function TermsOfServiceModal({ isOpen, onClose }: TermsModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="bg-zinc-900 border border-zinc-800 w-full max-w-3xl max-h-[85vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        
        {/* Header - 固定在顶部 */}
        <div className="p-6 border-b border-zinc-800 flex justify-between items-center bg-zinc-950/50">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-500/10 rounded-lg">
              <ShieldAlert className="w-5 h-5 text-blue-400" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white tracking-tight">Terms of Service</h2>
              <p className="text-[10px] text-zinc-500 uppercase tracking-widest">Last Updated: April 13, 2026</p>
            </div>
          </div>
          <button 
            onClick={onClose} 
            className="text-zinc-400 hover:text-white transition p-2 hover:bg-zinc-800 rounded-full"
          >
            <X size={20} />
          </button>
        </div>

        {/* Scrollable Content - 文本主体内容 */}
        <div className="p-8 md:p-10 overflow-y-auto space-y-8 text-zinc-300 text-sm leading-relaxed custom-scrollbar">
          
          <section className="space-y-4">
            <p>Welcome to <strong>MyLegal</strong>. These Terms of Service ("Terms") govern your access to and use of the MyLegal website, application, and AI-powered legal assistance services (collectively, the "Service"). By accessing or using the Service, you agree to be bound by these Terms.</p>
            <p className="p-3 bg-zinc-800/30 border-l-2 border-zinc-600 italic">If you do not agree to these Terms, please do not use the Service.</p>
          </section>

          {/* 1. NATURE OF THE SERVICE */}
          <section className="space-y-4">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <span className="text-zinc-500">1.</span> NATURE OF THE SERVICE (IMPORTANT DISCLAIMER)
            </h3>
            
            <div className="space-y-3">
              <h4 className="font-semibold text-zinc-100">1.1 No Legal Advice or Attorney-Client Relationship</h4>
              <p>MyLegal is an advanced Artificial Intelligence (AI) platform designed to democratize legal literacy by providing educational information, automated document drafting, and statutory calculations based on Malaysian laws, including but not limited to Acts of Parliament, Case Law, and official guidelines.</p>
              <div className="p-4 bg-red-500/5 border border-red-500/20 rounded-xl text-zinc-200">
                <strong>MYLEGAL IS NOT A LAW FIRM</strong>, AND ITS CREATORS ARE NOT ACTING AS YOUR ATTORNEYS. The Service does not provide formal legal advice, legal opinions, or legal representation. The use of MyLegal does not create an attorney-client relationship.
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="font-semibold text-zinc-100">1.2 AI Limitations and Hallucinations</h4>
              <p>While our system utilizes a sophisticated Retrieval-Augmented Generation (RAG) architecture, AI models can still make errors or produce "hallucinations". You are strictly advised to consult a qualified legal professional before making any decisions.</p>
            </div>
          </section>

          {/* 2. USE OF THE SERVICE */}
          <section className="space-y-4">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <span className="text-zinc-500">2.</span> USE OF THE SERVICE
            </h3>
            <p><strong>2.1 Eligibility:</strong> You must be at least 18 years old to use the Service.</p>
            <p><strong>2.2 Permitted Use:</strong> Granted a non-exclusive license for personal, educational, or internal business purposes.</p>
            <div className="space-y-2">
              <p><strong>2.3 Prohibited Conduct:</strong> You agree not to use the Service to:</p>
              <ul className="list-disc ml-6 space-y-1 text-zinc-400">
                <li>Engage in the unauthorized practice of law.</li>
                <li>Generate documents intended to harass or defraud third parties.</li>
                <li>Overload or disrupt the backend infrastructure (FastAPI/Hugging Face).</li>
                <li>Input highly sensitive PII like full NRIC numbers without redaction.</li>
              </ul>
            </div>
          </section>

          {/* 3. USER CONTENT */}
          <section className="space-y-4">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <span className="text-zinc-500">3.</span> USER CONTENT AND DOCUMENT GENERATION
            </h3>
            <p><strong>3.1 Your Inputs:</strong> You retain all rights to your inputs. You grant MyLegal a temporary license to process data through AI models (Google Gemini and DeepSeek) solely to generate output.</p>
            <p><strong>3.2 AI-Generated Outputs:</strong> Documents generated are based on standard templates. You are solely responsible for reviewing factual accuracy and legal suitability before sending.</p>
          </section>

          {/* 4. DATA PRIVACY */}
          <section className="space-y-4">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <span className="text-zinc-500">4.</span> DATA PRIVACY AND SECURITY
            </h3>
            <ul className="list-disc ml-6 space-y-2 text-zinc-400">
              <li><strong>No Permanent Storage:</strong> Uploaded contracts are processed in memory and not stored after the session concludes.</li>
              <li><strong>Chat History:</strong> Logs may be stored temporarily via LocalStorage or secure database to maintain continuity, but not used for model training.</li>
            </ul>
          </section>

          {/* 5. INTELLECTUAL PROPERTY */}
          <section className="space-y-4">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <span className="text-zinc-500">5.</span> INTELLECTUAL PROPERTY
            </h3>
            <p>The MyLegal platform, RAG architecture, custom system prompts, UI design, and underlying codebase are the intellectual property of the MyLegal development team.</p>
          </section>

          {/* 6. LIMITATION OF LIABILITY */}
          <section className="space-y-4 text-zinc-400 italic text-xs">
             <h3 className="text-lg font-bold text-white not-italic tracking-tight">6. LIMITATION OF LIABILITY</h3>
             <p>6.1 "AS IS" Basis: The Service is provided without warranties of any kind.</p>
             <p>6.2 Limitation of Liability: MyLegal and its developers shall not be liable for losses resulting from reliance on AI-generated information, missed deadlines, or dismissed court claims.</p>
          </section>

          {/* 7 & 8. MODS AND GOVERNING LAW */}
          <section className="space-y-4 pb-10">
            <h3 className="text-lg font-bold text-white">7. MODIFICATIONS</h3>
            <p>We reserve the right to modify or discontinue the Service at any time, especially given the experimental nature of this Hackathon project.</p>
            <h3 className="text-lg font-bold text-white">8. GOVERNING LAW</h3>
            <p>These Terms shall be governed by and construed in accordance with the laws of <strong>Malaysia</strong>.</p>
          </section>

        </div>

        {/* Footer - 固定在底部 */}
        <div className="p-4 border-t border-zinc-800 text-center bg-zinc-950/50">
          <p className="text-[10px] text-zinc-500 font-medium">© 2026 MYLEGAL AI INNOVATION TEAM • KUALA LUMPUR, MALAYSIA</p>
        </div>
      </div>
    </div>
  );
}