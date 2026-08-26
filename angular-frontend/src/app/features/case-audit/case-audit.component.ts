import { Component, inject, OnInit } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { LucideAngularModule, ArrowLeft, Clock, ShieldAlert, CheckCircle, AlertCircle, Calendar, ExternalLink, Printer, Copy, Check, Building2, FileText, Scale, BookOpen } from 'lucide-angular';
import { GovApiService } from '../../core/services/gov-api.service';

@Component({
  selector: 'app-case-audit',
  standalone: true,
  imports: [CommonModule, RouterModule, LucideAngularModule],
  templateUrl: './case-audit.component.html',
  styles: [`
    .font-mono-data { font-family: 'JetBrains Mono', monospace; }
  `]
})
export class CaseAuditComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private govApi = inject(GovApiService);
  private location = inject(Location);

  caseId = '';
  data: any = null;
  loading = true;
  copied = false;
  isRulesModalOpen = false;

  icons = {
    ArrowLeft, Clock, ShieldAlert, CheckCircle, AlertCircle, Calendar, ExternalLink, Printer, Copy, Check, Building2, FileText, Scale, BookOpen
  };

  ngOnInit() {
    this.caseId = this.route.snapshot.paramMap.get('id') || 'case-wp4821';
    this.loading = true;
    this.govApi.getCaseAuditRecord(this.caseId).subscribe({
      next: (record) => {
        this.data = record;
        this.loading = false;
      },
      error: (err) => {
        console.error('Audit record not found', err);
        this.loading = false;
        this.data = null;
      }
    });
  }

  handleCopyId() {
    if (!this.data) return;
    navigator.clipboard.writeText(this.data.case_id);
    this.copied = true;
    setTimeout(() => this.copied = false, 2000);
  }

  handlePrint() {
    window.print();
  }

  mathAbs(val: number) {
    return Math.abs(val);
  }
}
