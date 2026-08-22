import React from 'react';
import AppLayout from '@/components/AppLayout';
import SearchContent from './components/SearchContent';

export default function SearchPage() {
  return (
    <AppLayout activePath="/search">
      <SearchContent />
    </AppLayout>
  );
}
