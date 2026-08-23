'use client';

import React, { useState } from 'react';
import type { TimelineNode } from '@/types/gov';

interface AuditTimelineProps {
  nodes: TimelineNode[];
}

const nodeColorMap: Record<string, { dot: string; border: string; bg: string; label: string }> = {
  completed: {
    dot: 'var(--compliance-green)',
    border: 'rgba(74,222,128,0.4)',
    bg: 'rgba(74,222,128,0.08)',
    label: 'Completed',
  },
  current: {
    dot: 'var(--accent)',
    border: 'rgba(6,182,212,0.4)',
    bg: 'rgba(6,182,212,0.08)',
    label: 'Today',
  },
  future: {
    dot: '#475569',
    border: 'rgba(71,85,105,0.4)',
    bg: 'rgba(71,85,105,0.06)',
    label: 'Pending',
  },
  overdue: {
    dot: 'var(--compliance-red)',
    border: 'rgba(248,113,113,0.4)',
    bg: 'rgba(248,113,113,0.08)',
    label: 'Overdue',
  },
};

export default function AuditTimeline({ nodes }: AuditTimelineProps) {
  const [activeNode, setActiveNode] = useState<string | null>(null);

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
        <h3
          className="text-foreground"
          style={{ fontSize: '14px', fontWeight: 600 }}
        >
          Case Lifecycle Timeline
        </h3>
        <p className="text-muted-foreground" style={{ fontSize: '11px', marginTop: '2px' }}>
          Filing → Statutory Deadline → Today · Click a node for details
        </p>
      </div>

      <div className="p-6">
        {/* Horizontal timeline */}
        <div className="relative">
          {/* Connector line */}
          <div
            className="absolute"
            style={{
              top: '20px',
              left: '20px',
              right: '20px',
              height: '2px',
              background: 'rgba(30,41,59,0.8)',
              zIndex: 0,
            }}
            aria-hidden="true"
          >
            {/* Progress fill up to the overdue/current node */}
            <div
              style={{
                height: '100%',
                width: '75%',
                background: 'linear-gradient(90deg, var(--compliance-green) 0%, var(--compliance-red) 100%)',
                borderRadius: '2px',
              }}
            />
          </div>

          {/* Nodes */}
          <div
            className="relative flex items-start justify-between"
            style={{ zIndex: 1 }}
            role="list"
            aria-label="Case lifecycle timeline"
          >
            {nodes.map((node) => {
              const colors = nodeColorMap[node.status] ?? nodeColorMap.future;
              const isActive = activeNode === node.id;

              return (
                <div
                  key={node.id}
                  className="timeline-node flex-1"
                  role="listitem"
                  style={{ maxWidth: `${100 / nodes.length}%` }}
                >
                  {/* Dot */}
                  <button
                    className="timeline-dot"
                    onClick={() => setActiveNode(isActive ? null : node.id)}
                    aria-expanded={isActive}
                    aria-label={`${node.label}: ${node.date} — ${node.description}`}
                    style={{
                      width: node.status === 'current' ? '16px' : '14px',
                      height: node.status === 'current' ? '16px' : '14px',
                      borderColor: colors.dot,
                      background: isActive ? colors.dot : 'var(--background)',
                      boxShadow: node.status === 'current' || node.status === 'overdue'
                        ? `0 0 0 3px ${colors.bg}`
                        : 'none',
                    }}
                  >
                    {node.status === 'current' && (
                      <span
                        className="absolute rounded-full animate-pulse-slow"
                        style={{
                          width: '22px',
                          height: '22px',
                          background: 'rgba(6,182,212,0.15)',
                          top: '-4px',
                          left: '-4px',
                        }}
                        aria-hidden="true"
                      />
                    )}
                  </button>

                  {/* Label below dot */}
                  <div className="mt-3 px-1 text-center">
                    <p
                      style={{
                        fontSize: '11px',
                        fontWeight: 600,
                        color: colors.dot,
                        lineHeight: '1.3',
                        marginBottom: '2px',
                      }}
                    >
                      {node.label}
                    </p>
                    <p
                      className="font-mono-data"
                      style={{ fontSize: '10px', color: '#475569' }}
                    >
                      {node.date}
                    </p>
                  </div>

                  {/* Expanded detail card */}
                  {isActive && (
                    <div
                      className="absolute mt-2 rounded-lg px-3 py-2.5 z-10 animate-fade-in"
                      style={{
                        background: '#111827',
                        border: `1px solid ${colors.border}`,
                        boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
                        minWidth: '200px',
                        top: '56px',
                        left: '50%',
                        transform: 'translateX(-50%)',
                        pointerEvents: 'none',
                      }}
                      role="tooltip"
                    >
                      <div
                        className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 mb-2"
                        style={{
                          background: colors.bg,
                          fontSize: '10px',
                          fontWeight: 600,
                          color: colors.dot,
                          letterSpacing: '0.04em',
                          textTransform: 'uppercase',
                        }}
                      >
                        <span
                          className="rounded-full"
                          style={{ width: '5px', height: '5px', background: colors.dot, display: 'inline-block' }}
                        />
                        {colors.label}
                      </div>
                      <p style={{ fontSize: '12px', color: '#CBD5E1', lineHeight: '1.5' }}>
                        {node.description}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Legend */}
        <div
          className="flex flex-wrap items-center gap-4 mt-8 pt-4 border-t"
          style={{ borderColor: 'rgba(30,41,59,0.5)' }}
        >
          {Object.entries(nodeColorMap).map(([key, val]) => (
            <div
              key={`legend-tl-${key}`}
              className="flex items-center gap-1.5"
              style={{ fontSize: '11px', color: '#64748B' }}
            >
              <span
                className="rounded-full"
                style={{ width: '7px', height: '7px', background: val.dot, display: 'inline-block' }}
                aria-hidden="true"
              />
              {val.label}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}