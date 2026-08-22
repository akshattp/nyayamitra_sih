'use client';
import React from 'react';
import Link from 'next/link';
import AppLogo from './ui/AppLogo';
import { LayoutDashboard, AlertTriangle, BarChart2, ShieldCheck, Landmark, Settings, LogOut, Shield } from 'lucide-react';

interface GovSidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  activePath?: string;
}

const navGroups = [
  {
    label: 'Command',
    items: [
      { label: 'Command Dashboard', href: '/gov/dashboard', icon: LayoutDashboard },
      { label: 'Compliance & Deadlines', href: '/gov/compliance', icon: AlertTriangle },
    ],
  },
  {
    label: 'Intelligence',
    items: [
      { label: 'Jurisdiction Analytics', href: '/gov/analytics', icon: BarChart2 },
      { label: 'System Reliability', href: '/gov/reliability', icon: ShieldCheck },
    ],
  },
  {
    label: 'Governance',
    items: [
      { label: 'Administration', href: '/gov/admin', icon: Landmark },
      { label: 'Reports & Settings', href: '/gov/reports', icon: Settings },
    ],
  },
];

const mockGovUser = {
  name: 'Hon. Justice Verma',
  email: 'verma.hc@ecourts.gov.in',
  role: 'Registrar, Delhi High Court',
  initials: 'JV',
};

export default function GovSidebar({ collapsed, onToggleCollapse, activePath }: GovSidebarProps) {
  return (
    <aside
      className="fixed top-0 left-0 h-screen sidebar-transition z-40 flex flex-col bg-background/95 border-r border-border backdrop-blur-xl"
      style={{
        width: collapsed ? '64px' : '256px',
      }}
    >
      {/* Logo */}
      <div className="flex items-center h-16 px-4 border-b border-border shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <AppLogo size={32} />
          {!collapsed && (
            <span className="font-bold text-base text-foreground truncate">
              NyayaMitra Gov
            </span>
          )}
        </div>
      </div>

      {/* NyayaGuard badge */}
      {!collapsed && (
        <div className="mx-3 mt-3 px-3 py-2 rounded-lg flex items-center gap-2 bg-success/10 border border-success/20">
          <Shield size={12} className="text-success shrink-0" />
          <span className="text-2xs font-semibold text-success tracking-wide">NYAYAGUARD ACTIVE</span>
        </div>
      )}

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto scrollbar-thin py-3 px-2">
        {navGroups.map((group) => (
          <div key={`nav-group-${group.label}`} className="mb-4">
            {!collapsed && (
              <p className="text-2xs font-semibold text-muted-foreground uppercase tracking-widest px-2 mb-1">
                {group.label}
              </p>
            )}
            {group.items.map((item) => {
              const isActive = activePath === item.href;
              return (
                <Link
                  key={`nav-${item.href}`}
                  href={item.href}
                  title={collapsed ? item.label : undefined}
                  className={`
                    flex items-center gap-3 px-2 py-2.5 rounded-lg mb-0.5 group transition-all duration-150
                    ${isActive
                      ? 'bg-primary/10 text-primary border border-primary/20' 
                      : 'text-muted-foreground hover:text-foreground hover:bg-foreground/5'
                    }
                  `}
                >
                  <item.icon size={18} className="shrink-0" />
                  {!collapsed && (
                    <span className="text-sm font-medium flex-1 truncate">{item.label}</span>
                  )}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      {/* User profile */}
      <div className="shrink-0 p-3 border-t border-border">
        <div className={`flex items-center gap-3 ${collapsed ? 'justify-center' : ''}`}>
          <div className="w-8 h-8 rounded-full gradient-bg flex items-center justify-center text-white text-xs font-bold shrink-0">
            {mockGovUser.initials}
          </div>
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground truncate">{mockGovUser.name}</p>
              <p className="text-2xs text-muted-foreground truncate">{mockGovUser.role}</p>
            </div>
          )}
          {!collapsed && (
            <button className="text-muted-foreground hover:text-error transition-colors" title="Sign out">
              <LogOut size={15} />
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}
