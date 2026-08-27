import React from 'react';
import AppLayout from '@/components/AppLayout';
import CaseWorkspaceContent from './components/CaseWorkspaceContent';

export default function CaseWorkspacePage() {
  return (
    <AppLayout activePath="/case-workspace">
      <CaseWorkspaceContent />
    </AppLayout>
  );
}