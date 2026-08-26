import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { LucideAngularModule, LayoutDashboard, AlertTriangle, Clock, Target, ChevronRight, Eye, ShieldCheck, FolderOpen, ShieldAlert, TrendingUp, FileCheck, ExternalLink, Building2, Calendar, AlertCircle, Scale, RefreshCw } from 'lucide-angular';
import { GovApiService } from '../../core/services/gov-api.service';

@Component({
  selector: 'app-gov-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, LucideAngularModule],
  templateUrl: './gov-dashboard.component.html',
  styleUrls: ['./gov-dashboard.component.css']
})
export class GovDashboardComponent implements OnInit, OnDestroy {
  icons = { LayoutDashboard, AlertTriangle, Clock, Target, ChevronRight, Eye, ShieldCheck, FolderOpen, ShieldAlert, TrendingUp, FileCheck, ExternalLink, Building2, Calendar, AlertCircle, Scale, RefreshCw };

  api = inject(GovApiService);
  private pollInterval: any;

  cases: any[] = [];

  // Dynamic KPIs
  totalPending = 0;
  complianceRate = 0;
  approachingBreach = 0;
  inBreach = 0;
  sampleSize = 0;
  court = 'Delhi High Court (Commercial Division)';

  availableCourts = [
    { id: 'delhi', name: 'Delhi High Court' },
    { id: 'bombay', name: 'Bombay High Court' },
    { id: 'madras', name: 'Madras High Court' },
    { id: 'karnataka', name: 'Karnataka High Court' },
    { id: 'allahabad', name: 'Allahabad High Court' }
  ];
  selectedCourt = 'delhi';

  lastRefreshed: string | null = null;
  loading = true;
  error = false;
  currentTime = '';
  isRulesModalOpen = false;

  get onTrackCount() { return this.sampleSize > 0 ? (this.sampleSize - this.inBreach - this.approachingBreach) : 0; }
  get onTrackPercent() { return this.sampleSize > 0 ? ((this.onTrackCount / this.sampleSize) * 100).toFixed(1) : '0.0'; }
  get approachingPercent() { return this.sampleSize > 0 ? ((this.approachingBreach / this.sampleSize) * 100).toFixed(1) : '0.0'; }
  get breachedPercent() { return this.sampleSize > 0 ? ((this.inBreach / this.sampleSize) * 100).toFixed(1) : '0.0'; }
  get topBreach() { return this.cases.find(c => c.status === 'BREACHED'); }

  ngOnInit() {
    this.updateTime();
    setInterval(() => this.updateTime(), 1000);
    this.loadData();
    this.pollInterval = setInterval(() => this.loadData(), 5000);
  }

  ngOnDestroy() {
    if (this.pollInterval) clearInterval(this.pollInterval);
  }

  updateTime() {
    const istStr = new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" });
    const istDate = new Date(istStr);
    const dateFormatter = new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    const timeFormatter = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
    this.currentTime = `${dateFormatter.format(istDate)} · ${timeFormatter.format(istDate)} IST`;
  }

  loadData() {
    this.loading = true;
    this.api.getDashboard(this.selectedCourt).subscribe({
      next: (res: any) => {
        if (res) {
          this.cases = Array.isArray(res.cases) ? res.cases : [];
          this.totalPending = res.totalPending || 0;
          this.complianceRate = res.complianceRate || 0;
          this.approachingBreach = res.approachingBreach || 0;
          this.inBreach = res.inBreach || 0;
          this.sampleSize = res.cases?.length || 0;
          this.error = false;
        }
        this.loading = false;
      },
      error: (e) => {
        console.error("Failed to load dashboard data", e);
        this.error = true;
        this.loading = false;
      }
    });
  }

  formatLastRefreshed(iso: string | null) {
    if (!iso) return null;
    try {
      const d = new Date(iso.endsWith('Z') ? iso : iso + 'Z');
      return d.toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
    } catch { return null; }
  }

  onCourtChange(event: any) {
    this.selectedCourt = event.target.value;
    this.loadData();
  }
}
