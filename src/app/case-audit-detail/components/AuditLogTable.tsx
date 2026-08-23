'use client';

import React, { useState } from 'react';
import type { AuditLogEntry } from '@/types/gov';
import ComplianceChip from '@/components/gov/ComplianceChip';
import { Lock, Download, Info, ChevronDown, ChevronUp } from 'lucide-react';
import { toast } from 'sonner';

interface AuditLogTableProps {
  entries: AuditLogEntry[];
  caseNumber: string;
}

export default function AuditLogTable({ entries, caseNumber }: AuditLogTableProps) {
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  const toggleExpand = (id: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleExport = () => {
    // BACKEND INTEGRATION POINT: POST /api/gov/reports/generate with caseId
    toast.success(`Audit log for ${caseNumber} queued for export`, {
      description: 'PDF will be available in Reports & Settings within 30 seconds.',
    });
  };

  return (
    <div
      className="rounded-xl overflow-hidden"
      style={{
        background: 'rgba(17,24,39,0.85)',
        border: '1px solid rgba(30,41,59,0.9)',
      }}
    >
      {/* Header */}
      <div
        className="px-5 py-4 border-b flex items-center justify-between"
        style={{ borderColor: 'rgba(30,41,59,0.7)' }}
      >
        <div className="flex items-center gap-3">
          <div
            className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
            style={{
              background: 'rgba(30,41,59,0.8)',
              border: '1px solid rgba(30,41,59,0.9)',
            }}
          >
            <Lock size={15} className="text-muted-foreground" />
          </div>
          <div>
            <h3
              className="text-foreground"
              style={{ fontSize: '14px', fontWeight: 600 }}
            >
              System Audit Log
            </h3>
            <p className="text-muted-foreground" style={{ fontSize: '11px', marginTop: '1px' }}>
              {entries.length} entries · Immutable system record · Not editable
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {/* Immutable notice */}
          <div
            className="flex items-center gap-1.5 rounded-full px-3 py-1.5"
            style={{
              background: 'rgba(30,41,59,0.6)',
              border: '1px solid rgba(30,41,59,0.9)',
              fontSize: '11px',
              color: '#64748B',
            }}
          >
            <Lock size={10} />
            Read-only · System-generated
          </div>
          <button
            onClick={handleExport}
            className="btn-ghost"
            style={{ fontSize: '12px', padding: '6px 12px' }}
            aria-label="Export audit log as PDF"
          >
            <Download size={13} />
            Export PDF
          </button>
        </div>
      </div>

      {/* Immutable notice banner */}
      <div
        className="px-5 py-2.5 flex items-center gap-2 border-b"
        style={{
          borderColor: 'rgba(30,41,59,0.5)',
          background: 'rgba(15,23,42,0.5)',
        }}
      >
        <Info size={12} style={{ color: '#64748B', flexShrink: 0 }} />
        <p style={{ fontSize: '11px', color: '#475569' }}>
          All timestamps are in IST (UTC+5:30). Audit entries are written by NyayaMitra Compliance Engine only.
          No judicial officer or registrar can modify these records. This log is admissible as a system-generated compliance record.
        </p>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full gov-dense" aria-label="System audit log">
          <thead>
            <tr>
              <th style={{ width: '32px' }} />
              <th>Timestamp (IST)</th>
              <th>Rule Applied</th>
              <th>Outcome</th>
              <th>Days Value</th>
              <th>System Actor</th>
              <th>Notes</th>
            </tr>
          </thead>
          <tbody>
            {entries.map((entry, idx) => {
              const isExpanded = expanded.has(entry.id);
              const isFirst = idx === 0;
              return (
                <React.Fragment key={entry.id}>
                  <tr
                    style={{
                      background: isFirst
                        ? 'rgba(248,113,113,0.04)'
                        : undefined,
                    }}
                  >
                    {/* Expand toggle */}
                    <td>
                      <button
                        onClick={() => toggleExpand(entry.id)}
                        className="w-6 h-6 flex items-center justify-center rounded text-muted-foreground hover:text-foreground transition-colors"
                        aria-label={isExpanded ? 'Collapse row' : 'Expand row'}
                        aria-expanded={isExpanded}
                      >
                        {isExpanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                      </button>
                    </td>

                    {/* Timestamp */}
                    <td>
                      <span
                        className="font-mono-data"
                        style={{
                          fontSize: '12px',
                          color: isFirst ? 'var(--accent)' : '#94A3B8',
                          fontWeight: isFirst ? 600 : 400,
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {entry.timestamp}
                      </span>
                    </td>

                    {/* Rule applied */}
                    <td>
                      <span
                        className="font-mono-data text-muted-foreground"
                        style={{ fontSize: '11px' }}
                        title={entry.ruleApplied}
                      >
                        {entry.ruleApplied.length > 42
                          ? `${entry.ruleApplied.slice(0, 42)}…`
                          : entry.ruleApplied}
                      </span>
                    </td>

                    {/* Outcome chip */}
                    <td>
                      <ComplianceChip status={entry.outcome} size="sm" />
                    </td>

                    {/* Days value */}
                    <td>
                      <span
                        className="font-mono-data"
                        style={{
                          fontSize: '12px',
                          fontWeight: 700,
                          color:
                            entry.daysValue < 0
                              ? 'var(--compliance-red)'
                              : entry.daysValue <= 7
                              ? 'var(--compliance-amber)'
                              : 'var(--compliance-green)',
                        }}
                      >
                        {entry.daysValue < 0
                          ? `−${Math.abs(entry.daysValue)}d`
                          : `+${entry.daysValue}d`}
                      </span>
                    </td>

                    {/* System actor */}
                    <td>
                      <span
                        className="inline-flex items-center gap-1 rounded px-2 py-0.5"
                        style={{
                          background: 'rgba(30,41,59,0.5)',
                          border: '1px solid rgba(30,41,59,0.8)',
                          fontSize: '10px',
                          color: '#64748B',
                          fontFamily: 'var(--font-mono)',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        <Lock size={9} />
                        {entry.systemActor}
                      </span>
                    </td>

                    {/* Notes */}
                    <td>
                      <span
                        className="text-muted-foreground"
                        style={{ fontSize: '12px' }}
                      >
                        {entry.notes.length > 55
                          ? `${entry.notes.slice(0, 55)}…`
                          : entry.notes}
                      </span>
                    </td>
                  </tr>

                  {/* Expanded row */}
                  {isExpanded && (
                    <tr key={`${entry.id}-expanded`}>
                      <td colSpan={7} style={{ padding: 0 }}>
                        <div
                          className="px-8 py-4 animate-fade-in"
                          style={{
                            background: 'rgba(15,23,42,0.6)',
                            borderBottom: '1px solid rgba(30,41,59,0.5)',
                          }}
                        >
                          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                            {[
                              { label: 'Full Rule Reference', value: entry.ruleApplied },
                              { label: 'System Actor', value: entry.systemActor },
                              { label: 'Full Notes', value: entry.notes },
                              {
                                label: 'Computed Days Value',
                                value: `${entry.daysValue < 0 ? `${Math.abs(entry.daysValue)} days overdue` : `${entry.daysValue} days remaining`}`,
                              },
                            ].map((field) => (
                              <div key={`exp-${entry.id}-${field.label}`}>
                                <p
                                  className="text-muted-foreground mb-1"
                                  style={{
                                    fontSize: '10px',
                                    fontWeight: 600,
                                    letterSpacing: '0.05em',
                                    textTransform: 'uppercase',
                                  }}
                                >
                                  {field.label}
                                </p>
                                <p
                                  className="text-foreground"
                                  style={{ fontSize: '12px', lineHeight: '1.5' }}
                                >
                                  {field.value}
                                </p>
                              </div>
                            ))}
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Footer */}
      <div
        className="px-5 py-3 flex items-center gap-2 border-t"
        style={{
          borderColor: 'rgba(30,41,59,0.5)',
          background: 'rgba(15,23,42,0.4)',
        }}
      >
        <Lock size={11} style={{ color: '#475569', flexShrink: 0 }} />
        <p style={{ fontSize: '11px', color: '#475569' }}>
          This audit log is write-protected. Entries are appended only by the NyayaMitra Compliance Engine on each scheduled compliance check. Last check: {entries[0]?.timestamp ?? '—'}.
        </p>
      </div>
    </div>
  );
}