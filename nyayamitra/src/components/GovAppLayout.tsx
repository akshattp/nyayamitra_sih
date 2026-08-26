'use client';
import React, { useState } from 'react';
import { usePathname } from 'next/navigation';
import GovSidebar from './GovSidebar';

interface GovAppLayoutProps {
  children: React.ReactNode;
  activePath?: string;
}

export default function GovAppLayout({ children, activePath }: GovAppLayoutProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const pathname = usePathname();
  const currentPath = activePath || pathname || '/gov/dashboard';

  return (
    <div className="page-layout">
      <GovSidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
        activePath={currentPath}
      />
      <main
        className="page-content transition-all duration-300 bg-background"
        style={{ marginLeft: sidebarCollapsed ? '64px' : '256px' }}
      >
        {children}
      </main>
    </div>
  );
}
