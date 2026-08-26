'use client';
import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowUpDown, Eye, Trash2, Search, ChevronLeft, ChevronRight, FolderOpen, ExternalLink } from 'lucide-react';
import NyayaGuardBadge, { VerificationStatus } from '@/components/NyayaGuardBadge';
import { StatutoryDeadlineBadge } from '@/components/common/StatutoryDeadlineBadge';

interface CaseRow {
  id: string;
  name: string;
  type: string;
  client: string;
  status: 'Active' | 'Under Research' | 'Completed' | 'Draft' | 'Archived';
  pipelineStage: string;
  citationsVerified: number;
  citationsTotal: number;
  nyayaGuard: VerificationStatus;
  lastUpdated: string;
  court: string;
}

const mockCases: CaseRow[] = [
  {
    id: 'case-001',
    name: 'Sharma v. State of Maharashtra',
    type: 'Criminal',
    client: 'Rajesh Sharma',
    status: 'Under Research',
    pipelineStage: 'Synthesizing',
    citationsVerified: 8,
    citationsTotal: 11,
    nyayaGuard: 'PARTIALLY_VERIFIED',
    lastUpdated: '16/08/2026',
    court: 'Bombay HC',
  },
  {
    id: 'case-002',
    name: 'Patel Industries v. SEBI',
    type: 'Corporate',
    client: 'Patel Industries Ltd.',
    status: 'Active',
    pipelineStage: 'Completed',
    citationsVerified: 14,
    citationsTotal: 14,
    nyayaGuard: 'VERIFIED',
    lastUpdated: '15/08/2026',
    court: 'Supreme Court',
  },
  {
    id: 'case-003',
    name: 'Mehta v. Union of India',
    type: 'Constitutional',
    client: 'Suresh Mehta',
    status: 'Active',
    pipelineStage: 'Planning',
    citationsVerified: 3,
    citationsTotal: 9,
    nyayaGuard: 'UNVERIFIED',
    lastUpdated: '14/08/2026',
    court: 'Supreme Court',
  },
  {
    id: 'case-004',
    name: 'Reddy Estate Dispute',
    type: 'Civil',
    client: 'K. Reddy Family',
    status: 'Completed',
    pipelineStage: 'Completed',
    citationsVerified: 19,
    citationsTotal: 19,
    nyayaGuard: 'VERIFIED',
    lastUpdated: '12/08/2026',
    court: 'Delhi HC',
  },
  {
    id: 'case-005',
    name: 'Singh v. Punjab & Haryana HC',
    type: 'Service',
    client: 'Gurpreet Singh',
    status: 'Under Research',
    pipelineStage: 'Retrieving',
    citationsVerified: 2,
    citationsTotal: 7,
    nyayaGuard: 'UNVERIFIED',
    lastUpdated: '16/08/2026',
    court: 'Punjab & Haryana HC',
  },
  {
    id: 'case-006',
    name: 'Kapoor v. Kapoor (Divorce)',
    type: 'Family',
    client: 'Ananya Kapoor',
    status: 'Active',
    pipelineStage: 'Identifying Issues',
    citationsVerified: 0,
    citationsTotal: 5,
    nyayaGuard: 'UNVERIFIED',
    lastUpdated: '13/08/2026',
    court: 'Family Court Mumbai',
  },
  {
    id: 'case-007',
    name: 'TechCorp IP Infringement',
    type: 'IP',
    client: 'TechCorp Pvt. Ltd.',
    status: 'Draft',
    pipelineStage: 'Idle',
    citationsVerified: 0,
    citationsTotal: 0,
    nyayaGuard: 'UNVERIFIED',
    lastUpdated: '11/08/2026',
    court: 'Delhi HC',
  },
  {
    id: 'case-008',
    name: 'Gupta Labour Dispute',
    type: 'Labour',
    client: 'Workers Union',
    status: 'Completed',
    pipelineStage: 'Completed',
    citationsVerified: 7,
    citationsTotal: 8,
    nyayaGuard: 'PARTIALLY_VERIFIED',
    lastUpdated: '10/08/2026',
    court: 'Labour Court',
  },
];

const statusStyles: Record<CaseRow['status'], string> = {
  Active: 'badge badge-info',
  'Under Research': 'badge badge-cyan',
  Completed: 'badge badge-success',
  Draft: 'badge badge-neutral',
  Archived: 'badge badge-neutral',
};

const typeStyles: Record<string, string> = {
  Criminal: 'badge badge-error',
  Corporate: 'badge badge-info',
  Constitutional: 'badge badge-warning',
  Civil: 'badge badge-neutral',
  Service: 'badge badge-neutral',
  Family: 'badge badge-neutral',
  IP: 'badge badge-cyan',
  Labour: 'badge badge-neutral',
};

