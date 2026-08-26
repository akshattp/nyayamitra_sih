'use client';
import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import AppLogo from './ui/AppLogo';
import { LayoutDashboard, FolderOpen, Search, Settings, Shield, Database, BarChart3, ChevronLeft, ChevronRight, LogOut, User, Plus, } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  activePath?: string;
}

const navGroups = [
  {
    label: 'Workspace',
    items: [
      { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, badge: null },
      { label: 'Cases', href: '/cases', icon: FolderOpen, badge: '3' },
      { label: 'New Case', href: '/cases/new', icon: Plus, badge: null },
      { label: 'Search', href: '/search', icon: Search, badge: null },
    ],
  },
  {
    label: 'Admin',
    items: [
      { label: 'Knowledge Base', href: '/admin/knowledge-base', icon: Database, badge: null },
      { label: 'Evaluation', href: '/admin/evaluation', icon: BarChart3, badge: null },
    ],
  },
  {
    label: 'Account',
    items: [
      { label: 'Settings', href: '/settings', icon: Settings, badge: null },
    ],
  },
];

export default function Sidebar({ collapsed, onToggleCollapse, activePath }: SidebarProps) {
  const { user, signOut } = useAuth();
  const router = useRouter();

  const displayName = user?.displayName || user?.email?.split('@')[0] || 'Advocate';
  const role = user?.email || 'Logged In';
  const initials = displayName.substring(0, 2).toUpperCase();

  const handleLogout = async () => {
    await signOut();
    router.push('/');
  };

  return (
    <aside
      className="fixed top-0 left-0 h-screen sidebar-transition z-40 flex flex-col"
      style={{
        width: collapsed ? '64px' : '256px',
        background: 'var(--background)',
        borderRight: '1px solid var(--border)',
        backdropFilter: 'blur(20px)',
      }}
    >
      {/* Logo */}
      <div className="flex items-center h-16 px-4 border-b border-white/5 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <AppLogo size={32} />
          {!collapsed && (
            <span className="font-bold text-base text-foreground truncate">
              NyayaMitra
            </span>
          )}
        </div>
      </div>

      {/* NyayaGuard badge */}
      {!collapsed && (
        <div className="mx-3 mt-3 px-3 py-2 rounded-lg flex items-center gap-2"
          style={{ background: 'rgba(74,222,128,0.06)', border: '1px solid rgba(74,222,128,0.15)' }}>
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
                      ? 'bg-primary/10 text-primary border border-primary/20' : 'text-muted-foreground hover:text-foreground hover:bg-white/5'
                    }
                  `}
                >
                  <item.icon size={18} className="shrink-0" />
                  {!collapsed && (
                    <>
                      <span className="text-sm font-medium flex-1 truncate">{item.label}</span>
                      {item.badge && (
                        <span className="badge badge-info text-2xs px-1.5 py-0.5">{item.badge}</span>
                      )}
                    </>
                  )}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      {/* User profile */}
      <div className="shrink-0 p-3 border-t border-white/5">
        <div className={`flex items-center gap-3 ${collapsed ? 'justify-center' : ''}`}>
          <div className="w-8 h-8 rounded-full gradient-bg flex items-center justify-center text-white text-xs font-bold shrink-0">
            {initials}
          </div>
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground truncate">{displayName}</p>
              <p className="text-2xs text-muted-foreground truncate">{role}</p>
            </div>
          )}
          {!collapsed && (
            <button onClick={handleLogout} className="text-muted-foreground hover:text-error transition-colors" title="Sign out">
              <LogOut size={15} />
            </button>
          )}
        </div>
      </div>

      {/* Collapse toggle */}
      <button
        onClick={onToggleCollapse}
        className="absolute -right-3 top-20 w-6 h-6 rounded-full flex items-center justify-center transition-all hover:scale-110"
        style={{
          background: 'rgba(15,30,53,1)',
          border: '1px solid rgba(255,255,255,0.1)',
          color: '#94a3b8',
        }}
        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      >
        {collapsed ? <ChevronRight size={12} /> : <ChevronLeft size={12} />}
      </button>
    </aside>
  );
}