import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule, Landmark, RefreshCw, CheckCircle2, AlertCircle, Clock, Info } from 'lucide-angular';
import { GovApiService } from '../../core/services/gov-api.service';

interface RosterRow {
  id: string;
  judgeBench: string;
  court: string;
  jurisdiction: string;
  activeCaseload: number;
  casesNearingDeadline: number;
  avgDisposalDays: number;
}

interface CourtNode {
  id: string;
  label: string;
  level: number;
  children?: CourtNode[];
}

const courtHierarchy: CourtNode = {
  id: 'sc',
  label: 'Supreme Court of India',
  level: 0,
  children: [
    {
      id: 'hc',
      label: 'High Courts (25 across India)',
      level: 1,
      children: [
        {
          id: 'hc-commercial',
          label: 'Commercial Appellate Division',
          level: 2
        }
      ]
    },
    {
      id: 'dc',
      label: 'District Courts (Commercial Division)',
      level: 1
    }
  ]
};

@Component({
  selector: 'app-gov-admin',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule],
  templateUrl: './gov-admin.component.html',
  styleUrls: ['./gov-admin.component.css']
})
export class GovAdminComponent implements OnInit {
  api = inject(GovApiService);
  
  icons: Record<string, any> = { Landmark, RefreshCw, CheckCircle2, AlertCircle, Clock, Info };

  syncing = false;
  lastSync = '21 Aug 2026, 14:28 IST';
  syncStatus: 'ok' | 'stale' | 'syncing' = 'ok';
  
  jurisdictionFilter = 'All';
  jurisdictions: string[] = [];
  
  courtHierarchyList = [courtHierarchy];
  rosterData: RosterRow[] = [];

  ngOnInit() {
    this.api.getAdmin().subscribe({
      next: (res) => {
        if (res && res.roster) {
          this.rosterData = res.roster;
          this.jurisdictions = ['All', ...Array.from(new Set(this.rosterData.map(r => r.jurisdiction)))];
        }
      },
      error: (e) => console.error("Failed to load admin data", e)
    });
  }

  get filteredRoster() {
    return this.jurisdictionFilter === 'All' 
      ? this.rosterData 
      : this.rosterData.filter(r => r.jurisdiction === this.jurisdictionFilter);
  }

  async handleSync() {
    this.syncing = true;
    this.syncStatus = 'syncing';
    // Mock sync delay
    await new Promise(r => setTimeout(r, 1800));
    this.lastSync = '21 Aug 2026, 17:06 IST';
    this.syncStatus = 'ok';
    this.syncing = false;
  }

  // Summary stats
  get totalJudges() { return this.rosterData.length; }
  get totalActiveCases() { return this.rosterData.reduce((s, r) => s + r.activeCaseload, 0); }
  get totalNearingDeadline() { return this.rosterData.reduce((s, r) => s + r.casesNearingDeadline, 0); }
  get avgDisposalDays() { return Math.round(this.rosterData.reduce((s, r) => s + r.avgDisposalDays, 0) / this.rosterData.length); }

  getLevelColor(level: number): string {
    const levelColors = ['#06B6D4', '#4ADE80', '#FBBF24', '#F87171', '#A78BFA'];
    return levelColors[level] ?? '#64748B';
  }
}
