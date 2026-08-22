import React from 'react';
import AppLayout from '@/components/AppLayout';
import KnowledgeBaseContent from './components/KnowledgeBaseContent';

export default function KnowledgeBasePage() {
  return (
    <AppLayout activePath="/admin/knowledge-base">
      <KnowledgeBaseContent />
    </AppLayout>
  );
}
