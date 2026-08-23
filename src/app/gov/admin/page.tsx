'use client';

import React, { useState } from 'react';
import GovSidebar from '@/components/gov/GovSidebar';
import GovPageHeader from '@/components/gov/GovPageHeader';
import ProtectedLayout from '@/components/ProtectedLayout';

import {
  Landmark,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Clock,
  Info,
} from 'lucide-react';

// ── Types ──────────────────────────────────────────────────────────────────
interface RosterRow {
  id: string;
  judgeBench: string;
  court: string;
  jurisdiction: string;
  activeCaseload: number;
  casesNearingDeadline: number;
  avgDisposalDays: number;
}

interface CourtNode {
  id: string;
  label: string;
  level: number;
  children?: CourtNode[];
}

// ── Mock Data ──────────────────────────────────────────────────────────────
const rosterData: RosterRow[] = [
  { id: 'r-001', judgeBench: 'Hon. Justice A.K. Sharma', court: 'Delhi High Court', jurisdiction: 'Delhi', activeCaseload: 312, casesNearingDeadline: 28, avgDisposalDays: 187 },
  { id: 'r-002', judgeBench: 'Hon. Justice Priya Nair', court: 'Bombay High Court', jurisdiction: 'Maharashtra', activeCaseload: 278, casesNearingDeadline: 19, avgDisposalDays: 204 },
  { id: 'r-003', judgeBench: 'Hon. Justice R. Venkatesh', court: 'Madras High Court', jurisdiction: 'Tamil Nadu', activeCaseload: 341, casesNearingDeadline: 34, avgDisposalDays: 172 },
  { id: 'r-004', judgeBench: 'Hon. Justice S. Banerjee', court: 'Calcutta High Court', jurisdiction: 'West Bengal', activeCaseload: 256, casesNearingDeadline: 22, avgDisposalDays: 219 },
  { id: 'r-005', judgeBench: 'Hon. Justice M. Reddy', court: 'Telangana High Court', jurisdiction: 'Telangana', activeCaseload: 198, casesNearingDeadline: 15, avgDisposalDays: 163 },
  { id: 'r-006', judgeBench: 'Hon. Justice K. Patel', court: 'Gujarat High Court', jurisdiction: 'Gujarat', activeCaseload: 223, casesNearingDeadline: 18, avgDisposalDays: 191 },
  { id: 'r-007', judgeBench: 'Hon. Justice L. Mishra', court: 'Allahabad High Court', jurisdiction: 'Uttar Pradesh', activeCaseload: 389, casesNearingDeadline: 41, avgDisposalDays: 231 },
  { id: 'r-008', judgeBench: 'Hon. Justice D. Choudhury', court: 'Gauhati High Court', jurisdiction: 'Assam', activeCaseload: 142, casesNearingDeadline: 11, avgDisposalDays: 158 },
  { id: 'r-009', judgeBench: 'Hon. Justice F. Rodrigues', court: 'Bombay HC (Goa Bench)', jurisdiction: 'Goa', activeCaseload: 87, casesNearingDeadline: 6, avgDisposalDays: 144 },
  { id: 'r-010', judgeBench: 'Hon. Justice N. Iyer', court: 'Kerala High Court', jurisdiction: 'Kerala', activeCaseload: 267, casesNearingDeadline: 24, avgDisposalDays: 178 },
  { id: 'r-011', judgeBench: 'Hon. Justice B. Singh', court: 'Punjab & Haryana HC', jurisdiction: 'Punjab', activeCaseload: 304, casesNearingDeadline: 31, avgDisposalDays: 196 },
  { id: 'r-012', judgeBench: 'Hon. Justice C. Rao', court: 'Andhra Pradesh HC', jurisdiction: 'Andhra Pradesh', activeCaseload: 211, casesNearingDeadline: 17, avgDisposalDays: 168 },
];

const courtHierarchy: CourtNode = {
  id: 'sc',
  label: 'Supreme Court of India',
  level: 0,
  children: [
    {
      id: 'hc',
      label: 'High Courts (25 across India)',
      level: 1,
      children: [
        {
          id: 'hc-commercial',
          label: 'Commercial Appellate Division',
          level: 2,
          children: [
            {
              id: 'district',
              label: 'District & Sessions Courts',
              level: 3,
              children: [
                { id: 'subordinate', label: 'Subordinate / Civil Courts', level: 4 },
              ],
            },
          ],
        },
      ],
    },
  ],
};

