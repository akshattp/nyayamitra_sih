import React from 'react';

export default function Loading() {
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center relative">
      <div className="absolute inset-0 bg-grid-pattern opacity-50" />
      <div className="relative z-10 flex flex-col items-center gap-4 p-8 glass-panel rounded-2xl border border-white/10">
        <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
        <h2 className="text-sm font-bold text-foreground tracking-widest uppercase mt-2">Loading</h2>
        <p className="text-xs text-muted-foreground">Preparing workspace...</p>
      </div>
    </div>
  );
}
