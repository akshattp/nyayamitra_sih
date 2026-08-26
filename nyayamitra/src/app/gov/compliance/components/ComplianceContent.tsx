'use client';
import React, { useEffect, useState, useMemo } from 'react';
import { 
  Search, 
  ChevronRight, 
  CheckCircle, 
  Clock, 
  AlertCircle, 
  ExternalLink,
  ShieldAlert,
  Building2,
  RefreshCw,
  Download,
  FileSpreadsheet,
  FileCode,
  ArrowUpDown,
  Scale,
  SlidersHorizontal,
  ChevronDown
} from 'lucide-react';
import Link from 'next/link';
import { ThemeToggle } from '@/components/ThemeToggle';
import StatutoryRulesModal from '@/components/common/StatutoryRulesModal';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

interface ComplianceQueueItem {
  case_id: string;
  case_number: string;
  case_title: string;
  court: string;
  deadline_type: string;
  deadline_date: string;
  days_remaining: number;
  status: 'APPROACHING' | 'BREACHED' | 'ON_TRACK';
  ik_url?: string;
  flags?: string[];
  _meta?: {
    doc_date?: string;
    cmh_deadline?: string;
    ws_due?: string;
    disposal_ddl?: string;
    case_age_years?: number;
  };
}

type SortOption = 'URGENCY_DESC' | 'URGENCY_ASC' | 'DATE_ASC' | 'DATE_DESC' | 'TITLE_ASC';

