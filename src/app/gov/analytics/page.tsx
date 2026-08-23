import React from 'react';
import GovSidebar from '@/components/gov/GovSidebar';
import GovPageHeader from '@/components/gov/GovPageHeader';
import ProtectedLayout from '@/components/ProtectedLayout';
import { getCurrentUser } from '@/services/govApiClient';
import JurisdictionAnalyticsClient from './JurisdictionAnalyticsClient';

export default async function JurisdictionAnalyticsPage() {
  const user = await getCurrentUser();

  return (
    <ProtectedLayout>
      <div className="page-layout">
        <GovSidebar user={user} />
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          <GovPageHeader
            user={user}
            title="Jurisdiction Analytics"
            subtitle="Compliance heatmap, cross-jurisdiction benchmarking, and historical pendency trends — all India scope"
            lastSync="21 Aug 2026, 14:28 IST"
          />
          <main
            className="flex-1 overflow-y-auto px-6 lg:px-10 py-6 max-w-screen-2xl mx-auto w-full"
            style={{ scrollbarWidth: 'thin', scrollbarColor: '#1E293B transparent' }}
          >
            <JurisdictionAnalyticsClient />
          </main>
        </div>
      </div>
    </ProtectedLayout>
  );
}
