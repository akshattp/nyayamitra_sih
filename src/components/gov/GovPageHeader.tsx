import React from 'react';
import type { UserProfile } from '@/types/gov';
import { Shield, RefreshCw } from 'lucide-react';

interface GovPageHeaderProps {
  user: UserProfile;
  title: string;
  subtitle?: string;
  lastSync?: string;
  actions?: React.ReactNode;
}

const roleLabel: Record<string, string> = {
  judge: 'High Court Judge',
  registrar: 'Court Registrar',
  ministry_admin: 'Ministry Admin',
};

const roleBadgeStyle: Record<string, string> = {
  judge: 'rgba(6,182,212,0.08)',
  registrar: 'rgba(251,191,36,0.08)',
  ministry_admin: 'rgba(168,85,247,0.08)',
};

const roleBadgeBorder: Record<string, string> = {
  judge: 'rgba(6,182,212,0.2)',
  registrar: 'rgba(251,191,36,0.2)',
  ministry_admin: 'rgba(168,85,247,0.2)',
};

const roleBadgeColor: Record<string, string> = {
  judge: 'var(--accent)',
  registrar: 'var(--compliance-amber)',
  ministry_admin: '#A855F7',
};

export default function GovPageHeader({
  user,
  title,
  subtitle,
  lastSync,
  actions,
}: GovPageHeaderProps) {
  return (
    <div
      className="border-b px-6 lg:px-10 py-5"
      style={{ borderColor: 'rgba(30,41,59,0.6)', background: 'rgba(11,20,38,0.6)' }}
    >
      <div className="flex items-start justify-between gap-4 max-w-screen-2xl mx-auto">
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <h1
              className="text-foreground"
              style={{ fontSize: '20px', fontWeight: 700, letterSpacing: '-0.01em' }}
            >
              {title}
            </h1>
            {/* Role badge */}
            <span
              className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5"
              style={{
                background: roleBadgeStyle[user.role] ?? 'rgba(100,116,139,0.1)',
                border: `1px solid ${roleBadgeBorder[user.role] ?? 'rgba(100,116,139,0.2)'}`,
                color: roleBadgeColor[user.role] ?? '#94A3B8',
                fontSize: '11px',
                fontWeight: 600,
                letterSpacing: '0.04em',
                textTransform: 'uppercase',
              }}
            >
              {roleLabel[user.role] ?? user.role}
            </span>
            {/* NyayaGuard */}
            <span className="nyayaguard-badge">
              <Shield size={10} />
              NyayaGuard Active
            </span>
          </div>
          {subtitle && (
            <p className="text-muted-foreground" style={{ fontSize: '13px' }}>
              {subtitle}
            </p>
          )}
          {lastSync && (
            <div
              className="flex items-center gap-1.5 mt-1.5"
              style={{ fontSize: '11px', color: '#475569' }}
            >
              <RefreshCw size={10} />
              <span>NJDG last synced: {lastSync}</span>
            </div>
          )}
        </div>
        {actions && <div className="flex items-center gap-2 flex-shrink-0">{actions}</div>}
      </div>
    </div>
  );
}