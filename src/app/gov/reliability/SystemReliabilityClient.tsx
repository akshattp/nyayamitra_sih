'use client';

import React from 'react';
import { ShieldCheck, Zap, AlertCircle, Clock, TrendingUp } from 'lucide-react';

// ─── Mock data ────────────────────────────────────────────────────────────────

const SCORECARD_DATA = [
  {
    id: 'verified-citation',
    label: 'Verified Citation Rate',
    value: 94.7,
    unit: '%',
    description: 'Citations cross-verified against SCC Online, Manupatra, and Indian Kanoon',
    trend: '+1.2pp vs last quarter',
    trendDir: 'up' as const,
    color: 'var(--compliance-green)',
    icon: <ShieldCheck size={20} />,
    lowerIsBetter: false,
  },
  {
    id: 'recall-at-10',
    label: 'Recall@10',
    value: 88.3,
    unit: '%',
    description: 'Relevant precedents retrieved in top-10 results across 2,400 test queries',
    trend: '+0.8pp vs last quarter',
    trendDir: 'up' as const,
    color: 'var(--accent)',
    icon: <TrendingUp size={20} />,
    lowerIsBetter: false,
  },
  {
    id: 'hallucination-rate',
    label: 'Hallucination Rate',
    value: 1.4,
    unit: '%',
    description: 'Citations generated that do not correspond to real judgments — lower is better',
    trend: '-0.3pp vs last quarter',
    trendDir: 'down' as const,
    color: 'var(--compliance-green)',
    icon: <AlertCircle size={20} />,
    lowerIsBetter: true,
  },
  {
    id: 'avg-latency',
    label: 'Avg. Verification Latency',
    value: 2.8,
    unit: 's',
    description: 'End-to-end time from query submission to verified citation response',
    trend: '-0.4s vs last quarter',
    trendDir: 'down' as const,
    color: 'var(--compliance-green)',
    icon: <Clock size={20} />,
    lowerIsBetter: true,
  },
];

const USAGE_DATA = [
  { id: 'u-01', jurisdiction: 'Uttar Pradesh', court: 'Allahabad High Court', activeAdvocates: 1842, researchSessions: 14320, avgTimeToReportMins: 18 },
  { id: 'u-02', jurisdiction: 'Maharashtra', court: 'Bombay High Court', activeAdvocates: 1614, researchSessions: 12840, avgTimeToReportMins: 21 },
  { id: 'u-03', jurisdiction: 'Tamil Nadu', court: 'Madras High Court', activeAdvocates: 1388, researchSessions: 10920, avgTimeToReportMins: 19 },
  { id: 'u-04', jurisdiction: 'West Bengal', court: 'Calcutta High Court', activeAdvocates: 1102, researchSessions: 8640, avgTimeToReportMins: 24 },
  { id: 'u-05', jurisdiction: 'Karnataka', court: 'Karnataka High Court', activeAdvocates: 1076, researchSessions: 8210, avgTimeToReportMins: 20 },
  { id: 'u-06', jurisdiction: 'Delhi', court: 'Delhi High Court', activeAdvocates: 986, researchSessions: 7840, avgTimeToReportMins: 17 },
  { id: 'u-07', jurisdiction: 'Rajasthan', court: 'Rajasthan High Court', activeAdvocates: 924, researchSessions: 7120, avgTimeToReportMins: 22 },
  { id: 'u-08', jurisdiction: 'Madhya Pradesh', court: 'MP High Court', activeAdvocates: 876, researchSessions: 6840, avgTimeToReportMins: 23 },
  { id: 'u-09', jurisdiction: 'Gujarat', court: 'Gujarat High Court', activeAdvocates: 812, researchSessions: 6420, avgTimeToReportMins: 19 },
  { id: 'u-10', jurisdiction: 'Bihar', court: 'Patna High Court', activeAdvocates: 748, researchSessions: 5920, avgTimeToReportMins: 26 },
  { id: 'u-11', jurisdiction: 'Andhra Pradesh', court: 'AP High Court', activeAdvocates: 682, researchSessions: 5340, avgTimeToReportMins: 21 },
  { id: 'u-12', jurisdiction: 'Telangana', court: 'Telangana High Court', activeAdvocates: 644, researchSessions: 5120, avgTimeToReportMins: 20 },
  { id: 'u-13', jurisdiction: 'Kerala', court: 'Kerala High Court', activeAdvocates: 612, researchSessions: 4840, avgTimeToReportMins: 18 },
  { id: 'u-14', jurisdiction: 'Odisha', court: 'Orissa High Court', activeAdvocates: 524, researchSessions: 4120, avgTimeToReportMins: 25 },
  { id: 'u-15', jurisdiction: 'Punjab', court: 'Punjab & Haryana HC', activeAdvocates: 498, researchSessions: 3920, avgTimeToReportMins: 22 },
];

