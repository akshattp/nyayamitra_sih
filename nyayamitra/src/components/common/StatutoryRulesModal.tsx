'use client';
import React from 'react';
import { X, Scale, BookOpen, Clock, AlertTriangle, ShieldCheck, ExternalLink } from 'lucide-react';

interface StatutoryRulesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const STATUTORY_RULES = [
  {
    id: 'order-viii-rule-1',
    title: 'Order VIII Rule 1 CPC · Written Statement Outer Limit',
    act: 'Code of Civil Procedure, 1908 (as amended by Commercial Courts Act, 2015)',
    timeline: '30 Days Base + 90 Days Discretionary = 120 Days Maximum',
    ruling: 'SCG Contracts (India) Pvt. Ltd. v. K.S. Chamankar Infrastructure (2019) 12 SCC 210',
    summary:
      'The defendant must file a written statement of defence within 30 days of summons. The court may extend this up to 120 days from summons for recorded reasons and costs. Beyond 120 days, the right of the defendant to file the written statement stands forfeited and the court has no jurisdiction to condone delay.',
    severity: 'Mandatory Forfeiture',
    color: 'border-l-error text-error',
  },
  {
    id: 'order-xv-a-rule-1',
    title: 'Order XV-A Rule 1 CPC · First Case Management Hearing (CMH)',
    act: 'Commercial Courts Act, 2015 · Order XV-A',
    timeline: 'Within 4 Weeks of Completion of Admission/Denial of Documents',
    ruling: 'Mandatory Procedural Direction for Commercial Divisions',
    summary:
      'The Court shall hold the first Case Management Hearing, not later than 4 weeks from the date of filing of affidavit of admission or denial of documents. The court frames issues and establishes a strict procedural timetable.',
    severity: 'Procedural Compliance',
    color: 'border-l-warning text-warning',
  },
  {
    id: 'order-xv-a-rule-8',
    title: 'Order XV-A Rule 8 CPC · Statutory Trial Disposal Window',
    act: 'Commercial Courts Act, 2015 · Order XV-A Rule 8',
    timeline: 'Conclude Arguments within 6 Months from 1st CMH',
    ruling: 'Section 16 Commercial Courts Act 2015',
    summary:
      'The Court shall ensure that the recording of evidence and oral arguments are concluded within a period of 6 months from the date of the first Case Management Hearing. Judgment must be pronounced within 90 days of concluding arguments.',
    severity: 'Statutory Target',
    color: 'border-l-cyan-500 text-cyan-500',
  },
  {
    id: 'commercial-courts-sec-16',
    title: 'Section 16 · Amendments to CPC & Overriding Effect',
    act: 'Commercial Courts Act, 2015 · Section 16',
    timeline: 'Strict Construction',
    ruling: 'Supreme Court Constitutional & Commercial Benches',
    summary:
      'The provisions of the Code of Civil Procedure, 1908 as amended by the Commercial Courts Act apply to all commercial disputes of specified value. Any conflicting provisions in local court rules or general CPC stand overridden.',
    severity: 'Statutory Primacy',
    color: 'border-l-primary text-primary',
  },
];

export default function StatutoryRulesModal({ isOpen, onClose }: StatutoryRulesModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-md animate-in fade-in duration-200">
      <div 
        className="glass-card-elevated w-full max-w-3xl max-h-[85vh] flex flex-col rounded-2xl border border-border shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200 bg-background"
        role="dialog"
        aria-modal="true"
      >
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-border flex items-center justify-between bg-foreground/[0.02]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center bg-primary/10 text-primary border border-primary/20">
              <Scale size={18} />
            </div>
            <div>
              <h2 className="text-base font-bold text-foreground flex items-center gap-2">
                Statutory Compliance Inspector
                <span className="badge badge-info text-2xs font-mono">CPC Legal Framework</span>
              </h2>
              <p className="text-2xs text-muted-foreground">
                Commercial Courts Act, 2015 & CPC Amendment Statutory Rules
              </p>
            </div>
          </div>
          
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-foreground/5 transition-colors border border-border"
          >
            <X size={16} />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-5 scrollbar-thin">
          <div className="p-3.5 rounded-xl bg-primary/5 border border-primary/15 text-xs text-muted-foreground flex items-start gap-3">
            <ShieldCheck size={18} className="text-primary shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-foreground block mb-0.5">
                Deterministic Rule Enforcement
              </span>
              <span>
                All flags in the NyayaMitra Priority Queue are computed mathematically against the statutory deadlines below with <strong>zero LLM inference</strong>, ensuring zero risk of legal hallucinations.
              </span>
            </div>
          </div>

          <div className="space-y-4">
            {STATUTORY_RULES.map((rule) => (
              <div
                key={rule.id}
                className={`p-5 rounded-xl bg-foreground/[0.02] border border-border border-l-4 ${rule.color.split(' ')[0]} space-y-2.5 transition-all hover:bg-foreground/[0.04]`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
                    <BookOpen size={14} className="text-primary shrink-0" />
                    {rule.title}
                  </h3>
                  <span className="badge badge-neutral text-2xs font-mono self-start sm:self-auto">
                    {rule.severity}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-2xs font-mono text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Clock size={11} className="text-primary" /> {rule.timeline}
                  </span>
                  <span>·</span>
                  <span className="text-foreground/80 font-semibold">{rule.act}</span>
                </div>

                <p className="text-xs text-muted-foreground leading-relaxed">
                  {rule.summary}
                </p>

                {rule.ruling && (
                  <div className="pt-2 border-t border-border/60 text-2xs text-muted-foreground flex items-center gap-1.5">
                    <span className="font-semibold text-foreground">Landmark Precedent:</span>
                    <span className="font-mono text-primary">{rule.ruling}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3.5 border-t border-border bg-foreground/[0.02] flex items-center justify-between text-2xs text-muted-foreground">
          <span>Source: Official Gazette of India & Law Commission Reports</span>
          <button
            onClick={onClose}
            className="btn-primary text-xs py-1.5 px-4"
          >
            Close Inspector
          </button>
        </div>
      </div>
    </div>
  );
}
