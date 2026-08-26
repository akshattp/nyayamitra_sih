import React from 'react';
import GovAppLayout from '@/components/GovAppLayout';

export default function GovWorkspaceLayout({ children }: { children: React.ReactNode }) {
  return (
    <GovAppLayout>
      {children}
    </GovAppLayout>
  );
}