const LAST_SYNC = '21 Aug 2026, 14:28 IST';
const SYNC_HOURS_AGO = 2.5;

// ── Court Hierarchy Tree ───────────────────────────────────────────────────
function CourtTreeNode({ node }: { node: CourtNode }) {
  const levelColors = ['#06B6D4', '#4ADE80', '#FBBF24', '#F87171', '#A78BFA'];
  const color = levelColors[node.level] ?? '#64748B';
  const indent = node.level * 28;

  return (
    <div>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          padding: '8px 0',
          paddingLeft: indent,
          borderLeft: node.level > 0 ? `1px dashed rgba(30,41,59,0.8)` : 'none',
          marginLeft: node.level > 0 ? indent - 14 : 0,
        }}
      >
        {node.level > 0 && (
          <div
            style={{
              width: 14,
              height: 1,
              background: 'rgba(30,41,59,0.8)',
              flexShrink: 0,
            }}
          />
        )}
        <div
          style={{
            width: 10,
            height: 10,
            borderRadius: '50%',
            background: color,
            flexShrink: 0,
            boxShadow: `0 0 6px ${color}60`,
          }}
        />
        <span
          style={{
            fontSize: node.level === 0 ? 14 : 13,
            fontWeight: node.level === 0 ? 700 : node.level === 1 ? 600 : 500,
            color: node.level === 0 ? 'var(--foreground)' : node.level <= 1 ? 'var(--foreground)' : 'var(--muted-foreground)',
          }}
        >
          {node.label}
        </span>
      </div>
      {node.children?.map((child) => (
        <CourtTreeNode key={child.id} node={child} />
      ))}
    </div>
  );
}

