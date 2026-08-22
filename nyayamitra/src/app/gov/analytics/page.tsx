import React from 'react';
import GovAppLayout from '@/components/GovAppLayout';
import AnalyticsContent from './components/AnalyticsContent';

export default function AnalyticsPage() {
  return (
    <GovAppLayout activePath="/gov/analytics">
      <AnalyticsContent />
    </GovAppLayout>
  );
}
