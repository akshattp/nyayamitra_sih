import React from 'react';
import type { ComplianceStatus } from '@/types/gov';

interface ComplianceChipProps {
  status: ComplianceStatus;
  daysValue?: number;
  showDays?: boolean;
  size?: 'sm' | 'md';
}

const statusConfig: Record<
  ComplianceStatus,
  { label: string; dotColor: string; className: string }
> = {
  ON_TRACK: {
    label: 'On Track',
    dotColor: 'var(--compliance-green)',
    className: 'on-track',
  },
  APPROACHING: {
    label: 'Approaching',
    dotColor: 'var(--compliance-amber)',
    className: 'approaching',
  },
  BREACHED: {
    label: 'Breached',
    dotColor: 'var(--compliance-red)',
    className: 'breached',
  },
};

export default function ComplianceChip({
  status,
  daysValue,
  showDays = false,
  size = 'md',
}: ComplianceChipProps) {
  const config = statusConfig[status];

  const daysLabel = () => {
    if (daysValue === undefined || !showDays) return null;
    if (daysValue < 0) return `${Math.abs(daysValue)}d overdue`;
    if (daysValue === 0) return 'Due today';
    return `${daysValue}d left`;
  };

  return (
    <span
      className={`compliance-chip ${config.className}`}
      style={{ fontSize: size === 'sm' ? '10px' : undefined }}
      aria-label={`Compliance status: ${config.label}${daysValue !== undefined ? `, ${daysLabel()}` : ''}`}
    >
      <span
        className="rounded-full flex-shrink-0"
        style={{
          width: size === 'sm' ? '5px' : '6px',
          height: size === 'sm' ? '5px' : '6px',
          background: config.dotColor,
          display: 'inline-block',
        }}
        aria-hidden="true"
      />
      {config.label}
      {showDays && daysValue !== undefined && (
        <span
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: size === 'sm' ? '9px' : '10px',
            opacity: 0.85,
          }}
        >
          · {daysLabel()}
        </span>
      )}
    </span>
  );
}