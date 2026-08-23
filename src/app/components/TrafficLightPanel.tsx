import React from 'react';
import type { TrafficLightRow } from '@/types/gov';
import { Info } from 'lucide-react';

interface TrafficLightPanelProps {
  rows: TrafficLightRow[];
}

function TrafficBar({
  onTrack,
  approaching,
  breached,
  total,
}: {
  onTrack: number;
  approaching: number;
  breached: number;
  total: number;
}) {
  const onTrackPct = (onTrack / total) * 100;
  const approachingPct = (approaching / total) * 100;
  const breachedPct = (breached / total) * 100;

  return (
    <div
      className="flex rounded-full overflow-hidden"
      style={{ height: '6px', width: '160px', background: 'rgba(30,41,59,0.6)' }}
      title={`On Track: ${onTrack}, Approaching: ${approaching}, Breached: ${breached}`}
      role="img"
      aria-label={`Compliance bar: ${onTrack} on track, ${approaching} approaching, ${breached} breached`}
    >
      <div
        style={{
          width: `${onTrackPct}%`,
          background: 'var(--compliance-green)',
          transition: 'width 400ms ease',
        }}
      />
      <div
        style={{
          width: `${approachingPct}%`,
          background: 'var(--compliance-amber)',
          transition: 'width 400ms ease',
        }}
      />
      <div
        style={{
          width: `${breachedPct}%`,
          background: 'var(--compliance-red)',
          transition: 'width 400ms ease',
        }}
      />
    </div>
  );
}

export default function TrafficLightPanel({ rows }: TrafficLightPanelProps) {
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
        className="flex items-center justify-between px-5 py-4 border-b"
        style={{ borderColor: 'rgba(30,41,59,0.7)' }}
      >
        <div>
          <h2
            className="text-foreground"
            style={{ fontSize: '14px', fontWeight: 600 }}
          >
            Statutory Deadline Compliance
          </h2>
          <p className="text-muted-foreground" style={{ fontSize: '12px', marginTop: '2px' }}>
            Rule-based compliance flags — no predictive scoring
          </p>
        </div>
        {/* Legend */}
        <div className="flex items-center gap-4">
          {[
            { color: 'var(--compliance-green)', label: 'On Track' },
            { color: 'var(--compliance-amber)', label: 'Approaching' },
            { color: 'var(--compliance-red)', label: 'Breached' },
          ].map((item) => (
            <div
              key={`legend-${item.label}`}
              className="flex items-center gap-1.5"
              style={{ fontSize: '11px', color: '#64748B' }}
            >
              <span
                className="rounded-full flex-shrink-0"
                style={{ width: '7px', height: '7px', background: item.color }}
              />
              {item.label}
            </div>
          ))}
        </div>
      </div>

      {/* Rows */}
      <div>
        {rows.map((row) => {
          const breachRate = ((row.breached / row.totalCases) * 100).toFixed(1);
          return (
            <div key={row.id} className="traffic-row">
              {/* Left: Deadline type + provision */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <p
                    className="text-foreground"
                    style={{ fontSize: '13px', fontWeight: 600 }}
                  >
                    {row.deadlineType}
                  </p>
                  <span
                    className="text-muted-foreground truncate"
                    style={{ fontSize: '11px', fontFamily: 'var(--font-mono)' }}
                  >
                    {row.statutoryProvision}
                  </span>
                </div>
                <p
                  className="text-muted-foreground"
                  style={{ fontSize: '11px' }}
                >
                  {row.totalCases.toLocaleString()} total cases
                </p>
              </div>

              {/* Center: Counts */}
              <div className="flex items-center gap-5 mx-6">
                <div className="text-center">
                  <p
                    className="font-mono-data"
                    style={{ fontSize: '15px', fontWeight: 700, color: 'var(--compliance-green)' }}
                  >
                    {row.onTrack.toLocaleString()}
                  </p>
                  <p className="text-muted-foreground" style={{ fontSize: '10px' }}>On Track</p>
                </div>
                <div className="text-center">
                  <p
                    className="font-mono-data"
                    style={{ fontSize: '15px', fontWeight: 700, color: 'var(--compliance-amber)' }}
                  >
                    {row.approaching}
                  </p>
                  <p className="text-muted-foreground" style={{ fontSize: '10px' }}>Approaching</p>
                </div>
                <div className="text-center">
                  <p
                    className="font-mono-data"
                    style={{ fontSize: '15px', fontWeight: 700, color: 'var(--compliance-red)' }}
                  >
                    {row.breached}
                  </p>
                  <p className="text-muted-foreground" style={{ fontSize: '10px' }}>Breached</p>
                </div>
              </div>

              {/* Right: Bar + breach rate */}
              <div className="flex flex-col items-end gap-1.5">
                <TrafficBar
                  onTrack={row.onTrack}
                  approaching={row.approaching}
                  breached={row.breached}
                  total={row.totalCases}
                />
                <span
                  style={{
                    fontSize: '10px',
                    color: parseFloat(breachRate) > 1 ? 'var(--compliance-red)' : '#64748B',
                    fontFamily: 'var(--font-mono)',
                  }}
                >
                  {breachRate}% breach rate
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Footer disclaimer */}
      <div
        className="px-5 py-3 flex items-center gap-2 border-t"
        style={{
          borderColor: 'rgba(30,41,59,0.5)',
          background: 'rgba(15,23,42,0.4)',
          fontSize: '11px',
          color: '#475569',
        }}
      >
        <Info size={11} />
        <span>Compliance flags are computed from statutory provisions only. No algorithmic scoring or outcome prediction is applied.</span>
      </div>
    </div>
  );
}