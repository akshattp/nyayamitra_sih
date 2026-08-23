'use client';

import React, { useState, useMemo } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { MapPin, TrendingUp, TrendingDown, BarChart2, PieChart as PieChartIcon, Activity } from 'lucide-react';

// ─── India-wide mock data ─────────────────────────────────────────────────────

const ALL_INDIA_HEATMAP = [
  { state: 'Andhra Pradesh', court: 'AP High Court', complianceRate: 0.81, caseCount: 12400 },
  { state: 'Arunachal Pradesh', court: 'Gauhati HC (Itanagar Bench)', complianceRate: 0.88, caseCount: 1200 },
  { state: 'Assam', court: 'Gauhati High Court', complianceRate: 0.74, caseCount: 9800 },
  { state: 'Bihar', court: 'Patna High Court', complianceRate: 0.61, caseCount: 28700 },
  { state: 'Chhattisgarh', court: 'Chhattisgarh High Court', complianceRate: 0.76, caseCount: 8900 },
  { state: 'Goa', court: 'Bombay HC (Goa Bench)', complianceRate: 0.91, caseCount: 2100 },
  { state: 'Gujarat', court: 'Gujarat High Court', complianceRate: 0.83, caseCount: 19600 },
  { state: 'Haryana', court: 'Punjab & Haryana HC', complianceRate: 0.72, caseCount: 14200 },
  { state: 'Himachal Pradesh', court: 'Himachal Pradesh HC', complianceRate: 0.86, caseCount: 3400 },
  { state: 'Jharkhand', court: 'Jharkhand High Court', complianceRate: 0.67, caseCount: 11200 },
  { state: 'Karnataka', court: 'Karnataka High Court', complianceRate: 0.79, caseCount: 22100 },
  { state: 'Kerala', court: 'Kerala High Court', complianceRate: 0.84, caseCount: 16800 },
  { state: 'Madhya Pradesh', court: 'MP High Court', complianceRate: 0.69, caseCount: 24300 },
  { state: 'Maharashtra', court: 'Bombay High Court', complianceRate: 0.78, caseCount: 31400 },
  { state: 'Manipur', court: 'Manipur High Court', complianceRate: 0.82, caseCount: 1800 },
  { state: 'Meghalaya', court: 'Meghalaya High Court', complianceRate: 0.87, caseCount: 1100 },
  { state: 'Mizoram', court: 'Gauhati HC (Aizawl Bench)', complianceRate: 0.89, caseCount: 900 },
  { state: 'Nagaland', court: 'Gauhati HC (Kohima Bench)', complianceRate: 0.85, caseCount: 1000 },
  { state: 'Odisha', court: 'Orissa High Court', complianceRate: 0.73, caseCount: 13600 },
  { state: 'Punjab', court: 'Punjab & Haryana HC', complianceRate: 0.71, caseCount: 15900 },
  { state: 'Rajasthan', court: 'Rajasthan High Court', complianceRate: 0.66, caseCount: 26800 },
  { state: 'Sikkim', court: 'Sikkim High Court', complianceRate: 0.93, caseCount: 600 },
  { state: 'Tamil Nadu', court: 'Madras High Court', complianceRate: 0.80, caseCount: 27300 },
  { state: 'Telangana', court: 'Telangana High Court', complianceRate: 0.77, caseCount: 14700 },
  { state: 'Tripura', court: 'Tripura High Court', complianceRate: 0.84, caseCount: 2200 },
  { state: 'Uttar Pradesh', court: 'Allahabad High Court', complianceRate: 0.58, caseCount: 62400 },
  { state: 'Uttarakhand', court: 'Uttarakhand High Court', complianceRate: 0.80, caseCount: 5600 },
  { state: 'West Bengal', court: 'Calcutta High Court', complianceRate: 0.70, caseCount: 21800 },
  { state: 'Delhi', court: 'Delhi High Court', complianceRate: 0.75, caseCount: 18900 },
  { state: 'J&K', court: 'J&K & Ladakh HC', complianceRate: 0.79, caseCount: 6200 },
  { state: 'Ladakh', court: 'J&K & Ladakh HC (Leh Bench)', complianceRate: 0.90, caseCount: 400 },
  { state: 'Chandigarh', court: 'Punjab & Haryana HC', complianceRate: 0.74, caseCount: 3100 },
  { state: 'Puducherry', court: 'Madras HC (Puducherry Bench)', complianceRate: 0.82, caseCount: 1400 },
  { state: 'Andaman & Nicobar', court: 'Calcutta HC (A&N Bench)', complianceRate: 0.88, caseCount: 500 },
  { state: 'Lakshadweep', court: 'Kerala HC (Lakshadweep)', complianceRate: 0.94, caseCount: 120 },
  { state: 'D&NH & D&D', court: 'Bombay HC (Goa Bench)', complianceRate: 0.86, caseCount: 800 },
];

