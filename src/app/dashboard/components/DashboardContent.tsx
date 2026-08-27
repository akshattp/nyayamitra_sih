'use client';
import React, { useState } from 'react';
import Link from 'next/link';
import { Plus, RefreshCw, Bell } from 'lucide-react';
import DashboardKPICards from './DashboardKPICards';
import RecentCasesTable from './RecentCasesTable';
import ActivityFeed from './ActivityFeed';
import ResearchActivityChart from './ResearchActivityChart';

export default function DashboardContent() {
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => setIsRefreshing(false), 1500);
  };

  return (
    <div className="min-h-screen bg-grid-pattern">
      {/* Topbar */}
      <header className="sticky top-0 z-30 px-6 lg:px-8 h-16 flex items-center justify-between"
        style={{ background: 'rgba(6,13,26,0.9)', borderBottom: '1px solid rgba(255,255,255,0.05)', backdropFilter: 'blur(12px)' }}>
        <div>
          <h1 className="text-lg font-bold text-foreground">Dashboard</h1>
          <p className="text-xs text-muted-foreground">16 Aug 2026, 20:19 IST</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleRefresh}
            className="btn-ghost text-sm py-2 px-3"
            aria-label="Refresh dashboard"
          >
            <RefreshCw size={14} className={isRefreshing ? 'animate-spin' : ''} />
          </button>
          <button className="btn-ghost text-sm py-2 px-3 relative" aria-label="Notifications">
            <Bell size={14} />
            <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-warning" />
          </button>
          <Link href="/cases/new" className="btn-primary text-sm py-2">
            <Plus size={14} />
            New Case
          </Link>
        </div>
      </header>

      <div className="px-6 lg:px-8 xl:px-10 2xl:px-12 py-6 max-w-screen-2xl">
        {/* Greeting */}
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-foreground">
            Good evening, <span className="gradient-text">Adv. Priya</span>
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            You have 3 active cases and 2 citations pending verification.
          </p>
        </div>

        {/* KPI Cards */}
        <DashboardKPICards />

        {/* Main content grid */}
        <div className="mt-6 grid grid-cols-1 xl:grid-cols-3 2xl:grid-cols-4 gap-6">
          {/* Chart — spans 2 cols */}
          <div className="xl:col-span-2 2xl:col-span-3">
            <ResearchActivityChart />
          </div>

          {/* Activity feed */}
          <div className="xl:col-span-1">
            <ActivityFeed />
          </div>
        </div>

        {/* Recent cases table */}
        <div className="mt-6">
          <RecentCasesTable />
        </div>
      </div>
    </div>
  );
}