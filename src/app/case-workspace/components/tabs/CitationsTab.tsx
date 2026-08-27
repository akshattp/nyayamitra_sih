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

const citations: Citation[] = [
  {
    id: 'cit-001',
    citation: 'AIR 1984 SC 1622',
    caseName: 'Sharad Birdhichand Sarda v. State of Maharashtra',
    usedFor: 'Standard for conviction based on circumstantial evidence',
    stages: { formatValid: true, sourceFound: true, yearMatches: true, claimSupported: true },
    status: 'VERIFIED',
    verifiedAt: '16/08/2026 18:42',
    notes: 'All 4 stages passed. Citation confirmed in Supreme Court records.',
  },
  {
    id: 'cit-002',
    citation: 'AIR 1945 PC 118',
    caseName: 'Mahbub Shah v. King Emperor',
    usedFor: 'Common intention under IPC § 34 — prior meeting of minds',
    stages: { formatValid: true, sourceFound: true, yearMatches: true, claimSupported: true },
    status: 'VERIFIED',
    verifiedAt: '16/08/2026 18:42',
    notes: 'Privy Council decision — confirmed in authoritative legal databases.',
  },
  {
    id: 'cit-003',
    citation: '(2005) 3 SCC 114',
    caseName: 'State of UP v. Satish',
    usedFor: 'Single credible eyewitness sufficient for conviction',
    stages: { formatValid: true, sourceFound: true, yearMatches: true, claimSupported: true },
    status: 'VERIFIED',
    verifiedAt: '16/08/2026 18:43',
    notes: 'SCC citation verified. Principle accurately stated.',
  },
  {
    id: 'cit-004',
    citation: 'AIR 1955 SC 216',
    caseName: 'Pandurang v. State of Hyderabad',
    usedFor: 'Presence with common intention sufficient for § 34 liability',
    stages: { formatValid: true, sourceFound: true, yearMatches: true, claimSupported: false },
    status: 'PARTIALLY_VERIFIED',
    verifiedAt: '16/08/2026 18:43',
    notes: 'Stage 4 failed: The specific claim about passive presence being sufficient is a contested interpretation — the actual holding is narrower.',
  },
  {
    id: 'cit-005',
    citation: 'AIR 1963 SC 1113',
    caseName: 'Pyare Lal Bhargava v. State of Rajasthan',
    usedFor: 'Voluntariness requirement for § 164 confession',
    stages: { formatValid: true, sourceFound: true, yearMatches: true, claimSupported: true },
    status: 'VERIFIED',
    verifiedAt: '16/08/2026 18:44',
    notes: 'Confirmed in Supreme Court records.',
  },
  {
    id: 'cit-006',
    citation: '(2021) 4 SCC 429',
    caseName: 'Sonu @ Sunil v. State of Madhya Pradesh',
    usedFor: 'Minor discrepancies in eyewitness testimony do not discredit witness',
    stages: { formatValid: true, sourceFound: true, yearMatches: true, claimSupported: true },
    status: 'VERIFIED',
    verifiedAt: '16/08/2026 18:44',
    notes: 'Recent SC decision — accurately cited.',
  },
  {
    id: 'cit-007',
    citation: 'AIR 1952 SC 54',
    caseName: 'Hanumant v. State of Madhya Pradesh',
    usedFor: 'Circumstantial evidence — complete chain required',
    stages: { formatValid: true, sourceFound: true, yearMatches: true, claimSupported: true },
    status: 'VERIFIED',
    verifiedAt: '16/08/2026 18:45',
    notes: 'Foundational precedent — well established.',
  },
  {
    id: 'cit-008',
    citation: '(2009) 6 SCC 498',
    caseName: 'Arjun Marik v. State of Bihar',
    usedFor: 'Alibi defence must create reasonable doubt',
    stages: { formatValid: true, sourceFound: true, yearMatches: false, claimSupported: null },
    status: 'PARTIALLY_VERIFIED',
    verifiedAt: '16/08/2026 18:45',
    notes: 'Stage 3 failed: Citation year in document shows 2009 but this case was decided in 2007. Volume reference also appears inconsistent.',
  },
  {
    id: 'cit-009',
    citation: 'AIR 1973 SC 2773',
    caseName: 'Ram Narain v. State of UP',
    usedFor: 'Expert opinion is advisory — court not bound',
    stages: { formatValid: true, sourceFound: false, yearMatches: null, claimSupported: null },
    status: 'UNVERIFIED',
    verifiedAt: null,
    notes: 'Stage 2 failed: Citation not found in knowledge base. AIR reference may be incorrect — recommend manual verification.',
  },
  {
    id: 'cit-010',
    citation: '(2014) 2 SCC 1',
    caseName: 'Bachan Singh v. State of Punjab',
    usedFor: 'Rarest of rare test for death penalty',
    stages: { formatValid: true, sourceFound: true, yearMatches: false, claimSupported: null },
    status: 'PARTIALLY_VERIFIED',
    verifiedAt: '16/08/2026 18:46',
    notes: 'Stage 3 failed: Bachan Singh was decided in 1980, not 2014. The 2014 SCC volume reference appears to be a reprint citation — original citation should be AIR 1980 SC 898.',
  },
  {
    id: 'cit-011',
    citation: 'AIR 1961 SC 605',
    caseName: 'K.M. Nanavati v. State of Maharashtra',
    usedFor: 'Grave and sudden provocation as exception to murder',
    stages: { formatValid: false, sourceFound: null, yearMatches: null, claimSupported: null },
    status: 'UNVERIFIED',
    verifiedAt: null,
    notes: 'Stage 1 failed: Citation format inconsistency detected — AIR volume 1961 does not match page 605 for this case in indexed records.',
  },
];

