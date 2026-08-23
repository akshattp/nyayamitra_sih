import React from 'react';
import ProtectedLayout from '@/components/ProtectedLayout';
import GovSidebar from '@/components/gov/GovSidebar';
import GovPageHeader from '@/components/gov/GovPageHeader';
import DashboardStatCards from './components/DashboardStatCards';
import TrafficLightPanel from './components/TrafficLightPanel';
import BreachAlertCenter from './components/BreachAlertCenter';
import ComplianceTrendChart from './components/ComplianceTrendChart';
import {
  getCurrentUser,
  getDashboardStats,
  getTrafficLightRows,
  getBreachAlerts,
} from '@/services/govApiClient';

export default async function GovDashboardPage() {
  const [user, stats, trafficRows, alerts] = await Promise.all([
    getCurrentUser(),
    getDashboardStats(),
    getTrafficLightRows(),
    getBreachAlerts(),
  ]);

  return (
    <ProtectedLayout>
      <div className="page-layout">
        <GovSidebar user={user} />
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          <GovPageHeader
            user={user}
            title={`Good afternoon, ${user?.name?.replace('Hon. Justice ', 'Justice ')}`}
            subtitle={`${user?.court} · ${user?.jurisdiction} Jurisdiction`}
            lastSync="21 Aug 2026, 14:28 IST"
            actions={
              <a href="/compliance-deadlines" className="btn-primary" style={{ fontSize: '12px', padding: '6px 12px' }}>
                View Compliance Queue
              </a>
            }
          />

          <main
            className="flex-1 overflow-y-auto px-6 lg:px-10 py-6 max-w-screen-2xl mx-auto w-full"
            style={{ scrollbarWidth: 'thin', scrollbarColor: '#1E293B transparent' }}
          >
            <section aria-label="Key performance indicators" className="mb-6">
              <DashboardStatCards stats={stats} />
            </section>

            <div
              className="grid gap-5 mb-5"
              style={{ gridTemplateColumns: '1fr 380px' }}
            >
              <TrafficLightPanel rows={trafficRows} />
              <ComplianceTrendChart />
            </div>

            <section aria-label="Breach alerts">
              <BreachAlertCenter initialAlerts={alerts} />
            </section>
          </main>
        </div>
      </div>
    </ProtectedLayout>
  );
}