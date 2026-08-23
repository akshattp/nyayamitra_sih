import React from 'react';
import type { PriorityAuditRecord } from '@/types/gov';
import ComplianceChip from '@/components/gov/ComplianceChip';
import { Scale, MapPin, User, Calendar, Clock } from 'lucide-react';

interface CaseHeaderCardProps {
  record: PriorityAuditRecord;
}

export default function CaseHeaderCard({ record }: CaseHeaderCardProps) {
  return (
    <div
      className="rounded-xl overflow-hidden"
      style={{
        background: 'rgba(17,24,39,0.85)',
        border: '1px solid rgba(30,41,59,0.9)',
      }}
    >
      {/* Top bar with case number + status */}
      <div
        className="px-6 py-4 border-b flex flex-wrap items-center gap-3"
        style={{ borderColor: 'rgba(30,41,59,0.7)' }}
      >
        <div
          className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
          style={{
            background: 'rgba(248,113,113,0.08)',
            border: '1px solid rgba(248,113,113,0.15)',
          }}
        >
          <Scale size={18} style={{ color: 'var(--compliance-red)' }} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-0.5">
            <span
              className="font-mono-data"
              style={{ fontSize: '16px', fontWeight: 700, color: 'var(--accent)' }}
            >
              {record.caseNumber}
            </span>
            <ComplianceChip
              status={record.currentStatus}
              daysValue={record.daysRemaining}
              showDays
            />
          </div>
          <p
            className="text-foreground"
            style={{ fontSize: '14px', fontWeight: 600 }}
          >
            {record.caseTitle}
          </p>
        </div>
      </div>

      {/* Metadata grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-0">
        {[
          {
            id: 'meta-court',
            icon: <MapPin size={13} />,
            label: 'Court',
            value: record.court,
          },
          {
            id: 'meta-jurisdiction',
            icon: <MapPin size={13} />,
            label: 'Jurisdiction',
            value: record.jurisdiction,
          },
          {
            id: 'meta-judge',
            icon: <User size={13} />,
            label: 'Presiding Judge',
            value: record.judge,
          },
          {
            id: 'meta-deadline',
            icon: <Clock size={13} />,
            label: 'Deadline Type',
            value: record.deadlineType,
          },
          {
            id: 'meta-filing',
            icon: <Calendar size={13} />,
            label: 'Date of Filing',
            value: record.filingDate,
          },
          {
            id: 'meta-deadlinedate',
            icon: <Calendar size={13} />,
            label: 'Statutory Deadline',
            value: record.deadlineDate,
          },
          {
            id: 'meta-today',
            icon: <Calendar size={13} />,
            label: 'Today',
            value: record.todayDate,
          },
          {
            id: 'meta-days',
            icon: <Clock size={13} />,
            label: 'Days Overdue',
            value: `${Math.abs(record.daysRemaining)} days`,
          },
        ].map((meta, i) => (
          <div
            key={meta.id}
            className="px-5 py-4"
            style={{
              borderRight: (i + 1) % 4 !== 0 ? '1px solid rgba(30,41,59,0.6)' : 'none',
              borderBottom: i < 4 ? '1px solid rgba(30,41,59,0.6)' : 'none',
            }}
          >
            <div
              className="flex items-center gap-1.5 text-muted-foreground mb-1"
              style={{ fontSize: '11px', fontWeight: 500, letterSpacing: '0.04em', textTransform: 'uppercase' }}
            >
              {meta.icon}
              {meta.label}
            </div>
            <p
              className="text-foreground"
              style={{
                fontSize: '13px',
                fontWeight: 600,
                fontFamily: meta.id.includes('date') || meta.id.includes('filing') || meta.id.includes('today') || meta.id.includes('days')
                  ? 'var(--font-mono)' :'var(--font-sans)',
                color: meta.id === 'meta-days' ? 'var(--compliance-red)' : undefined,
              }}
            >
              {meta.value}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}