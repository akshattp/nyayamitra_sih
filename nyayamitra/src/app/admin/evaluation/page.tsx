import React from 'react';
import AppLayout from '@/components/AppLayout';
import EvaluationContent from './components/EvaluationContent';

export default function EvaluationPage() {
  return (
    <AppLayout activePath="/admin/evaluation">
      <EvaluationContent />
    </AppLayout>
  );
}
