import React from 'react';
import GovAppLayout from '@/components/GovAppLayout';
import AdministrationContent from './components/AdministrationContent';

export default function AdministrationPage() {
  return (
    <GovAppLayout activePath="/gov/admin">
      <AdministrationContent />
    </GovAppLayout>
  );
}
