import React from 'react';
import GovAppLayout from '@/components/GovAppLayout';
import ComplianceContent from './components/ComplianceContent';

export default function CompliancePage() {
  return (
    <GovAppLayout activePath="/gov/compliance">
      <ComplianceContent />
    </GovAppLayout>
  );
}
