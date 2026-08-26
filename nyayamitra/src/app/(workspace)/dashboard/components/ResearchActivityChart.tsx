'use client';
import React from 'react';
import dynamic from 'next/dynamic';

const ResearchActivityChartInner = dynamic(
  () => import('./ResearchActivityChartInner'),
  { ssr: false, loading: () => (
    <div className="glass-card p-5">
      <div className="skeleton-pulse rounded h-4 w-40 mb-1" />
      <div className="skeleton-pulse rounded h-3 w-24 mb-4" />
      <div className="skeleton-pulse rounded h-48 w-full" />
    </div>
  )}
);

export default function ResearchActivityChart() {
  return <ResearchActivityChartInner />;
}