// ── Main Page ──────────────────────────────────────────────────────────────
export default function AdministrationPage() {
  const [syncing, setSyncing] = useState(false);
  const [lastSync, setLastSync] = useState(LAST_SYNC);
  const [syncStatus, setSyncStatus] = useState<'ok' | 'stale' | 'syncing'>('ok');
  const [jurisdictionFilter, setJurisdictionFilter] = useState('All');

  const jurisdictions = ['All', ...Array.from(new Set(rosterData.map((r) => r.jurisdiction))).sort()];
  const filtered = jurisdictionFilter === 'All' ? rosterData : rosterData.filter((r) => r.jurisdiction === jurisdictionFilter);

  const handleSync = async () => {
    setSyncing(true);
    setSyncStatus('syncing');
    // BACKEND INTEGRATION POINT: POST /api/gov/njdg-sync
    await new Promise((r) => setTimeout(r, 1800));
    setLastSync('21 Aug 2026, 17:06 IST');
    setSyncStatus('ok');
    setSyncing(false);
  };

  // Placeholder user for sidebar
  const user = {
    id: 'user-001',
    name: 'Hon. Justice Radhika Menon',
    role: 'ministry_admin' as const,
    court: 'Supreme Court of India',
    jurisdiction: 'National',
    avatarInitials: 'RM',
  };

  return (
    <ProtectedLayout>
      <div className="page-layout">
        <GovSidebar user={user} />
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          <GovPageHeader
            user={user}
            title="Administration"
            subtitle="Caseload reporting, court hierarchy, and NJDG sync status — read-only"
            lastSync={lastSync}
          />

          <main
            className="flex-1 overflow-y-auto px-6 lg:px-10 py-6 max-w-screen-2xl mx-auto w-full"
            style={{ scrollbarWidth: 'thin', scrollbarColor: '#1E293B transparent' }}
          >
            {/* Read-only notice */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '10px 16px',
                background: 'rgba(251,191,36,0.06)',
                border: '1px solid rgba(251,191,36,0.2)',
                borderRadius: 10,
                marginBottom: 24,
              }}
            >
              <Info size={15} style={{ color: 'var(--compliance-amber)', flexShrink: 0 }} />
              <p style={{ fontSize: 13, color: 'var(--compliance-amber)', fontWeight: 500, margin: 0 }}>
                <strong>Reporting Only — Not an Assignment Tool.</strong> This page displays aggregate caseload data for oversight purposes. No case assignment or reassignment actions are available.
              </p>
            </div>

            <div className="grid gap-6" style={{ gridTemplateColumns: '1fr 340px' }}>
              {/* Left column */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>

                {/* Caseload & Roster Table */}
                <div className="glass-card" style={{ borderRadius: 14, overflow: 'hidden' }}>
                  <div style={{ padding: '18px 20px 14px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
                    <div>
                      <h2 style={{ fontSize: 15, fontWeight: 700, color: 'var(--foreground)', marginBottom: 2 }}>
                        Caseload &amp; Roster Reporting
                      </h2>
                      <p style={{ fontSize: 12, color: 'var(--muted-foreground)', margin: 0 }}>
                        {filtered.length} judges across {jurisdictionFilter === 'All' ? 'all jurisdictions' : jurisdictionFilter}
                      </p>
                    </div>
                    <select
                      value={jurisdictionFilter}
                      onChange={(e) => setJurisdictionFilter(e.target.value)}
                      style={{
                        padding: '6px 10px',
                        background: 'rgba(15,23,42,0.8)',
                        border: '1px solid var(--border)',
                        borderRadius: 7,
                        color: 'var(--foreground)',
                        fontSize: 12,
                        fontFamily: 'var(--font-sans)',
                        cursor: 'pointer',
                      }}
                    >
                      {jurisdictions.map((j) => (
                        <option key={j} value={j}>{j}</option>
                      ))}
                    </select>
                  </div>

                  <div style={{ overflowX: 'auto' }}>
                    <table className="gov-dense" style={{ width: '100%', borderCollapse: 'collapse' }}>
                      <thead>
                        <tr>
                          <th style={{ textAlign: 'left' }}>Judge / Bench</th>
                          <th style={{ textAlign: 'left' }}>Court</th>
                          <th style={{ textAlign: 'right' }}>Active Caseload</th>
                          <th style={{ textAlign: 'right' }}>Nearing Deadline</th>
                          <th style={{ textAlign: 'right' }}>Avg. Disposal (days)</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filtered.map((row) => (
                          <tr key={row.id}>
                            <td>
                              <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--foreground)' }}>
                                {row.judgeBench}
                              </span>
                            </td>
                            <td>
                              <span style={{ fontSize: 12, color: 'var(--muted-foreground)' }}>{row.court}</span>
                            </td>
                            <td style={{ textAlign: 'right' }}>
                              <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--foreground)', fontVariantNumeric: 'tabular-nums' }}>
                                {row.activeCaseload.toLocaleString('en-IN')}
                              </span>
                            </td>
                            <td style={{ textAlign: 'right' }}>
                              <span
                                style={{
                                  fontSize: 12,
                                  fontWeight: 600,
                                  color: row.casesNearingDeadline > 30 ? 'var(--compliance-red)' : row.casesNearingDeadline > 15 ? 'var(--compliance-amber)' : 'var(--compliance-green)',
                                  fontVariantNumeric: 'tabular-nums',
                                }}
                              >
                                {row.casesNearingDeadline}
                              </span>
                            </td>
                            <td style={{ textAlign: 'right' }}>
                              <span style={{ fontSize: 13, color: 'var(--muted-foreground)', fontVariantNumeric: 'tabular-nums' }}>
                                {row.avgDisposalDays}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Court Hierarchy */}
                <div className="glass-card" style={{ borderRadius: 14, padding: '20px 24px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
                    <Landmark size={16} style={{ color: 'var(--accent)' }} />
                    <h2 style={{ fontSize: 15, fontWeight: 700, color: 'var(--foreground)', margin: 0 }}>
                      Court Hierarchy &amp; Routing Reference
                    </h2>
                  </div>
                  <p style={{ fontSize: 12, color: 'var(--muted-foreground)', marginBottom: 20 }}>
                    Static reference — appellate routing structure under the Indian judicial system.
                  </p>
                  <CourtTreeNode node={courtHierarchy} />
                  <div
                    style={{
                      marginTop: 20,
                      padding: '10px 14px',
                      background: 'rgba(6,182,212,0.05)',
                      border: '1px solid rgba(6,182,212,0.12)',
                      borderRadius: 8,
                    }}
                  >
                    <p style={{ fontSize: 11, color: 'var(--muted-foreground)', margin: 0, lineHeight: 1.6 }}>
                      This is a static reference diagram. Actual routing decisions are made by the respective court registries per the Code of Civil Procedure and applicable High Court Rules.
                    </p>
                  </div>
                </div>
              </div>

              {/* Right column — NJDG Sync */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                <div className="glass-card" style={{ borderRadius: 14, padding: '20px 20px 24px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 18 }}>
                    <RefreshCw size={15} style={{ color: 'var(--accent)' }} />
                    <h2 style={{ fontSize: 14, fontWeight: 700, color: 'var(--foreground)', margin: 0 }}>
                      eCourts / NJDG Sync Status
                    </h2>
                  </div>

                  {/* Status indicator */}
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                      padding: '12px 14px',
                      background: syncStatus === 'ok' ?'rgba(74,222,128,0.06)'
                        : syncStatus === 'stale' ?'rgba(251,191,36,0.06)' :'rgba(6,182,212,0.06)',
                      border: `1px solid ${syncStatus === 'ok' ? 'rgba(74,222,128,0.2)' : syncStatus === 'stale' ? 'rgba(251,191,36,0.2)' : 'rgba(6,182,212,0.2)'}`,
                      borderRadius: 10,
                      marginBottom: 16,
                    }}
                  >
                    {syncStatus === 'ok' && <CheckCircle2 size={16} style={{ color: 'var(--compliance-green)', flexShrink: 0 }} />}
                    {syncStatus === 'stale' && <AlertCircle size={16} style={{ color: 'var(--compliance-amber)', flexShrink: 0 }} />}
                    {syncStatus === 'syncing' && <Clock size={16} style={{ color: 'var(--accent)', flexShrink: 0, animation: 'spin 1s linear infinite' }} />}
                    <div>
                      <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--foreground)', margin: 0 }}>
                        {syncStatus === 'ok' ? 'Synced' : syncStatus === 'stale' ? 'Sync Stale' : 'Syncing…'}
                      </p>
                      <p style={{ fontSize: 11, color: 'var(--muted-foreground)', margin: 0 }}>
                        {syncStatus === 'syncing' ? 'Fetching from NJDG…' : `Last synced: ${lastSync}`}
                      </p>
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 20 }}>
                    {[
                      { label: 'Data Source', value: 'NJDG v3 API' },
                      { label: 'Sync Interval', value: 'Every 6 hours' },
                      { label: 'Courts Covered', value: '25 High Courts + District' },
                      { label: 'Records Synced', value: '4,218 active cases' },
                    ].map((item) => (
                      <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: 12, color: 'var(--muted-foreground)' }}>{item.label}</span>
                        <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--foreground)' }}>{item.value}</span>
                      </div>
                    ))}
                  </div>

                  <button
                    onClick={handleSync}
                    disabled={syncing}
                    style={{
                      width: '100%',
                      padding: '9px 14px',
                      background: syncing ? 'rgba(6,182,212,0.15)' : 'rgba(6,182,212,0.1)',
                      border: '1px solid rgba(6,182,212,0.25)',
                      borderRadius: 8,
                      color: 'var(--accent)',
                      fontSize: 13,
                      fontWeight: 600,
                      cursor: syncing ? 'not-allowed' : 'pointer',
                      fontFamily: 'var(--font-sans)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 8,
                      transition: 'background 150ms ease',
                    }}
                  >
                    <RefreshCw size={13} style={{ animation: syncing ? 'spin 1s linear infinite' : 'none' }} />
                    {syncing ? 'Syncing…' : 'Sync Now'}
                  </button>
                </div>

                {/* Summary stats */}
                <div className="glass-card" style={{ borderRadius: 14, padding: '18px 20px' }}>
                  <h3 style={{ fontSize: 13, fontWeight: 700, color: 'var(--foreground)', marginBottom: 14 }}>
                    National Summary
                  </h3>
                  {[
                    { label: 'Total Judges (Pilot)', value: rosterData.length, color: 'var(--accent)' },
                    { label: 'Total Active Cases', value: rosterData.reduce((s, r) => s + r.activeCaseload, 0).toLocaleString('en-IN'), color: 'var(--foreground)' },
                    { label: 'Cases Nearing Deadline', value: rosterData.reduce((s, r) => s + r.casesNearingDeadline, 0), color: 'var(--compliance-amber)' },
                    { label: 'Avg. Disposal (days)', value: Math.round(rosterData.reduce((s, r) => s + r.avgDisposalDays, 0) / rosterData.length), color: 'var(--muted-foreground)' },
                  ].map((item) => (
                    <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid rgba(30,41,59,0.5)' }}>
                      <span style={{ fontSize: 12, color: 'var(--muted-foreground)' }}>{item.label}</span>
                      <span style={{ fontSize: 14, fontWeight: 700, color: item.color, fontVariantNumeric: 'tabular-nums' }}>{item.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </main>
        </div>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </ProtectedLayout>
  );
}
