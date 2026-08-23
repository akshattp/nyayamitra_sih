'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import AppLogo from '@/components/ui/AppLogo';
import {
  LayoutDashboard,
  AlertTriangle,
  BarChart2,
  ShieldCheck,
  Landmark,
  Settings,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Shield,
} from 'lucide-react';
import type { UserProfile } from '@/types/gov';
import { useAuth } from '@/context/AuthContext';

interface NavItem {
  id: string;
  label: string;
  href: string;
  icon: React.ReactNode;
  badge?: number;
  adminOnly?: boolean;
}

const navItems: NavItem[] = [
  {
    id: 'nav-dashboard',
    label: 'Command Dashboard',
    href: '/',
    icon: <LayoutDashboard size={18} />,
  },
  {
    id: 'nav-compliance',
    label: 'Compliance & Deadlines',
    href: '/compliance-deadlines',
    icon: <AlertTriangle size={18} />,
    badge: 47,
  },
  {
    id: 'nav-case-audit',
    label: 'Case Audit Detail',
    href: '/case-audit-detail',
    icon: <ShieldCheck size={18} />,
  },
  {
    id: 'nav-analytics',
    label: 'Jurisdiction Analytics',
    href: '/gov/analytics',
    icon: <BarChart2 size={18} />,
  },
  {
    id: 'nav-reliability',
    label: 'System Reliability',
    href: '/gov/reliability',
    icon: <ShieldCheck size={18} />,
  },
  {
    id: 'nav-admin',
    label: 'Administration',
    href: '/gov/admin',
    icon: <Landmark size={18} />,
    adminOnly: true,
  },
  {
    id: 'nav-reports',
    label: 'Reports & Settings',
    href: '/gov/reports',
    icon: <Settings size={18} />,
  },
];

interface GovSidebarProps {
  user: UserProfile;
}

export default function GovSidebar({ user }: GovSidebarProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const pathname = usePathname();
  const { logout } = useAuth();

  const isAdminTier = user.role === 'registrar' || user.role === 'ministry_admin';

  const visibleItems = navItems.filter(
    (item) => !item.adminOnly || isAdminTier
  );

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname.startsWith(href);
  };

  const roleLabel: Record<string, string> = {
    judge: 'High Court Judge',
    registrar: 'Court Registrar',
    ministry_admin: 'Ministry Admin',
  };

  const handleSignOut = async () => {
    if (signingOut) return;
    setSigningOut(true);
    console.log('[NyayaMitra] Sign Out button clicked');
    try {
      console.log('[NyayaMitra] Calling logout()...');
      await logout();
      console.log('[NyayaMitra] logout() resolved — redirect should have occurred');
    } catch (err) {
      console.error('[NyayaMitra] logout() threw:', err);
      setSigningOut(false);
    }
  };

  return (
    <aside className={`gov-sidebar${collapsed ? ' collapsed' : ''}`}>
      {/* Logo area */}
      <div
        className="flex items-center px-4 py-5 border-b"
        style={{ borderColor: 'rgba(30,41,59,0.8)', minHeight: '64px' }}
      >
        <div className="flex items-center gap-3 overflow-hidden">
          <AppLogo size={32} />
          {!collapsed && (
            <div className="overflow-hidden">
              <span
                className="font-sans text-sm font-700 text-foreground block"
                style={{ fontWeight: 700, whiteSpace: 'nowrap', letterSpacing: '-0.01em' }}
              >
                NyayaMitra
              </span>
              <span
                className="text-muted-foreground block"
                style={{ fontSize: '10px', fontWeight: 500, letterSpacing: '0.06em', textTransform: 'uppercase', whiteSpace: 'nowrap' }}
              >
                Gov Portal
              </span>
            </div>
          )}
        </div>
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="ml-auto flex-shrink-0 w-7 h-7 flex items-center justify-center rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
        </button>
      </div>

      {/* Nav items */}
      <nav className="flex-1 overflow-y-auto overflow-x-hidden py-4 px-2">
        {!collapsed && (
          <p
            className="text-muted-foreground px-2 mb-2"
            style={{ fontSize: '10px', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase' }}
          >
            Navigation
          </p>
        )}
        <ul className="space-y-1" role="list">
          {visibleItems.map((item) => (
            <li key={item.id}>
              <Link
                href={item.href}
                className={`sidebar-nav-item${isActive(item.href) ? ' active' : ''}`}
                title={collapsed ? item.label : undefined}
                aria-current={isActive(item.href) ? 'page' : undefined}
              >
                <span className="flex-shrink-0">{item.icon}</span>
                {!collapsed && (
                  <>
                    <span className="flex-1 truncate">{item.label}</span>
                    {item.badge !== undefined && item.badge > 0 && (
                      <span
                        className="flex-shrink-0 rounded-full px-2 py-0.5 text-xs font-600"
                        style={{
                          background: 'rgba(248,113,113,0.12)',
                          color: 'var(--compliance-red)',
                          border: '1px solid rgba(248,113,113,0.2)',
                          fontSize: '11px',
                          fontWeight: 600,
                        }}
                      >
                        {item.badge}
                      </span>
                    )}
                  </>
                )}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {/* Bottom: NyayaGuard badge + user */}
      <div
        className="border-t px-3 py-4 space-y-3"
        style={{ borderColor: 'rgba(30,41,59,0.8)' }}
      >
        {/* NyayaGuard Active */}
        {!collapsed && (
          <div className="nyayaguard-badge w-full justify-center">
            <Shield size={11} />
            <span>NyayaGuard Active</span>
          </div>
        )}
        {collapsed && (
          <div className="flex justify-center" title="NyayaGuard Active">
            <Shield size={16} style={{ color: 'var(--compliance-green)' }} />
          </div>
        )}

        {/* User info */}
        <div className="flex items-center gap-3 overflow-hidden">
          <div
            className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-xs font-700"
            style={{
              background: 'rgba(6,182,212,0.15)',
              border: '1px solid rgba(6,182,212,0.25)',
              color: 'var(--accent)',
              fontWeight: 700,
              fontSize: '11px',
            }}
          >
            {user.avatarInitials}
          </div>
          {!collapsed && (
            <div className="flex-1 overflow-hidden">
              <p
                className="text-foreground truncate"
                style={{ fontSize: '12px', fontWeight: 600 }}
              >
                {user.name.replace('Hon. Justice ', '')}
              </p>
              <p
                className="text-muted-foreground truncate"
                style={{ fontSize: '11px', fontWeight: 500 }}
              >
                {roleLabel[user.role] ?? user.role}
              </p>
            </div>
          )}
          {!collapsed && (
            <button
              onClick={handleSignOut}
              disabled={signingOut}
              className="flex-shrink-0 w-7 h-7 flex items-center justify-center rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors disabled:opacity-50"
              aria-label="Sign out"
              title="Sign out"
            >
              <LogOut size={14} className={signingOut ? 'animate-pulse' : ''} />
            </button>
          )}
          {collapsed && (
            <button
              onClick={handleSignOut}
              disabled={signingOut}
              className="flex-shrink-0 w-7 h-7 flex items-center justify-center rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors disabled:opacity-50"
              aria-label="Sign out"
              title="Sign out"
            >
              <LogOut size={14} className={signingOut ? 'animate-pulse' : ''} />
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}