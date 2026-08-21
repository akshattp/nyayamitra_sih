import React from 'react';
import { Tag, Calendar, MapPin, User, FileText, AlertCircle } from 'lucide-react';
import Icon from '@/components/ui/AppIcon';


const facts = [
  {
    id: 'fact-001',
    category: 'Incident',
    icon: AlertCircle,
    iconColor: 'text-error',
    iconBg: 'rgba(248,113,113,0.1)',
    title: 'Alleged offence committed',
    detail: 'Accused Rajesh Sharma allegedly committed the offence on 14/03/2026 at approximately 23:45 hrs at the victim\'s residence, 12/B Andheri East, Mumbai.',
    source: 'FIR No. 0234/2026',
    confidence: 97,
  },
  {
    id: 'fact-002',
    category: 'Witness',
    icon: User,
    iconColor: 'text-warning',
    iconBg: 'rgba(245,158,11,0.1)',
    title: 'Three eyewitnesses identified',
    detail: 'Witnesses Sunil Patil (neighbour), Kavita Rao (passerby), and Arun Nair (shopkeeper) have provided statements placing the accused at the scene.',
    source: 'Witness Statements, pg. 14–22',
    confidence: 88,
  },
  {
    id: 'fact-003',
    category: 'Alibi',
    icon: MapPin,
    iconColor: 'text-accent',
    iconBg: 'rgba(6,182,212,0.1)',
    title: 'Defence alibi claim — Pune',
    detail: 'Defence contends accused was in Pune at the time of the alleged offence, attending a family function at 45 Shivajinagar, Pune. Bus ticket produced as evidence.',
    source: 'Defence Submission, para. 7',
    confidence: 72,
  },
  {
    id: 'fact-004',
    category: 'Forensic',
    icon: FileText,
    iconColor: 'text-primary',
    iconBg: 'rgba(37,99,235,0.1)',
    title: 'Forensic blood type analysis pending',
    detail: 'Blood samples collected from the scene are being tested. Preliminary report indicates blood type match with the accused (B+), but DNA confirmation is pending.',
    source: 'FSL Report No. FSL/2026/0412',
    confidence: 65,
  },
  {
    id: 'fact-005',
    category: 'Evidence',
    icon: Tag,
    iconColor: 'text-success',
    iconBg: 'rgba(74,222,128,0.1)',
    title: 'CCTV footage under examination',
    detail: 'CCTV footage from Andheri Metro Station (Camera 4) dated 14/03/2026 between 22:00–24:00 is under forensic examination to establish accused\'s location.',
    source: 'Police Investigation Report',
    confidence: 81,
  },
  {
    id: 'fact-006',
    category: 'Procedure',
    icon: Calendar,
    iconColor: 'text-muted-foreground',
    iconBg: 'rgba(148,163,184,0.08)',
    title: 'FIR registered under IPC §302 and §34',
    detail: 'FIR No. 0234/2026 was registered at Andheri Police Station on 15/03/2026 at 02:30 hrs. Cognisable offence — no bail without court order.',
    source: 'FIR No. 0234/2026',
    confidence: 99,
  },
];

export default function FactsTab() {
  return (
    <div className="max-w-screen-xl space-y-4">
      <div className="flex items-center justify-between mb-2">
        <div>
          <h3 className="text-sm font-semibold text-foreground">Extracted Facts</h3>
          <p className="text-xs text-muted-foreground mt-0.5">AI-extracted from uploaded case documents — review for accuracy</p>
        </div>
        <span className="badge badge-info">{facts?.length} facts identified</span>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {facts?.map((fact) => {
          const Icon = fact?.icon;
          return (
            <div key={fact?.id} className="glass-card p-4 hover-glow">
              <div className="flex items-start gap-3">
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
                  style={{ background: fact?.iconBg }}
                >
                  <Icon size={15} className={fact?.iconColor} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <span className="tag text-2xs">{fact?.category}</span>
                    <h4 className="text-sm font-semibold text-foreground">{fact?.title}</h4>
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed mb-3">{fact?.detail}</p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <FileText size={11} className="text-muted-foreground" />
                      <span className="text-xs text-muted-foreground font-mono">{fact?.source}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs text-muted-foreground">Confidence:</span>
                      <div className="w-16 h-1.5 rounded-full bg-white/10 overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{
                            width: `${fact?.confidence}%`,
                            background: fact?.confidence >= 90 ? 'var(--success)' :
                              fact?.confidence >= 70 ? 'var(--primary)' : 'var(--warning)',
                          }}
                        />
                      </div>
                      <span className={`text-xs font-semibold tabular-nums ${
                        fact?.confidence >= 90 ? 'text-success' :
                        fact?.confidence >= 70 ? 'text-primary' : 'text-warning'
                      }`}>{fact?.confidence}%</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}