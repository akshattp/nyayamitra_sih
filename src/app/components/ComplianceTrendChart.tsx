'use client';

import React from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

// Mock trend data — realistic variance with dips
// BACKEND: GET /api/gov/analytics/trend
const trendData = [
  { week: 'W1 Jun', rate: 84.2 },
  { week: 'W2 Jun', rate: 82.7 },
  { week: 'W3 Jun', rate: 81.1 },
  { week: 'W4 Jun', rate: 83.4 },
  { week: 'W1 Jul', rate: 85.0 },
  { week: 'W2 Jul', rate: 80.6 },
  { week: 'W3 Jul', rate: 78.9 },
  { week: 'W4 Jul', rate: 79.4 },
  { week: 'W1 Aug', rate: 77.2 },
  { week: 'W2 Aug', rate: 78.4 },
];

interface TooltipProps {
  active?: boolean;
  payload?: Array<{ value: number }>;
  label?: string;
}

function CustomTooltip({ active, payload, label }: TooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div
      className="rounded-lg px-3 py-2"
      style={{
        background: '#111827',
        border: '1px solid rgba(30,41,59,0.9)',
        boxShadow: '0 4px 16px rgba(0,0,0,0.4)',
        fontSize: '12px',
      }}
    >
      <p className="text-muted-foreground mb-1" style={{ fontSize: '11px' }}>
        {label}
      </p>
      <p className="text-foreground font-mono-data" style={{ fontWeight: 700 }}>
        {payload[0].value.toFixed(1)}% compliance
      </p>
    </div>
  );
}

export default function ComplianceTrendChart() {
  return (
    <div
      className="rounded-xl overflow-hidden"
      style={{
        background: 'rgba(17,24,39,0.85)',
        border: '1px solid rgba(30,41,59,0.9)',
      }}
    >
      {/* Header */}
      <div
        className="px-5 py-4 border-b"
        style={{ borderColor: 'rgba(30,41,59,0.7)' }}
      >
        <h2
          className="text-foreground"
          style={{ fontSize: '14px', fontWeight: 600 }}
        >
          10-Week Compliance Trend
        </h2>
        <p className="text-muted-foreground" style={{ fontSize: '12px', marginTop: '2px' }}>
          Bombay High Court · Jun–Aug 2026
        </p>
      </div>

      {/* Chart */}
      <div className="px-4 pt-4 pb-2">
        <ResponsiveContainer width="100%" height={200}>
          <AreaChart data={trendData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="trendGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--accent)" stopOpacity={0.25} />
                <stop offset="95%" stopColor="var(--accent)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="var(--border)"
              vertical={false}
            />
            <XAxis
              dataKey="week"
              tick={{ fontSize: 10, fill: '#64748B', fontFamily: 'var(--font-sans)' }}
              axisLine={false}
              tickLine={false}
              interval={1}
            />
            <YAxis
              domain={[70, 90]}
              tick={{ fontSize: 10, fill: '#64748B', fontFamily: 'var(--font-sans)' }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v: number) => `${v}%`}
            />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="rate"
              stroke="var(--accent)"
              strokeWidth={2}
              fill="url(#trendGradient)"
              dot={{ fill: 'var(--accent)', r: 3, strokeWidth: 0 }}
              activeDot={{ r: 5, fill: 'var(--accent)', stroke: '#0B1426', strokeWidth: 2 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Footer */}
      <div
        className="px-5 py-3 flex items-center justify-between border-t"
        style={{ borderColor: 'rgba(30,41,59,0.5)' }}
      >
        <span style={{ fontSize: '11px', color: '#475569' }}>
          Current: <span className="font-mono-data" style={{ color: 'var(--compliance-amber)', fontWeight: 700 }}>78.4%</span>
        </span>
        <span style={{ fontSize: '11px', color: 'var(--compliance-red)' }}>
          ↓ −5.8% since Jun
        </span>
      </div>
    </div>
  );
}