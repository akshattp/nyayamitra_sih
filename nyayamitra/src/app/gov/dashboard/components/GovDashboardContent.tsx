'use client';
import React, { useEffect, useState } from 'react';
import { 
  LayoutDashboard, 
  AlertTriangle, 
  Clock, 
  Target, 
  ChevronRight, 
  RefreshCw, 
  ShieldAlert, 
  TrendingUp, 
  FileCheck, 
  ExternalLink,
  Building2,
  Calendar,
  AlertCircle,
  Scale,
  ShieldCheck
} from 'lucide-react';
import Link from 'next/link';
import { ThemeToggle } from '@/components/ThemeToggle';
import StatutoryRulesModal from '@/components/common/StatutoryRulesModal';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

interface DashboardStats {
  total_pending: string | number;
  compliance_rate: number;
  approaching: number;
  in_breach: number;
  court: string;
  source: string;
  last_refreshed: string | null;
  sample_size: number;
  ready: boolean;
}

interface ComplianceCasePreview {
  case_id: string;
  case_number: string;
  case_title: string;
  court: string;
  deadline_type: string;
  deadline_date: string;
  days_remaining: number;
  status: 'APPROACHING' | 'BREACHED' | 'ON_TRACK';
}

export default function GovDashboardContent() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentCases, setRecentCases] = useState<ComplianceCasePreview[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [currentTime, setCurrentTime] = useState<string>('');
  const [isRulesModalOpen, setIsRulesModalOpen] = useState(false);

  useEffect(() => {
    const updateTime = () => {
      const istStr = new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" });
      const istDate = new Date(istStr);
      const dateFormatter = new Intl.DateTimeFormat('en-GB', {
        day: '2-digit', month: 'short', year: 'numeric',
      });
      const timeFormatter = new Intl.DateTimeFormat('en-GB', {
        hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false,
      });
      setCurrentTime(`${dateFormatter.format(istDate)} · ${timeFormatter.format(istDate)} IST`);
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const fetchDashboardData = () => {
    setLoading(true);
    setError(false);

    Promise.all([
      fetch(`${API_BASE}/api/gov/dashboard-stats`).then(r => {
        if (!r.ok) throw new Error('API error');
        return r.json();
      }),
      fetch(`${API_BASE}/api/gov/compliance-queue`).then(r => {
        if (!r.ok) throw new Error('API error');
        return r.json();
      })
    ])
    .then(([statsData, queueData]) => {
      setStats(statsData);
      const items = queueData.items || queueData.cases || (Array.isArray(queueData) ? queueData : []);
      setRecentCases(Array.isArray(items) ? items : []);
      setLoading(false);
    })
    .catch(() => {
      setError(true);
      setLoading(false);
    });
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const formatLastRefreshed = (iso: string | null) => {
    if (!iso) return null;
    try {
      const d = new Date(iso.endsWith('Z') ? iso : iso + 'Z');
      return d.toLocaleString('en-IN', { 
        timeZone: 'Asia/Kolkata', 
        day: '2-digit', 
        month: 'short', 
        year: 'numeric', 
        hour: '2-digit', 
        minute: '2-digit' 
      });
    } catch { 
      return null; 
    }
  };

  const topBreach = recentCases.find(c => c.status === 'BREACHED');

  const onTrackCount = stats ? (stats.sample_size - stats.in_breach - stats.approaching) : 0;
  const onTrackPercent = stats && stats.sample_size > 0 ? ((onTrackCount / stats.sample_size) * 100).toFixed(1) : '0.0';
  const approachingPercent = stats && stats.sample_size > 0 ? ((stats.approaching / stats.sample_size) * 100).toFixed(1) : '0.0';
  const breachedPercent = stats && stats.sample_size > 0 ? ((stats.in_breach / stats.sample_size) * 100).toFixed(1) : '0.0';

  return (
    <div className="min-h-screen pb-20 bg-grid-pattern">
      {/* Statutory Rules Inspector Modal */}
      <StatutoryRulesModal 
        isOpen={isRulesModalOpen} 
        onClose={() => setIsRulesModalOpen(false)} 
      />

      {/* Top Urgent Alert Banner if there are breaches */}
      {topBreach && (
        <div className="bg-error/10 border-b border-error/25 px-6 py-2.5 flex items-center justify-between text-xs transition-all">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <span className="flex h-2 w-2 relative shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-error opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-error"></span>
            </span>
            <span className="font-bold text-error uppercase tracking-wider shrink-0">Statutory Priority Breach</span>
            <span className="text-foreground/90 font-medium truncate">
              {topBreach.case_number}: {topBreach.deadline_type} deadline exceeded by {Math.abs(topBreach.days_remaining)} days
            </span>
          </div>
          <Link 
            href={`/gov/compliance/${topBreach.case_id}`} 
            className="font-bold text-error hover:underline flex items-center gap-1 shrink-0 ml-4"
          >
            Review Case Audit <ChevronRight size={14} />
          </Link>
        </div>
      )}

      {/* Main Top Header */}
      <header className="sticky top-0 z-30 px-6 lg:px-8 h-16 flex items-center justify-between bg-background/90 border-b border-border backdrop-blur-md">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-lg font-bold text-foreground">Judicial Command Dashboard</h1>
            <span className="badge badge-info text-2xs font-mono">LIVE OVERSIGHT</span>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            {stats?.court || 'Delhi High Court (Commercial Division)'} · <span className="font-mono text-muted-foreground/80">{currentTime}</span>
          </p>
        </div>
        
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setIsRulesModalOpen(true)}
            className="btn-secondary text-xs py-1.5 px-3 flex items-center gap-1.5"
            title="Inspect Statutory CPC Rules"
          >
            <Scale size={13} className="text-primary" />
            <span>Rules Inspector</span>
          </button>

          <button
            onClick={fetchDashboardData}
            disabled={loading}
            className="btn-ghost text-xs py-1.5 px-3"
            title="Refresh Real-time Data"
          >
            <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
            <span>Sync Stats</span>
          </button>
          
          <ThemeToggle />
        </div>
      </header>

      <div className="px-6 lg:px-8 xl:px-10 py-8 max-w-7xl mx-auto space-y-8">
        
        {/* Error Alert */}
        {error && !loading && (
          <div className="glass-card p-4 border-warning/30 text-sm text-warning flex items-center gap-2.5">
            <AlertTriangle size={18} className="shrink-0" />
            <span>Could not connect to backend engine at <code>{API_BASE}</code>. Please ensure the Python uvicorn server is running.</span>
          </div>
        )}

        {/* 4 Executive KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          
          {/* Card 1: Total Monitored */}
          <div className="glass-card hover-glow p-5 relative overflow-hidden flex flex-col justify-between">
            <div className="flex items-start justify-between mb-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-cyan-500/10 border border-cyan-500/20 text-cyan-500">
                <Building2 size={20} />
              </div>
              <span className="badge badge-cyan text-2xs">Delhi HC</span>
            </div>
            <div>
              <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider block mb-1">
                Total Monitored Cases
              </span>
              <div className="text-2xl lg:text-3xl font-extrabold text-foreground tracking-tight">
                {loading ? '—' : stats?.total_pending || '10'}
              </div>
              <p className="text-2xs text-muted-foreground mt-1.5 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-500" />
                Source: Indian Kanoon API
              </p>
            </div>
          </div>

          {/* Card 2: Compliance Rate */}
          <div className="glass-card hover-glow p-5 relative overflow-hidden flex flex-col justify-between">
            <div className="flex items-start justify-between mb-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-success/10 border border-success/20 text-success">
                <Target size={20} />
              </div>
              <span className="badge badge-success text-2xs">Live Metric</span>
            </div>
            <div>
              <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider block mb-1">
                Statutory Compliance Rate
              </span>
              <div className="text-2xl lg:text-3xl font-extrabold text-success tracking-tight">
                {loading ? '—' : `${stats?.compliance_rate ?? 0}%`}
              </div>
              <p className="text-2xs text-muted-foreground mt-1.5 flex items-center gap-1">
                <TrendingUp size={11} className="text-success" />
                From {stats?.sample_size ?? 0} active case dockets
              </p>
            </div>
          </div>

          {/* Card 3: Approaching Breach */}
          <div className="glass-card hover-glow p-5 relative overflow-hidden flex flex-col justify-between">
            <div className="flex items-start justify-between mb-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-warning/10 border border-warning/20 text-warning">
                <Clock size={20} />
              </div>
              <span className="badge badge-warning text-2xs">&lt; 30 Days Left</span>
            </div>
            <div>
              <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider block mb-1">
                Approaching Deadlines
              </span>
              <div className="text-2xl lg:text-3xl font-extrabold text-warning tracking-tight">
                {loading ? '—' : (stats?.approaching ?? 0)}
              </div>
              <p className="text-2xs text-muted-foreground mt-1.5">
                Nearing statutory forfeiture limits
              </p>
            </div>
          </div>

          {/* Card 4: In Breach */}
          <div className="glass-card hover-glow p-5 relative overflow-hidden flex flex-col justify-between border-error/30 bg-error/[0.03]">
            <div className="flex items-start justify-between mb-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-error/10 border border-error/20 text-error">
                <ShieldAlert size={20} />
              </div>
              <span className="badge badge-error text-2xs">Immediate Action</span>
            </div>
            <div>
              <span className="text-xs font-bold text-error uppercase tracking-wider block mb-1">
                Active Statutory Breaches
              </span>
              <div className="text-2xl lg:text-3xl font-extrabold text-error tracking-tight">
                {loading ? '—' : (stats?.in_breach ?? 0)}
              </div>
              <p className="text-2xs text-error/80 mt-1.5">
                Exceeded CPC Order VIII / XV-A time limits
              </p>
            </div>
          </div>

        </div>

        {/* Clean, Full-Width Statutory Compliance Breakdown Panel */}
        <div className="glass-card p-6 lg:p-7 relative overflow-hidden space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <h2 className="text-base font-bold text-foreground">
                  Statutory Compliance Breakdown
                </h2>
                <span className="badge badge-neutral text-2xs font-mono">Order VIII & XV-A CPC</span>
              </div>
              <p className="text-xs text-muted-foreground">
                Automated statutory date arithmetic calculated by NyayaMitra Priority Agent · Refreshes every 24 hours
              </p>
            </div>

            <Link 
              href="/gov/compliance" 
              className="btn-primary text-xs py-2 px-4 shrink-0 shadow-sm self-start sm:self-auto"
            >
              <span>Explore Priority Queue</span>
              <ChevronRight size={14} />
            </Link>
          </div>

          {/* Full-width Multi-color Segmented Progress Track */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs font-semibold">
              <div className="flex items-center gap-2">
                <span className="text-muted-foreground">Statutory Adherence Track:</span>
                <span className="font-bold text-success font-mono">{stats?.compliance_rate ?? 0}% Compliant</span>
              </div>
              <span className="font-mono text-xs text-muted-foreground">{stats?.sample_size ?? 0} Total Active Dockets</span>
            </div>

            <div className="h-4 w-full bg-foreground/[0.06] rounded-full overflow-hidden flex p-0.5 border border-border">
              {stats ? (
                <>
                  <div
                    className="bg-success h-full rounded-l-full transition-all duration-700 hover:opacity-90"
                    style={{ width: `${stats.compliance_rate}%` }}
                    title={`On Track: ${onTrackCount} (${stats.compliance_rate}%)`}
                  />
                  <div
                    className="bg-warning h-full transition-all duration-700 hover:opacity-90"
                    style={{ width: `${stats.sample_size > 0 ? ((stats.approaching / stats.sample_size) * 100).toFixed(1) : 0}%` }}
                    title={`Approaching: ${stats.approaching}`}
                  />
                  <div
                    className="bg-error h-full rounded-r-full transition-all duration-700 hover:opacity-90"
                    style={{ width: `${stats.sample_size > 0 ? ((stats.in_breach / stats.sample_size) * 100).toFixed(1) : 0}%` }}
                    title={`Breached: ${stats.in_breach}`}
                  />
                </>
              ) : (
                <div className="bg-foreground/5 h-full w-full animate-pulse rounded-full" />
              )}
            </div>
          </div>

          {/* 3 Detailed Status Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
            {/* On Track Card */}
            <div className="p-4 rounded-xl bg-success/[0.04] border border-success/20 space-y-1 transition-all hover:bg-success/[0.07]">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-success" />
                  <span className="text-xs font-bold text-foreground">On Track</span>
                </div>
                <span className="text-2xs font-mono font-bold text-success bg-success/10 px-2 py-0.5 rounded-full">
                  {onTrackPercent}%
                </span>
              </div>
              <div className="text-xl font-extrabold text-success font-mono pt-1">
                {onTrackCount} <span className="text-xs font-normal text-muted-foreground">Cases</span>
              </div>
              <p className="text-2xs text-muted-foreground leading-tight">
                All statutory filings within prescribed CPC time limits
              </p>
            </div>

            {/* Approaching Card */}
            <div className="p-4 rounded-xl bg-warning/[0.04] border border-warning/20 space-y-1 transition-all hover:bg-warning/[0.07]">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-warning" />
                  <span className="text-xs font-bold text-foreground">Approaching Deadline</span>
                </div>
                <span className="text-2xs font-mono font-bold text-warning bg-warning/10 px-2 py-0.5 rounded-full">
                  {approachingPercent}%
                </span>
              </div>
              <div className="text-xl font-extrabold text-warning font-mono pt-1">
                {stats?.approaching ?? 0} <span className="text-xs font-normal text-muted-foreground">Cases</span>
              </div>
              <p className="text-2xs text-muted-foreground leading-tight">
                &lt; 30 days remaining before statutory forfeiture
              </p>
            </div>

            {/* Breached Card */}
            <div className="p-4 rounded-xl bg-error/[0.04] border border-error/20 space-y-1 transition-all hover:bg-error/[0.07]">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-error" />
                  <span className="text-xs font-bold text-foreground">Statutory Breaches</span>
                </div>
                <span className="text-2xs font-mono font-bold text-error bg-error/10 px-2 py-0.5 rounded-full">
                  {breachedPercent}%
                </span>
              </div>
              <div className="text-xl font-extrabold text-error font-mono pt-1">
                {stats?.in_breach ?? 0} <span className="text-xs font-normal text-muted-foreground">Cases</span>
              </div>
              <p className="text-2xs text-muted-foreground leading-tight">
                Right to file defence forfeited under Order VIII Rule 1 CPC
              </p>
            </div>
          </div>
        </div>

        {/* Recent Statutory Breaches Quick Table */}
        <div className="glass-card overflow-hidden">
          <div className="p-5 border-b border-border bg-foreground/[0.02] flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
                <ShieldAlert size={16} className="text-error" />
                Urgent Priority Dockets
              </h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                Cases flagged for immediate judicial review under Commercial Courts Act, 2015
              </p>
            </div>
            <Link 
              href="/gov/compliance" 
              className="text-xs font-semibold text-primary hover:underline flex items-center gap-1"
            >
              View Complete Queue ({recentCases.length}) <ChevronRight size={14} />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="table w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-foreground/[0.01]">
                  <th className="py-3 px-4 text-left font-semibold text-muted-foreground text-xs uppercase tracking-wider">Case Title & Citation</th>
                  <th className="py-3 px-4 text-left font-semibold text-muted-foreground text-xs uppercase tracking-wider">Primary Violation</th>
                  <th className="py-3 px-4 text-left font-semibold text-muted-foreground text-xs uppercase tracking-wider">Statutory Deadline</th>
                  <th className="py-3 px-4 text-left font-semibold text-muted-foreground text-xs uppercase tracking-wider">Status</th>
                  <th className="py-3 px-4 text-right font-semibold text-muted-foreground text-xs uppercase tracking-wider">Audit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {loading ? (
                  <tr>
                    <td colSpan={5} className="text-center py-10 text-muted-foreground text-xs">
                      Loading live priority dockets...
                    </td>
                  </tr>
                ) : recentCases.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="text-center py-10 text-muted-foreground text-xs">
                      No active cases in sample.
                    </td>
                  </tr>
                ) : (
                  recentCases.slice(0, 5).map((c) => (
                    <tr key={c.case_id} className="hover:bg-foreground/[0.03] transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-foreground text-xs max-w-sm truncate">
                          {c.case_title || c.case_number}
                        </div>
                        <div className="text-2xs text-muted-foreground mt-0.5 font-mono">
                          {c.court} · ID #{c.case_id}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-xs font-medium text-foreground">
                        {c.deadline_type}
                      </td>
                      <td className="py-3.5 px-4 text-xs font-mono text-muted-foreground">
                        {c.deadline_date}
                      </td>
                      <td className="py-3.5 px-4">
                        {c.status === 'BREACHED' ? (
                          <span className="badge badge-error text-2xs">
                            <AlertCircle size={10} />
                            BREACHED ({Math.abs(c.days_remaining)}d)
                          </span>
                        ) : c.status === 'APPROACHING' ? (
                          <span className="badge badge-warning text-2xs">
                            <Clock size={10} />
                            APPROACHING ({c.days_remaining}d)
                          </span>
                        ) : (
                          <span className="badge badge-success text-2xs">
                            <FileCheck size={10} />
                            ON TRACK
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <Link 
                          href={`/gov/compliance/${c.case_id}`}
                          className="btn-ghost text-xs py-1.5 px-3"
                        >
                          Audit Trail
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Footer Meta Details */}
        <div className="flex flex-col sm:flex-row items-center justify-between text-2xs text-muted-foreground pt-4 border-t border-border gap-2">
          <span>
            NyayaMitra Government Oversight Engine · Compliance Engine v2.0
          </span>
          <div className="flex items-center gap-4">
            <span>Last Synced: {stats?.last_refreshed ? formatLastRefreshed(stats.last_refreshed) : 'Live Cache'}</span>
            <a 
              href="https://indiankanoon.org" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="text-primary hover:underline inline-flex items-center gap-1"
            >
              Indian Kanoon API <ExternalLink size={10} />
            </a>
          </div>
        </div>

      </div>
    </div>
  );
}
