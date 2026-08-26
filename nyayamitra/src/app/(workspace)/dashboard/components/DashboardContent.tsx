'use client';
import React, { useState, useEffect } from 'react';
import { ThemeToggle } from '@/components/ThemeToggle';
import Link from 'next/link';
import { Plus, RefreshCw, Bell } from 'lucide-react';
import DashboardKPICards from './DashboardKPICards';
import RecentCasesTable from './RecentCasesTable';
import ActivityFeed from './ActivityFeed';
import ResearchActivityChart from './ResearchActivityChart';
import { useAuth } from '@/contexts/AuthContext';
import { EasterEggToast } from '@/components/common/EasterEggToast';

export default function DashboardContent() {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [currentTime, setCurrentTime] = useState<string>('');
  const [greeting, setGreeting] = useState<string>('Good evening');
  const { user } = useAuth();

  useEffect(() => {
    const updateTime = () => {
      // Get current time specifically in IST timezone
      const istStr = new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" });
      const istDate = new Date(istStr);

      const dateFormatter = new Intl.DateTimeFormat('en-GB', {
        day: '2-digit', month: 'short', year: 'numeric',
      });
      const timeFormatter = new Intl.DateTimeFormat('en-GB', {
        hour: '2-digit', minute: '2-digit', hour12: false,
      });

      setCurrentTime(`${dateFormatter.format(istDate)}, ${timeFormatter.format(istDate)} IST`);

      const hour = istDate.getHours();
      if (hour < 12) setGreeting('Good morning');
      else if (hour < 17) setGreeting('Good afternoon');
      else setGreeting('Good evening');
    };

    updateTime();
    const interval = setInterval(updateTime, 60000);
    return () => clearInterval(interval);
  }, []);

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => setIsRefreshing(false), 1500);
  };

  const displayName = user?.displayName || user?.email?.split('@')[0] || 'Advocate';
  const firstName = displayName.split(' ')[0];

  return (
    <div className="min-h-screen bg-grid-pattern">
      {/* Topbar */}
      <header className="sticky top-0 z-30 px-6 lg:px-8 h-16 flex items-center justify-between bg-background/90 border-b border-border backdrop-blur-md"
      >
        <div>
          <h1 className="text-lg font-bold text-foreground">Dashboard</h1>
          <p className="text-xs text-muted-foreground">{currentTime}</p>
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
            {greeting}, <span className="gradient-text">{firstName}</span>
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
      <EasterEggToast />
    </div>
  );
}