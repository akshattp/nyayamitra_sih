import React from 'react';
import GovAppLayout from '@/components/GovAppLayout';
import CaseAuditContent from './components/CaseAuditContent';

export default async function CaseAuditPage({ params }: { params: Promise<{ caseId: string }> }) {
  const { caseId } = await params;
  return (
    <GovAppLayout activePath={`/gov/compliance`}>
      <CaseAuditContent caseId={caseId} />
    </GovAppLayout>
  );
}
