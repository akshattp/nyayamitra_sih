'use client';
import React, { useState } from 'react';
import { FileText, Download, Loader2, CheckCircle2, AlertTriangle, Scale, BookOpen, Shield } from 'lucide-react';
import { toast } from 'sonner';
import Icon from '@/components/ui/AppIcon';


export default function ReportTab() {
  const [generating, setGenerating] = useState(false);
  const [reportReady] = useState(false);

  const handleGenerate = async () => {
    setGenerating(true);
    // Backend integration point: POST /api/cases/:id/report
    await new Promise((r) => setTimeout(r, 2500));
    setGenerating(false);
    toast?.success('Report generated successfully', {
      description: 'Legal Research Report is ready for download',
    });
  };

  const reportSections = [
    { icon: Scale, title: 'Case Overview & Facts', status: 'ready', items: '6 facts extracted' },
    { icon: AlertTriangle, title: 'Legal Issues Analysis', status: 'ready', items: '4 issues identified' },
    { icon: BookOpen, title: 'Applicable Statutes', status: 'ready', items: '8 statutes mapped' },
    { icon: Scale, title: 'Precedent Analysis', status: 'ready', items: '11 precedents with relevance scores' },
    { icon: Shield, title: 'Citation Verification Report', status: 'partial', items: '3 citations need review' },
    { icon: FileText, title: 'Strategic Recommendations', status: 'pending', items: 'Synthesis in progress' },
  ];

  return (
    <div className="max-w-3xl space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-foreground">Legal Research Report</h3>
          <p className="text-xs text-muted-foreground mt-0.5">Generate a court-ready research report for Sharma v. State of Maharashtra</p>
        </div>
      </div>
      {/* Report sections preview */}
      <div className="glass-card p-5">
        <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-4">Report Contents</h4>
        <div className="space-y-2.5">
          {reportSections?.map((section, i) => {
            const Icon = section?.icon;
            return (
              <div key={`report-section-${i}`} className="flex items-center gap-3">
                <div
                  className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
                  style={{ background: 'rgba(37,99,235,0.1)' }}
                >
                  <Icon size={13} className="text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm text-foreground font-medium">{section?.title}</p>
                    <span className={`text-xs ${
                      section?.status === 'ready' ? 'text-success' :
                      section?.status === 'partial' ? 'text-warning' : 'text-muted-foreground'
                    }`}>
                      {section?.status === 'ready' && <CheckCircle2 size={12} className="inline mr-1" />}
                      {section?.status === 'partial' && <AlertTriangle size={12} className="inline mr-1" />}
                      {section?.items}
                    </span>
                  </div>
                  <div className="h-px bg-white/5 mt-2.5" />
                </div>
              </div>
            );
          })}
        </div>
      </div>
      {/* Warning */}
      <div className="rounded-xl p-4 flex items-start gap-3"
        style={{ background: 'rgba(245,158,11,0.06)', border: '1px solid rgba(245,158,11,0.15)' }}>
        <AlertTriangle size={15} className="text-warning shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-semibold text-warning">3 Citations Require Review Before Export</p>
          <p className="text-xs text-muted-foreground mt-1">
            Citations cit-004, cit-008, and cit-010 have failed NyayaGuard stage checks. Review and correct before generating a court submission report.
          </p>
        </div>
      </div>
      {/* Generate button */}
      <div className="flex gap-3">
        <button
          onClick={handleGenerate}
          disabled={generating}
          className="btn-primary py-3 px-6"
        >
          {generating ? (
            <>
              <Loader2 size={15} className="animate-spin" />
              Generating Report...
            </>
          ) : (
            <>
              <FileText size={15} />
              Generate Research Report
            </>
          )}
        </button>
        <button className="btn-ghost py-3 px-4" disabled={!reportReady}>
          <Download size={15} />
          Download PDF
        </button>
      </div>
      <p className="text-xs text-muted-foreground">
        Report generation uses the current research state. Run the full pipeline to completion before generating a final submission report.
      </p>
    </div>
  );
}