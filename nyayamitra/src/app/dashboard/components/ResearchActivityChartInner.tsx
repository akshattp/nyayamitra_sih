'use client';
import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,  } from 'recharts';

const data = [
  { date: '03 Aug', sessions: 4, citations: 12, verifications: 9 },
  { date: '04 Aug', sessions: 2, citations: 6, verifications: 5 },
  { date: '05 Aug', sessions: 6, citations: 18, verifications: 14 },
  { date: '06 Aug', sessions: 3, citations: 9, verifications: 7 },
  { date: '07 Aug', sessions: 8, citations: 24, verifications: 21 },
  { date: '08 Aug', sessions: 5, citations: 15, verifications: 12 },
  { date: '09 Aug', sessions: 1, citations: 4, verifications: 3 },
  { date: '10 Aug', sessions: 7, citations: 21, verifications: 18 },
  { date: '11 Aug', sessions: 9, citations: 28, verifications: 25 },
  { date: '12 Aug', sessions: 4, citations: 13, verifications: 10 },
  { date: '13 Aug', sessions: 6, citations: 17, verifications: 14 },
  { date: '14 Aug', sessions: 11, citations: 33, verifications: 29 },
  { date: '15 Aug', sessions: 8, citations: 26, verifications: 22 },
  { date: '16 Aug', sessions: 6, citations: 19, verifications: 16 },
];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass-card-elevated px-4 py-3 shadow-elevated text-xs">
      <p className="font-semibold text-foreground mb-2">{label}</p>
      {payload.map((entry: any) => (
        <div key={`tooltip-${entry.name}`} className="flex items-center gap-2 mb-1">
          <div className="w-2 h-2 rounded-full" style={{ background: entry.color }} />
          <span className="text-muted-foreground capitalize">{entry.name}:</span>
          <span className="text-foreground font-semibold tabular-nums">{entry.value}</span>
        </div>
      ))}
    </div>
  );
};

export default function ResearchActivityChartInner() {
  return (
    <div className="glass-card p-5">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-semibold text-foreground">Research Activity</h3>
          <p className="text-xs text-muted-foreground mt-0.5">14-day overview — sessions, citations, verifications</p>
        </div>
        <div className="flex gap-4">
          {[
            { label: 'Sessions', color: '#2563eb' },
            { label: 'Citations', color: '#06b6d4' },
            { label: 'Verifications', color: '#4ade80' },
          ].map((l) => (
            <div key={`legend-${l.label}`} className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full" style={{ background: l.color }} />
              <span className="text-xs text-muted-foreground">{l.label}</span>
            </div>
          ))}
        </div>
      </div>
      <ResponsiveContainer width="100%" height={220}>
        <AreaChart data={data} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="gradSessions" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#2563eb" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="gradCitations" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.25} />
              <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="gradVerif" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#4ade80" stopOpacity={0.2} />
              <stop offset="95%" stopColor="#4ade80" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
          <XAxis
            dataKey="date"
            tick={{ fill: '#64748b', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: '#64748b', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip content={<CustomTooltip />} />
          <Area
            type="monotone"
            dataKey="sessions"
            stroke="#2563eb"
            strokeWidth={2}
            fill="url(#gradSessions)"
          />
          <Area
            type="monotone"
            dataKey="citations"
            stroke="#06b6d4"
            strokeWidth={2}
            fill="url(#gradCitations)"
          />
          <Area
            type="monotone"
            dataKey="verifications"
            stroke="#4ade80"
            strokeWidth={2}
            fill="url(#gradVerif)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}