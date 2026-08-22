'use client';
import React, { useEffect, useState } from 'react';
import { ArrowLeft, Clock, ShieldAlert, CheckCircle, AlertCircle, Calendar } from 'lucide-react';
import Link from 'next/link';
import { ThemeToggle } from '@/components/ThemeToggle';

interface PriorityAuditRecord {
  case_id: string;
  triggering_rule: string;
  rule_description: string;
  key_dates: { label: string; date: string }[];
  computed_status: string;
  generated_at: string;
}

export default function CaseAuditContent({ caseId }: { caseId: string }) {
  const [data, setData] = useState<PriorityAuditRecord | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`http://localhost:8000/api/gov/compliance/${caseId}/audit`)
      .then(res => res.json())
      .then(d => {
        setData(d);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [caseId]);

  return (
    <div className="min-h-screen pb-20 bg-grid-pattern">
      <header className="sticky top-0 z-30 px-6 lg:px-8 h-16 flex items-center justify-between bg-background/90 border-b border-border backdrop-blur-md">
        <div className="flex items-center gap-4">
          <Link href="/gov/compliance" className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-foreground/5 transition-colors">
            <ArrowLeft size={18} className="text-muted-foreground" />
          </Link>
          <h1 className="text-lg font-bold text-foreground flex items-center gap-3">
            Case Audit Trail 
            <span className="text-xs font-normal text-muted-foreground hidden sm:inline-block">Deterministic Rule Tracking</span>
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <ThemeToggle />
        </div>
      </header>

      <div className="px-6 lg:px-8 xl:px-10 py-8 max-w-4xl mx-auto space-y-6">
        
        {loading ? (
          <div className="text-center py-12 text-muted-foreground">Loading audit trail...</div>
        ) : !data ? (
          <div className="text-center py-12 text-error">Failed to load audit record.</div>
        ) : (
          <>
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-2xl font-bold text-foreground">CS(COMM) 18/2026</h2>
                <p className="text-sm text-muted-foreground">State vs. ABC Ltd • Delhi High Court</p>
              </div>
              <div className={`px-4 py-2 rounded-full border flex items-center gap-2 text-sm font-bold uppercase tracking-wider ${
                data.computed_status === 'BREACHED' ? 'bg-error/10 border-error/30 text-error' :
                data.computed_status === 'APPROACHING' ? 'bg-warning/10 border-warning/30 text-warning' :
                'bg-success/10 border-success/30 text-success'
              }`}>
                {data.computed_status === 'BREACHED' ? <AlertCircle size={16} /> :
                 data.computed_status === 'APPROACHING' ? <Clock size={16} /> : <CheckCircle size={16} />}
                {data.computed_status}
              </div>
            </div>

            <div className="glass-card p-6 border-l-4 border-l-primary relative overflow-hidden">
              <div className="absolute top-0 right-0 p-6 opacity-5 pointer-events-none">
                <ShieldAlert size={120} />
              </div>
              <h3 className="text-sm font-bold uppercase tracking-widest text-muted-foreground mb-4">Triggering Rule</h3>
              <p className="text-xl font-bold text-foreground mb-2">{data.triggering_rule}</p>
              <p className="text-muted-foreground leading-relaxed max-w-2xl">{data.rule_description}</p>
            </div>

            <div className="glass-card p-6">
              <h3 className="text-sm font-bold uppercase tracking-widest text-muted-foreground mb-6">Computation Timeline</h3>
              
              <div className="space-y-8 relative before:absolute before:inset-0 before:ml-[15px] before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-border before:to-transparent">
                {data.key_dates.map((kd, idx) => (
                  <div key={idx} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                    <div className="flex items-center justify-center w-8 h-8 rounded-full border-4 border-background bg-primary text-primary-foreground shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2">
                      <Calendar size={14} />
                    </div>
                    <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] glass-card p-4 rounded-xl shadow-sm">
                      <div className="text-xs font-bold text-primary mb-1 uppercase tracking-wider">{kd.label}</div>
                      <div className="text-foreground font-mono text-sm">{kd.date}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between text-xs text-muted-foreground px-4">
              <span>Audit ID: {data.case_id}_{data.generated_at.replace(/[:\-TZ]/g, '').substring(0,14)}</span>
              <span>Generated at: {new Date(data.generated_at).toLocaleString()}</span>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
