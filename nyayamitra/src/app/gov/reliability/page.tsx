import React from 'react';
import GovAppLayout from '@/components/GovAppLayout';
import ReliabilityContent from './components/ReliabilityContent';

export default function ReliabilityPage() {
  return (
    <GovAppLayout activePath="/gov/reliability">
      <ReliabilityContent />
    </GovAppLayout>
  );
}
