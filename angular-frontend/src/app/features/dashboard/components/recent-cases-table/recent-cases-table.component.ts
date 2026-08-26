import { Component, OnInit, inject, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { LucideAngularModule, ArrowUpDown, Eye, Trash2, Search, ChevronLeft, ChevronRight, FolderOpen, ExternalLink, ShieldCheck, Filter } from 'lucide-angular';
import { ApiService } from '../../../../core/services/api.service';
import { NyayaGuardBadgeComponent } from '../../../../shared/components/nyaya-guard-badge/nyaya-guard-badge.component';
import { StatutoryDeadlineBadgeComponent } from '../../../../shared/components/statutory-deadline-badge/statutory-deadline-badge.component';
import { StatutoryDeadline } from '../../../../core/models/models';

export interface CaseRow {
  id: string;
  name: string;
  type: string;
  client: string;
  status: 'Active' | 'Under Research' | 'Completed' | 'Draft' | 'Archived';
  pipelineStage: string;
  citationsVerified: number;
  citationsTotal: number;
  nyayaGuard: any;
  lastUpdated: string;
  court: string;
}

const mockCases: CaseRow[] = [
  {
    id: 'case-001',
    name: 'Sharma v. State of Maharashtra',
    type: 'Criminal',
    client: 'Rajesh Sharma',
    status: 'Under Research',
    pipelineStage: 'Synthesizing',
    citationsVerified: 8,
    citationsTotal: 11,
    nyayaGuard: 'PARTIALLY_VERIFIED',
    lastUpdated: '16/08/2026',
    court: 'Bombay HC',
  },
  {
    id: 'case-002',
    name: 'Patel Industries v. SEBI',
    type: 'Corporate',
    client: 'Patel Industries Ltd.',
    status: 'Active',
    pipelineStage: 'Completed',
    citationsVerified: 14,
    citationsTotal: 14,
    nyayaGuard: 'VERIFIED',
    lastUpdated: '15/08/2026',
    court: 'Supreme Court',
  }
];

@Component({
  selector: 'app-recent-cases-table',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, LucideAngularModule, NyayaGuardBadgeComponent, StatutoryDeadlineBadgeComponent],
  templateUrl: './recent-cases-table.component.html'
})
export class RecentCasesTableComponent implements OnInit, OnDestroy {
  api = inject(ApiService);
  router = inject(Router);
  
  Math = Math;
  icons = { ArrowUpDown, Eye, Trash2, Search, ChevronLeft, ChevronRight, FolderOpen, ExternalLink, ShieldCheck, Filter };
  
  search = '';
  showFilters = false;
  filterStatus = '';
  filterNyayaGuard = '';

  sortCol: keyof CaseRow = 'lastUpdated';
  sortDir: 'asc' | 'desc' = 'desc';
  page = 1;
  deletingId: string | null = null;
  allCases: CaseRow[] = [...mockCases];
  perPage = 6;
  
  statusStyles: Record<string, string> = {
    Active: 'badge badge-info',
    'Under Research': 'badge badge-cyan',
    Completed: 'badge badge-success',
    Draft: 'badge badge-neutral',
    Archived: 'badge badge-neutral',
  };

  typeStyles: Record<string, string> = {
    Criminal: 'badge badge-error',
    Corporate: 'badge badge-info',
    Constitutional: 'badge badge-warning',
    Civil: 'badge badge-neutral',
    Service: 'badge badge-neutral',
    Family: 'badge badge-neutral',
    IP: 'badge badge-cyan',
    Labour: 'badge badge-neutral',
  };

  private pollInterval: any;

  ngOnInit() {
    this.loadData();
    this.pollInterval = setInterval(() => this.loadData(), 5000);
  }

  ngOnDestroy() {
    if (this.pollInterval) {
      clearInterval(this.pollInterval);
    }
  }

