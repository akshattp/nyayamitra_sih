import React from 'react';
import { FileText, Shield, Tag } from 'lucide-react';
import NyayaGuardBadge from '@/components/NyayaGuardBadge';

const caseMetadata = {
  caseNumber: 'CRL/2026/0847',
  filingDate: '12/06/2026',
  client: 'Rajesh Sharma',
  clientContact: '+91 98765 43210',
  opposingParty: 'State of Maharashtra',
  court: 'Bombay High Court',
  judge: 'Hon\'ble Justice A.R. Desai',
  nextHearing: '28/08/2026',
  caseType: 'Criminal',
  sections: ['IPC § 302', 'IPC § 34', 'CrPC § 164'],
  status: 'Under Research',
  priority: 'High',
};

const nyayaGuardSummary = [
  { stage: 1, label: 'Citation Format Valid', status: 'pass', count: '11/11' },
  { stage: 2, label: 'Source Found in KB', status: 'pass', count: '10/11' },
  { stage: 3, label: 'Year Matches', status: 'pass', count: '10/11' },
  { stage: 4, label: 'Claim Supported by Source', status: 'warn', count: '8/11' },
];

const keyFacts = [
  'Accused allegedly present at crime scene on 14/03/2026 at 23:45 hrs',
  'FIR registered at Andheri Police Station under IPC § 302 and § 34',
  'Three eyewitnesses corroborate the accused\'s presence',
  'Defence contends alibi — accused claims to have been in Pune',
  'CCTV footage from nearby establishment under examination',
  'Forensic report indicates blood type match pending confirmation',
];

export default function OverviewTab({ caseData }: { caseData?: any }) {
  // Use caseData if available, otherwise fallback to placeholder structure
  const caseNumber = caseData?.title || 'Unknown Citation';
  const filingDate = caseData?.important_dates?.filing_date || 'Not available';

  // Extract parties
  const clientName = caseData?.parties?.[0]?.name || 'Not available';
  const oppPartyName = caseData?.parties?.[1]?.name || 'Not available';

  const court = caseData?.court || 'Not available';
  const judge = caseData?.judge || 'Not available';
  const nextHearing = caseData?.important_dates?.next_hearing || 'Not available';
  const caseType = caseData?.case_type || 'Unknown';

  const sections = caseData?.statutes?.map((s: any) => `${s.act} ${s.section}`) || ['Not available yet'];
  const extractedFacts = caseData?.extracted_facts || ['Processing facts...'];

  return (
    <div className="space-y-6 max-w-screen-xl">
      {/* Top grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Case metadata card */}
        <div className="lg:col-span-2 glass-card p-5">
          <h3 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
            <FileText size={15} className="text-primary" />
            Case Information
          </h3>
          <div className="grid grid-cols-2 gap-x-6 gap-y-3">
            {[
              { label: 'Case Number', value: caseNumber, mono: true },
              { label: 'Filing Date', value: filingDate },
              { label: 'Client', value: clientName },
              { label: 'Client Contact', value: 'Not available', mono: true },
              { label: 'Opposing Party', value: oppPartyName },
              { label: 'Court', value: court },
              { label: 'Presiding Judge', value: judge },
              { label: 'Next Hearing', value: nextHearing },
            ].map((field) => (
              <div key={`meta-${field.label}`}>
                <p className="text-xs text-muted-foreground mb-0.5">{field.label}</p>
                <p className={`text-sm text-foreground font-medium ${field.mono ? 'font-mono' : ''}`}>
                  {field.value}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-4 pt-4 border-t border-white/5">
            <p className="text-xs text-muted-foreground mb-2">Sections Invoked</p>
            <div className="flex flex-wrap gap-2">
              {sections.map((s: string) => (
                <span key={`section-${s}`} className="tag">{s}</span>
              ))}
            </div>
          </div>
        </div>

        {/* NyayaGuard panel */}
        <div className="glass-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
              <Shield size={15} className="text-success" />
              NyayaGuard™
            </h3>
            <NyayaGuardBadge status="PARTIALLY_VERIFIED" size="sm" />
          </div>

          <div className="space-y-3">
            {nyayaGuardSummary.map((stage) => (
              <div key={`nguard-stage-${stage.stage}`} className="flex items-center gap-3">
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-2xs font-bold shrink-0 ${stage.status === 'pass' ? 'bg-success/15 text-success' : 'bg-warning/15 text-warning'
                    }`}
                >
                  {stage.stage}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-foreground">{stage.label}</p>
                </div>
                <span className={`text-xs font-mono font-semibold ${stage.status === 'pass' ? 'text-success' : 'text-warning'
                  }`}>
                  {stage.count}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-4 pt-4 border-t border-white/5">
            <p className="text-xs text-muted-foreground mb-1">Overall Score</p>
            <div className="flex items-center gap-2">
              <div className="flex-1 h-2 rounded-full bg-white/10 overflow-hidden">
                <div className="h-full rounded-full bg-warning" style={{ width: '73%' }} />
              </div>
              <span className="text-xs font-bold text-warning tabular-nums">73%</span>
            </div>
            <p className="text-xs text-muted-foreground mt-1.5">
              3 citations need source claim review
            </p>
          </div>
        </div>
      </div>

      {/* Key Facts */}
      <div className="glass-card p-5">
        <h3 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
          <Tag size={15} className="text-accent" />
          Key Facts Extracted
          <span className="badge badge-cyan text-2xs ml-1">{extractedFacts.length} facts</span>
        </h3>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-2">
          {extractedFacts.map((fact: string, i: number) => (
            <div
              key={`fact-${i}`}
              className="flex items-start gap-2.5 p-3 rounded-lg"
              style={{ background: 'var(--muted)', border: '1px solid var(--border)' }}
            >
              <span
                className="w-5 h-5 rounded flex items-center justify-center text-2xs font-bold shrink-0 mt-0.5"
                style={{ background: 'var(--primary-light)', color: 'var(--primary)', opacity: 0.9 }}
              >
                {i + 1}
              </span>
              <p className="text-sm text-muted-foreground leading-relaxed">{fact}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}