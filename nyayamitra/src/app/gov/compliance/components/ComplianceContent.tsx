'use client';
import React, { useEffect, useState } from 'react';
import { Filter, Search, ChevronRight, CheckCircle, Clock, AlertCircle } from 'lucide-react';
import Link from 'next/link';
import { ThemeToggle } from '@/components/ThemeToggle';

interface ComplianceQueueItem {
  case_id: string;
  case_number: string;
  case_title: string;
  court: string;
  deadline_type: string;
  deadline_date: string;
  days_remaining: number;
  status: 'APPROACHING' | 'BREACHED' | 'ON_TRACK';
}

function ComplianceChip({ status, days }: { status: string, days: number }) {
  if (status === 'ON_TRACK') {
    return (
      <div className="compliance-chip on-track">
        <CheckCircle size={12} /> ON TRACK
      </div>
    );
  }
  if (status === 'APPROACHING') {
    return (
      <div className="compliance-chip approaching">
        <Clock size={12} /> APPROACHING ({days}d)
      </div>
    );
  }
  return (
    <div className="compliance-chip breached">
      <AlertCircle size={12} /> BREACHED ({Math.abs(days)}d over)
    </div>
  );
}

export default function ComplianceContent() {
  const [data, setData] = useState<ComplianceQueueItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('http://localhost:8000/api/gov/compliance-queue')
      .then(res => res.json())
      .then(d => {
        setData(d);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen pb-20 bg-grid-pattern">
      <header className="sticky top-0 z-30 px-6 lg:px-8 h-16 flex items-center justify-between bg-background/90 border-b border-border backdrop-blur-md">
        <h1 className="text-lg font-bold text-foreground">Compliance & Deadlines</h1>
        <div className="flex items-center gap-3">
          <ThemeToggle />
        </div>
      </header>

      <div className="px-6 lg:px-8 xl:px-10 py-8 max-w-7xl mx-auto space-y-6">
        
        {/* Filters */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
              <input type="text" placeholder="Search case number..." className="input pl-9 w-64" />
            </div>
            <select className="input w-40 appearance-none bg-[url('data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2224%22%20height%3D%2224%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%2394a3b8%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpolyline%20points%3D%226%209%2012%2015%2018%209%22%3E%3C%2Fpolyline%3E%3C%2Fsvg%3E')] bg-no-repeat bg-[position:right_8px_center] bg-[length:16px]">
              <option>All Courts</option>
              <option>Delhi High Court</option>
            </select>
            <select className="input w-48 appearance-none bg-[url('data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2224%22%20height%3D%2224%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%2394a3b8%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpolyline%20points%3D%226%209%2012%2015%2018%209%22%3E%3C%2Fpolyline%3E%3C%2Fsvg%3E')] bg-no-repeat bg-[position:right_8px_center] bg-[length:16px]">
              <option>Deadline: All</option>
              <option>Written Statement</option>
              <option>Trial Disposal</option>
            </select>
          </div>
          <button className="btn-secondary gap-2 text-sm">
            <Filter size={16} /> Advanced Filters
          </button>
        </div>

        {/* Priority Queue Table */}
        <div className="glass-card overflow-hidden gov-dense">
          <div className="p-4 border-b border-border bg-foreground/5">
            <h2 className="text-sm font-bold text-foreground">Rule-Based Priority Queue</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="table w-full text-sm">
              <thead>
                <tr>
                  <th>Case Number</th>
                  <th>Title</th>
                  <th>Court</th>
                  <th>Deadline Type</th>
                  <th>Due Date</th>
                  <th>Status</th>
                  <th className="text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={7} className="text-center py-8 text-muted-foreground">Loading queue...</td></tr>
                ) : data.map((item) => (
                  <tr key={item.case_id} className="hover:bg-foreground/5 transition-colors cursor-default border-b border-border last:border-0">
                    <td className="font-semibold text-foreground">{item.case_number}</td>
                    <td className="text-muted-foreground truncate max-w-xs">{item.case_title}</td>
                    <td className="text-muted-foreground">{item.court}</td>
                    <td className="text-foreground">{item.deadline_type}</td>
                    <td className="text-muted-foreground">{item.deadline_date}</td>
                    <td>
                      <ComplianceChip status={item.status} days={item.days_remaining} />
                    </td>
                    <td className="text-right">
                      <Link href={`/gov/compliance/${item.case_id}`} className="btn-secondary text-xs px-3 py-1.5 inline-flex items-center gap-1 hover:text-primary hover:border-primary/30">
                        View Audit <ChevronRight size={14} />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}