const stageLabels = ['Format Valid', 'Source in KB', 'Year Matches', 'Claim Supported'];

function StageIndicator({ value }: { value: boolean | null }) {
  if (value === true) return <CheckCircle2 size={14} className="text-success" />;
  if (value === false) return <XCircle size={14} className="text-error" />;
  return <Clock size={14} className="text-muted-foreground opacity-40" />;
}

export default function CitationsTab() {
  const [filter, setFilter] = useState<'all' | 'VERIFIED' | 'PARTIALLY_VERIFIED' | 'UNVERIFIED'>('all');
  const [expandedId, setExpandedId] = useState<string | null>('cit-004');

  const filtered = citations.filter((c) => {
    if (filter === 'all') return true;
    return c.status === filter;
  });

  const counts = {
    VERIFIED: citations.filter((c) => c.status === 'VERIFIED').length,
    PARTIALLY_VERIFIED: citations.filter((c) => c.status === 'PARTIALLY_VERIFIED').length,
    UNVERIFIED: citations.filter((c) => c.status === 'UNVERIFIED').length,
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
            className={`glass-card p-4 text-left transition-all hover-glow ${
              filter === stat.key ? 'ring-1 ring-primary/40' : ''
            }`}
          >
            <div className={`text-2xl font-bold tabular-nums mb-1 ${
              stat.color === 'success' ? 'text-success' :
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
      <div className="space-y-2">
        {filtered.map((cit) => {
          const isExpanded = expandedId === cit.id;
          const stageValues = [
            cit.stages.formatValid,
            cit.stages.sourceFound,
            cit.stages.yearMatches,
            cit.stages.claimSupported,
          ];

          return (
            <div
              key={cit.id}
              className="glass-card overflow-hidden hover-glow"
            >
              {/* Header row */}
              <button
                className="w-full flex items-start gap-4 p-4 text-left"
                onClick={() => setExpandedId(isExpanded ? null : cit.id)}
                aria-expanded={isExpanded}
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <span className="font-mono text-xs font-bold text-primary">{cit.citation}</span>
                    <NyayaGuardBadge status={cit.status} size="sm" />
                  </div>
                  <p className="text-sm font-medium text-foreground truncate">{cit.caseName}</p>
                  <p className="text-xs text-muted-foreground mt-0.5 truncate">{cit.usedFor}</p>
                </div>

                {/* Stage indicators */}
                <div className="flex items-center gap-2 shrink-0">
                  <div className="flex items-center gap-1">
                    {stageValues.map((val, i) => (
                      <StageIndicator key={`cit-${cit.id}-stage-${i}`} value={val} />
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
                          key={`cit-detail-${cit.id}-stage-${i}`}
                          className="rounded-lg p-3 flex items-center gap-2"
                          style={{
                            background: val === true
                              ? 'rgba(74,222,128,0.06)'
                              : val === false
                              ? 'rgba(248,113,113,0.06)'
                              : 'rgba(255,255,255,0.02)',
                            border: `1px solid ${
                              val === true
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
                      background: cit.status === 'VERIFIED' ?'rgba(74,222,128,0.04)'
                        : cit.status === 'UNVERIFIED' ?'rgba(248,113,113,0.04)' :'rgba(245,158,11,0.04)',
                      border: `1px solid ${
                        cit.status === 'VERIFIED' ?'rgba(74,222,128,0.1)'
                          : cit.status === 'UNVERIFIED' ?'rgba(248,113,113,0.1)' :'rgba(245,158,11,0.1)'
                      }`,
                    }}
                  >
                    <div className="flex items-start gap-2">
                      <AlertCircle size={13} className={
                        cit.status === 'VERIFIED' ? 'text-success mt-0.5' :
                        cit.status === 'UNVERIFIED' ? 'text-error mt-0.5' : 'text-warning mt-0.5'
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
    </div>
  );
}