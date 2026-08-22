'use client';
import React from 'react';
import Link from 'next/link';
import { ChevronLeft, Download, Share2, MoreHorizontal, Bot, Scale, Calendar, User, Building2 } from 'lucide-react';
import NyayaGuardBadge from '@/components/NyayaGuardBadge';

interface CaseWorkspaceHeaderProps {
  copilotOpen: boolean;
  onToggleCopilot: () => void;
}

export default function CaseWorkspaceHeader({ copilotOpen, onToggleCopilot }: CaseWorkspaceHeaderProps) {
  return (
    <header
      className="sticky top-0 z-30 px-6 py-3"
      style={{
        background: 'rgba(6,13,26,0.95)',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
        backdropFilter: 'blur(12px)',
      }}
    >
      {/* Breadcrumb row */}
      <div className="flex items-center gap-2 mb-2">
        <Link
          href="/dashboard"
          className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
        >
          <ChevronLeft size={13} />
          Cases
        </Link>
        <span className="text-muted-foreground text-xs">/</span>
        <span className="text-xs text-foreground font-medium">Sharma v. State of Maharashtra</span>
        <span className="badge badge-cyan ml-1">Under Research</span>
      </div>

      {/* Main header row */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
            style={{ background: 'rgba(37,99,235,0.12)', border: '1px solid rgba(37,99,235,0.2)' }}
          >
            <Scale size={18} className="text-primary" />
          </div>
          <div className="min-w-0">
            <h1 className="text-base font-bold text-foreground truncate">
              Sharma v. State of Maharashtra
            </h1>
            <div className="flex items-center gap-3 mt-0.5 flex-wrap">
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <span className="badge badge-error">Criminal</span>
              </div>
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Building2 size={11} />
                Bombay High Court
              </div>
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <User size={11} />
                Rajesh Sharma
              </div>
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Calendar size={11} />
                Filed: 12/06/2026
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <NyayaGuardBadge status="PARTIALLY_VERIFIED" size="md" />
          <button
            onClick={onToggleCopilot}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-all ${
              copilotOpen
                ? 'bg-primary/15 text-primary border border-primary/25' :'btn-ghost'
            }`}
          >
            <Bot size={14} />
            Copilot
          </button>
          <button className="btn-ghost text-xs py-2 px-3">
            <Download size={13} />
            Export
          </button>
          <button className="btn-ghost text-xs py-2 px-3">
            <Share2 size={13} />
          </button>
          <button className="btn-ghost text-xs py-2 px-2.5">
            <MoreHorizontal size={14} />
          </button>
        </div>
      </div>
    </header>
  );
}