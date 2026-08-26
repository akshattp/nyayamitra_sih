import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule, Search, ChevronUp, ChevronDown, ChevronsUpDown, ExternalLink, Download, Filter, X, FileText, CheckCircle, Clock, AlertCircle, ShieldAlert, Building2, RefreshCw, FileSpreadsheet, FileCode, ArrowUpDown, Scale, SlidersHorizontal, ChevronRight } from 'lucide-angular';
import { GovApiService } from '../../core/services/gov-api.service';
import { RouterModule } from '@angular/router';

interface ComplianceQueueItem {
  id: string;
  caseNumber: string;
  caseTitle: string;
  court: string;
  jurisdiction: string;
  deadlineType: string;
  daysRemaining: number;
  status: 'ON_TRACK' | 'APPROACHING' | 'BREACHED';
  filingDate: string;
  deadlineDate: string;
  statutoryProvision: string;
  lastChecked: string;
}

type SortKey = keyof ComplianceQueueItem | null;
type SortDir = 'asc' | 'desc';

@Component({
  selector: 'app-gov-compliance',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule, RouterModule],
  templateUrl: './gov-compliance.component.html',
  styleUrls: ['./gov-compliance.component.css']
})
export class GovComplianceComponent implements OnInit, OnDestroy {
  icons = {
    Search, ChevronUp, ChevronDown, ChevronsUpDown, ExternalLink, Download, Filter, X, FileText, CheckCircle, Clock, AlertCircle, ShieldAlert, Building2, RefreshCw, FileSpreadsheet, FileCode, ArrowUpDown, Scale, SlidersHorizontal, ChevronRight
  };

  api = inject(GovApiService);
  private pollInterval: any;

  searchQuery = '';
  statusFilter: 'ALL' | 'BREACHED' | 'APPROACHING' | 'ON_TRACK' = 'ALL';
  sortBy: 'URGENCY_DESC' | 'URGENCY_ASC' | 'DATE_ASC' | 'DATE_DESC' | 'TITLE_ASC' = 'URGENCY_DESC';

  isExportOpen = false;
  isRulesModalOpen = false;

  data: any[] = [];
  loading = true;

  availableCourts = [
    { id: 'delhi', name: 'Delhi High Court' },
    { id: 'bombay', name: 'Bombay High Court' },
    { id: 'madras', name: 'Madras High Court' },
    { id: 'karnataka', name: 'Karnataka High Court' },
    { id: 'allahabad', name: 'Allahabad High Court' }
  ];
  selectedCourt = 'delhi';

  ngOnInit() {
    this.fetchQueue();
    this.pollInterval = setInterval(() => this.fetchQueue(), 10000);
  }

  ngOnDestroy() {
    if (this.pollInterval) clearInterval(this.pollInterval);
  }

  fetchQueue() {
    this.loading = true;
    this.api.getCompliance(this.selectedCourt).subscribe({
      next: (res) => {
        if (res && res.cases) {
          this.data = res.cases || [];
        }
        this.loading = false;
      },
      error: (err) => {
        console.error('Failed to load compliance data', err);
        this.data = [];
        this.loading = false;
      }
    });
  }

  get processedData() {
    let result = this.data.filter(item => {
      const matchesStatus = this.statusFilter === 'ALL' || item.status === this.statusFilter;
      const q = this.searchQuery.toLowerCase().trim();
      const matchesSearch = !q ||
        (item.case_number && item.case_number.toLowerCase().includes(q)) ||
        (item.case_title && item.case_title.toLowerCase().includes(q)) ||
        (item.court && item.court.toLowerCase().includes(q)) ||
        (item.deadline_type && item.deadline_type.toLowerCase().includes(q));
      return matchesStatus && matchesSearch;
    });

    result = [...result].sort((a, b) => {
      if (this.sortBy === 'URGENCY_DESC') return a.days_remaining - b.days_remaining;
      if (this.sortBy === 'URGENCY_ASC') return b.days_remaining - a.days_remaining;
      if (this.sortBy === 'TITLE_ASC') return (a.case_title || '').localeCompare(b.case_title || '');
      if (this.sortBy === 'DATE_ASC') return new Date(a.deadline_date).getTime() - new Date(b.deadline_date).getTime();
      if (this.sortBy === 'DATE_DESC') return new Date(b.deadline_date).getTime() - new Date(a.deadline_date).getTime();
      return 0;
    });

    return result;
  }

  get counts() {
    return {
      all: this.data.length,
      breached: this.data.filter(d => d.status === 'BREACHED').length,
      approaching: this.data.filter(d => d.status === 'APPROACHING').length,
      onTrack: this.data.filter(d => d.status === 'ON_TRACK').length,
    };
  }

  setStatusFilter(filter: 'ALL' | 'BREACHED' | 'APPROACHING' | 'ON_TRACK') {
    this.statusFilter = filter;
  }

  setSortBy(event: any) {
    this.sortBy = event.target.value;
  }

  // Functional CSV Export
  handleExportCSV() {
    this.isExportOpen = false;
    
    // Define CSV Headers
    const headers = ['Case Reference', 'Title & Parties', 'Court', 'Statutory Trigger', 'Due Date', 'Status', 'Days Remaining'];
    
    // Map processedData to CSV rows
    const rows = this.processedData.map(item => [
      `"${item.case_number || ''}"`,
      `"${(item.case_title || '').replace(/"/g, '""')}"`,
      `"${item.court || ''}"`,
      `"${item.deadline_type || ''}"`,
      `"${item.deadline_date || ''}"`,
      `"${item.status || ''}"`,
      `"${item.days_remaining || 0}"`
    ]);
    
    // Combine headers and rows
    const csvContent = [
      headers.join(','),
      ...rows.map(r => r.join(','))
    ].join('\n');
    
    // Create Blob and trigger download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `compliance_queue_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  handleExportJSON() {
    this.isExportOpen = false;
    alert("JSON Export Triggered - View Console");
    console.log("JSON Export: ", this.processedData);
  }

  mathAbs(n: number) {
    return Math.abs(n);
  }

  onCourtChange(event: any) {
    this.selectedCourt = event.target.value;
    this.fetchQueue();
  }
}
