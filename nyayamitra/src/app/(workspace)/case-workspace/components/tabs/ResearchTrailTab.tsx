import React from 'react';
import { FlaskConical, CheckCircle2, Search, BookOpen, ShieldCheck, FileText, Cpu } from 'lucide-react';
import Icon from '@/components/ui/AppIcon';


export default function ResearchTrailTab({ caseData }: { caseData?: any }) {
  const trailEvents = caseData?.research_trail || [];
  return (
    <div className="max-w-3xl">
      <div className="mb-5">
        <h3 className="text-sm font-semibold text-foreground">Research Pipeline Trail</h3>
        <p className="text-xs text-muted-foreground mt-0.5">Complete audit log of AI research execution ({trailEvents.length} events)</p>
      </div>
      <div className="relative">
        {/* Timeline line */}
        <div
          className="absolute left-5 top-0 bottom-0 w-px"
          style={{ background: 'var(--muted)' }}
        />

        <div className="space-y-4">
          {trailEvents.length === 0 ? (
            <div className="text-sm text-muted-foreground p-6 glass-card">No research trail available. Please initiate research.</div>
          ) : (
            trailEvents.map((event: any, i: number) => {
              const Icon = Cpu;
              const timeDate = new Date(event?.timestamp);
              const timeString = timeDate.toLocaleTimeString();

              return (
                <div key={i} className="flex items-start gap-4 relative">
                  {/* Icon node */}
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 z-10"
                    style={{ background: 'rgba(37,99,235,0.12)', border: '1px solid rgba(37,99,235,0.3)' }}
                  >
                    <Icon size={16} className="text-primary" />
                  </div>
                  {/* Content */}
                  <div className="flex-1 glass-card p-4 min-w-0">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="text-sm font-semibold text-foreground">{event?.step}</h4>
                        <CheckCircle2 size={13} className="text-success" />
                      </div>
                      <div className="shrink-0 text-right">
                        <div className="text-xs font-mono text-muted-foreground">{timeString}</div>
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed">{event?.description}</p>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}