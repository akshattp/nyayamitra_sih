import React from 'react';
import CaseAuditContent from './components/CaseAuditContent';

export default async function CaseAuditPage({ params }: { params: Promise<{ caseId: string }> }) {
  const { caseId } = await params;
  return <CaseAuditContent caseId={caseId} />;
}
