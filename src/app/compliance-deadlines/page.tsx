import React from 'react';
import GovSidebar from '@/components/gov/GovSidebar';
import GovPageHeader from '@/components/gov/GovPageHeader';
import ComplianceQueueTable from './components/ComplianceQueueTable';
import ProtectedLayout from '@/components/ProtectedLayout';
import { getCurrentUser, getComplianceQueue } from '@/services/govApiClient';

export default async function CompliancePage() {
  // BACKEND INTEGRATION POINT: GET /api/gov/compliance-queue with auth token
  const [user, queue] = await Promise.all([
    getCurrentUser(),
    getComplianceQueue(),
  ]);

  return (
    <ProtectedLayout>
      <div className="page-layout">
        <GovSidebar user={user} />
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          <GovPageHeader
            user={user}
            title="Compliance & Deadlines"
            subtitle="Rule-based statutory deadline monitoring — all active cases across your jurisdiction"
            lastSync="21 Aug 2026, 14:28 IST"
          />
          <main
            className="flex-1 overflow-y-auto px-6 lg:px-10 py-6 max-w-screen-2xl mx-auto w-full"
            style={{ scrollbarWidth: 'thin', scrollbarColor: '#1E293B transparent' }}
          >
            <ComplianceQueueTable initialData={queue} />
          </main>
        </div>
      </div>
    </ProtectedLayout>
  );
}