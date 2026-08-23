import React from 'react';
import type { DeadlineType } from '@/types/gov';
import { BookOpen, Calculator, AlertTriangle } from 'lucide-react';

interface TriggeringRule {
  provision: string;
  provisionFull: string;
  computationFormula: string;
  statutoryLimitDays: number;
  computedDeadline: string;
  filingDate: string;
}

interface TriggeringRuleCardProps {
  rule: TriggeringRule;
  deadlineType: DeadlineType;
}

export default function TriggeringRuleCard({ rule, deadlineType }: TriggeringRuleCardProps) {
  return (
    <div
      className="rounded-xl overflow-hidden"
      style={{
        background: 'rgba(17,24,39,0.85)',
        border: '1px solid rgba(251,191,36,0.15)',
      }}
    >
      {/* Header */}
      <div
        className="px-5 py-4 border-b flex items-center gap-3"
        style={{ borderColor: 'rgba(251,191,36,0.12)' }}
      >
        <div
          className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
          style={{
            background: 'rgba(251,191,36,0.08)',
            border: '1px solid rgba(251,191,36,0.15)',
          }}
        >
          <BookOpen size={16} style={{ color: 'var(--compliance-amber)' }} />
        </div>
        <div>
          <h3
            className="text-foreground"
            style={{ fontSize: '14px', fontWeight: 600 }}
          >
            Triggering Rule
          </h3>
          <p className="text-muted-foreground" style={{ fontSize: '11px', marginTop: '1px' }}>
            Statutory provision that flagged this case
          </p>
        </div>
      </div>

      <div className="p-5 space-y-4">
        {/* Provision badge */}
        <div>
          <p
            className="text-muted-foreground mb-2"
            style={{ fontSize: '11px', fontWeight: 500, letterSpacing: '0.05em', textTransform: 'uppercase' }}
          >
            Statutory Provision
          </p>
          <div
            className="inline-flex items-center gap-2 rounded-lg px-3 py-2"
            style={{
              background: 'rgba(251,191,36,0.06)',
              border: '1px solid rgba(251,191,36,0.18)',
            }}
          >
            <span
              className="font-mono-data"
              style={{ fontSize: '13px', fontWeight: 700, color: 'var(--compliance-amber)' }}
            >
              {rule.provision}
            </span>
          </div>
          <p
            className="text-muted-foreground mt-2 leading-relaxed"
            style={{ fontSize: '12px', lineHeight: '1.6' }}
          >
            {rule.provisionFull}
          </p>
        </div>

        {/* Divider */}
        <div style={{ height: '1px', background: 'rgba(30,41,59,0.6)' }} />

        {/* Deadline computation */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <Calculator size={13} style={{ color: 'var(--accent)' }} />
            <p
              className="text-muted-foreground"
              style={{ fontSize: '11px', fontWeight: 500, letterSpacing: '0.05em', textTransform: 'uppercase' }}
            >
              Deadline Computation
            </p>
          </div>

          <div
            className="rounded-lg p-3 font-mono-data"
            style={{
              background: 'rgba(15,23,42,0.7)',
              border: '1px solid rgba(30,41,59,0.8)',
              fontSize: '12px',
              color: '#94A3B8',
              lineHeight: '1.7',
            }}
          >
            <div className="flex items-baseline gap-2 mb-1">
              <span style={{ color: '#64748B', minWidth: '120px' }}>Formula:</span>
              <span style={{ color: '#CBD5E1' }}>{rule.computationFormula}</span>
            </div>
            <div className="flex items-baseline gap-2 mb-1">
              <span style={{ color: '#64748B', minWidth: '120px' }}>Filing Date:</span>
              <span style={{ color: 'var(--accent)' }}>{rule.filingDate}</span>
            </div>
            <div className="flex items-baseline gap-2 mb-1">
              <span style={{ color: '#64748B', minWidth: '120px' }}>Limit (days):</span>
              <span style={{ color: 'var(--compliance-amber)' }}>{rule.statutoryLimitDays} days</span>
            </div>
            <div
              className="flex items-baseline gap-2 pt-2 mt-2"
              style={{ borderTop: '1px solid rgba(30,41,59,0.6)' }}
            >
              <span style={{ color: '#64748B', minWidth: '120px' }}>Computed Deadline:</span>
              <span style={{ color: 'var(--compliance-red)', fontWeight: 700 }}>
                {rule.computedDeadline}
              </span>
            </div>
          </div>
        </div>

        {/* Deadline type tag */}
        <div
          className="flex items-center gap-2 rounded-lg px-3 py-2.5"
          style={{
            background: 'rgba(248,113,113,0.05)',
            border: '1px solid rgba(248,113,113,0.12)',
          }}
        >
          <AlertTriangle size={13} style={{ color: 'var(--compliance-red)', flexShrink: 0 }} />
          <p style={{ fontSize: '12px', color: '#94A3B8' }}>
            Deadline type <strong style={{ color: 'var(--compliance-red)' }}>{deadlineType}</strong> is
            in <strong style={{ color: 'var(--compliance-red)' }}>BREACHED</strong> state as of today.
            This flag was generated automatically by the NyayaMitra Compliance Engine — no manual input.
          </p>
        </div>
      </div>
    </div>
  );
}