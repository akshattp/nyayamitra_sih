import React from 'react';
import AppLayout from '@/components/AppLayout';
import NewCaseContent from './components/NewCaseContent';

export default function NewCasePage() {
  return (
    <AppLayout activePath="/cases/new">
      <NewCaseContent />
    </AppLayout>
  );
}
