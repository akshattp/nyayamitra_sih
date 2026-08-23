import React from 'react';
import GovSidebar from '@/components/gov/GovSidebar';
import GovPageHeader from '@/components/gov/GovPageHeader';
import ProtectedLayout from '@/components/ProtectedLayout';
import { getCurrentUser } from '@/services/govApiClient';
import SystemReliabilityClient from './SystemReliabilityClient';

export default async function SystemReliabilityPage() {
  const user = await getCurrentUser();

  return (
    <ProtectedLayout>
      <div className="page-layout">
        <GovSidebar user={user} />
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          <GovPageHeader
            user={user}
            title="System Reliability"
            subtitle="Citation reliability scorecard and aggregate usage reporting — NyayaMitra AI performance metrics"
            lastSync="21 Aug 2026, 14:00 IST"
          />
          <main
            className="flex-1 overflow-y-auto px-6 lg:px-10 py-6 max-w-screen-2xl mx-auto w-full"
            style={{ scrollbarWidth: 'thin', scrollbarColor: '#1E293B transparent' }}
          >
            <SystemReliabilityClient />
          </main>
        </div>
      </div>
    </ProtectedLayout>
  );
}
