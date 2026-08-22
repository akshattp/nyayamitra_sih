import React from 'react';
import GovAppLayout from '@/components/GovAppLayout';
import ReportsSettingsContent from './components/ReportsSettingsContent';

export default function ReportsSettingsPage() {
  return (
    <GovAppLayout activePath="/gov/reports">
      <ReportsSettingsContent />
    </GovAppLayout>
  );
}
