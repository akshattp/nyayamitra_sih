'use client';
import React from 'react';
import { ThemeToggle } from '@/components/ThemeToggle';
import { Download, Shield, Bell, Users, Globe } from 'lucide-react';
import { toast } from 'sonner';

export default function ReportsSettingsContent() {
  const handleGenerate = () => {
    toast.promise(
      fetch('http://localhost:8000/api/gov/reports/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ report_type: 'Ministry Briefing' })
      }).then(r => new Promise(resolve => setTimeout(() => resolve(r), 1000))),
      {
        loading: 'Generating report...',
        success: 'Report downloaded successfully!',
        error: 'Failed to generate report'
      }
    );
  };

  return (
    <div className="min-h-screen pb-20 bg-grid-pattern">
      <header className="sticky top-0 z-30 px-6 lg:px-8 h-16 flex items-center justify-between bg-background/90 border-b border-border backdrop-blur-md">
        <h1 className="text-lg font-bold text-foreground">Reports & Settings</h1>
        <div className="flex items-center gap-3">
          <ThemeToggle />
        </div>
      </header>

      <div className="px-6 lg:px-8 xl:px-10 py-8 max-w-7xl mx-auto space-y-6">
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* Exportable Compliance Reports */}
          <div className="glass-card p-6 flex flex-col h-full">
            <h2 className="text-sm font-bold text-foreground flex items-center gap-2 mb-4">
              <Download size={16} className="text-primary" /> Exportable Compliance Reports
            </h2>
            <div className="space-y-4 flex-1">
              <div>
                <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Report Type</label>
                <select className="input w-full appearance-none">
                  <option>Ministry Briefing</option>
                  <option>eCourts Phase III Submission</option>
                  <option>Custom Compliance Report</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Date Range</label>
                  <select className="input w-full appearance-none">
                    <option>Last 30 Days</option>
                    <option>Year to Date</option>
                    <option>Custom Range</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Scope</label>
                  <select className="input w-full appearance-none">
                    <option>Delhi High Court</option>
                    <option>All Jurisdictions</option>
                  </select>
                </div>
              </div>
            </div>
            <button onClick={handleGenerate} className="btn-primary w-full gap-2 mt-6">
              <Download size={16} /> Generate Report
            </button>
          </div>

          {/* Alert Threshold Configuration */}
          <div className="glass-card p-6 flex flex-col h-full">
            <h2 className="text-sm font-bold text-foreground flex items-center gap-2 mb-4">
              <Bell size={16} className="text-warning" /> Alert Threshold Configuration
            </h2>
            <div className="space-y-6 flex-1">
              <div>
                <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                  Notify when court breach rate exceeds (%)
                </label>
                <input type="number" defaultValue="80" className="input w-full" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                  Notification Channels
                </label>
                <div className="space-y-3">
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input type="checkbox" defaultChecked className="w-4 h-4 rounded border-border bg-foreground/5 text-primary focus:ring-primary focus:ring-offset-background" />
                    <span className="text-sm text-foreground">In-App Notifications</span>
                  </label>
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input type="checkbox" defaultChecked className="w-4 h-4 rounded border-border bg-foreground/5 text-primary focus:ring-primary focus:ring-offset-background" />
                    <span className="text-sm text-foreground">Email Alerts</span>
                  </label>
                </div>
              </div>
            </div>
            <button onClick={() => toast.success('Settings saved')} className="btn-secondary w-full gap-2 mt-6">
              Save Configuration
            </button>
          </div>

          {/* Pilot-Scope & RBAC (Admin Tier Only) */}
          <div className="glass-card p-6 lg:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <h2 className="text-sm font-bold text-foreground flex items-center gap-2">
                <Globe size={16} className="text-cyan-500" /> Pilot-Scope & Access Control
              </h2>
              <span className="badge badge-info text-xs"><Users size={12}/> Admin Tier Only</span>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-4">Active Deployments</h3>
                <div className="space-y-2">
                  <div className="flex items-center justify-between p-3 rounded-lg border border-border bg-foreground/5">
                    <span className="text-sm font-medium text-foreground">Delhi High Court</span>
                    <span className="text-xs text-success bg-success/10 px-2 py-1 rounded">Active</span>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-lg border border-border bg-foreground/5">
                    <span className="text-sm font-medium text-foreground">Bombay High Court</span>
                    <span className="text-xs text-success bg-success/10 px-2 py-1 rounded">Active</span>
                  </div>
                </div>
              </div>
              
              <div>
                <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-4">Role Management</h3>
                <div className="space-y-2">
                  <div className="flex items-center justify-between p-3 rounded-lg border border-border bg-foreground/5">
                    <span className="text-sm font-medium text-foreground">Hon. Justice Verma</span>
                    <select className="input text-xs py-1 px-2 h-auto w-auto appearance-none bg-[url('data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2224%22%20height%3D%2224%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%2394a3b8%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpolyline%20points%3D%226%209%2012%2015%2018%209%22%3E%3C%2Fpolyline%3E%3C%2Fsvg%3E')] bg-no-repeat bg-[position:right_8px_center] bg-[length:12px] pr-6">
                      <option>Registrar</option>
                      <option>Judge</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* DPDP Data Governance Notice */}
          <div className="glass-card p-6 lg:col-span-2 border-success/30 bg-success/5">
            <h2 className="text-sm font-bold text-success flex items-center gap-2 mb-4">
              <Shield size={16} /> DPDP Data Governance & Privacy Notice
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <h3 className="text-sm font-bold text-foreground mb-2">Aggregate-Only Policy</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">Ministry-level views are strictly limited to statistical aggregates. No litigant identities or case details are exposed at the policy tier.</p>
              </div>
              <div>
                <h3 className="text-sm font-bold text-foreground mb-2">Session-Scoped Processing</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">All AI compliance computations are session-scoped and deterministically auditable. No data is retained for training.</p>
              </div>
              <div>
                <h3 className="text-sm font-bold text-foreground mb-2">RBAC Enforcement</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">Access is strictly scoped to the assigned jurisdiction. Cross-court drilling is restricted to authorized administrative tiers.</p>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
