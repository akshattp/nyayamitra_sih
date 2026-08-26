'use client';
import React, { useState, useRef, useEffect } from 'react';
import { Bot, Send, Loader2, Shield, RefreshCw, Sparkles } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  citations?: string[];
}

const suggestedPrompts = [
  'Summarise the strongest prosecution arguments',
  'What are the legal precedents surrounding section 20?',
  'Draft a list of cross-examination questions',
];

export default function CopilotSidebar({ caseData }: { caseData?: any }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (messages.length === 0) {
      const caseName = caseData?.parties?.[0]?.name
        ? `${caseData.parties[0].name} v. ${caseData.parties[1]?.name || 'State'}`
        : 'this case';

      const issueCount = caseData?.issues?.length || 0;
      const statuteCount = caseData?.statutes?.length || 0;
      const precedentCount = (caseData?.citations?.length || 0) + (caseData?.precedents?.length || 0);

      let intro = `Namaste! I'm your NyayaMitra Copilot. I have analysed the case documents for **${caseName}**.`;
      if (issueCount > 0 || statuteCount > 0 || precedentCount > 0) {
        intro = `Namaste! I'm your NyayaMitra Copilot for **${caseName}**. I have analysed the case documents, identified ${issueCount} legal issues, ${statuteCount} applicable statutes, and ${precedentCount} precedents.`;
      }

      setMessages([
        {
          id: 'msg-001',
          role: 'assistant',
          content: `${intro}\n\nHow can I assist your legal research today?`,
          timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false }),
          citations: [],
        }
      ]);
    }
  }, [caseData]);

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

    try {
      const { copilotChat } = await import('@/services/api');
      const history = messages.map((m) => ({ role: m.role as 'user' | 'assistant', content: m.content }));
      const res = await copilotChat({
        case_id: caseData?.id || 'CASE-123',
        session_id: caseData?.research_session_id,
        messages: history,
        question: content,
      });

      const aiMsg: Message = {
        id: `msg-${Date.now()}-ai`,
        role: 'assistant',
        content: res.answer,
        timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false }),
        citations: res.citations || [],
      };
      setMessages((prev) => [...prev, aiMsg]);
    } catch {
      const { toast } = await import('sonner');
      toast.error('Copilot unavailable — backend may be offline.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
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
            onClick={() => setMessages((prev) => prev.length > 0 ? [prev[0]] : [])}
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
              <div className="prose prose-invert prose-xs max-w-none text-foreground leading-relaxed prose-p:my-1 prose-headings:my-2 prose-headings:text-primary">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {msg.content}
                </ReactMarkdown>
              </div>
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
          style={{ background: 'var(--muted)', border: '1px solid var(--border)' }}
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