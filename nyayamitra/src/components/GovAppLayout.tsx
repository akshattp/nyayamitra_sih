'use client';
import React, { useState } from 'react';
import GovSidebar from './GovSidebar';

interface GovAppLayoutProps {
  children: React.ReactNode;
  activePath?: string;
}

export default function GovAppLayout({ children, activePath = '/gov/dashboard' }: GovAppLayoutProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  return (
    <div className="page-layout">
      <GovSidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
        activePath={activePath}
      />
      <main
        className="page-content transition-all duration-300"
        style={{ marginLeft: sidebarCollapsed ? '64px' : '256px' }}
      >
        {children}
      </main>
    </div>
  );
}
