import { Component, Input, Output, EventEmitter, OnChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule, Cpu, CheckCircle2, XCircle, AlertCircle, Clock, RefreshCw, FileText, Shield, Tag, Download, Loader2, AlertTriangle, Scale, BookOpen, Upload, Database, X } from 'lucide-angular';

@Component({
  selector: 'app-case-workspace-tabs',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  templateUrl: './case-workspace-tabs.component.html',
  styleUrls: ['./case-workspace-tabs.component.css']
})
export class CaseWorkspaceTabsComponent implements OnChanges {
  @Input() activeTab = 'overview';
  @Input() caseData: any = null;
  @Output() tabChange = new EventEmitter<string>();

  icons = { Cpu, CheckCircle2, XCircle, AlertCircle, Clock, RefreshCw, FileText, Shield, Tag, Download, Loader2, AlertTriangle, Scale, BookOpen, Upload, Database, X };
  tabs: any[] = [];

  generatingReport = false;
  dragActive = false;
  uploadedFiles: any[] = [];
  existingDocs = [
    { id: 'doc-001', name: 'FIR_0234_2026.pdf', type: 'PDF', size: '284 KB', chunks: 12, uploadedAt: '12/06/2026' },
    { id: 'doc-002', name: 'petition_sharma.pdf', type: 'PDF', size: '1.2 MB', chunks: 47, uploadedAt: '14/06/2026' },
    { id: 'doc-003', name: 'witness_statements.pdf', type: 'PDF', size: '892 KB', chunks: 38, uploadedAt: '14/06/2026' },
  ];

  Math = Math;

  get reportSections() {
    const factCount = this.caseData?.extracted_facts?.length || 0;
    const issueCount = this.caseData?.issues?.length || 0;
    const statuteCount = this.caseData?.statutes?.length || 0;
    const precedentCount = (this.caseData?.citations?.length || 0) + (this.caseData?.precedents?.length || 0);
    const warningCount = this.getUnverifiedCitations().length;

    return [
      { icon: this.icons.Scale, title: 'Case Overview & Facts', status: factCount > 0 ? 'ready' : 'pending', items: `${factCount} facts extracted` },
      { icon: this.icons.AlertTriangle, title: 'Legal Issues Analysis', status: issueCount > 0 ? 'ready' : 'pending', items: `${issueCount} issues identified` },
      { icon: this.icons.BookOpen, title: 'Applicable Statutes', status: statuteCount > 0 ? 'ready' : 'pending', items: `${statuteCount} statutes mapped` },
      { icon: this.icons.Scale, title: 'Precedent Analysis', status: precedentCount > 0 ? 'ready' : 'pending', items: `${precedentCount} precedents with relevance scores` },
      { icon: this.icons.Shield, title: 'Citation Verification Report', status: warningCount > 0 ? 'partial' : 'ready', items: `${warningCount > 0 ? warningCount + ' non-verified citations' : 'All citations verified'}` },
      { icon: this.icons.FileText, title: 'Strategic Recommendations', status: 'pending', items: 'Synthesis in progress' },
    ];
  }

  getUnverifiedCitations() {
    return this.caseData?.citations?.filter((c: any) => c.verification_status !== 'VERIFIED') || [];
  }

  handleGenerateReport() {
    this.generatingReport = true;
    setTimeout(() => {
      this.generatingReport = false;
      alert('Report generated successfully\nLegal Research Report is ready for download');
    }, 2500);
  }

  downloadPdf() {
    if (!this.caseData?.report) return;
    const printWindow = window.open('', '_blank');
    if (!printWindow) { alert('Allow popups to download PDF.'); return; }
    const html = `
      <html>
        <head>
          <title>${this.caseData.report.title}</title>
          <style>
             body { font-family: 'Times New Roman', serif; line-height: 1.6; padding: 40px; color: #000; max-width: 800px; margin: 0 auto; }
             h1 { text-align: center; font-size: 24px; border-bottom: 2px solid #000; padding-bottom: 10px; margin-bottom: 30px; }
             h3 { font-size: 18px; margin-top: 25px; margin-bottom: 10px; }
             p { font-size: 14px; white-space: pre-wrap; text-align: justify; }
             .disclaimer { margin-top: 50px; font-size: 11px; font-style: italic; text-align: center; border-top: 1px solid #ccc; padding-top: 20px; }
          </style>
        </head>
        <body onload="window.print(); window.close();">
          <h1>${this.caseData.report.title}</h1>
          ${this.caseData.report.sections.map((s: any) => `<h3>${s.title}</h3><p>${s.content}</p>`).join('')}
          <div class="disclaimer">${this.caseData.report.disclaimer}</div>
        </body>
      </html>
    `;
    printWindow.document.write(html);
    printWindow.document.close();
  }

