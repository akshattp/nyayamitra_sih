'use client';
import React, { useEffect, useState } from 'react';
import { ThemeToggle } from '@/components/ThemeToggle';
import { Landmark, Users, Clock, AlertTriangle, RefreshCw, Server, GitMerge } from 'lucide-react';
import { toast } from 'sonner';

export default function AdministrationContent() {
  const [roster, setRoster] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    fetch('http://localhost:8000/api/gov/roster-report')
      .then(r => r.json())
      .then(d => {
        setRoster(d);
        setLoading(false);
      })
      .catch(() => {
        setRoster([
          { judge_bench: 'Justice K.M. Joseph', active_caseload: 120, cases_nearing_deadline: 15, avg_disposal_days: 45 },
          { judge_bench: 'Justice R. Banumathi', active_caseload: 95, cases_nearing_deadline: 8, avg_disposal_days: 38 },
        ]);
        setLoading(false);
      });
  }, []);

  const handleSync = async () => {
    setSyncing(true);
    toast.info('Triggering NJDG Sync...');
    try {
      const res = await fetch('http://localhost:8000/api/gov/njdg-sync', { method: 'POST' });
      const data = await res.json();
      toast.success(`Synced successfully at ${new Date(data.synced_at).toLocaleTimeString()}`);
    } catch (e) {
      toast.error('Sync failed');
    }
    setSyncing(false);
  };

  return (
    <div className="min-h-screen pb-20 bg-grid-pattern">
      <header className="sticky top-0 z-30 px-6 lg:px-8 h-16 flex items-center justify-between bg-background/90 border-b border-border backdrop-blur-md">
        <h1 className="text-lg font-bold text-foreground">Administration</h1>
        <div className="flex items-center gap-3">
          <ThemeToggle />
        </div>
      </header>

      <div className="px-6 lg:px-8 xl:px-10 py-8 max-w-7xl mx-auto space-y-6">
        
        {/* Sync Card */}
        <div className="glass-card p-6 border-l-4 border-l-primary flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary shrink-0">
              <Server size={20} />
            </div>
            <div>
              <h2 className="text-sm font-bold text-foreground">eCourts/NJDG Data Sync Status</h2>
              <div className="flex items-center gap-2 mt-1">
                <div className="w-2 h-2 rounded-full bg-success"></div>
                <span className="text-xs text-muted-foreground">Last synced: 2 hours ago</span>
              </div>
            </div>
          </div>
          <button 
            onClick={handleSync} 
            disabled={syncing}
            className="btn-primary py-2 px-4 text-sm gap-2 w-full sm:w-auto"
          >
            <RefreshCw size={16} className={syncing ? 'animate-spin' : ''} /> 
            {syncing ? 'Syncing...' : 'Sync Now'}
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Caseload & Roster */}
          <div className="glass-card overflow-hidden gov-dense border-warning/30">
            <div className="p-4 border-b border-warning/20 bg-warning/5 flex flex-col gap-1">
              <h2 className="text-sm font-bold text-foreground flex items-center gap-2">
                <Users size={16} className="text-warning" /> Caseload & Roster Reporting
              </h2>
              <span className="text-xs font-bold text-warning uppercase tracking-wider">
                Reporting Only — Not an Assignment Tool
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="table w-full text-sm">
                <thead>
                  <tr>
                    <th>Judge / Bench</th>
                    <th className="text-right">Active Caseload</th>
                    <th className="text-right">Nearing Deadline</th>
                    <th className="text-right">Avg. Disposal (Days)</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr><td colSpan={4} className="text-center py-8">Loading roster...</td></tr>
                  ) : roster.map((item, idx) => (
                    <tr key={idx} className="hover:bg-foreground/5 cursor-default border-b border-border last:border-0">
                      <td className="font-semibold text-foreground flex items-center gap-2">
                        <Landmark size={14} className="text-muted-foreground" />
                        {item.judge_bench}
                      </td>
                      <td className="text-right text-muted-foreground">{item.active_caseload}</td>
                      <td className="text-right text-warning">{item.cases_nearing_deadline}</td>
                      <td className="text-right text-muted-foreground">{item.avg_disposal_days}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Court Hierarchy Visual */}
          <div className="glass-card p-6 flex flex-col items-center justify-center text-center">
            <h2 className="text-sm font-bold text-foreground mb-6 self-start w-full text-left">Court Hierarchy & Routing</h2>
            
            <div className="flex flex-col items-center gap-3 w-full max-w-sm">
              <div className="w-full py-3 px-4 rounded-lg bg-foreground/5 border border-border text-sm font-bold">
                Supreme Court of India
              </div>
              <GitMerge size={20} className="text-muted-foreground rotate-180" />
              <div className="w-full py-3 px-4 rounded-lg bg-primary/10 border border-primary/30 text-sm font-bold text-primary">
                High Court (Commercial Appellate)
              </div>
              <GitMerge size={20} className="text-muted-foreground rotate-180" />
              <div className="w-full py-3 px-4 rounded-lg bg-foreground/5 border border-border text-sm font-bold">
                District / Sessions Court
              </div>
              <GitMerge size={20} className="text-muted-foreground rotate-180" />
              <div className="w-full py-3 px-4 rounded-lg bg-foreground/5 border border-border text-sm font-bold">
                Subordinate Court
              </div>
            </div>
            
            <p className="text-xs text-muted-foreground mt-6">Static reference visual for jurisdiction hierarchy.</p>
          </div>
        </div>

      </div>
    </div>
  );
}
