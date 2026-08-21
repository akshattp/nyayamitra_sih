'use client';
import React from 'react';
import { FolderOpen, FlaskConical, ShieldCheck, FileText, TrendingUp, AlertTriangle, Minus } from 'lucide-react';
import Icon from '@/components/ui/AppIcon';


const kpiCards = [
  {
    id: 'kpi-active-cases',
    label: 'Active Cases',
    value: '8',
    subtext: '3 under research',
    trend: '+2 this week',
    trendDir: 'up' as const,
    icon: FolderOpen,
    accent: 'rgba(37,99,235,0.15)',
    accentBorder: 'rgba(37,99,235,0.25)',
    iconColor: 'text-primary',
    alert: false,
  },
  {
    id: 'kpi-research-sessions',
    label: 'Research Sessions',
    value: '34',
    subtext: '6 completed today',
    trend: '+18% vs last week',
    trendDir: 'up' as const,
    icon: FlaskConical,
    accent: 'rgba(6,182,212,0.1)',
    accentBorder: 'rgba(6,182,212,0.2)',
    iconColor: 'text-accent',
    alert: false,
  },
  {
    id: 'kpi-verified-citations',
    label: 'Verified Citations',
    value: '127',
    subtext: '2 pending review',
    trend: '94.7% accuracy',
    trendDir: 'neutral' as const,
    icon: ShieldCheck,
    accent: 'rgba(74,222,128,0.08)',
    accentBorder: 'rgba(74,222,128,0.2)',
    iconColor: 'text-success',
    alert: false,
  },
  {
    id: 'kpi-docs-processed',
    label: 'Docs Processed',
    value: '43',
    subtext: '2 failed to parse',
    trend: '2 parse errors',
    trendDir: 'down' as const,
    icon: FileText,
    accent: 'rgba(245,158,11,0.08)',
    accentBorder: 'rgba(245,158,11,0.25)',
    iconColor: 'text-warning',
    alert: true,
  },
];

export default function DashboardKPICards() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {kpiCards.map((card) => {
        const Icon = card.icon;
        const TrendIcon = card.trendDir === 'up' ? TrendingUp : card.trendDir === 'down' ? AlertTriangle : Minus;

        return (
          <div
            key={card.id}
            className="glass-card hover-glow p-5 relative overflow-hidden"
            style={{
              background: card.alert
                ? 'rgba(245,158,11,0.05)'
                : 'rgba(255,255,255,0.03)',
              borderColor: card.alert
                ? 'rgba(245,158,11,0.2)'
                : 'rgba(255,255,255,0.07)',
            }}
          >
            {/* Alert indicator */}
            {card.alert && (
              <div className="absolute top-3 right-3">
                <span className="badge badge-warning text-2xs">
                  <AlertTriangle size={9} />
                  Needs Attention
                </span>
              </div>
            )}

            <div className="flex items-start justify-between mb-3">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center"
                style={{ background: card.accent, border: `1px solid ${card.accentBorder}` }}
              >
                <Icon size={18} className={card.iconColor} />
              </div>
            </div>

            <div className="font-mono text-3xl font-bold text-foreground tabular-nums mb-1">
              {card.value}
            </div>

            <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
              {card.label}
            </div>

            <div className="flex items-center gap-1.5">
              <TrendIcon
                size={11}
                className={
                  card.trendDir === 'up' ? 'text-success' :
                  card.trendDir === 'down'? 'text-warning' : 'text-muted-foreground'
                }
              />
              <span className={`text-xs ${
                card.trendDir === 'up' ? 'text-success' :
                card.trendDir === 'down'? 'text-warning' : 'text-muted-foreground'
              }`}>
                {card.trend}
              </span>
            </div>

            <p className="text-xs text-muted-foreground mt-1">{card.subtext}</p>

            {/* Background decoration */}
            <div
              className="absolute -bottom-4 -right-4 w-20 h-20 rounded-full opacity-20"
              style={{ background: card.accent }}
            />
          </div>
        );
      })}
    </div>
  );
}