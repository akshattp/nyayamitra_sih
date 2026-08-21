'use client';
import React, { useState, useRef, useEffect } from 'react';
import { Bot, Send, Loader2, Shield, RefreshCw, Sparkles } from 'lucide-react';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  citations?: string[];
}

const initialMessages: Message[] = [
  {
    id: 'msg-001',
    role: 'assistant',
    content: 'Namaste! I\'m your NyayaMitra Copilot for **Sharma v. State of Maharashtra**. I have analysed the case documents, identified 4 legal issues, 8 applicable statutes, and 11 precedents.\n\nHow can I assist your legal research today?',
    timestamp: '19:48',
    citations: [],
  },
  {
    id: 'msg-002',
    role: 'user',
    content: 'What is the strongest argument for the defence regarding the eyewitnesses?',
    timestamp: '20:02',
  },
  {
    id: 'msg-003',
    role: 'assistant',
    content: 'The strongest defence argument against the eyewitness testimony rests on three grounds:\n\n**1. Prior Enmity / Interested Witnesses**\nIf any of the three witnesses (Patil, Rao, Nair) have a prior relationship or enmity with the accused, their testimony should be treated with caution per *Dalip Singh v. State of Punjab* AIR 1953 SC 364.\n\n**2. Contradiction in Statements**\nCompare the § 161 CrPC statements recorded during investigation with the court depositions. Any material contradiction weakens credibility under *Bhagwan Singh v. State of MP* (2002) 4 SCC 85.\n\n**3. Visibility Conditions**\nThe alleged offence occurred at 23:45 hrs. Defence should examine lighting conditions at the scene — if visibility was poor, identification at night requires corroboration per *Nathoo Lal v. State of MP* AIR 1966 SC 43.',
    timestamp: '20:02',
    citations: ['AIR 1953 SC 364', '(2002) 4 SCC 85', 'AIR 1966 SC 43'],
  },
];

const suggestedPrompts = [
  'Summarise the strongest prosecution arguments',
  'What are the bail prospects under § 437 CrPC?',
  'Compare this case to Sharad Sarda on circumstantial evidence',
  'Draft a list of cross-examination questions for eyewitnesses',
];

export default function CopilotSidebar() {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (text?: string) => {
    const content = text || input.trim();
    if (!content || isLoading) return;

    const userMsg: Message = {
      id: `msg-${Date.now()}-user`,
      role: 'user',
      content,
      timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    // Backend integration point: POST /api/copilot with { caseId, message, sessionHistory }
    await new Promise((r) => setTimeout(r, 1800));

    const aiMsg: Message = {
      id: `msg-${Date.now()}-ai`,
      role: 'assistant',
      content: `Based on the case documents and research for **Sharma v. State of Maharashtra**, here is my analysis regarding your query:\n\nThe research pipeline has identified relevant precedents and statutes. For a comprehensive answer, I recommend reviewing the Citations tab where NyayaGuard has verified 7 of 11 citations.\n\nWould you like me to focus on a specific aspect of this issue or compare with a particular precedent?`,
      timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false }),
      citations: ['AIR 1984 SC 1622'],
    };

    setMessages((prev) => [...prev, aiMsg]);
    setIsLoading(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const formatContent = (content: string) => {
    return content
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\n\n/g, '<br/><br/>')
      .replace(/\n/g, '<br/>');
  };

  return (
    <div className="h-full flex flex-col" style={{ height: 'calc(100vh - 128px)' }}>
      {/* Header */}
      <div className="px-4 py-3 border-b border-white/5 shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg gradient-bg flex items-center justify-center">
            <Bot size={14} className="text-white" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-semibold text-foreground">NyayaMitra Copilot</span>
              <div className="w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
            </div>
            <div className="flex items-center gap-1 text-2xs text-muted-foreground">
              <Shield size={9} className="text-success" />
              NyayaGuard Active
            </div>
          </div>
          <button
            className="ml-auto text-muted-foreground hover:text-foreground transition-colors p-1"
            title="Clear conversation"
            onClick={() => setMessages([initialMessages[0]])}
            aria-label="Clear conversation"
          >
            <RefreshCw size={13} />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto scrollbar-thin px-3 py-3 space-y-3">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[90%] ${msg.role === 'user' ? 'copilot-message-user' : 'copilot-message-ai'} px-3 py-2.5`}>
              {msg.role === 'assistant' && (
                <div className="flex items-center gap-1.5 mb-1.5">
                  <Sparkles size={11} className="text-primary" />
                  <span className="text-2xs font-semibold text-primary">Copilot</span>
                </div>
              )}
              <div
                className="text-xs text-foreground leading-relaxed"
                dangerouslySetInnerHTML={{ __html: formatContent(msg.content) }}
              />
              {msg.citations && msg.citations.length > 0 && (
                <div className="mt-2 pt-2 border-t border-white/5">
                  <p className="text-2xs text-muted-foreground mb-1 font-semibold">Citations referenced:</p>
                  <div className="flex flex-wrap gap-1">
                    {msg.citations.map((cit) => (
                      <span key={`msg-${msg.id}-cit-${cit}`} className="tag text-2xs">{cit}</span>
                    ))}
                  </div>
                </div>
              )}
              <div className="text-2xs text-muted-foreground mt-1.5 text-right font-mono">{msg.timestamp}</div>
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex justify-start">
            <div className="copilot-message-ai px-3 py-2.5 flex items-center gap-2">
              <Loader2 size={12} className="text-primary animate-spin" />
              <span className="text-xs text-muted-foreground">Researching...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested prompts */}
      {messages.length <= 3 && (
        <div className="px-3 py-2 border-t border-white/5 shrink-0">
          <p className="text-2xs text-muted-foreground mb-2 font-semibold uppercase tracking-wide">Suggested</p>
          <div className="space-y-1">
            {suggestedPrompts.slice(0, 3).map((prompt, i) => (
              <button
                key={`suggest-${i}`}
                onClick={() => handleSend(prompt)}
                className="w-full text-left text-xs text-muted-foreground hover:text-foreground px-2.5 py-1.5 rounded-lg hover:bg-white/5 transition-all truncate"
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input */}
      <div className="px-3 py-3 border-t border-white/5 shrink-0">
        <div
          className="flex items-end gap-2 rounded-xl p-2"
          style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}
        >
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask about this case..."
            rows={2}
            className="flex-1 bg-transparent text-xs text-foreground placeholder-muted-foreground outline-none resize-none scrollbar-thin leading-relaxed"
            style={{ fontFamily: 'var(--font-sans)' }}
            aria-label="Copilot message input"
          />
          <button
            onClick={() => handleSend()}
            disabled={!input.trim() || isLoading}
            className="w-7 h-7 rounded-lg gradient-bg flex items-center justify-center shrink-0 disabled:opacity-40 disabled:cursor-not-allowed transition-all hover:opacity-90 active:scale-95"
            aria-label="Send message"
          >
            <Send size={12} className="text-white" />
          </button>
        </div>
        <p className="text-2xs text-muted-foreground mt-1.5 text-center">
          Press Enter to send · Shift+Enter for new line
        </p>
      </div>
    </div>
  );
}