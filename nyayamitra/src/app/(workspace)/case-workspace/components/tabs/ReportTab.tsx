'use client';
import React, { useState } from 'react';
import { FileText, Download, Loader2, CheckCircle2, AlertTriangle, Scale, BookOpen, Shield } from 'lucide-react';
import { toast } from 'sonner';
import Icon from '@/components/ui/AppIcon';


export default function ReportTab({ caseData }: { caseData?: any }) {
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

  const factCount = caseData?.extracted_facts?.length || 0;
  const issueCount = caseData?.issues?.length || 0;
  const statuteCount = caseData?.statutes?.length || 0;
  const precedentCount = caseData?.precedents?.length || 0;

  const unverifiedCitations = caseData?.citations?.filter((c: any) => c.verification_status !== 'VERIFIED') || [];
  const warningCount = unverifiedCitations.length;

  const reportSections = [
    { icon: Scale, title: 'Case Overview & Facts', status: factCount > 0 ? 'ready' : 'pending', items: `${factCount} facts extracted` },
    { icon: AlertTriangle, title: 'Legal Issues Analysis', status: issueCount > 0 ? 'ready' : 'pending', items: `${issueCount} issues identified` },
    { icon: BookOpen, title: 'Applicable Statutes', status: statuteCount > 0 ? 'ready' : 'pending', items: `${statuteCount} statutes mapped` },
    { icon: Scale, title: 'Precedent Analysis', status: precedentCount > 0 ? 'ready' : 'pending', items: `${precedentCount} precedents with relevance scores` },
    { icon: Shield, title: 'Citation Verification Report', status: warningCount > 0 ? 'partial' : 'ready', items: `${warningCount > 0 ? warningCount + ' non-verified citations' : 'All citations verified'}` },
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
                    <span className={`text-xs ${section?.status === 'ready' ? 'text-success' :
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
      {warningCount > 0 && (
        <div className="rounded-xl p-4 flex items-start gap-3"
          style={{ background: 'rgba(245,158,11,0.06)', border: '1px solid rgba(245,158,11,0.15)' }}>
          <AlertTriangle size={15} className="text-warning shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-warning">{warningCount} Citations Require Review Before Export</p>
            <p className="text-xs text-muted-foreground mt-1">
              Citations {unverifiedCitations.map((c: any) => c.citation).join(', ')} have failed NyayaGuard stage checks. Review and correct before generating a court submission report.
            </p>
          </div>
        </div>
      )}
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
        <button
          onClick={() => {
            if (!caseData?.report) return;
            const printWindow = window.open('', '_blank');
            if (!printWindow) { toast.error('Allow popups to download PDF.'); return; }
            const html = `
                <html>
                  <head>
                    <title>${caseData.report.title}</title>
                    <style>
                       body { font-family: 'Times New Roman', serif; line-height: 1.6; padding: 40px; color: #000; max-width: 800px; margin: 0 auto; }
                       h1 { text-align: center; font-size: 24px; border-bottom: 2px solid #000; padding-bottom: 10px; margin-bottom: 30px; }
                       h3 { font-size: 18px; margin-top: 25px; margin-bottom: 10px; }
                       p { font-size: 14px; white-space: pre-wrap; text-align: justify; }
                       .disclaimer { margin-top: 50px; font-size: 11px; font-style: italic; text-align: center; border-top: 1px solid #ccc; padding-top: 20px; }
                    </style>
                  </head>
                  <body onload="window.print(); window.close();">
                    <h1>${caseData.report.title}</h1>
                    ${caseData.report.sections.map((s: any) => `<h3>${s.title}</h3><p>${s.content}</p>`).join('')}
                    <div class="disclaimer">${caseData.report.disclaimer}</div>
                  </body>
                </html>
              `;
            printWindow.document.write(html);
            printWindow.document.close();
          }}
          className="btn-ghost py-3 px-4"
          disabled={!caseData?.report}
        >
          <Download size={15} />
          Download PDF
        </button>
      </div>
      {caseData?.report?.sections ? (
        <div className="glass-card p-6 mt-6 max-h-[600px] overflow-y-auto scrollbar-thin">
          <h2 className="text-xl font-bold mb-4">{caseData.report.title}</h2>

          {caseData.report.sections.map((section: any, idx: number) => (
            <div key={idx} className="mb-6">
              <h3 className="text-md font-semibold text-primary mb-2">{section.title}</h3>
              <div className="text-sm text-foreground/80 whitespace-pre-wrap leading-relaxed">
                {section.content}
              </div>
            </div>
          ))}
          <div className="mt-8 pt-4 border-t border-white/10">
            <p className="text-xs text-muted-foreground italic">{caseData.report.disclaimer}</p>
          </div>
        </div>
      ) : (
        <p className="text-xs text-muted-foreground mt-4">
          Report generation uses the current research state. Run the full pipeline to completion before generating a final submission report.
        </p>
      )}
    </div>
  );
}