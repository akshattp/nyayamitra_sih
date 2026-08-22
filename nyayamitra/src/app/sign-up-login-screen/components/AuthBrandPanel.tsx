import React from 'react';
import { Shield, FileSearch, CheckCircle2, Scale } from 'lucide-react';

const stats = [
  { value: '12,400+', label: 'Cases Analysed' },
  { value: '94.7%', label: 'Citation Accuracy' },
  { value: '24 Courts', label: 'Covered' },
];

const features = [
  { icon: FileSearch, text: 'AI-powered fact extraction from case documents' },
  { icon: Scale, text: 'Applicable statute identification across IPC, CrPC, CPC' },
  { icon: Shield, text: 'NyayaGuard 4-stage citation verification' },
  { icon: CheckCircle2, text: 'Court-ready legal research reports in minutes' },
];

export default function AuthBrandPanel() {
  return (
    <div
      className="w-full flex flex-col justify-between p-12 xl:p-16 relative overflow-hidden"
      style={{ background: 'linear-gradient(135deg, #060d1a 0%, #0a1628 50%, #060d1a 100%)' }}
    >
      {/* Background pattern */}
      <div className="absolute inset-0 bg-grid-pattern opacity-40" />
      {/* Glow effects */}
      <div className="absolute top-1/4 left-1/4 w-64 h-64 glow-orb-blue opacity-30" />
      <div className="absolute bottom-1/3 right-1/4 w-48 h-48 glow-orb-cyan opacity-25" />
      <div className="relative z-10">
        {/* Logo */}
        <div className="flex items-center gap-3 mb-12">
          <div className="w-10 h-10 rounded-xl gradient-bg flex items-center justify-center shadow-glow-blue">
            <Scale size={20} className="text-white" />
          </div>
          <div>
            <span className="text-xl font-bold text-foreground block leading-none">NyayaMitra</span>
            <span className="text-xs text-muted-foreground">Legal Research Copilot</span>
          </div>
        </div>

        {/* Hero headline */}
        <div className="mb-8">
          <h1 className="text-4xl xl:text-5xl font-extrabold leading-tight mb-4">
            <span className="text-foreground">Research Law.</span>
            <br />
            <span className="gradient-text">Verify Citations.</span>
            <br />
            <span className="text-foreground">Win Cases.</span>
          </h1>
          <p className="text-base text-muted-foreground leading-relaxed max-w-sm">
            India's first AI copilot built for advocates — with NyayaGuard citation verification and privacy-first local document storage.
          </p>
        </div>

        {/* Feature list */}
        <div className="space-y-3 mb-10">
          {features?.map((f, i) => (
            <div key={`brand-feature-${i}`} className="flex items-start gap-3">
              <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
                style={{ background: 'rgba(37,99,235,0.12)', border: '1px solid rgba(37,99,235,0.2)' }}>
                <f.icon size={14} className="text-primary" />
              </div>
              <span className="text-sm text-muted-foreground">{f?.text}</span>
            </div>
          ))}
        </div>
      </div>
      {/* Stats row */}
      <div className="relative z-10">
        <div className="grid grid-cols-3 gap-4 mb-6">
          {stats?.map((s) => (
            <div key={`brand-stat-${s?.label}`}
              className="glass-card p-4 text-center hover-glow">
              <div className="text-2xl font-extrabold gradient-text mb-1">{s?.value}</div>
              <div className="text-xs text-muted-foreground">{s?.label}</div>
            </div>
          ))}
        </div>

        {/* NyayaGuard badge */}
        <div className="flex items-center gap-3 rounded-xl px-4 py-3"
          style={{ background: 'rgba(74,222,128,0.06)', border: '1px solid rgba(74,222,128,0.15)' }}>
          <Shield size={18} className="text-success shrink-0" />
          <div>
            <div className="text-xs font-bold text-success">NYAYAGUARD™ ACTIVE</div>
            <div className="text-xs text-muted-foreground">4-stage citation verification on every research output</div>
          </div>
          <div className="ml-auto w-2 h-2 rounded-full bg-success animate-pulse shrink-0" />
        </div>

        {/* Privacy notice */}
        <p className="text-xs text-muted-foreground mt-4 leading-relaxed">
          🔒 Documents are processed locally using IndexedDB. Your case files never leave your device.
        </p>
      </div>
    </div>
  );
}