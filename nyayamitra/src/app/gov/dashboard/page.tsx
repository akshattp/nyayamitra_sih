import React from 'react';
import GovAppLayout from '@/components/GovAppLayout';
import GovDashboardContent from './components/GovDashboardContent';

export default function GovDashboardPage() {
  return (
    <GovAppLayout activePath="/gov/dashboard">
      <GovDashboardContent />
    </GovAppLayout>
  );
}
