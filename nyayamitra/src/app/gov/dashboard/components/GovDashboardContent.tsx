'use client';
import React from 'react';
import { LayoutDashboard, AlertTriangle, Clock, Target, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { ThemeToggle } from '@/components/ThemeToggle';

export default function GovDashboardContent() {
  return (
    <div className="min-h-screen pb-20 bg-grid-pattern">
      {/* Breach Alert Banner */}
      <div className="bg-error/10 border-b border-error/20 px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <AlertTriangle size={18} className="text-error" />
          <span className="text-sm font-medium text-error">New breach alert: CS(COMM) 18/2026 passed Trial Disposal deadline</span>
        </div>
        <Link href="/gov/compliance/case_2" className="text-xs font-bold text-error hover:underline flex items-center gap-1">
          View Audit <ChevronRight size={14} />
        </Link>
      </div>

      <header className="sticky top-0 z-30 px-6 lg:px-8 h-16 flex items-center justify-between bg-background/90 border-b border-border backdrop-blur-md">
        <div>
          <h1 className="text-lg font-bold text-foreground">Command Dashboard</h1>
          <p className="text-xs text-muted-foreground">Welcome back, Hon. Justice Verma (Delhi High Court)</p>
        </div>
        <div className="flex items-center gap-3">
          <ThemeToggle />
        </div>
      </header>

      <div className="px-6 lg:px-8 xl:px-10 py-8 max-w-7xl mx-auto space-y-8">
        
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="glass-card p-6 flex flex-col gap-2">
            <div className="flex items-center gap-2 text-cyan-500 mb-2">
              <LayoutDashboard size={18} />
              <span className="text-xs font-bold uppercase tracking-wider">Total Pending</span>
            </div>
            <span className="text-3xl font-extrabold text-foreground">1,420</span>
            <span className="text-xs text-muted-foreground">Delhi High Court</span>
          </div>

          <div className="glass-card p-6 flex flex-col gap-2">
            <div className="flex items-center gap-2 text-success mb-2">
              <Target size={18} />
              <span className="text-xs font-bold uppercase tracking-wider">Compliance Rate</span>
            </div>
            <span className="text-3xl font-extrabold text-foreground">82.5%</span>
            <span className="text-xs text-muted-foreground">+2.1% this month</span>
          </div>

          <div className="glass-card p-6 flex flex-col gap-2">
            <div className="flex items-center gap-2 text-warning mb-2">
              <Clock size={18} />
              <span className="text-xs font-bold uppercase tracking-wider">Approaching Breach</span>
            </div>
            <span className="text-3xl font-extrabold text-foreground">145</span>
            <span className="text-xs text-muted-foreground">&lt; 15 days remaining</span>
          </div>

          <div className="glass-card p-6 flex flex-col gap-2 border-error/30">
            <div className="flex items-center gap-2 text-error mb-2">
              <AlertTriangle size={18} />
              <span className="text-xs font-bold uppercase tracking-wider">In Breach</span>
            </div>
            <span className="text-3xl font-extrabold text-error">32</span>
            <span className="text-xs text-error/70">Requires immediate attention</span>
          </div>
        </div>

        {/* Compliance Panel */}
        <div className="glass-card p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-bold text-foreground">Statutory Deadline Compliance</h2>
            <Link href="/gov/compliance" className="text-sm font-medium text-primary hover:underline flex items-center gap-1">
              View Priority Queue <ChevronRight size={16} />
            </Link>
          </div>

          <div className="space-y-6">
            {/* CMH */}
            <div>
              <div className="flex justify-between text-sm font-medium text-foreground mb-2">
                <span>Case Management Hearing (CMH)</span>
                <span>480 Cases</span>
              </div>
              <div className="h-3 w-full bg-border rounded-full overflow-hidden flex">
                <div className="bg-success h-full" style={{ width: '85%' }} title="On Track: 408" />
                <div className="bg-warning h-full" style={{ width: '10%' }} title="Approaching: 48" />
                <div className="bg-error h-full" style={{ width: '5%' }} title="Breached: 24" />
              </div>
            </div>

            {/* Written Statement */}
            <div>
              <div className="flex justify-between text-sm font-medium text-foreground mb-2">
                <span>Written Statement</span>
                <span>320 Cases</span>
              </div>
              <div className="h-3 w-full bg-border rounded-full overflow-hidden flex">
                <div className="bg-success h-full" style={{ width: '70%' }} />
                <div className="bg-warning h-full" style={{ width: '25%' }} />
                <div className="bg-error h-full" style={{ width: '5%' }} />
              </div>
            </div>

            {/* Trial Disposal */}
            <div>
              <div className="flex justify-between text-sm font-medium text-foreground mb-2">
                <span>Trial Disposal</span>
                <span>410 Cases</span>
              </div>
              <div className="h-3 w-full bg-border rounded-full overflow-hidden flex">
                <div className="bg-success h-full" style={{ width: '92%' }} />
                <div className="bg-warning h-full" style={{ width: '6%' }} />
                <div className="bg-error h-full" style={{ width: '2%' }} />
              </div>
            </div>

            {/* Judgment */}
            <div>
              <div className="flex justify-between text-sm font-medium text-foreground mb-2">
                <span>Judgment Pronouncement</span>
                <span>210 Cases</span>
              </div>
              <div className="h-3 w-full bg-border rounded-full overflow-hidden flex">
                <div className="bg-success h-full" style={{ width: '98%' }} />
                <div className="bg-warning h-full" style={{ width: '2%' }} />
                <div className="bg-error h-full" style={{ width: '0%' }} />
              </div>
            </div>

            <div className="flex items-center gap-6 pt-4 border-t border-border justify-center">
              <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-success" /><span className="text-xs text-muted-foreground">On Track</span></div>
              <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-warning" /><span className="text-xs text-muted-foreground">Approaching</span></div>
              <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-error" /><span className="text-xs text-muted-foreground">Breached</span></div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
