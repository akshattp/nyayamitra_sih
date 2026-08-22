import React from 'react';
import AppLayout from '@/components/AppLayout';
import CasesContent from './components/CasesContent';

export default function CasesPage() {
  return (
    <AppLayout activePath="/cases">
      <CasesContent />
    </AppLayout>
  );
}
