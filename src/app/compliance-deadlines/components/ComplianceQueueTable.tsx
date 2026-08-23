'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import type { ComplianceQueueItem, ComplianceStatus, DeadlineType } from '@/types/gov';
import ComplianceChip from '@/components/gov/ComplianceChip';
import {
  Search,
  ChevronUp,
  ChevronDown,
  ChevronsUpDown,
  ExternalLink,
  Download,
  Filter,
  X,
  FileText,
} from 'lucide-react';

interface ComplianceQueueTableProps {
  initialData: ComplianceQueueItem[];
}

type SortKey = keyof ComplianceQueueItem | null;
type SortDir = 'asc' | 'desc';

const deadlineTypes: DeadlineType[] = ['CMH', 'Written Statement', 'Trial Disposal', 'Judgment Pronouncement'];
const courts = ['All Courts', 'Bombay HC', 'Pune District Court', 'Thane District Court', 'Nagpur Bench'];
const statuses: ComplianceStatus[] = ['ON_TRACK', 'APPROACHING', 'BREACHED'];

// ─── Export helpers ───────────────────────────────────────────────────────────

function exportCSV(data: ComplianceQueueItem[], filename: string) {
  const headers = [
    'Case Number', 'Case Title', 'Court', 'Jurisdiction',
    'Deadline Type', 'Statutory Provision', 'Days Remaining',
    'Status', 'Filing Date', 'Deadline Date', 'Last Checked',
  ];
  const rows = data.map((item) => [
    item.caseNumber,
    `"${item.caseTitle.replace(/"/g, '""')}"`,
    item.court,
    item.jurisdiction,
    item.deadlineType,
    item.statutoryProvision,
    item.daysRemaining,
    item.status,
    item.filingDate,
    item.deadlineDate,
    item.lastChecked,
  ]);
  const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function exportPDF(data: ComplianceQueueItem[], filename: string) {
  // Build a minimal printable HTML page and open in a new tab for browser print-to-PDF
  const rows = data.map((item) => `
    <tr style="border-bottom:1px solid #e2e8f0;">
      <td style="padding:6px 8px;font-family:monospace;font-size:11px;color:#2563eb;">${item.caseNumber}</td>
      <td style="padding:6px 8px;font-size:11px;max-width:200px;">${item.caseTitle}</td>
      <td style="padding:6px 8px;font-size:11px;">${item.court}</td>
      <td style="padding:6px 8px;font-size:11px;">${item.deadlineType}</td>
      <td style="padding:6px 8px;font-size:11px;font-weight:700;color:${item.daysRemaining < 0 ? '#dc2626' : item.daysRemaining <= 7 ? '#d97706' : '#16a34a'};">
        ${item.daysRemaining < 0 ? `${Math.abs(item.daysRemaining)}d overdue` : `${item.daysRemaining}d left`}
      </td>
      <td style="padding:6px 8px;font-size:11px;font-weight:700;color:${item.status === 'BREACHED' ? '#dc2626' : item.status === 'APPROACHING' ? '#d97706' : '#16a34a'};">
        ${item.status.replace('_', ' ')}
      </td>
      <td style="padding:6px 8px;font-size:11px;">${item.deadlineDate}</td>
    </tr>
  `).join('');

  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8"/>
  <title>${filename}</title>
  <style>
    body { font-family: Arial, sans-serif; padding: 24px; color: #1e293b; }
    h1 { font-size: 18px; margin-bottom: 4px; }
    p.meta { font-size: 12px; color: #64748b; margin-bottom: 16px; }
    table { width: 100%; border-collapse: collapse; }
    thead tr { background: #f1f5f9; }
    th { padding: 8px; font-size: 11px; text-align: left; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; border-bottom: 2px solid #cbd5e1; }
    @media print { body { padding: 12px; } }
  </style>
</head>
<body>
  <h1>NyayaMitra — Compliance Queue Report</h1>
  <p class="meta">Generated: ${new Date().toLocaleString('en-IN')} · ${data.length} cases · Department of Justice, Government of India</p>
  <table>
    <thead>
      <tr>
        <th>Case Number</th><th>Case Title</th><th>Court</th>
        <th>Deadline Type</th><th>Days</th><th>Status</th><th>Deadline Date</th>
      </tr>
    </thead>
    <tbody>${rows}</tbody>
  </table>
  <script>window.onload = function(){ window.print(); }</script>
</body>
</html>`;

  const blob = new Blob([html], { type: 'text/html;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  window.open(url, '_blank');
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function ComplianceQueueTable({ initialData }: ComplianceQueueTableProps) {
  const [search, setSearch] = useState('');
  const [filterCourt, setFilterCourt] = useState('All Courts');
  const [filterDeadline, setFilterDeadline] = useState<string>('All Types');
  const [filterStatus, setFilterStatus] = useState<string>('All Statuses');
  const [sortKey, setSortKey] = useState<SortKey>('daysRemaining');
  const [sortDir, setSortDir] = useState<SortDir>('asc');
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [exportMenuOpen, setExportMenuOpen] = useState(false);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
    setPage(1);
  };

  const filtered = useMemo(() => {
    let data = [...initialData];
    if (search.trim()) {
      const q = search.toLowerCase();
      data = data.filter(
        (item) =>
          item.caseNumber.toLowerCase().includes(q) ||
          item.caseTitle.toLowerCase().includes(q)
      );
    }
    if (filterCourt !== 'All Courts') {
      data = data.filter((item) => item.court === filterCourt);
    }
    if (filterDeadline !== 'All Types') {
      data = data.filter((item) => item.deadlineType === filterDeadline);
    }
    if (filterStatus !== 'All Statuses') {
      data = data.filter((item) => item.status === filterStatus);
    }
    if (sortKey) {
      data.sort((a, b) => {
        const aVal = a[sortKey as keyof ComplianceQueueItem];
        const bVal = b[sortKey as keyof ComplianceQueueItem];
        if (typeof aVal === 'number' && typeof bVal === 'number') {
          return sortDir === 'asc' ? aVal - bVal : bVal - aVal;
        }
        return sortDir === 'asc'
          ? String(aVal).localeCompare(String(bVal))
          : String(bVal).localeCompare(String(aVal));
      });
    }
    return data;
  }, [initialData, search, filterCourt, filterDeadline, filterStatus, sortKey, sortDir]);

  const totalPages = Math.ceil(filtered.length / perPage);
  const paginated = filtered.slice((page - 1) * perPage, page * perPage);

  const toggleSelect = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectAll = () => {
    if (selected.size === paginated.length) {
      setSelected(new Set());
    } else {
      setSelected(new Set(paginated.map((i) => i.id)));
    }
  };

  const clearFilters = () => {
    setSearch('');
    setFilterCourt('All Courts');
    setFilterDeadline('All Types');
    setFilterStatus('All Statuses');
    setPage(1);
  };

  const hasFilters =
    search.trim() !== '' ||
    filterCourt !== 'All Courts' ||
    filterDeadline !== 'All Types' ||
    filterStatus !== 'All Statuses';

  const SortIcon = ({ col }: { col: SortKey }) => {
    if (sortKey !== col) return <ChevronsUpDown size={12} className="text-muted-foreground" />;
    return sortDir === 'asc' ? (
      <ChevronUp size={12} style={{ color: 'var(--accent)' }} />
    ) : (
      <ChevronDown size={12} style={{ color: 'var(--accent)' }} />
    );
  };

  const daysDisplay = (days: number) => {
    if (days < 0) return { text: `${Math.abs(days)}d overdue`, color: 'var(--compliance-red)' };
    if (days === 0) return { text: 'Due today', color: 'var(--compliance-amber)' };
    if (days <= 7) return { text: `${days}d remaining`, color: 'var(--compliance-amber)' };
    return { text: `${days}d remaining`, color: 'var(--compliance-green)' };
  };

  // Export helpers — use selected rows if any, otherwise all filtered rows
  const exportData = selected.size > 0
    ? filtered.filter((item) => selected.has(item.id))
    : filtered;

  const handleExportCSV = () => {
    exportCSV(exportData, `nyayamitra-compliance-queue-${new Date().toISOString().slice(0, 10)}.csv`);
    setExportMenuOpen(false);
  };

  const handleExportPDF = () => {
    exportPDF(exportData, `nyayamitra-compliance-queue-${new Date().toISOString().slice(0, 10)}`);
    setExportMenuOpen(false);
  };

  return (
    <div className="space-y-4">
      {/* Filter bar */}
      <div
        className="rounded-xl p-4"
        style={{
          background: 'rgba(17,24,39,0.85)',
          border: '1px solid rgba(30,41,59,0.9)',
        }}
      >
        <div className="flex flex-wrap items-center gap-3">
          {/* Search */}
          <div className="relative">
            <Search
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <input
              type="search"
              placeholder="Search case number or title…"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              className="search-input"
              aria-label="Search cases"
            />
          </div>

          {/* Court filter */}
          <div className="flex items-center gap-1.5">
            <Filter size={12} className="text-muted-foreground" />
            <select
              value={filterCourt}
              onChange={(e) => { setFilterCourt(e.target.value); setPage(1); }}
              className="filter-select"
              aria-label="Filter by court"
            >
              {courts.map((c) => (
                <option key={`court-${c}`} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {/* Deadline type filter */}
          <select
            value={filterDeadline}
            onChange={(e) => { setFilterDeadline(e.target.value); setPage(1); }}
            className="filter-select"
            aria-label="Filter by deadline type"
          >
            <option value="All Types">All Deadline Types</option>
            {deadlineTypes.map((d) => (
              <option key={`dtype-${d}`} value={d}>{d}</option>
            ))}
          </select>

          {/* Status filter */}
          <select
            value={filterStatus}
            onChange={(e) => { setFilterStatus(e.target.value); setPage(1); }}
            className="filter-select"
            aria-label="Filter by compliance status"
          >
            <option value="All Statuses">All Statuses</option>
            {statuses.map((s) => (
              <option key={`status-${s}`} value={s}>{s.replace('_', ' ')}</option>
            ))}
          </select>

          {hasFilters && (
            <button
              onClick={clearFilters}
              className="btn-ghost"
              style={{ fontSize: '12px', padding: '6px 10px', gap: '4px' }}
            >
              <X size={12} />
              Clear filters
            </button>
          )}

          {/* Right side: result count + export dropdown */}
          <div className="ml-auto flex items-center gap-3">
            <span className="text-muted-foreground" style={{ fontSize: '12px' }}>
              {filtered.length} case{filtered.length !== 1 ? 's' : ''}
              {selected.size > 0 && ` · ${selected.size} selected`}
            </span>

            {/* Export dropdown */}
            <div className="relative">
              <button
                onClick={() => setExportMenuOpen((o) => !o)}
                className="btn-ghost"
                style={{ fontSize: '12px', padding: '6px 10px', gap: '6px' }}
                aria-label="Export options"
                aria-expanded={exportMenuOpen}
              >
                <Download size={12} />
                Export
                <ChevronDown size={10} />
              </button>
              {exportMenuOpen && (
                <>
                  {/* Backdrop */}
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setExportMenuOpen(false)}
                    aria-hidden="true"
                  />
                  <div
                    className="absolute right-0 top-full mt-1 rounded-lg overflow-hidden z-20"
                    style={{
                      background: '#0f172a',
                      border: '1px solid rgba(30,41,59,0.9)',
                      minWidth: '180px',
                      boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
                    }}
                  >
                    <button
                      onClick={handleExportCSV}
                      className="w-full flex items-center gap-2.5 px-4 py-2.5 text-left hover:bg-muted transition-colors"
                      style={{ fontSize: '13px', color: 'var(--foreground)' }}
                    >
                      <Download size={13} style={{ color: 'var(--accent)' }} />
                      <div>
                        <p style={{ fontWeight: 600 }}>Export as CSV</p>
                        <p style={{ fontSize: '11px', color: 'var(--muted-foreground)' }}>
                          {selected.size > 0 ? `${selected.size} selected rows` : `All ${filtered.length} rows`}
                        </p>
                      </div>
                    </button>
                    <div style={{ height: '1px', background: 'rgba(30,41,59,0.6)' }} />
                    <button
                      onClick={handleExportPDF}
                      className="w-full flex items-center gap-2.5 px-4 py-2.5 text-left hover:bg-muted transition-colors"
                      style={{ fontSize: '13px', color: 'var(--foreground)' }}
                    >
                      <FileText size={13} style={{ color: 'var(--compliance-amber)' }} />
                      <div>
                        <p style={{ fontWeight: 600 }}>Export as PDF</p>
                        <p style={{ fontSize: '11px', color: 'var(--muted-foreground)' }}>
                          Opens print dialog
                        </p>
                      </div>
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Active filter chips */}
        {hasFilters && (
          <div className="flex flex-wrap gap-2 mt-3 pt-3 border-t" style={{ borderColor: 'rgba(30,41,59,0.5)' }}>
            {filterStatus !== 'All Statuses' && (
              <span
                className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1"
                style={{
                  background: 'rgba(6,182,212,0.08)',
                  border: '1px solid rgba(6,182,212,0.15)',
                  fontSize: '11px',
                  color: 'var(--accent)',
                }}
              >
                Status: {filterStatus.replace('_', ' ')}
                <button onClick={() => setFilterStatus('All Statuses')} aria-label="Remove status filter">
                  <X size={10} />
                </button>
              </span>
            )}
            {filterDeadline !== 'All Types' && (
              <span
                className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1"
                style={{
                  background: 'rgba(6,182,212,0.08)',
                  border: '1px solid rgba(6,182,212,0.15)',
                  fontSize: '11px',
                  color: 'var(--accent)',
                }}
              >
                Type: {filterDeadline}
                <button onClick={() => setFilterDeadline('All Types')} aria-label="Remove deadline type filter">
                  <X size={10} />
                </button>
              </span>
            )}
            {filterCourt !== 'All Courts' && (
              <span
                className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1"
                style={{
                  background: 'rgba(6,182,212,0.08)',
                  border: '1px solid rgba(6,182,212,0.15)',
                  fontSize: '11px',
                  color: 'var(--accent)',
                }}
              >
                Court: {filterCourt}
                <button onClick={() => setFilterCourt('All Courts')} aria-label="Remove court filter">
                  <X size={10} />
                </button>
              </span>
            )}
          </div>
        )}
      </div>

      {/* Bulk action bar */}
      {selected.size > 0 && (
        <div
          className="rounded-xl px-4 py-3 flex items-center gap-3"
          style={{
            background: 'rgba(6,182,212,0.08)',
            border: '1px solid rgba(6,182,212,0.2)',
          }}
        >
          <span style={{ fontSize: '13px', color: 'var(--accent)', fontWeight: 600 }}>
            {selected.size} case{selected.size !== 1 ? 's' : ''} selected
          </span>
          <button
            onClick={handleExportCSV}
            className="btn-ghost"
            style={{ fontSize: '12px', padding: '5px 10px' }}
          >
            <Download size={12} />
            Export CSV
          </button>
          <button
            onClick={handleExportPDF}
            className="btn-ghost"
            style={{ fontSize: '12px', padding: '5px 10px' }}
          >
            <FileText size={12} />
            Export PDF
          </button>
          <button
            onClick={() => setSelected(new Set())}
            className="ml-auto btn-ghost"
            style={{ fontSize: '12px', padding: '5px 10px' }}
          >
            <X size={12} />
            Clear selection
          </button>
        </div>
      )}

      {/* Table */}
      <div
        className="rounded-xl overflow-hidden"
        style={{
          background: 'rgba(17,24,39,0.85)',
          border: '1px solid rgba(30,41,59,0.9)',
        }}
      >
        <div className="overflow-x-auto">
          <table className="w-full gov-dense" aria-label="Compliance queue">
            <thead>
              <tr>
                <th style={{ width: '40px' }}>
                  <input
                    type="checkbox"
                    checked={selected.size === paginated.length && paginated.length > 0}
                    onChange={toggleSelectAll}
                    className="w-3.5 h-3.5 rounded"
                    style={{ accentColor: 'var(--accent)', cursor: 'pointer' }}
                    aria-label="Select all visible rows"
                  />
                </th>
                <th
                  className="cursor-pointer select-none"
                  onClick={() => handleSort('caseNumber')}
                  aria-sort={sortKey === 'caseNumber' ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none'}
                >
                  <div className="flex items-center gap-1">
                    Case Number
                    <SortIcon col="caseNumber" />
                  </div>
                </th>
                <th>Case Title</th>
                <th
                  className="cursor-pointer select-none"
                  onClick={() => handleSort('court')}
                  aria-sort={sortKey === 'court' ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none'}
                >
                  <div className="flex items-center gap-1">
                    Court
                    <SortIcon col="court" />
                  </div>
                </th>
                <th
                  className="cursor-pointer select-none"
                  onClick={() => handleSort('deadlineType')}
                >
                  <div className="flex items-center gap-1">
                    Deadline Type
                    <SortIcon col="deadlineType" />
                  </div>
                </th>
                <th>Statutory Provision</th>
                <th
                  className="cursor-pointer select-none"
                  onClick={() => handleSort('daysRemaining')}
                  aria-sort={sortKey === 'daysRemaining' ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none'}
                >
                  <div className="flex items-center gap-1">
                    Days
                    <SortIcon col="daysRemaining" />
                  </div>
                </th>
                <th>Status</th>
                <th>Filing Date</th>
                <th>Deadline Date</th>
                <th style={{ textAlign: 'right' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {paginated.length === 0 ? (
                <tr>
                  <td colSpan={11}>
                    <div className="py-14 flex flex-col items-center gap-3">
                      <div
                        className="w-12 h-12 rounded-xl flex items-center justify-center"
                        style={{
                          background: 'rgba(30,41,59,0.6)',
                          border: '1px solid rgba(30,41,59,0.9)',
                        }}
                      >
                        <Search size={22} className="text-muted-foreground" />
                      </div>
                      <p className="text-foreground" style={{ fontSize: '14px', fontWeight: 600 }}>
                        No cases match your filters
                      </p>
                      <p className="text-muted-foreground" style={{ fontSize: '12px' }}>
                        Adjust the search or filter criteria above to see compliance queue items.
                      </p>
                      <button onClick={clearFilters} className="btn-ghost" style={{ fontSize: '12px' }}>
                        Clear all filters
                      </button>
                    </div>
                  </td>
                </tr>
              ) : (
                paginated.map((item) => {
                  const days = daysDisplay(item.daysRemaining);
                  return (
                    <tr key={item.id}>
                      <td>
                        <input
                          type="checkbox"
                          checked={selected.has(item.id)}
                          onChange={() => toggleSelect(item.id)}
                          className="w-3.5 h-3.5 rounded"
                          style={{ accentColor: 'var(--accent)', cursor: 'pointer' }}
                          aria-label={`Select case ${item.caseNumber}`}
                        />
                      </td>
                      <td>
                        <span
                          className="font-mono-data"
                          style={{ fontSize: '12px', color: 'var(--accent)', fontWeight: 500 }}
                        >
                          {item.caseNumber}
                        </span>
                      </td>
                      <td>
                        <span
                          className="text-foreground"
                          style={{
                            maxWidth: '260px',
                            display: 'block',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                            fontWeight: 500,
                          }}
                          title={item.caseTitle}
                        >
                          {item.caseTitle}
                        </span>
                      </td>
                      <td>
                        <span className="text-foreground" style={{ whiteSpace: 'nowrap' }}>
                          {item.court}
                        </span>
                      </td>
                      <td>
                        <span
                          className="inline-flex items-center gap-1 rounded px-2 py-0.5"
                          style={{
                            background: 'rgba(30,41,59,0.6)',
                            border: '1px solid rgba(30,41,59,0.9)',
                            fontSize: '11px',
                            color: '#94A3B8',
                            fontWeight: 500,
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {item.deadlineType}
                        </span>
                      </td>
                      <td>
                        <span
                          className="font-mono-data text-muted-foreground"
                          style={{ fontSize: '11px' }}
                        >
                          {item.statutoryProvision}
                        </span>
                      </td>
                      <td>
                        <span
                          className="font-mono-data"
                          style={{ fontSize: '12px', fontWeight: 700, color: days.color, whiteSpace: 'nowrap' }}
                        >
                          {days.text}
                        </span>
                      </td>
                      <td>
                        <ComplianceChip status={item.status} size="sm" />
                      </td>
                      <td>
                        <span
                          className="font-mono-data text-muted-foreground"
                          style={{ fontSize: '11px', whiteSpace: 'nowrap' }}
                        >
                          {item.filingDate}
                        </span>
                      </td>
                      <td>
                        <span
                          className="font-mono-data"
                          style={{
                            fontSize: '11px',
                            whiteSpace: 'nowrap',
                            color: item.status === 'BREACHED' ? 'var(--compliance-red)' : 'var(--muted-foreground)',
                            fontWeight: item.status === 'BREACHED' ? 600 : 400,
                          }}
                        >
                          {item.deadlineDate}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <Link
                          href={`/case-audit-detail?id=${item.id}`}
                          className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-muted-foreground hover:text-foreground transition-colors"
                          style={{
                            fontSize: '11px',
                            fontWeight: 500,
                            background: 'rgba(30,41,59,0.4)',
                            border: '1px solid rgba(30,41,59,0.7)',
                            whiteSpace: 'nowrap',
                          }}
                          aria-label={`View audit trail for ${item.caseNumber}`}
                        >
                          <ExternalLink size={11} />
                          View Audit
                        </Link>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {filtered.length > 0 && (
          <div
            className="flex items-center justify-between px-4 py-3 border-t"
            style={{ borderColor: 'rgba(30,41,59,0.6)' }}
          >
            <div className="flex items-center gap-2">
              <span className="text-muted-foreground" style={{ fontSize: '12px' }}>
                Rows per page:
              </span>
              <select
                value={perPage}
                onChange={(e) => { setPerPage(Number(e.target.value)); setPage(1); }}
                className="filter-select"
                style={{ width: '64px', padding: '4px 24px 4px 8px' }}
                aria-label="Rows per page"
              >
                {[10, 20, 50].map((n) => (
                  <option key={`pp-${n}`} value={n}>{n}</option>
                ))}
              </select>
              <span className="text-muted-foreground" style={{ fontSize: '12px' }}>
                {(page - 1) * perPage + 1}–{Math.min(page * perPage, filtered.length)} of {filtered.length}
              </span>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="btn-ghost"
                style={{ padding: '5px 10px', fontSize: '12px' }}
                aria-label="Previous page"
              >
                ‹ Prev
              </button>
              {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                const pageNum = i + 1;
                return (
                  <button
                    key={`page-${pageNum}`}
                    onClick={() => setPage(pageNum)}
                    className="w-8 h-8 rounded-md flex items-center justify-center transition-colors"
                    style={{
                      fontSize: '12px',
                      fontWeight: page === pageNum ? 700 : 400,
                      background: page === pageNum ? 'rgba(6,182,212,0.15)' : 'transparent',
                      color: page === pageNum ? 'var(--accent)' : '#64748B',
                      border: page === pageNum ? '1px solid rgba(6,182,212,0.2)' : '1px solid transparent',
                    }}
                    aria-label={`Page ${pageNum}`}
                    aria-current={page === pageNum ? 'page' : undefined}
                  >
                    {pageNum}
                  </button>
                );
              })}
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="btn-ghost"
                style={{ padding: '5px 10px', fontSize: '12px' }}
                aria-label="Next page"
              >
                Next ›
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}