import React from 'react';
import GovSidebar from '@/components/gov/GovSidebar';
import GovPageHeader from '@/components/gov/GovPageHeader';
import CaseHeaderCard from './components/CaseHeaderCard';
import TriggeringRuleCard from './components/TriggeringRuleCard';
import AuditTimeline from './components/AuditTimeline';
import AuditLogTable from './components/AuditLogTable';
import { getCurrentUser, getCaseAuditRecord } from '@/services/govApiClient';

interface CaseAuditDetailPageProps {
  searchParams: { id?: string };
}

export default async function CaseAuditDetailPage({
  searchParams,
}: CaseAuditDetailPageProps) {
  // BACKEND INTEGRATION POINT: GET /api/gov/compliance/:caseId/audit with auth token
  const caseId = searchParams.id ?? 'case-wp4821';
  const [user, auditRecord] = await Promise.all([
    getCurrentUser(),
    getCaseAuditRecord(caseId),
  ]);

  return (
    <div className="page-layout">
      <GovSidebar user={user} />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <GovPageHeader
          user={user}
          title="Case Audit Detail"
          subtitle={`Explainable compliance audit — ${auditRecord.caseNumber}`}
          lastSync="21 Aug 2026, 14:28 IST"
          actions={
            <a href="/compliance-deadlines" className="btn-ghost" style={{ fontSize: '12px', padding: '6px 12px' }}>
              ← Back to Queue
            </a>
          }
        />
        <main
          className="flex-1 overflow-y-auto px-6 lg:px-10 py-6 max-w-screen-2xl mx-auto w-full space-y-5"
          style={{ scrollbarWidth: 'thin', scrollbarColor: '#1E293B transparent' }}
        >
          {/* Rule-based only disclaimer banner */}
          <div
            className="rounded-xl px-4 py-3 flex items-center gap-3"
            style={{
              background: 'rgba(6,182,212,0.04)',
              border: '1px solid rgba(6,182,212,0.15)',
            }}
          >
            <span
              className="w-2 h-2 rounded-full flex-shrink-0"
              style={{ background: 'var(--accent)' }}
              aria-hidden="true"
            />
            <p style={{ fontSize: '12px', color: '#94A3B8' }}>
              <strong style={{ color: 'var(--accent)', fontWeight: 600 }}>Audit Notice:</strong>{' '}
              This priority audit is computed exclusively from statutory provisions and rule-based deadline calculations.
              No machine learning scoring, predictive models, or outcome recommendations are applied anywhere in this portal.
            </p>
          </div>

          {/* Case header */}
          <CaseHeaderCard record={auditRecord} />

          {/* Two-column: Triggering Rule (left) + Timeline (right) */}
          <div className="grid gap-5" style={{ gridTemplateColumns: '1fr 1fr' }}>
            <TriggeringRuleCard rule={auditRecord.triggeringRule} deadlineType={auditRecord.deadlineType} />
            <AuditTimeline nodes={auditRecord.timelineNodes} />
          </div>

          {/* Audit log — full width */}
          <AuditLogTable entries={auditRecord.auditLog} caseNumber={auditRecord.caseNumber} />
        </main>
      </div>
    </div>
  );
}