const TREND_DATA = [
  { month: 'Jan 2026', pendencyCount: 412000, complianceRate: 71.2, breachedCases: 18400 },
  { month: 'Feb 2026', pendencyCount: 408500, complianceRate: 72.1, breachedCases: 17900 },
  { month: 'Mar 2026', pendencyCount: 415200, complianceRate: 70.8, breachedCases: 19200 },
  { month: 'Apr 2026', pendencyCount: 410800, complianceRate: 73.4, breachedCases: 17100 },
  { month: 'May 2026', pendencyCount: 406100, complianceRate: 74.6, breachedCases: 16400 },
  { month: 'Jun 2026', pendencyCount: 401700, complianceRate: 75.8, breachedCases: 15800 },
  { month: 'Jul 2026', pendencyCount: 398400, complianceRate: 76.3, breachedCases: 15200 },
  { month: 'Aug 2026', pendencyCount: 394200, complianceRate: 77.1, breachedCases: 14600 },
];

const CASE_TYPE_DATA = [
  { name: 'Civil Disputes', value: 38, color: '#2563eb' },
  { name: 'Criminal Matters', value: 29, color: '#f59e0b' },
  { name: 'Constitutional / Writ', value: 14, color: '#06b6d4' },
  { name: 'Commercial / IP', value: 9, color: '#4ade80' },
  { name: 'Family / Matrimonial', value: 6, color: '#a78bfa' },
  { name: 'Other', value: 4, color: '#94a3b8' },
];

// ─── Heatmap cell color ───────────────────────────────────────────────────────

function heatmapColor(rate: number): string {
  if (rate >= 0.85) return 'rgba(74,222,128,0.85)';   // green
  if (rate >= 0.75) return 'rgba(74,222,128,0.45)';   // light green
  if (rate >= 0.65) return 'rgba(245,158,11,0.55)';   // amber
  if (rate >= 0.55) return 'rgba(248,113,113,0.55)';  // light red
  return 'rgba(248,113,113,0.85)';                     // red
}

function heatmapTextColor(rate: number): string {
  return rate >= 0.65 ? '#e2e8f0' : '#fef2f2';
}

// ─── Custom tooltip ───────────────────────────────────────────────────────────

const BenchmarkTooltip = ({ active, payload, label }: { active?: boolean; payload?: { value: number }[]; label?: string }) => {
  if (!active || !payload?.length) return null;
  return (
    <div
      className="rounded-lg px-3 py-2"
      style={{ background: '#0f172a', border: '1px solid #1e293b', fontSize: '12px' }}
    >
      <p className="text-foreground font-semibold mb-1">{label}</p>
      <p style={{ color: 'var(--accent)' }}>Compliance: {payload[0].value}%</p>
    </div>
  );
};

const TrendTooltip = ({ active, payload, label }: { active?: boolean; payload?: { value: number; name: string }[]; label?: string }) => {
  if (!active || !payload?.length) return null;
  return (
    <div
      className="rounded-lg px-3 py-2 space-y-1"
      style={{ background: '#0f172a', border: '1px solid #1e293b', fontSize: '12px' }}
    >
      <p className="text-foreground font-semibold">{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: i === 0 ? 'var(--accent)' : 'var(--compliance-amber)' }}>
          {p.name}: {typeof p.value === 'number' && p.value > 1000 ? p.value.toLocaleString() : `${p.value}%`}
        </p>
      ))}
    </div>
  );
};

// ─── Main component ───────────────────────────────────────────────────────────

