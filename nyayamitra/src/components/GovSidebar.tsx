'use client';
import React from 'react';
import Link from 'next/link';
import AppLogo from './ui/AppLogo';
import { LayoutDashboard, AlertTriangle, BarChart2, LogOut, Shield, ChevronLeft, ChevronRight } from 'lucide-react';
import { useRouter } from 'next/navigation';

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
    ],
  },
];

const mockGovUser = {
  name: 'Hon. Registrar Office',
  email: 'registrar.comm@delhihighcourt.nic.in',
  role: 'Commercial Appellate Division',
  initials: 'HC',
};

export default function GovSidebar({ collapsed, onToggleCollapse, activePath }: GovSidebarProps) {
  const router = useRouter();

  const handleSignOut = () => {
    router.push('/login');
  };

  return (
    <aside
      className="fixed top-0 left-0 h-screen sidebar-transition z-40 flex flex-col bg-background/95 border-r border-border backdrop-blur-xl select-none"
      style={{
        width: collapsed ? '68px' : '260px',
      }}
    >
      {/* Logo Header */}
      <div className="flex items-center justify-between h-16 px-4 border-b border-border shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <div className="shrink-0 relative">
            <AppLogo size={32} />
            <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-background animate-pulse" />
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <span className="font-bold text-sm tracking-tight text-foreground block truncate">
                NyayaMitra <span className="text-primary font-black">GOV</span>
              </span>
              <span className="text-2xs text-muted-foreground block truncate font-mono uppercase tracking-wider">
                Judiciary Oversight
              </span>
            </div>
          )}
        </div>
        {!collapsed && (
          <button
            onClick={onToggleCollapse}
            className="w-7 h-7 rounded-md flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-foreground/5 transition-colors"
            title="Collapse Sidebar"
          >
            <ChevronLeft size={16} />
          </button>
        )}
      </div>

      {/* NyayaGuard badge */}
      {!collapsed ? (
        <div className="mx-3 mt-3 px-3 py-2 rounded-lg flex items-center justify-between bg-success/10 border border-success/20">
          <div className="flex items-center gap-2">
            <Shield size={13} className="text-success shrink-0" />
            <span className="text-2xs font-bold text-success tracking-wider uppercase">NyayaGuard Active</span>
          </div>
          <span className="flex h-2 w-2 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-success"></span>
          </span>
        </div>
      ) : (
        <div className="flex justify-center mt-3">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-success/10 border border-success/20 text-success" title="NyayaGuard Active">
            <Shield size={14} />
          </div>
        </div>
      )}

      {/* Nav list */}
      <nav className="flex-1 overflow-y-auto scrollbar-thin py-4 px-2.5 space-y-5">
        {navGroups.map((group) => (
          <div key={`nav-group-${group.label}`}>
            {!collapsed && (
              <p className="text-2xs font-bold text-muted-foreground/70 uppercase tracking-widest px-2.5 mb-1.5">
                {group.label}
              </p>
            )}
            <div className="space-y-1">
              {group.items.map((item) => {
                const isActive = activePath === item.href;
                const IconComponent = item.icon;
                return (
                  <Link
                    key={`nav-${item.href}`}
                    href={item.href}
                    title={collapsed ? item.label : undefined}
                    className={`
                      flex items-center gap-3 px-3 py-2.5 rounded-lg group transition-all duration-150 relative
                      ${isActive
                        ? 'bg-primary/10 text-primary font-semibold border border-primary/25 shadow-sm' 
                        : 'text-muted-foreground hover:text-foreground hover:bg-foreground/5 font-medium'
                      }
                    `}
                  >
                    {isActive && (
                      <span className="absolute left-0 top-1.5 bottom-1.5 w-1 rounded-r-full bg-primary" />
                    )}
                    <IconComponent size={18} className={`shrink-0 transition-colors ${isActive ? 'text-primary' : 'text-muted-foreground group-hover:text-foreground'}`} />
                    {!collapsed && (
                      <span className="text-xs truncate flex-1">{item.label}</span>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Collapsed toggle button if collapsed */}
      {collapsed && (
        <div className="px-2 pb-2 flex justify-center">
          <button
            onClick={onToggleCollapse}
            className="w-8 h-8 rounded-md flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-foreground/5 transition-colors"
            title="Expand Sidebar"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      )}

      {/* User profile footer */}
      <div className="shrink-0 p-3 border-t border-border bg-foreground/[0.02]">
        <div className={`flex items-center gap-2.5 ${collapsed ? 'justify-center' : ''}`}>
          <div className="w-9 h-9 rounded-lg gradient-bg flex items-center justify-center text-white text-xs font-bold shrink-0 shadow-sm">
            {mockGovUser.initials}
          </div>
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-foreground truncate">{mockGovUser.name}</p>
              <p className="text-2xs text-muted-foreground truncate">{mockGovUser.role}</p>
            </div>
          )}
          {!collapsed && (
            <button
              onClick={handleSignOut}
              className="p-1.5 rounded-md text-muted-foreground hover:text-error hover:bg-error/10 transition-colors"
              title="Sign out of Government Portal"
            >
              <LogOut size={15} />
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}