export default function RecentCasesTable() {
  const [search, setSearch] = useState('');
  const [sortCol, setSortCol] = useState<keyof CaseRow>('lastUpdated');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [allCases, setAllCases] = useState<CaseRow[]>(mockCases);
  const perPage = 6;

  React.useEffect(() => {
    let interval: NodeJS.Timeout;
    async function load() {
      try {
        const { fetchRecentCases } = await import('@/services/api');
        const res = await fetchRecentCases();
        if (res?.cases) {
          const dynamicCases: CaseRow[] = res.cases.map((c: any) => {
            const isCompleted = c.status === 'completed' || c.status === 'Completed';
            const isActive = c.status === 'basic_extracted';

            // Format status for display (e.g. IDENTIFYING_ISSUES -> Identifying Issues)
            const rawStatus = c.status || 'Draft';
            const formattedStage = rawStatus.split('_').map((w: string) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ');

            return {
              id: c.id,
              name: c.title || c.extracted_facts?.[0] || 'Unknown Case',
              type: c.case_type || 'Civil',
              client: c.parties?.[0]?.name || 'Unknown',
              status: isCompleted ? 'Completed' : isActive ? 'Active' : 'Under Research',
              pipelineStage: isCompleted ? 'Completed' : formattedStage,
              citationsVerified: c.citations?.filter((cit: any) => cit.verification_status === 'VERIFIED').length || 0,
              citationsTotal: c.citations?.length || 0,
              nyayaGuard: isCompleted && c.citations?.length > 0 ? 'VERIFIED' : 'UNVERIFIED',
              lastUpdated: (c.last_analyzed || new Date().toISOString()).split('T')[0],
              court: c.court || 'Unknown Court',
            };
          });
          setAllCases([...dynamicCases, ...mockCases]);
        }
      } catch (e) {
        console.error("Failed to load DB cases", e);
      }
    }

    // Initial load
    load();
    // Poll every 5 seconds for live pipeline syncing
    interval = setInterval(load, 5000);
    return () => clearInterval(interval);
  }, []);

  const filtered = allCases.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.client.toLowerCase().includes(search.toLowerCase()) ||
    c.type.toLowerCase().includes(search.toLowerCase())
  );

  const sorted = [...filtered].sort((a, b) => {
    const av = a[sortCol] as string;
    const bv = b[sortCol] as string;
    return sortDir === 'asc' ? av.localeCompare(bv) : bv.localeCompare(av);
  });

  const totalPages = Math.ceil(sorted.length / perPage);
  const paginated = sorted.slice((page - 1) * perPage, page * perPage);

  const handleSort = (col: keyof CaseRow) => {
    if (sortCol === col) setSortDir(sortDir === 'asc' ? 'desc' : 'asc');
    else { setSortCol(col); setSortDir('asc'); }
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      const { deleteCase } = await import('@/services/api');
      await deleteCase(id);
      setTimeout(() => {
        setAllCases(prev => prev.filter(c => c.id !== id));
        setDeletingId(null);
      }, 300);
    } catch (e) {
      console.error("Failed to delete case", e);
      setDeletingId(null);
    }
  };

  return (
    <div className="glass-card overflow-hidden">
      {/* Header */}
      <div className="px-5 py-4 border-b border-white/5 flex items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-semibold text-foreground">Recent Cases</h3>
          <p className="text-xs text-muted-foreground mt-0.5">{filtered.length} cases total</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search cases, clients..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              className="input-field pl-8 py-2 text-sm w-56"
            />
          </div>
          <Link href="/case-workspace" className="btn-ghost text-xs py-2 px-3">
            View All
            <ExternalLink size={12} />
          </Link>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto scrollbar-thin">
        <table className="w-full min-w-[900px]">
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border)' }}>
              {[
                { key: 'name', label: 'Case Name' },
                { key: 'type', label: 'Type' },
                { key: 'client', label: 'Client' },
                { key: 'status', label: 'Status' },
                { key: 'deadline', label: 'Deadline' },
                { key: 'citationsVerified', label: 'Citations' },
                { key: 'nyayaGuard', label: 'NyayaGuard' },
                { key: 'lastUpdated', label: 'Updated' },
              ].map((col) => (
                <th
                  key={`th-${col.key}`}
                  className="px-4 py-3 text-left text-2xs font-semibold text-muted-foreground uppercase tracking-widest cursor-pointer hover:text-foreground transition-colors select-none"
                  onClick={() => handleSort(col.key as keyof CaseRow)}
                >
                  <div className="flex items-center gap-1.5">
                    {col.label}
                    <ArrowUpDown
                      size={10}
                      className={sortCol === col.key ? 'text-primary' : 'opacity-30'}
                    />
                  </div>
                </th>
              ))}
              <th className="px-4 py-3 text-left text-2xs font-semibold text-muted-foreground uppercase tracking-widest w-16">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {paginated.map((row) => (
              <tr
                key={row.id}
                className={`
                  border-b border-white/[0.03] hover:bg-white/[0.025] transition-all duration-150 group
                  ${deletingId === row.id ? 'opacity-0 max-h-0 overflow-hidden' : ''}
                `}
              >
                <td className="px-4 py-3">
                  <Link
                    href={`/case-workspace?caseId=${row.id}`}
                    className="text-sm font-medium text-foreground hover:text-primary transition-colors line-clamp-1 max-w-[200px] block"
                    title={row.name}
                  >
                    {row.name}
                  </Link>
                </td>
                <td className="px-4 py-3">
                  <span className={typeStyles[row.type] || 'badge badge-neutral'}>{row.type}</span>
                </td>
                <td className="px-4 py-3">
                  <span className="text-sm text-muted-foreground truncate max-w-[120px] block">{row.client}</span>
                </td>
                <td className="px-4 py-3">
                  <span className={statusStyles[row.status]}>{row.status}</span>
                </td>
                <td className="px-4 py-3">
                  <StatutoryDeadlineBadge 
                    compact={true} 
                    deadline={{
                      status: row.status === 'Active' ? 'approaching' : row.status === 'Under Research' ? 'compliant' : 'breached',
                      daysRemaining: row.status === 'Active' ? 14 : row.status === 'Under Research' ? 45 : -5,
                      daysElapsed: row.status === 'Active' ? 106 : row.status === 'Under Research' ? 75 : 125,
                      totalAllowedDays: 120,
                      ruleType: 'ORDER_VIII_RULE_1',
                      ruleLabel: 'Order VIII Rule 1 CPC',
                      sanctionNote: 'Written Statement must be filed within 120 days.',
                      triggerEvent: 'Service of Summons',
                      targetDate: '2026-09-07T00:00:00Z',
                      statutoryReference: 'Code of Civil Procedure'
                    }} 
                  />
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm font-semibold text-foreground tabular-nums">{row.citationsVerified}</span>
                    <span className="text-xs text-muted-foreground">/ {row.citationsTotal}</span>
                    {row.citationsTotal > 0 && (
                      <div className="w-12 h-1 rounded-full bg-white/10 overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{
                            width: `${(row.citationsVerified / row.citationsTotal) * 100}%`,
                            background: row.citationsVerified === row.citationsTotal
                              ? 'var(--success)'
                              : 'var(--warning)',
                          }}
                        />
                      </div>
                    )}
                  </div>
                </td>
                <td className="px-4 py-3">
                  <NyayaGuardBadge status={row.nyayaGuard} size="sm" />
                </td>
                <td className="px-4 py-3">
                  <span className="text-xs text-muted-foreground font-mono">{row.lastUpdated}</span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Link
                      href={`/case-workspace?caseId=${row.id}`}
                      className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-white/10 transition-all"
                      title="Open case workspace"
                    >
                      <Eye size={14} />
                    </Link>
                    <button
                      onClick={() => handleDelete(row.id)}
                      className="p-1.5 rounded-lg text-muted-foreground hover:text-error hover:bg-error/10 transition-all"
                      title="Delete case — this cannot be undone"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {paginated.length === 0 && (
              <tr>
                <td colSpan={9} className="px-4 py-12 text-center">
                  <div className="text-muted-foreground">
                    <FolderOpen size={32} className="mx-auto mb-2 opacity-30" />
                    <p className="text-sm font-medium">No cases match your search</p>
                    <p className="text-xs mt-1">Try a different search term or clear the filter</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="px-5 py-3 border-t border-white/5 flex items-center justify-between">
        <p className="text-xs text-muted-foreground">
          Showing {Math.min((page - 1) * perPage + 1, sorted.length)}–{Math.min(page * perPage, sorted.length)} of {sorted.length} cases
        </p>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setPage(Math.max(1, page - 1))}
            disabled={page === 1}
            className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
            aria-label="Previous page"
          >
            <ChevronLeft size={14} />
          </button>
          {Array.from({ length: totalPages }).map((_, i) => (
            <button
              key={`page-${i + 1}`}
              onClick={() => setPage(i + 1)}
              className={`w-7 h-7 rounded-lg text-xs font-medium transition-all ${page === i + 1
                ? 'gradient-bg text-white' : 'text-muted-foreground hover:text-foreground hover:bg-white/10'
                }`}
            >
              {i + 1}
            </button>
          ))}
          <button
            onClick={() => setPage(Math.min(totalPages, page + 1))}
            disabled={page === totalPages}
            className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
            aria-label="Next page"
          >
            <ChevronRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}