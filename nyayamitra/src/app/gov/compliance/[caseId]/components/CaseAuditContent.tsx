'use client';
import React, { useEffect, useState } from 'react';
import { 
  ArrowLeft, 
  Clock, 
  ShieldAlert, 
  CheckCircle, 
  AlertCircle, 
  Calendar, 
  ExternalLink,
  Printer,
  Copy,
  Check,
  Building2,
  FileText,
  Scale,
  BookOpen
} from 'lucide-react';
import Link from 'next/link';
import { ThemeToggle } from '@/components/ThemeToggle';
import StatutoryRulesModal from '@/components/common/StatutoryRulesModal';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

interface PriorityAuditRecord {
  case_id: string;
  case_number: string;
  case_title: string;
  court: string;
  triggering_rule: string;
  rule_description: string;
  all_flags?: string[];
  key_dates: { label: string; date: string }[];
  computed_status: string;
  days_remaining: number;
  case_age_years?: number;
  ik_url?: string;
  generated_at: string;
}

export default function CaseAuditContent({ caseId }: { caseId: string }) {
  const [data, setData] = useState<PriorityAuditRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [isRulesModalOpen, setIsRulesModalOpen] = useState(false);

  useEffect(() => {
    fetch(`${API_BASE}/api/gov/compliance/${caseId}/audit`)
      .then(res => {
        if (!res.ok) throw new Error('API Error');
        return res.json();
      })
      .then(d => {
        setData(d);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [caseId]);

  const handleCopyId = () => {
    if (!data) return;
    navigator.clipboard.writeText(data.case_id);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen pb-20 bg-grid-pattern">
      {/* Statutory Rules Inspector Modal */}
      <StatutoryRulesModal 
        isOpen={isRulesModalOpen} 
        onClose={() => setIsRulesModalOpen(false)} 
      />

      {/* Top Header */}
      <header className="sticky top-0 z-30 px-6 lg:px-8 h-16 flex items-center justify-between bg-background/90 border-b border-border backdrop-blur-md">
        <div className="flex items-center gap-3">
          <Link 
            href="/gov/compliance" 
            className="w-8 h-8 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-foreground/5 transition-colors border border-border"
            title="Back to Priority Queue"
          >
            <ArrowLeft size={16} />
          </Link>
          <div>
            <h1 className="text-sm font-bold text-foreground flex items-center gap-2">
              <span>Deterministic Case Audit</span>
              <span className="badge badge-info text-2xs font-mono">CPC Verification</span>
            </h1>
            <p className="text-2xs text-muted-foreground font-mono">
              Audit ID: {caseId}
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setIsRulesModalOpen(true)}
            className="btn-secondary text-xs py-1.5 px-3 flex items-center gap-1.5"
            title="Inspect Statutory CPC Rules"
          >
            <Scale size={13} className="text-primary" />
            <span>Rules Inspector</span>
          </button>

          <button 
            onClick={handlePrint}
            className="btn-ghost text-xs py-1.5 px-3 hidden sm:inline-flex items-center gap-1.5"
            title="Print Audit Report"
          >
            <Printer size={13} />
            <span>Print Report</span>
          </button>
          
          <ThemeToggle />
        </div>
      </header>

      <div className="px-6 lg:px-8 xl:px-10 py-8 max-w-4xl mx-auto space-y-6">
        
        {loading ? (
          <div className="text-center py-20 text-muted-foreground text-sm flex flex-col items-center gap-3">
            <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
            <span>Loading deterministic audit trail from Indian Kanoon...</span>
          </div>
        ) : !data ? (
          <div className="glass-card p-8 text-center text-error space-y-3">
            <AlertCircle size={32} className="mx-auto text-error" />
            <h2 className="text-lg font-bold">Audit Record Not Found</h2>
            <p className="text-sm text-muted-foreground">Case #{caseId} could not be retrieved from the compliance queue cache.</p>
            <Link href="/gov/compliance" className="btn-primary text-xs py-2 px-4 inline-flex mt-2">
              Return to Compliance Queue
            </Link>
          </div>
        ) : (
          <>
            {/* Header Hero Banner */}
            <div className="glass-card p-6 lg:p-8 relative overflow-hidden">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                <div>
                  <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                    <span className="badge badge-neutral text-2xs font-mono">
                      {data.case_number || `Case #${data.case_id}`}
                    </span>
                    <span className="text-2xs text-muted-foreground flex items-center gap-1">
                      <Building2 size={12} /> {data.court}
                    </span>
                    {data.case_age_years && (
                      <span className="text-2xs text-muted-foreground">
                        · {data.case_age_years} yrs in system
                      </span>
                    )}
                  </div>
                  <h2 className="text-xl lg:text-2xl font-bold text-foreground leading-tight">
                    {data.case_title || data.case_number}
                  </h2>
                </div>

                {/* Status Badge */}
                <div className="shrink-0">
                  {data.computed_status === 'BREACHED' ? (
                    <div className="px-4 py-2 rounded-xl bg-error/10 border border-error/30 text-error flex items-center gap-2 font-bold text-sm">
                      <AlertCircle size={18} />
                      <span>BREACHED ({Math.abs(data.days_remaining)}d Overdue)</span>
                    </div>
                  ) : data.computed_status === 'APPROACHING' ? (
                    <div className="px-4 py-2 rounded-xl bg-warning/10 border border-warning/30 text-warning flex items-center gap-2 font-bold text-sm">
                      <Clock size={18} />
                      <span>APPROACHING ({data.days_remaining}d Left)</span>
                    </div>
                  ) : (
                    <div className="px-4 py-2 rounded-xl bg-success/10 border border-success/30 text-success flex items-center gap-2 font-bold text-sm">
                      <CheckCircle size={18} />
                      <span>ON TRACK (Statutory Compliance)</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Quick Actions Row */}
              <div className="flex items-center gap-3 pt-4 border-t border-border flex-wrap text-xs">
                {data.ik_url && (
                  <a 
                    href={data.ik_url} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="btn-primary text-xs py-1.5 px-3"
                  >
                    <span>View Primary Judgment on Indian Kanoon</span>
                    <ExternalLink size={12} />
                  </a>
                )}
                <button
                  onClick={handleCopyId}
                  className="btn-ghost text-xs py-1.5 px-3"
                >
                  {copied ? <Check size={12} className="text-success" /> : <Copy size={12} />}
                  <span>{copied ? 'Copied ID' : 'Copy Case ID'}</span>
                </button>
              </div>
            </div>

            {/* Triggering Statutory Rules Card */}
            <div className="glass-card p-6 border-l-4 border-l-primary relative overflow-hidden">
              <div className="flex items-start justify-between gap-4 mb-3">
                <div className="flex items-center gap-2">
                  <Scale size={18} className="text-primary" />
                  <h3 className="text-xs font-bold uppercase tracking-widest text-primary">
                    Statutory Rule Engine Result
                  </h3>
                </div>
                <button
                  onClick={() => setIsRulesModalOpen(true)}
                  className="badge badge-info text-2xs font-mono hover:bg-primary/20 transition-colors cursor-pointer"
                >
                  View CPC Provisions →
                </button>
              </div>

              <h4 className="text-lg font-bold text-foreground mb-3">
                {data.triggering_rule}
              </h4>

              {/* All individual flags if multiple exist */}
              {data.all_flags && data.all_flags.length > 0 ? (
                <div className="space-y-2 mt-3">
                  <span className="text-2xs font-semibold text-muted-foreground uppercase tracking-wider block">
                    Triggered Violations & Rules:
                  </span>
                  <div className="space-y-1.5">
                    {data.all_flags.map((flag, idx) => (
                      <div key={idx} className="p-3 rounded-lg bg-foreground/[0.03] border border-border text-xs text-foreground flex items-start gap-2.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-error mt-1.5 shrink-0" />
                        <span className="leading-relaxed font-medium">{flag}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {data.rule_description}
                </p>
              )}
            </div>

            {/* Computation Timeline */}
            <div className="glass-card p-6 lg:p-8">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2">
                  <Calendar size={18} className="text-primary" />
                  <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                    Deterministic Computation Timeline
                  </h3>
                </div>
                <span className="text-2xs text-muted-foreground font-mono">
                  {data.key_dates?.length || 0} Critical Milestones
                </span>
              </div>
              
              <div className="space-y-4">
                {(data.key_dates ?? []).map((kd, idx) => (
                  <div 
                    key={idx} 
                    className="p-4 rounded-xl bg-foreground/[0.02] border border-border hover:border-primary/30 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-primary/10 text-primary shrink-0">
                        <Clock size={15} />
                      </div>
                      <div>
                        <span className="text-xs font-bold text-foreground block">
                          {kd.label}
                        </span>
                        <span className="text-2xs text-muted-foreground">
                          Milestone #{idx + 1}
                        </span>
                      </div>
                    </div>
                    
                    <div className="font-mono text-xs font-bold text-primary px-3 py-1.5 rounded-md bg-primary/5 border border-primary/15 self-start sm:self-auto">
                      {kd.date}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Audit Verification Footer */}
            <div className="p-4 rounded-xl glass-card border border-border text-2xs text-muted-foreground flex flex-col sm:flex-row items-center justify-between gap-2">
              <span>
                Generated: {new Date(data.generated_at).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })} IST
              </span>
              <button
                onClick={() => setIsRulesModalOpen(true)}
                className="font-mono text-primary hover:underline"
              >
                Commercial Courts Act, 2015 & CPC Provisions Verified →
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