  loadData() {
    this.api.fetchRecentCases().subscribe({
      next: (res) => {
        if (res?.cases) {
          const dynamicCases: CaseRow[] = res.cases.map((c: any) => {
            const isCompleted = c.status === 'completed' || c.status === 'Completed';
            const isActive = c.status === 'basic_extracted';

            const rawStatus = c.status || 'Draft';
            const formattedStage = rawStatus.split('_').map((w: string) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ');

            return {
              id: c.id,
              name: c.title || c.extracted_facts?.[0] || 'Unknown Case',
              type: c.case_type || 'Civil',
              client: c.parties?.[0]?.name || 'Unknown',
              status: isCompleted ? 'Completed' : isActive ? 'Active' : 'Under Research',
              pipelineStage: isCompleted ? 'Completed' : formattedStage,
              citationsVerified: c.citations?.filter((cit: any) => cit.verification_status === 'VERIFIED').length || 0,
              citationsTotal: c.citations?.length || 0,
              nyayaGuard: isCompleted && c.citations?.length > 0 ? 'VERIFIED' : 'UNVERIFIED',
              lastUpdated: (c.last_analyzed || new Date().toISOString()).split('T')[0],
              court: c.court || 'Unknown Court',
            };
          });
          this.allCases = [...dynamicCases, ...mockCases];
        }
      },
      error: (e) => console.error("Failed to load DB cases", e)
    });
  }

  get filtered() {
    return this.allCases.filter((c) => {
      const matchesSearch = c.name.toLowerCase().includes(this.search.toLowerCase()) ||
                            c.client.toLowerCase().includes(this.search.toLowerCase()) ||
                            c.type.toLowerCase().includes(this.search.toLowerCase());
      
      const matchesStatus = !this.filterStatus || c.status === this.filterStatus;
      const matchesNyayaGuard = !this.filterNyayaGuard || c.nyayaGuard === this.filterNyayaGuard;
      
      return matchesSearch && matchesStatus && matchesNyayaGuard;
    });
  }

  get basePath(): string {
    const url = this.router.url;
    if (url.includes('/law-firm/')) return '/law-firm/cases';
    if (url.includes('/gov/')) return '/gov/cases';
    return '/workspace/cases';
  }

  get workspacePath(): string {
    const url = this.router.url;
    if (url.includes('/law-firm/')) return '/law-firm/cases/workspace';
    if (url.includes('/gov/')) return '/gov/cases/workspace';
    return '/workspace/cases/workspace';
  }

  get sorted() {
    return [...this.filtered].sort((a, b) => {
      const av = String(a[this.sortCol]);
      const bv = String(b[this.sortCol]);
      return this.sortDir === 'asc' ? av.localeCompare(bv) : bv.localeCompare(av);
    });
  }

  get paginated() {
    return this.sorted.slice((this.page - 1) * this.perPage, this.page * this.perPage);
  }

  get totalPages() {
    return Math.ceil(this.sorted.length / this.perPage);
  }

  get pagesArray() {
    return Array.from({ length: this.totalPages }).map((_, i) => i + 1);
  }

  handleSort(col: string) {
    const k = col as keyof CaseRow;
    if (this.sortCol === k) {
      this.sortDir = this.sortDir === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortCol = k;
      this.sortDir = 'asc';
    }
  }

  deleteCase(id: string) {
    this.deletingId = id;
    this.api.deleteCase(id).subscribe({
      next: () => {
        setTimeout(() => {
          this.allCases = this.allCases.filter(c => c.id !== id);
          this.deletingId = null;
        }, 300);
      },
      error: (e) => {
        console.error("Failed to delete case", e);
        this.deletingId = null;
      }
    });
  }

  getDeadline(row: CaseRow): StatutoryDeadline {
    return {
      status: row.status === 'Active' ? 'approaching' : row.status === 'Under Research' ? 'compliant' : 'breached',
      daysRemaining: row.status === 'Active' ? 14 : row.status === 'Under Research' ? 45 : -5,
      daysElapsed: row.status === 'Active' ? 106 : row.status === 'Under Research' ? 75 : 125,
      totalAllowedDays: 120,
      ruleType: 'ORDER_VIII_RULE_1',
      ruleLabel: 'Order VIII Rule 1 CPC',
      sanctionNote: 'Written Statement must be filed within 120 days.',
      triggerEvent: 'Service of Summons',
      targetDate: '2026-09-07T00:00:00Z',
      statutoryReference: 'Code of Civil Procedure',
      condonableOuterDate: undefined
    };
  }
}
