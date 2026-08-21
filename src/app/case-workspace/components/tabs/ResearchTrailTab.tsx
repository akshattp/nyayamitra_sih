import React from 'react';
import { FlaskConical, CheckCircle2, Search, BookOpen, ShieldCheck, FileText, Cpu } from 'lucide-react';
import Icon from '@/components/ui/AppIcon';


const trailEvents = [
  {
    id: 'trail-001',
    stage: 'synthesizing',
    icon: Cpu,
    iconColor: 'text-primary',
    iconBg: 'rgba(37,99,235,0.12)',
    title: 'Synthesis in progress',
    detail: 'Combining research findings into coherent legal analysis across 4 identified issues, 8 statutes, and 11 precedents.',
    time: '16/08/2026 20:14',
    status: 'active',
    duration: null,
  },
  {
    id: 'trail-002',
    stage: 'verifying',
    icon: ShieldCheck,
    iconColor: 'text-success',
    iconBg: 'rgba(74,222,128,0.1)',
    title: 'NyayaGuard verification completed',
    detail: '11 citations processed — 7 VERIFIED, 3 PARTIALLY_VERIFIED, 1 UNVERIFIED. 3 citations flagged for review.',
    time: '16/08/2026 20:09',
    status: 'done',
    duration: '3m 42s',
  },
  {
    id: 'trail-003',
    stage: 'reranking',
    icon: FlaskConical,
    iconColor: 'text-accent',
    iconBg: 'rgba(6,182,212,0.1)',
    title: 'Precedent re-ranking completed',
    detail: 'Cross-encoder re-ranking applied to 34 candidate precedents. 11 selected with relevance scores above 55%. Sharad Sarda (98%) ranked highest.',
    time: '16/08/2026 20:06',
    status: 'done',
    duration: '1m 18s',
  },
  {
    id: 'trail-004',
    stage: 'retrieving',
    icon: Search,
    iconColor: 'text-warning',
    iconBg: 'rgba(245,158,11,0.1)',
    title: 'Knowledge base retrieval completed',
    detail: 'Dense retrieval across 3 corpora: Supreme Court Judgments, IPC Commentaries, CrPC Annotations. 34 candidate documents retrieved across 6 query vectors.',
    time: '16/08/2026 20:04',
    status: 'done',
    duration: '2m 05s',
  },
  {
    id: 'trail-005',
    stage: 'planning',
    icon: BookOpen,
    iconColor: 'text-primary',
    iconBg: 'rgba(37,99,235,0.1)',
    title: 'Research plan generated',
    detail: '6 research queries planned: (1) Circumstantial evidence standard IPC murder, (2) Common intention § 34 spontaneous, (3) Eyewitness credibility minor discrepancies, (4) § 164 confession voluntariness, (5) Alibi reasonable doubt standard, (6) Forensic expert opinion admissibility.',
    time: '16/08/2026 19:58',
    status: 'done',
    duration: '0m 47s',
  },
  {
    id: 'trail-006',
    stage: 'identifying_statutes',
    icon: FileText,
    iconColor: 'text-accent',
    iconBg: 'rgba(6,182,212,0.08)',
    title: 'Applicable statutes identified',
    detail: '8 statutes identified across IPC (§§ 300, 302, 34), CrPC (§§ 164, 437), and Indian Evidence Act (§§ 3, 25, 45, 293).',
    time: '16/08/2026 19:55',
    status: 'done',
    duration: '1m 12s',
  },
  {
    id: 'trail-007',
    stage: 'identifying_issues',
    icon: CheckCircle2,
    iconColor: 'text-success',
    iconBg: 'rgba(74,222,128,0.08)',
    title: 'Legal issues identified',
    detail: '4 legal issues classified — 1 Critical Factual, 1 High Legal (§34), 1 High Procedural (§164), 1 Medium Evidentiary (forensics).',
    time: '16/08/2026 19:52',
    status: 'done',
    duration: '2m 34s',
  },
  {
    id: 'trail-008',
    stage: 'understanding',
    icon: Cpu,
    iconColor: 'text-muted-foreground',
    iconBg: 'rgba(148,163,184,0.08)',
    title: 'Case understanding completed',
    detail: 'Extracted 6 key facts from 3 uploaded documents (FIR, petition.pdf, witness_statements.pdf). Case type: Criminal. Primary charge: IPC § 302. Court: Bombay High Court.',
    time: '16/08/2026 19:48',
    status: 'done',
    duration: '3m 58s',
  },
];

export default function ResearchTrailTab() {
  return (
    <div className="max-w-3xl">
      <div className="mb-5">
        <h3 className="text-sm font-semibold text-foreground">Research Pipeline Trail</h3>
        <p className="text-xs text-muted-foreground mt-0.5">Complete audit log of AI research execution — session started 16/08/2026 at 19:48</p>
      </div>
      <div className="relative">
        {/* Timeline line */}
        <div
          className="absolute left-5 top-0 bottom-0 w-px"
          style={{ background: 'rgba(255,255,255,0.06)' }}
        />

        <div className="space-y-4">
          {trailEvents?.map((event, i) => {
            const Icon = event?.icon;
            return (
              <div key={event?.id} className="flex items-start gap-4 relative">
                {/* Icon node */}
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 z-10 ${
                    event?.status === 'active' ? 'pipeline-pulse' : ''
                  }`}
                  style={{ background: event?.iconBg, border: `1px solid ${event?.iconBg?.replace('0.1', '0.3')}` }}
                >
                  <Icon size={16} className={event?.iconColor} />
                </div>
                {/* Content */}
                <div className="flex-1 glass-card p-4 min-w-0">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="text-sm font-semibold text-foreground">{event?.title}</h4>
                      {event?.status === 'active' && (
                        <span className="badge badge-info text-2xs">
                          <span className="w-1 h-1 rounded-full bg-primary animate-pulse inline-block" />
                          Running
                        </span>
                      )}
                      {event?.status === 'done' && (
                        <CheckCircle2 size={13} className="text-success" />
                      )}
                    </div>
                    <div className="shrink-0 text-right">
                      <div className="text-xs font-mono text-muted-foreground">{event?.time?.split(' ')?.[1]}</div>
                      {event?.duration && (
                        <div className="text-2xs text-muted-foreground font-mono">{event?.duration}</div>
                      )}
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">{event?.detail}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}