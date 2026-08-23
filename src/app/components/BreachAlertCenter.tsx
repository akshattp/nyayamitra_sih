'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import type { BreachAlert } from '@/types/gov';
import { AlertTriangle, X, ExternalLink, ChevronRight } from 'lucide-react';
import ComplianceChip from '@/components/gov/ComplianceChip';

interface BreachAlertCenterProps {
  initialAlerts: BreachAlert[];
}

export default function BreachAlertCenter({ initialAlerts }: BreachAlertCenterProps) {
  const [alerts, setAlerts] = useState<BreachAlert[]>(initialAlerts);
  const [dismissed, setDismissed] = useState<Set<string>>(new Set());
  const [dismissing, setDismissing] = useState<Set<string>>(new Set());

  const visibleAlerts = alerts.filter((a) => !dismissed.has(a.id));

  const handleDismiss = (id: string) => {
    setDismissing((prev) => new Set(prev).add(id));
    setTimeout(() => {
      setDismissed((prev) => new Set(prev).add(id));
      setDismissing((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }, 300);
  };

  const handleDismissAll = () => {
    const ids = visibleAlerts.map((a) => a.id);
    ids.forEach((id) => {
      setDismissing((prev) => new Set(prev).add(id));
    });
    setTimeout(() => {
      setDismissed((prev) => {
        const next = new Set(prev);
        ids.forEach((id) => next.add(id));
        return next;
      });
      setDismissing(new Set());
    }, 300);
  };

  return (
    <div
      className="rounded-xl overflow-hidden"
      style={{
        background: 'rgba(17,24,39,0.85)',
        border: '1px solid rgba(248,113,113,0.15)',
      }}
    >
      {/* Header */}
      <div
        className="flex items-center justify-between px-5 py-4 border-b"
        style={{ borderColor: 'rgba(248,113,113,0.12)' }}
      >
        <div className="flex items-center gap-3">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ background: 'rgba(248,113,113,0.1)' }}
          >
            <AlertTriangle size={16} style={{ color: 'var(--compliance-red)' }} />
          </div>
          <div>
            <h2
              className="text-foreground"
              style={{ fontSize: '14px', fontWeight: 600 }}
            >
              Deadline-Breach Alert Center
            </h2>
            <p className="text-muted-foreground" style={{ fontSize: '12px', marginTop: '1px' }}>
              {visibleAlerts.length} active breach{visibleAlerts.length !== 1 ? 'es' : ''} requiring attention
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {visibleAlerts.length > 0 && (
            <button
              onClick={handleDismissAll}
              className="btn-ghost"
              style={{ fontSize: '12px', padding: '5px 10px' }}
            >
              Dismiss All
            </button>
          )}
          <Link
            href="/compliance-deadlines"
            className="btn-primary"
            style={{ fontSize: '12px', padding: '5px 10px' }}
          >
            View Full Queue
            <ChevronRight size={12} />
          </Link>
        </div>
      </div>

      {/* Alert list */}
      {visibleAlerts.length === 0 ? (
        <div className="py-12 flex flex-col items-center gap-3">
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center"
            style={{ background: 'rgba(74,222,128,0.08)', border: '1px solid rgba(74,222,128,0.15)' }}
          >
            <AlertTriangle size={22} style={{ color: 'var(--compliance-green)' }} />
          </div>
          <p className="text-foreground" style={{ fontSize: '14px', fontWeight: 600 }}>
            No active breach alerts
          </p>
          <p className="text-muted-foreground" style={{ fontSize: '12px' }}>
            All monitored cases are currently within statutory deadline limits.
          </p>
        </div>
      ) : (
        <div>
          {visibleAlerts.map((alert) => (
            <div
              key={alert.id}
              className="alert-item"
              style={{
                opacity: dismissing.has(alert.id) ? 0 : 1,
                transform: dismissing.has(alert.id) ? 'translateX(16px)' : 'translateX(0)',
                transition: 'opacity 280ms ease, transform 280ms ease',
                maxHeight: dismissing.has(alert.id) ? '0' : '120px',
                overflow: 'hidden',
              }}
            >
              {/* Severity dot */}
              <div
                className="flex-shrink-0 w-2 h-2 rounded-full mt-1.5"
                style={{ background: 'var(--compliance-red)' }}
                aria-hidden="true"
              />

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span
                    className="font-mono-data text-foreground"
                    style={{ fontSize: '12px', fontWeight: 600, color: 'var(--accent)' }}
                  >
                    {alert.caseNumber}
                  </span>
                  <ComplianceChip status="BREACHED" daysValue={-alert.daysOverdue} showDays size="sm" />
                  <span
                    className="text-muted-foreground"
                    style={{ fontSize: '11px', fontFamily: 'var(--font-mono)' }}
                  >
                    {alert.statutoryProvision}
                  </span>
                </div>
                <p
                  className="text-foreground truncate mb-1"
                  style={{ fontSize: '13px', fontWeight: 500 }}
                >
                  {alert.caseTitle}
                </p>
                <div
                  className="flex flex-wrap items-center gap-3"
                  style={{ fontSize: '11px', color: '#64748B' }}
                >
                  <span>{alert.court}</span>
                  <span>·</span>
                  <span>{alert.deadlineType}</span>
                  <span>·</span>
                  <span style={{ color: 'var(--compliance-red)', fontWeight: 600 }}>
                    {alert.daysOverdue} day{alert.daysOverdue !== 1 ? 's' : ''} overdue
                  </span>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2 flex-shrink-0">
                <Link
                  href={alert.auditUrl}
                  className="btn-ghost"
                  style={{ fontSize: '11px', padding: '4px 8px', gap: '4px' }}
                  aria-label={`View audit trail for ${alert.caseNumber}`}
                >
                  <ExternalLink size={11} />
                  Audit Trail
                </Link>
                <button
                  onClick={() => handleDismiss(alert.id)}
                  className="w-7 h-7 flex items-center justify-center rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                  aria-label={`Dismiss alert for ${alert.caseNumber}`}
                  title="Dismiss this alert"
                >
                  <X size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}