'use client';
import React, { useState } from 'react';
import { ThemeToggle } from '@/components/ThemeToggle';
import Link from 'next/link';
import { Plus, RefreshCw, Search, Filter } from 'lucide-react';
import RecentCasesTable from '@/app/dashboard/components/RecentCasesTable';

export default function CasesContent() {
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => setIsRefreshing(false), 1500);
  };

  return (
    <div className="min-h-screen bg-grid-pattern">
      <header className="sticky top-0 z-30 px-6 lg:px-8 h-16 flex items-center justify-between bg-background/90 border-b border-border backdrop-blur-md"
        >
        <div>
          <h1 className="text-lg font-bold text-foreground">Cases</h1>
          <p className="text-xs text-muted-foreground">Manage your legal matters and client pipelines</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleRefresh}
            className="btn-ghost text-sm py-2 px-3"
            aria-label="Refresh cases"
          >
            <RefreshCw size={14} className={isRefreshing ? 'animate-spin' : ''} />
          </button>
          <Link href="/cases/new" className="btn-primary text-sm py-2">
            <Plus size={14} />
            New Case
          </Link>
        </div>
      </header>

      <div className="px-6 lg:px-8 xl:px-10 py-6 max-w-screen-2xl">
        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          {[
            { label: 'Active Cases', value: '24', trend: '+3 this month' },
            { label: 'Pending Review', value: '7', trend: 'Requires attention' },
            { label: 'Closed (YTD)', value: '156', trend: '+12% vs last year' },
            { label: 'Avg Resolution', value: '42 Days', trend: '-5 days improvement' },
          ].map((kpi, i) => (
            <div key={i} className="glass-panel p-4 rounded-xl flex flex-col" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">{kpi.label}</p>
              <h3 className="text-2xl font-bold text-foreground mt-2">{kpi.value}</h3>
              <p className="text-xs text-muted-foreground mt-1">{kpi.trend}</p>
            </div>
          ))}
        </div>

        {/* Toolbar */}
        <div className="flex items-center gap-3 mb-4">
          <div className="relative flex-1 max-w-md">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search cases by name, ID, or client..."
              className="input-field pl-9 py-2 text-sm w-full"
              style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.1)' }}
            />
          </div>
          <button className="btn-ghost py-2 text-sm gap-2" style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}>
            <Filter size={14} />
            Filters
          </button>
        </div>

        {/* Main table */}
        <div className="glass-panel rounded-xl overflow-hidden" style={{ border: '1px solid rgba(255,255,255,0.05)' }}>
          <RecentCasesTable />
        </div>
      </div>
    </div>
  );
}
