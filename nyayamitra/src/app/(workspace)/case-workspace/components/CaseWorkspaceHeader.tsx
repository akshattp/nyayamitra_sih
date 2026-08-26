'use client';
import React from 'react';
import Link from 'next/link';
import { ChevronLeft, Download, Share2, MoreHorizontal, Bot, Scale, Calendar, User, Building2, Loader2 } from 'lucide-react';
import NyayaGuardBadge from '@/components/NyayaGuardBadge';

interface CaseWorkspaceHeaderProps {
  copilotOpen: boolean;
  onToggleCopilot: () => void;
  caseData?: any;
  onStartResearch?: () => void;
  isResearching?: boolean;
}

export default function CaseWorkspaceHeader({ copilotOpen, onToggleCopilot, caseData, onStartResearch, isResearching }: CaseWorkspaceHeaderProps) {
  return (
    <header
      className="sticky top-0 z-30 px-6 py-3 bg-background/95 backdrop-blur-md border-b border-border"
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
        <span className="text-xs text-foreground font-medium">{caseData?.title || caseData?.extracted_facts?.[0] || 'Unknown Case'}</span>
        <span className={`badge ml-1 ${caseData?.status === 'completed' ? 'badge-success' : 'badge-cyan'}`}>
          {caseData?.status === 'completed' ? 'Research Complete' : caseData?.status === 'started' ? 'Under Research' : 'Ready For Research'}
        </span>
      </div>

      {/* Main header row */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
            style={{ background: 'var(--primary-light)', border: '1px solid var(--border)' }}
          >
            <Scale size={18} className="text-primary" />
          </div>
          <div className="min-w-0">
            <h1 className="text-base font-bold text-foreground truncate">
              {caseData?.title || 'Extracted Case Document'}
            </h1>
            <div className="flex items-center gap-3 mt-0.5 flex-wrap">
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <span className={`badge ${caseData?.case_type === 'Criminal' ? 'badge-error' : 'badge-slate'}`}>{caseData?.case_type || 'Unknown Type'}</span>
              </div>
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Building2 size={11} />
                {caseData?.court || 'Not available'}
              </div>
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <User size={11} />
                {caseData?.parties?.[0]?.name || 'Not available'}
              </div>
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Calendar size={11} />
                Filed: {caseData?.important_dates?.filing_date || 'Not available'}
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={onStartResearch}
            disabled={isResearching || caseData?.status === 'started'}
            className="btn-primary text-xs py-2 px-4 gap-2 transition-transform active:scale-95 disabled:opacity-50"
          >
            {isResearching || caseData?.status === 'started' ? (
              <><Loader2 size={13} className="animate-spin" /> Processing...</>
            ) : caseData?.status === 'completed' ? (
              <>Re-run Research</>
            ) : (
              <>Start Research</>
            )}
          </button>

          <NyayaGuardBadge status="PARTIALLY_VERIFIED" size="md" />
          <button
            onClick={onToggleCopilot}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-all ${copilotOpen
              ? 'bg-primary/15 text-primary border border-primary/25' : 'btn-ghost'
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