export default function ComplianceContent() {
  const [data, setData] = useState<ComplianceQueueItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'BREACHED' | 'APPROACHING' | 'ON_TRACK'>('ALL');
  const [sortBy, setSortBy] = useState<SortOption>('URGENCY_DESC');
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [isRulesModalOpen, setIsRulesModalOpen] = useState(false);

  const fetchQueue = () => {
    setLoading(true);
    fetch(`${API_BASE}/api/gov/compliance-queue`)
      .then(res => {
        if (!res.ok) throw new Error('API Error');
        return res.json();
      })
      .then(d => {
        const items = d.items || d.cases || (Array.isArray(d) ? d : []);
        setData(Array.isArray(items) ? items : []);
        setLoading(false);
      })
      .catch(() => {
        setData([]);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchQueue();
  }, []);

  // Filter & Sort cases
  const processedData = useMemo(() => {
    let result = data.filter(item => {
      const matchesStatus = statusFilter === 'ALL' || item.status === statusFilter;
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch = !q || 
        item.case_number.toLowerCase().includes(q) ||
        item.case_title.toLowerCase().includes(q) ||
        item.court.toLowerCase().includes(q) ||
        item.deadline_type.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });

    // Apply sorting
    result = [...result].sort((a, b) => {
      if (sortBy === 'URGENCY_DESC') {
        // Most overdue (lowest days_remaining) first
        return a.days_remaining - b.days_remaining;
      }
      if (sortBy === 'URGENCY_ASC') {
        // Most on-track / least overdue first
        return b.days_remaining - a.days_remaining;
      }
      if (sortBy === 'TITLE_ASC') {
        return a.case_title.localeCompare(b.case_title);
      }
      if (sortBy === 'DATE_ASC') {
        return new Date(a.deadline_date).getTime() - new Date(b.deadline_date).getTime();
      }
      if (sortBy === 'DATE_DESC') {
        return new Date(b.deadline_date).getTime() - new Date(a.deadline_date).getTime();
      }
      return 0;
    });

    return result;
  }, [data, statusFilter, searchQuery, sortBy]);

  const counts = useMemo(() => {
    return {
      all: data.length,
      breached: data.filter(d => d.status === 'BREACHED').length,
      approaching: data.filter(d => d.status === 'APPROACHING').length,
      onTrack: data.filter(d => d.status === 'ON_TRACK').length,
    };
  }, [data]);

  // Export CSV
  const handleExportCSV = () => {
    setIsExportOpen(false);
    if (!data.length) return;

    const headers = [
      'Case Number',
      'Case Title',
      'Court / Jurisdiction',
      'Statutory Deadline Type',
      'Due Date',
      'Days Remaining / Overdue',
      'Compliance Status',
      'Triggered Flags',
      'Indian Kanoon URL'
    ];

    const rows = processedData.map(item => [
      `"${item.case_number.replace(/"/g, '""')}"`,
      `"${item.case_title.replace(/"/g, '""')}"`,
      `"${item.court.replace(/"/g, '""')}"`,
      `"${item.deadline_type.replace(/"/g, '""')}"`,
      `"${item.deadline_date}"`,
      item.days_remaining,
      item.status,
      `"${(item.flags || []).join(' | ').replace(/"/g, '""')}"`,
      item.ik_url || ''
    ]);

    const csvContent = '\uFEFF' + [headers.join(','), ...rows.map(r => r.join(','))].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `NyayaMitra_Judicial_Compliance_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Export JSON
  const handleExportJSON = () => {
    setIsExportOpen(false);
    if (!data.length) return;

    const exportPayload = {
      export_timestamp: new Date().toISOString(),
      court: 'Delhi High Court (Commercial Division)',
      total_cases: processedData.length,
      statutory_framework: 'Commercial Courts Act, 2015 & CPC Order VIII / XV-A',
      dockets: processedData
    };

    const blob = new Blob([JSON.stringify(exportPayload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `NyayaMitra_Judicial_Compliance_${new Date().toISOString().slice(0,10)}.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen pb-20 bg-grid-pattern">
      {/* Statutory Rules Inspector Modal */}
      <StatutoryRulesModal 
        isOpen={isRulesModalOpen} 
        onClose={() => setIsRulesModalOpen(false)} 
      />

      {/* Top Header */}
      <header className="sticky top-0 z-30 px-6 lg:px-8 h-16 flex items-center justify-between bg-background/90 border-b border-border backdrop-blur-md">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-lg font-bold text-foreground">Compliance & Statutory Deadlines</h1>
            <span className="badge badge-info text-2xs font-mono">LIVE PRIORITY QUEUE</span>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">
            Order VIII Rule 1 & Order XV-A CPC Automated Compliance Engine
          </p>
        </div>
        
        <div className="flex items-center gap-2.5">
          {/* Statutory Rules Inspector Button */}
          <button
            onClick={() => setIsRulesModalOpen(true)}
            className="btn-secondary text-xs py-1.5 px-3 flex items-center gap-1.5"
            title="Inspect Statutory CPC Rules"
          >
            <Scale size={13} className="text-primary" />
            <span>Rules Inspector</span>
          </button>

          {/* Export Dropdown */}
          <div className="relative">
            <button
              onClick={() => setIsExportOpen(!isExportOpen)}
              className="btn-ghost text-xs py-1.5 px-3 flex items-center gap-1.5"
              title="Export Report"
            >
              <Download size={13} />
              <span>Export</span>
              <ChevronDown size={12} className="opacity-70" />
            </button>

            {isExportOpen && (
              <div className="absolute right-0 mt-1.5 w-48 rounded-xl bg-card border border-border shadow-xl py-1 z-40 animate-in fade-in zoom-in-95 duration-100">
                <button
                  onClick={handleExportCSV}
                  className="w-full px-3.5 py-2 text-left text-xs text-foreground hover:bg-foreground/5 flex items-center gap-2"
                >
                  <FileSpreadsheet size={14} className="text-emerald-500" />
                  <span>Download Court CSV</span>
                </button>
                <button
                  onClick={handleExportJSON}
                  className="w-full px-3.5 py-2 text-left text-xs text-foreground hover:bg-foreground/5 flex items-center gap-2"
                >
                  <FileCode size={14} className="text-cyan-500" />
                  <span>Export eCourts JSON</span>
                </button>
              </div>
            )}
          </div>

          <button
            onClick={fetchQueue}
            disabled={loading}
            className="btn-ghost text-xs py-1.5 px-2.5"
            title="Refresh Live Queue"
          >
            <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
          </button>
          
          <ThemeToggle />
        </div>
      </header>

      <div className="px-6 lg:px-8 xl:px-10 py-8 max-w-7xl mx-auto space-y-6">
        
        {/* Controls Toolbar: Search + Filter Tabs + Sort Dropdown */}
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
          
          {/* Search Box */}
          <div className="relative flex-1 max-w-md">
            <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search by case title, number, or rule..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input-field pl-9 py-2 text-xs"
            />
          </div>

          {/* Controls Right: Status Tabs + Sort Dropdown */}
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Status Tabs */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0 scrollbar-thin">
              <button
                onClick={() => setStatusFilter('ALL')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all shrink-0 ${
                  statusFilter === 'ALL'
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'bg-foreground/[0.04] text-muted-foreground hover:text-foreground hover:bg-foreground/[0.08]'
                }`}
              >
                All ({counts.all})
              </button>
              <button
                onClick={() => setStatusFilter('BREACHED')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all shrink-0 flex items-center gap-1.5 ${
                  statusFilter === 'BREACHED'
                    ? 'bg-error text-white shadow-sm'
                    : 'bg-error/10 text-error hover:bg-error/20 border border-error/20'
                }`}
              >
                <AlertCircle size={12} />
                Breached ({counts.breached})
              </button>
              <button
                onClick={() => setStatusFilter('APPROACHING')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all shrink-0 flex items-center gap-1.5 ${
                  statusFilter === 'APPROACHING'
                    ? 'bg-warning text-white shadow-sm'
                    : 'bg-warning/10 text-warning hover:bg-warning/20 border border-warning/20'
                }`}
              >
                <Clock size={12} />
                Approaching ({counts.approaching})
              </button>
              <button
                onClick={() => setStatusFilter('ON_TRACK')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all shrink-0 flex items-center gap-1.5 ${
                  statusFilter === 'ON_TRACK'
                    ? 'bg-success text-white shadow-sm'
                    : 'bg-success/10 text-success hover:bg-success/20 border border-success/20'
                }`}
              >
                <CheckCircle size={12} />
                On Track ({counts.onTrack})
              </button>
            </div>

            {/* Sort Selector */}
            <div className="flex items-center gap-1.5 bg-foreground/[0.03] border border-border rounded-lg px-2.5 py-1 text-xs">
              <ArrowUpDown size={13} className="text-muted-foreground" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="bg-transparent text-foreground text-xs font-medium focus:outline-none cursor-pointer pr-1"
              >
                <option value="URGENCY_DESC">Most Overdue First</option>
                <option value="URGENCY_ASC">Least Overdue First</option>
                <option value="DATE_ASC">Due Date (Earliest)</option>
                <option value="DATE_DESC">Due Date (Latest)</option>
                <option value="TITLE_ASC">Case Title (A-Z)</option>
              </select>
            </div>
          </div>

        </div>

        {/* Priority Queue Table */}
        <div className="glass-card overflow-hidden">
          <div className="p-4 border-b border-border bg-foreground/[0.02] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldAlert size={16} className="text-primary" />
              <h2 className="text-sm font-bold text-foreground">Rule-Based Priority Queue</h2>
            </div>
            <span className="text-2xs text-muted-foreground font-mono">
              Showing {processedData.length} of {data.length} cases
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="table w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-foreground/[0.01]">
                  <th className="py-3 px-4 text-left font-semibold text-muted-foreground text-xs uppercase tracking-wider">Case Reference</th>
                  <th className="py-3 px-4 text-left font-semibold text-muted-foreground text-xs uppercase tracking-wider">Title & Parties</th>
                  <th className="py-3 px-4 text-left font-semibold text-muted-foreground text-xs uppercase tracking-wider">Bench / Court</th>
                  <th className="py-3 px-4 text-left font-semibold text-muted-foreground text-xs uppercase tracking-wider">Statutory Trigger</th>
                  <th className="py-3 px-4 text-left font-semibold text-muted-foreground text-xs uppercase tracking-wider">Due Date</th>
                  <th className="py-3 px-4 text-left font-semibold text-muted-foreground text-xs uppercase tracking-wider">Status</th>
                  <th className="py-3 px-4 text-right font-semibold text-muted-foreground text-xs uppercase tracking-wider">Audit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="text-center py-12 text-muted-foreground text-xs">
                      Loading compliance queue from Indian Kanoon...
                    </td>
                  </tr>
                ) : processedData.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center py-12 text-muted-foreground text-xs">
                      No cases match the selected search or filter criteria.
                    </td>
                  </tr>
                ) : (
                  processedData.map((item) => (
                    <tr 
                      key={item.case_id} 
                      className="hover:bg-foreground/[0.03] transition-colors group"
                    >
                      {/* Case Number / ID */}
                      <td className="py-3.5 px-4 font-mono text-xs font-bold text-foreground">
                        <div className="flex items-center gap-1.5">
                          <span>{item.case_number}</span>
                        </div>
                        <span className="text-2xs text-muted-foreground block font-normal">
                          IK Doc #{item.case_id}
                        </span>
                      </td>

                      {/* Title & Parties */}
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-foreground text-xs max-w-sm truncate" title={item.case_title}>
                          {item.case_title}
                        </div>
                        {item.ik_url && (
                          <a 
                            href={item.ik_url} 
                            target="_blank" 
                            rel="noopener noreferrer" 
                            className="text-2xs text-primary hover:underline inline-flex items-center gap-0.5 mt-0.5 opacity-80 group-hover:opacity-100"
                          >
                            Indian Kanoon <ExternalLink size={9} />
                          </a>
                        )}
                      </td>

                      {/* Court */}
                      <td className="py-3.5 px-4 text-xs text-muted-foreground">
                        <div className="flex items-center gap-1.5">
                          <Building2 size={13} className="text-muted-foreground/70 shrink-0" />
                          <span className="truncate max-w-[140px]">{item.court}</span>
                        </div>
                      </td>

                      {/* Deadline Type / Statutory Rule */}
                      <td className="py-3.5 px-4 text-xs font-medium text-foreground">
                        <button
                          onClick={() => setIsRulesModalOpen(true)}
                          className="px-2 py-0.5 rounded bg-foreground/[0.04] border border-border text-2xs font-semibold hover:border-primary/40 hover:text-primary transition-colors text-left"
                          title="Click to inspect statutory rule"
                        >
                          {item.deadline_type}
                        </button>
                      </td>

                      {/* Due Date */}
                      <td className="py-3.5 px-4 text-xs font-mono text-muted-foreground">
                        {item.deadline_date}
                      </td>

                      {/* Status Chip */}
                      <td className="py-3.5 px-4">
                        {item.status === 'BREACHED' ? (
                          <span className="badge badge-error text-2xs">
                            <AlertCircle size={10} />
                            BREACHED ({Math.abs(item.days_remaining)}d over)
                          </span>
                        ) : item.status === 'APPROACHING' ? (
                          <span className="badge badge-warning text-2xs">
                            <Clock size={10} />
                            APPROACHING ({item.days_remaining}d)
                          </span>
                        ) : (
                          <span className="badge badge-success text-2xs">
                            <CheckCircle size={10} />
                            ON TRACK
                          </span>
                        )}
                      </td>

                      {/* Action: View Audit Trail */}
                      <td className="py-3.5 px-4 text-right">
                        <Link 
                          href={`/gov/compliance/${item.case_id}`} 
                          className="btn-primary text-xs py-1.5 px-3"
                        >
                          <span>View Audit</span>
                          <ChevronRight size={13} />
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Footer Guidance Notice */}
        <div className="p-4 rounded-xl glass-card border border-border/80 text-xs text-muted-foreground flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
            <span>Deterministic date arithmetic computed per Commercial Courts Act, 2015 & amended Code of Civil Procedure (CPC).</span>
          </div>
          <button
            onClick={() => setIsRulesModalOpen(true)}
            className="text-2xs font-mono text-primary hover:underline shrink-0"
          >
            Review Statutory Formulations & Precedents →
          </button>
        </div>

      </div>
    </div>
  );
}