export default function JurisdictionAnalyticsClient() {
  const [selectedState, setSelectedState] = useState<string | null>(null);
  const [heatmapSearch, setHeatmapSearch] = useState('');
  const [trendMetric, setTrendMetric] = useState<'complianceRate' | 'pendencyCount'>('complianceRate');

  const benchmarkData = useMemo(() =>
    [...ALL_INDIA_HEATMAP]
      .sort((a, b) => b.complianceRate - a.complianceRate)
      .map((d) => ({ court: d.state, complianceRate: Math.round(d.complianceRate * 100) })),
    []
  );

  const filteredHeatmap = useMemo(() => {
    if (!heatmapSearch.trim()) return ALL_INDIA_HEATMAP;
    const q = heatmapSearch.toLowerCase();
    return ALL_INDIA_HEATMAP.filter(
      (d) => d.state.toLowerCase().includes(q) || d.court.toLowerCase().includes(q)
    );
  }, [heatmapSearch]);

  const nationalAvg = useMemo(() => {
    const sum = ALL_INDIA_HEATMAP.reduce((acc, d) => acc + d.complianceRate, 0);
    return Math.round((sum / ALL_INDIA_HEATMAP.length) * 100);
  }, []);

  const totalCases = useMemo(() =>
    ALL_INDIA_HEATMAP.reduce((acc, d) => acc + d.caseCount, 0),
    []
  );

  const selectedData = selectedState
    ? ALL_INDIA_HEATMAP.find((d) => d.state === selectedState)
    : null;

  return (
    <div className="space-y-6">
      {/* Summary strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'States / UTs Covered', value: '36', color: 'var(--accent)', icon: <MapPin size={16} /> },
          { label: 'National Avg. Compliance', value: `${nationalAvg}%`, color: 'var(--compliance-amber)', icon: <TrendingUp size={16} /> },
          { label: 'Total Pending (All India)', value: totalCases.toLocaleString(), color: 'var(--compliance-red)', icon: <Activity size={16} /> },
          { label: 'Best Performing State', value: 'Lakshadweep (94%)', color: 'var(--compliance-green)', icon: <TrendingDown size={16} /> },
        ].map((card) => (
          <div
            key={card.label}
            className="rounded-xl p-4"
            style={{ background: 'rgba(17,24,39,0.85)', border: '1px solid rgba(30,41,59,0.9)' }}
          >
            <div className="flex items-center gap-2 mb-2" style={{ color: card.color }}>
              {card.icon}
              <span style={{ fontSize: '11px', fontWeight: 600, letterSpacing: '0.04em', textTransform: 'uppercase' }}>
                {card.label}
              </span>
            </div>
            <p className="text-foreground" style={{ fontSize: '22px', fontWeight: 700, letterSpacing: '-0.02em' }}>
              {card.value}
            </p>
          </div>
        ))}
      </div>

      {/* ── Compliance Heatmap ─────────────────────────────────────────────── */}
      <section
        className="rounded-xl p-5"
        style={{ background: 'rgba(17,24,39,0.85)', border: '1px solid rgba(30,41,59,0.9)' }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-foreground font-semibold" style={{ fontSize: '14px' }}>
              <MapPin size={14} className="inline mr-1.5" style={{ color: 'var(--accent)' }} />
              State / UT Compliance Heatmap — All India
            </h2>
            <p className="text-muted-foreground" style={{ fontSize: '12px', marginTop: '2px' }}>
              Click any cell to view state details · Color scale: green (≥85%) → amber (65–74%) → red (&lt;55%)
            </p>
          </div>
          <input
            type="search"
            placeholder="Filter state or court…"
            value={heatmapSearch}
            onChange={(e) => setHeatmapSearch(e.target.value)}
            className="search-input"
            style={{ width: '200px' }}
            aria-label="Filter heatmap"
          />
        </div>

        {/* Heatmap grid */}
        <div
          className="grid gap-1.5"
          style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))' }}
        >
          {filteredHeatmap.map((cell) => (
            <button
              key={cell.state}
              onClick={() => setSelectedState(selectedState === cell.state ? null : cell.state)}
              className="rounded-lg p-2.5 text-left transition-all"
              style={{
                background: heatmapColor(cell.complianceRate),
                border: selectedState === cell.state
                  ? '2px solid var(--accent)'
                  : '1px solid rgba(255,255,255,0.08)',
                cursor: 'pointer',
              }}
              title={`${cell.state}: ${Math.round(cell.complianceRate * 100)}% compliance · ${cell.caseCount.toLocaleString()} cases`}
            >
              <p style={{ fontSize: '11px', fontWeight: 700, color: heatmapTextColor(cell.complianceRate), lineHeight: 1.2 }}>
                {cell.state}
              </p>
              <p style={{ fontSize: '13px', fontWeight: 800, color: heatmapTextColor(cell.complianceRate), marginTop: '2px' }}>
                {Math.round(cell.complianceRate * 100)}%
              </p>
            </button>
          ))}
        </div>

        {/* Selected state detail */}
        {selectedData && (
          <div
            className="mt-4 rounded-lg p-4 flex flex-wrap gap-6"
            style={{ background: 'rgba(6,182,212,0.06)', border: '1px solid rgba(6,182,212,0.2)' }}
          >
            <div>
              <p className="text-muted-foreground" style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>State / UT</p>
              <p className="text-foreground font-semibold" style={{ fontSize: '14px' }}>{selectedData.state}</p>
            </div>
            <div>
              <p className="text-muted-foreground" style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>High Court</p>
              <p className="text-foreground font-semibold" style={{ fontSize: '14px' }}>{selectedData.court}</p>
            </div>
            <div>
              <p className="text-muted-foreground" style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Compliance Rate</p>
              <p style={{ fontSize: '14px', fontWeight: 700, color: heatmapColor(selectedData.complianceRate).includes('74,222') ? 'var(--compliance-green)' : 'var(--compliance-amber)' }}>
                {Math.round(selectedData.complianceRate * 100)}%
              </p>
            </div>
            <div>
              <p className="text-muted-foreground" style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Pending Cases</p>
              <p className="text-foreground font-semibold" style={{ fontSize: '14px' }}>{selectedData.caseCount.toLocaleString()}</p>
            </div>
            <div>
              <p className="text-muted-foreground" style={{ fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>vs National Avg</p>
              <p style={{ fontSize: '14px', fontWeight: 700, color: selectedData.complianceRate * 100 >= nationalAvg ? 'var(--compliance-green)' : 'var(--compliance-red)' }}>
                {selectedData.complianceRate * 100 >= nationalAvg ? '+' : ''}{Math.round(selectedData.complianceRate * 100 - nationalAvg)}pp
              </p>
            </div>
          </div>
        )}
      </section>

      {/* ── Cross-Jurisdiction Benchmarking ───────────────────────────────── */}
      <section
        className="rounded-xl p-5"
        style={{ background: 'rgba(17,24,39,0.85)', border: '1px solid rgba(30,41,59,0.9)' }}
      >
        <div className="flex items-center gap-2 mb-4">
          <BarChart2 size={14} style={{ color: 'var(--accent)' }} />
          <h2 className="text-foreground font-semibold" style={{ fontSize: '14px' }}>
            Cross-Jurisdiction Benchmarking — Compliance Rate % (All States/UTs, sorted)
          </h2>
        </div>
        <div style={{ height: '320px' }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={benchmarkData}
              margin={{ top: 4, right: 8, left: -20, bottom: 60 }}
              barCategoryGap="20%"
            >
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(30,41,59,0.6)" vertical={false} />
              <XAxis
                dataKey="court"
                tick={{ fill: '#64748b', fontSize: 9 }}
                angle={-55}
                textAnchor="end"
                interval={0}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                domain={[0, 100]}
                tick={{ fill: '#64748b', fontSize: 10 }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => `${v}%`}
              />
              <Tooltip content={<BenchmarkTooltip />} cursor={{ fill: 'rgba(6,182,212,0.06)' }} />
              <Bar
                dataKey="complianceRate"
                name="Compliance Rate"
                radius={[3, 3, 0, 0]}
              >
                {benchmarkData.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={
                      entry.complianceRate >= 85
                        ? '#4ade80'
                        : entry.complianceRate >= 75
                        ? '#06b6d4'
                        : entry.complianceRate >= 65
                        ? '#f59e0b' :'#f87171'
                    }
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        {/* Legend */}
        <div className="flex flex-wrap gap-4 mt-2 justify-center">
          {[
            { color: '#4ade80', label: '≥85% On Track' },
            { color: '#06b6d4', label: '75–84% Good' },
            { color: '#f59e0b', label: '65–74% Approaching' },
            { color: '#f87171', label: '<65% At Risk' },
          ].map((l) => (
            <div key={l.label} className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-sm" style={{ background: l.color }} />
              <span className="text-muted-foreground" style={{ fontSize: '11px' }}>{l.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ── Historical Pendency Trend ──────────────────────────────────────── */}
      <section
        className="rounded-xl p-5"
        style={{ background: 'rgba(17,24,39,0.85)', border: '1px solid rgba(30,41,59,0.9)' }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2">
            <Activity size={14} style={{ color: 'var(--accent)' }} />
            <h2 className="text-foreground font-semibold" style={{ fontSize: '14px' }}>
              Historical Pendency Trend — All India (Jan–Aug 2026)
            </h2>
          </div>
          <div className="flex gap-2">
            {(['complianceRate', 'pendencyCount'] as const).map((m) => (
              <button
                key={m}
                onClick={() => setTrendMetric(m)}
                className="rounded-md px-3 py-1.5 transition-colors"
                style={{
                  fontSize: '11px',
                  fontWeight: 600,
                  background: trendMetric === m ? 'rgba(6,182,212,0.15)' : 'transparent',
                  border: trendMetric === m ? '1px solid rgba(6,182,212,0.3)' : '1px solid rgba(30,41,59,0.6)',
                  color: trendMetric === m ? 'var(--accent)' : 'var(--muted-foreground)',
                }}
              >
                {m === 'complianceRate' ? 'Compliance Rate' : 'Pendency Count'}
              </button>
            ))}
          </div>
        </div>
        <div style={{ height: '240px' }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={TREND_DATA} margin={{ top: 4, right: 8, left: -10, bottom: 0 }}>
              <defs>
                <linearGradient id="trendGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(30,41,59,0.6)" vertical={false} />
              <XAxis
                dataKey="month"
                tick={{ fill: '#64748b', fontSize: 10 }}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                tick={{ fill: '#64748b', fontSize: 10 }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => trendMetric === 'complianceRate' ? `${v}%` : (v / 1000).toFixed(0) + 'k'}
              />
              <Tooltip content={<TrendTooltip />} />
              <Area
                type="monotone"
                dataKey={trendMetric}
                name={trendMetric === 'complianceRate' ? 'Compliance Rate' : 'Pending Cases'}
                stroke="#06b6d4"
                strokeWidth={2}
                fill="url(#trendGrad)"
                dot={{ fill: '#06b6d4', r: 3, strokeWidth: 0 }}
                activeDot={{ r: 5, fill: '#06b6d4' }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* ── Case-Type Classification ───────────────────────────────────────── */}
      <section
        className="rounded-xl p-5"
        style={{ background: 'rgba(17,24,39,0.85)', border: '1px solid rgba(30,41,59,0.9)' }}
      >
        <div className="flex items-center gap-2 mb-4">
          <PieChartIcon size={14} style={{ color: 'var(--accent)' }} />
          <h2 className="text-foreground font-semibold" style={{ fontSize: '14px' }}>
            Case-Type Classification — All India Breakdown
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-8">
          <div style={{ width: 220, height: 220 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={CASE_TYPE_DATA}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={90}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {CASE_TYPE_DATA.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value: number) => [`${value}%`, 'Share']}
                  contentStyle={{ background: '#0f172a', border: '1px solid #1e293b', fontSize: '12px', borderRadius: '8px' }}
                  labelStyle={{ color: '#e2e8f0' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex-1 space-y-2">
            {CASE_TYPE_DATA.map((item) => (
              <div key={item.name} className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-sm flex-shrink-0" style={{ background: item.color }} />
                <span className="text-foreground flex-1" style={{ fontSize: '13px' }}>{item.name}</span>
                <div
                  className="rounded-full px-2 py-0.5"
                  style={{ background: 'rgba(255,255,255,0.05)', fontSize: '12px', fontWeight: 600, color: item.color }}
                >
                  {item.value}%
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
