'use client';
import React, { useState } from 'react';
import { CheckCircle2, XCircle, AlertCircle, Clock, RefreshCw } from 'lucide-react';
import NyayaGuardBadge, { VerificationStatus } from '@/components/NyayaGuardBadge';

interface Citation {
  id: string;
  citation: string;
  caseName: string;
  usedFor: string;
  stages: {
    formatValid: boolean;
    sourceFound: boolean;
    yearMatches: boolean | null;
    claimSupported: boolean | null;
  };
  status: VerificationStatus;
  verifiedAt: string | null;
  notes: string;
}

const stageLabels = ['Format Valid', 'Source in KB', 'Year Matches', 'Claim Supported'];

function StageIndicator({ value }: { value: boolean | null }) {
  if (value === true) return <CheckCircle2 size={14} className="text-success" />;
  if (value === false) return <XCircle size={14} className="text-error" />;
  return <Clock size={14} className="text-muted-foreground opacity-40" />;
}

export default function CitationsTab({ caseData }: { caseData?: any }) {
  const citations = caseData?.citations || [];
  const [filter, setFilter] = useState<'all' | 'VERIFIED' | 'PARTIALLY_VERIFIED' | 'UNVERIFIED'>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filtered = citations.filter((c: any) => {
    if (filter === 'all') return true;
    return c.verification_status === filter;
  });

  const counts = {
    VERIFIED: citations.filter((c: any) => c.verification_status === 'VERIFIED').length,
    PARTIALLY_VERIFIED: citations.filter((c: any) => c.verification_status === 'PARTIALLY_VERIFIED').length,
    UNVERIFIED: citations.filter((c: any) => c.verification_status === 'UNVERIFIED').length,
  };

  return (
    <div className="max-w-screen-xl space-y-4">
      {/* Summary bar */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { key: 'VERIFIED', label: 'Fully Verified', count: counts.VERIFIED, color: 'success' },
          { key: 'PARTIALLY_VERIFIED', label: 'Partially Verified', count: counts.PARTIALLY_VERIFIED, color: 'warning' },
          { key: 'UNVERIFIED', label: 'Unverified', count: counts.UNVERIFIED, color: 'error' },
        ].map((stat) => (
          <button
            key={`cit-stat-${stat.key}`}
            onClick={() => setFilter(filter === stat.key ? 'all' : stat.key as typeof filter)}
            className={`glass-card p-4 text-left transition-all hover-glow ${filter === stat.key ? 'ring-1 ring-primary/40' : ''
              }`}
          >
            <div className={`text-2xl font-bold tabular-nums mb-1 ${stat.color === 'success' ? 'text-success' :
              stat.color === 'warning' ? 'text-warning' : 'text-error'
              }`}>{stat.count}</div>
            <div className="text-xs text-muted-foreground">{stat.label}</div>
          </button>
        ))}
      </div>

      {/* Filter + header */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          Showing {filtered.length} of {citations.length} citations
        </p>
        <div className="flex items-center gap-2">
          <button className="btn-ghost text-xs py-1.5 px-3">
            <RefreshCw size={12} />
            Re-verify All
          </button>
        </div>
      </div>

      {/* Citation cards */}
      {citations.length === 0 ? (
        <div className="text-sm text-muted-foreground p-6 glass-card">No citations extracted yet. Please run Phase 2 research.</div>
      ) : (
        <div className="space-y-2">
          {filtered.map((cit: any, index: number) => {
            const citId = cit.citation_id || `cit-${index}`;
            const isExpanded = expandedId === citId;
            const stageValues = [
              cit.format_valid,
              cit.source_found,
              cit.year_matches,
              cit.claim_supported,
            ];

            return (
              <div
                key={citId}
                className="glass-card overflow-hidden hover-glow"
              >
                {/* Header row */}
                <button
                  className="w-full flex items-start gap-4 p-4 text-left"
                  onClick={() => setExpandedId(isExpanded ? null : citId)}
                  aria-expanded={isExpanded}
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <span className="font-mono text-xs font-bold text-primary">{cit.citation || 'N/A'}</span>
                      <NyayaGuardBadge status={cit.status || cit.verification_status} size="sm" />
                    </div>
                    <p className="text-sm font-medium text-foreground truncate">{cit.case_name || cit.matched_case_name || 'Unknown Case Name'}</p>
                    <p className="text-xs text-muted-foreground mt-0.5 truncate">{cit.rejection_reason || cit.text_reference || 'Awaiting full verification notes.'}</p>
                  </div>

                  {/* Stage indicators */}
                  <div className="flex items-center gap-2 shrink-0">
                    <div className="flex items-center gap-1">
                      {stageValues.map((val, i) => (
                        <StageIndicator key={`cit-${citId}-stage-${i}`} value={val} />
                      ))}
                    </div>
                    <div
                      className={`transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`}
                    >
                      <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                        <path d="M2 4l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-muted-foreground" />
                      </svg>
                    </div>
                  </div>
                </button>

                {/* Expanded detail */}
                {isExpanded && (
                  <div className="px-4 pb-4 border-t border-white/5 pt-4 animate-fade-in">
                    {/* 4-stage breakdown */}
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 mb-4">
                      {stageLabels.map((label, i) => {
                        const val = stageValues[i];
                        return (
                          <div
                            key={`cit-detail-${citId}-stage-${i}`}
                            className="rounded-lg p-3 flex items-center gap-2"
                            style={{
                              background: val === true
                                ? 'rgba(74,222,128,0.06)'
                                : val === false
                                  ? 'rgba(248,113,113,0.06)'
                                  : 'rgba(255,255,255,0.02)',
                              border: `1px solid ${val === true
                                ? 'rgba(74,222,128,0.15)'
                                : val === false
                                  ? 'rgba(248,113,113,0.15)'
                                  : 'rgba(255,255,255,0.05)'
                                }`,
                            }}
                          >
                            <StageIndicator value={val} />
                            <div>
                              <div className="text-2xs font-bold text-muted-foreground uppercase tracking-wide">
                                Stage {i + 1}
                              </div>
                              <div className="text-xs font-medium text-foreground">{label}</div>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Notes */}
                    <div
                      className="rounded-lg p-3"
                      style={{
                        background: cit.verification_status === 'VERIFIED' ? 'rgba(74,222,128,0.04)'
                          : cit.verification_status === 'UNVERIFIED' ? 'rgba(248,113,113,0.04)' : 'rgba(245,158,11,0.04)',
                        border: `1px solid ${cit.verification_status === 'VERIFIED' ? 'rgba(74,222,128,0.1)'
                          : cit.verification_status === 'UNVERIFIED' ? 'rgba(248,113,113,0.1)' : 'rgba(245,158,11,0.1)'
                          }`,
                      }}
                    >
                      <div className="flex items-start gap-2">
                        <AlertCircle size={13} className={
                          cit.verification_status === 'VERIFIED' ? 'text-success mt-0.5' :
                            cit.verification_status === 'UNVERIFIED' ? 'text-error mt-0.5' : 'text-warning mt-0.5'
                        } />
                        <div>
                          <p className="text-xs font-semibold text-foreground mb-0.5">NyayaGuard Notes</p>
                          <p className="text-xs text-muted-foreground leading-relaxed">{cit.notes}</p>
                          {cit.verifiedAt && (
                            <p className="text-2xs text-muted-foreground mt-1.5 font-mono">
                              Verified: {cit.verifiedAt}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}