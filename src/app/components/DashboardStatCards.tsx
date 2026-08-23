import React from 'react';
import type { StatCard } from '@/types/gov';
import {
  Scale,
  CheckCircle2,
  Clock,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  Minus,
} from 'lucide-react';

const iconMap: Record<string, React.ReactNode> = {
  Scale: <Scale size={20} />,
  CheckCircle2: <CheckCircle2 size={20} />,
  Clock: <Clock size={20} />,
  AlertTriangle: <AlertTriangle size={20} />,
};

const semanticStyles: Record<
  string,
  { border: string; iconBg: string; iconColor: string; valueBg?: string }
> = {
  cyan: {
    border: 'rgba(6,182,212,0.2)',
    iconBg: 'rgba(6,182,212,0.1)',
    iconColor: 'var(--accent)',
  },
  green: {
    border: 'rgba(74,222,128,0.2)',
    iconBg: 'rgba(74,222,128,0.08)',
    iconColor: 'var(--compliance-green)',
  },
  amber: {
    border: 'rgba(251,191,36,0.2)',
    iconBg: 'rgba(251,191,36,0.08)',
    iconColor: 'var(--compliance-amber)',
  },
  red: {
    border: 'rgba(248,113,113,0.25)',
    iconBg: 'rgba(248,113,113,0.08)',
    iconColor: 'var(--compliance-red)',
    valueBg: 'rgba(248,113,113,0.04)',
  },
  neutral: {
    border: 'rgba(30,41,59,0.9)',
    iconBg: 'rgba(30,41,59,0.6)',
    iconColor: '#64748B',
  },
};

interface DashboardStatCardsProps {
  stats: StatCard[];
}

export default function DashboardStatCards({ stats }: DashboardStatCardsProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 2xl:grid-cols-4 gap-4">
      {stats.map((stat) => {
        const styles = semanticStyles[stat.semanticColor] ?? semanticStyles.neutral;
        const DeltaIcon =
          stat.deltaDirection === 'up'
            ? TrendingUp
            : stat.deltaDirection === 'down'
            ? TrendingDown
            : Minus;
        const deltaColor =
          stat.semanticColor === 'red' && stat.deltaDirection === 'up' ?'var(--compliance-red)'
            : stat.deltaDirection === 'down'&& stat.semanticColor === 'amber' ?'var(--compliance-amber)' :'#64748B';

        return (
          <div
            key={stat.id}
            className="stat-card"
            style={{
              borderColor: styles.border,
              background: styles.valueBg
                ? `${styles.valueBg}`
                : 'rgba(17,24,39,0.85)',
            }}
          >
            <div className="flex items-start justify-between mb-3">
              <p
                className="text-muted-foreground"
                style={{ fontSize: '12px', fontWeight: 500, letterSpacing: '0.03em' }}
              >
                {stat.label}
              </p>
              <div
                className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
                style={{
                  background: styles.iconBg,
                  color: styles.iconColor,
                }}
              >
                {iconMap[stat.icon] ?? <Scale size={20} />}
              </div>
            </div>

            <p
              className="text-foreground font-mono-data mb-1"
              style={{ fontSize: '32px', fontWeight: 700, lineHeight: 1 }}
            >
              {stat.value}
            </p>

            {stat.sublabel && (
              <p
                className="text-muted-foreground mb-2"
                style={{ fontSize: '11px' }}
              >
                {stat.sublabel}
              </p>
            )}

            {stat.delta && (
              <div
                className="flex items-center gap-1"
                style={{ fontSize: '11px', color: deltaColor }}
              >
                <DeltaIcon size={11} />
                <span>{stat.delta}</span>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}