export default function SystemReliabilityClient() {
  return (
    <div className="space-y-6">

      {/* ── Citation Reliability Scorecard ──────────────────────────────── */}
      <section>
        <div className="flex items-center gap-2 mb-4">
          <ShieldCheck size={14} style={{ color: 'var(--accent)' }} />
          <h2 className="text-foreground font-semibold" style={{ fontSize: '14px' }}>
            Citation Reliability Scorecard
          </h2>
          <span
            className="rounded-full px-2 py-0.5"
            style={{ background: 'rgba(6,182,212,0.1)', border: '1px solid rgba(6,182,212,0.2)', fontSize: '10px', color: 'var(--accent)', fontWeight: 600 }}
          >
            Computed 21 Aug 2026, 14:00 IST
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {SCORECARD_DATA.map((card) => (
            <div
              key={card.id}
              className="rounded-xl p-5"
              style={{ background: 'rgba(17,24,39,0.85)', border: '1px solid rgba(30,41,59,0.9)' }}
            >
              {/* Icon + label */}
              <div className="flex items-start justify-between mb-3">
                <div
                  className="w-9 h-9 rounded-lg flex items-center justify-center"
                  style={{ background: 'rgba(6,182,212,0.1)', color: card.color }}
                >
                  {card.icon}
                </div>
                {/* Trend badge */}
                <span
                  className="rounded-full px-2 py-0.5"
                  style={{
                    fontSize: '10px',
                    fontWeight: 600,
                    background: card.trendDir === 'up' && !card.lowerIsBetter ?'rgba(74,222,128,0.1)'
                      : card.trendDir === 'down'&& card.lowerIsBetter ?'rgba(74,222,128,0.1)' :'rgba(248,113,113,0.1)',
                    color: card.trendDir === 'up'&& !card.lowerIsBetter ?'var(--compliance-green)'
                      : card.trendDir === 'down'&& card.lowerIsBetter ?'var(--compliance-green)' :'var(--compliance-red)',
                    border: '1px solid rgba(255,255,255,0.06)',
                  }}
                >
                  {card.trend}
                </span>
              </div>

              {/* Big number */}
              <p
                className="font-bold"
                style={{ fontSize: '36px', letterSpacing: '-0.03em', color: card.color, lineHeight: 1 }}
              >
                {card.value}
                <span style={{ fontSize: '18px', fontWeight: 600, marginLeft: '2px' }}>{card.unit}</span>
              </p>

              {/* Label */}
              <p className="text-foreground font-semibold mt-1" style={{ fontSize: '13px' }}>
                {card.label}
              </p>
              {card.lowerIsBetter && (
                <span
                  className="inline-block rounded px-1.5 py-0.5 mt-1"
                  style={{ fontSize: '10px', background: 'rgba(6,182,212,0.08)', color: 'var(--accent)', fontWeight: 600 }}
                >
                  Lower is better
                </span>
              )}

              {/* Description */}
              <p className="text-muted-foreground mt-2" style={{ fontSize: '11px', lineHeight: 1.5 }}>
                {card.description}
              </p>
            </div>
          ))}
        </div>

        {/* Methodology note */}
        <div
          className="mt-4 rounded-lg px-4 py-3 flex items-start gap-2"
          style={{ background: 'rgba(6,182,212,0.04)', border: '1px solid rgba(6,182,212,0.12)' }}
        >
          <Zap size={13} style={{ color: 'var(--accent)', flexShrink: 0, marginTop: '1px' }} />
          <p className="text-muted-foreground" style={{ fontSize: '12px', lineHeight: 1.6 }}>
            <strong className="text-foreground">Methodology:</strong> Scores are computed weekly against a curated golden-set of 2,400 verified Indian legal queries spanning Supreme Court, High Court, and Tribunal precedents. Hallucination detection uses cross-reference matching against SCC Online, Manupatra, and Indian Kanoon citation databases. No individual case content is used in aggregate scoring.
          </p>
        </div>
      </section>

      {/* ── Aggregate Usage Reporting ────────────────────────────────────── */}
      <section
        className="rounded-xl p-5"
        style={{ background: 'rgba(17,24,39,0.85)', border: '1px solid rgba(30,41,59,0.9)' }}
      >
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-foreground font-semibold" style={{ fontSize: '14px' }}>
              Aggregate Usage Reporting — All India
            </h2>
            <p className="text-muted-foreground" style={{ fontSize: '12px', marginTop: '2px' }}>
              Privacy-respecting aggregate counts only — no litigant names, no case titles
            </p>
          </div>
          <span
            className="rounded-full px-2.5 py-1"
            style={{ background: 'rgba(74,222,128,0.08)', border: '1px solid rgba(74,222,128,0.2)', fontSize: '11px', color: 'var(--compliance-green)', fontWeight: 600 }}
          >
            DPDP Compliant — Aggregate Only
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full gov-dense" style={{ borderCollapse: 'separate', borderSpacing: 0 }}>
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(30,41,59,0.8)' }}>
                {['Jurisdiction', 'High Court', 'Active Advocates', 'Research Sessions', 'Avg. Time-to-Report'].map((col) => (
                  <th
                    key={col}
                    className="text-left text-muted-foreground"
                    style={{ fontSize: '11px', fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase', padding: '8px 12px', whiteSpace: 'nowrap' }}
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {USAGE_DATA.map((row, idx) => (
                <tr
                  key={row.id}
                  style={{
                    borderBottom: '1px solid rgba(30,41,59,0.4)',
                    background: idx % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.01)',
                  }}
                >
                  <td className="text-foreground font-medium" style={{ fontSize: '13px', padding: '8px 12px' }}>
                    {row.jurisdiction}
                  </td>
                  <td className="text-muted-foreground" style={{ fontSize: '12px', padding: '8px 12px' }}>
                    {row.court}
                  </td>
                  <td style={{ padding: '8px 12px' }}>
                    <span className="text-foreground font-semibold" style={{ fontSize: '13px' }}>
                      {row.activeAdvocates.toLocaleString()}
                    </span>
                  </td>
                  <td style={{ padding: '8px 12px' }}>
                    <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--accent)' }}>
                      {row.researchSessions.toLocaleString()}
                    </span>
                  </td>
                  <td style={{ padding: '8px 12px' }}>
                    <span
                      className="rounded-full px-2 py-0.5"
                      style={{
                        fontSize: '12px',
                        fontWeight: 600,
                        background: row.avgTimeToReportMins <= 20 ? 'rgba(74,222,128,0.1)' : 'rgba(245,158,11,0.1)',
                        color: row.avgTimeToReportMins <= 20 ? 'var(--compliance-green)' : 'var(--compliance-amber)',
                        border: `1px solid ${row.avgTimeToReportMins <= 20 ? 'rgba(74,222,128,0.2)' : 'rgba(245,158,11,0.2)'}`,
                      }}
                    >
                      {row.avgTimeToReportMins} min
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr style={{ borderTop: '1px solid rgba(30,41,59,0.8)' }}>
                <td colSpan={2} className="text-muted-foreground font-semibold" style={{ fontSize: '12px', padding: '10px 12px' }}>
                  All India Total (15 jurisdictions shown)
                </td>
                <td className="text-foreground font-bold" style={{ fontSize: '13px', padding: '10px 12px' }}>
                  {USAGE_DATA.reduce((a, r) => a + r.activeAdvocates, 0).toLocaleString()}
                </td>
                <td style={{ fontSize: '13px', fontWeight: 700, padding: '10px 12px', color: 'var(--accent)' }}>
                  {USAGE_DATA.reduce((a, r) => a + r.researchSessions, 0).toLocaleString()}
                </td>
                <td className="text-muted-foreground" style={{ fontSize: '12px', padding: '10px 12px' }}>
                  {Math.round(USAGE_DATA.reduce((a, r) => a + r.avgTimeToReportMins, 0) / USAGE_DATA.length)} min avg
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>
    </div>
  );
}