  handleDrag(e: DragEvent, active: boolean) {
    e.preventDefault();
    this.dragActive = active;
  }

  handleDrop(e: DragEvent) {
    e.preventDefault();
    this.dragActive = false;
    if (e.dataTransfer?.files) {
      this.processFiles(Array.from(e.dataTransfer.files) as File[]);
    }
  }

  handleFileInput(e: any) {
    if (e.target?.files) {
      this.processFiles(Array.from(e.target.files) as File[]);
    }
  }

  processFiles(files: File[]) {
    for (const file of files) {
      this.uploadedFiles.push({
        id: 'upload-' + Date.now() + '-' + file.name,
        name: file.name,
        size: (file.size / 1024).toFixed(0) + ' KB',
        status: 'done',
        progress: 100
      });
    }
  }

  removeFile(id: string) {
    this.uploadedFiles = this.uploadedFiles.filter(f => f.id !== id);
  }

  nyayaGuardSummary = [
    { stage: 1, label: 'Citation Format Valid', status: 'pass', count: '11/11' },
    { stage: 2, label: 'Source Found in KB', status: 'pass', count: '10/11' },
    { stage: 3, label: 'Year Matches', status: 'pass', count: '10/11' },
    { stage: 4, label: 'Claim Supported by Source', status: 'warn', count: '8/11' },
  ];

  // citations state
  citationFilter: 'all' | 'VERIFIED' | 'PARTIALLY_VERIFIED' | 'UNVERIFIED' = 'all';
  expandedCitationId: string | null = null;

  ngOnChanges() {
    this.tabs = [
      { id: 'overview', label: 'Overview', badge: null },
      { id: 'facts', label: 'Facts', badge: this.caseData?.extracted_facts?.length || null },
      { id: 'issues', label: 'Issues', badge: this.caseData?.issues?.length || null },
      { id: 'laws', label: 'Laws', badge: this.caseData?.statutes?.length || null },
      { id: 'precedents', label: 'Precedents', badge: this.caseData?.precedents?.length || null },
      { id: 'research-trail', label: 'Research Trail', badge: null },
      { id: 'citations', label: 'Citations', badge: this.caseData?.citations?.length || null },
      { id: 'report', label: 'Report', badge: null },
      { id: 'knowledge-import', label: 'Knowledge Import', badge: null },
    ];
  }

  // citation helpers
  get filteredCitations() {
    const cits = this.caseData?.citations || [];
    if (this.citationFilter === 'all') return cits;
    return cits.filter((c: any) => c.verification_status === this.citationFilter);
  }

  get citationStats() {
    const cits = this.caseData?.citations || [];
    return {
      VERIFIED: cits.filter((c: any) => c.verification_status === 'VERIFIED').length,
      PARTIALLY_VERIFIED: cits.filter((c: any) => c.verification_status === 'PARTIALLY_VERIFIED').length,
      UNVERIFIED: cits.filter((c: any) => c.verification_status === 'UNVERIFIED').length,
    };
  }

  toggleCitation(citId: string) {
    this.expandedCitationId = this.expandedCitationId === citId ? null : citId;
  }

  getStageIndicatorValues(cit: any) {
    return [cit.format_valid, cit.source_found, cit.year_matches, cit.claim_supported];
  }

  getBadgeClass(status: string) {
    if (status === 'VERIFIED') return 'badge-success text-success bg-success/10 border-success/20';
    if (status === 'UNVERIFIED') return 'badge-error text-error bg-error/10 border-error/20';
    return 'badge-warning text-warning bg-warning/10 border-warning/20';
  }

  getBadgeText(status: string) {
    if (status === 'VERIFIED') return 'Verified';
    if (status === 'UNVERIFIED') return 'Unverified';
    if (status === 'PARTIALLY_VERIFIED') return 'Partial';
    return status || 'Pending';
  }

  encodeSearch(str1: string, str2: string) {
    return encodeURIComponent((str1 || '') + ' ' + (str2 || ''));
  }
}
