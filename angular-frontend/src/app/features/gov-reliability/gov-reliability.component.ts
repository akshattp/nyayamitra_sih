import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule, ShieldCheck, Zap, AlertCircle, Clock, TrendingUp } from 'lucide-angular';
import { GovApiService } from '../../core/services/gov-api.service';

interface ScorecardItem {
  id: string;
  label: string;
  value: number;
  unit: string;
  description: string;
  trend: string;
  trendDir: 'up' | 'down';
  color: string;
  iconName: string;
  lowerIsBetter: boolean;
}

interface UsageRow {
  id: string;
  jurisdiction: string;
  court: string;
  activeAdvocates: number;
  researchSessions: number;
  avgTimeToReportMins: number;
}

@Component({
  selector: 'app-gov-reliability',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  templateUrl: './gov-reliability.component.html',
  styleUrls: ['./gov-reliability.component.css']
})
export class GovReliabilityComponent implements OnInit {
  icons: { [key: string]: any } = { ShieldCheck, Zap, AlertCircle, Clock, TrendingUp };

  api = inject(GovApiService);

  scorecardData: ScorecardItem[] = [];
  usageData: UsageRow[] = [];
  
  // Overall metrics
  totalSessions = 0;
  overallHallucination = 0;

  ngOnInit() {
    this.api.getReliability().subscribe({
      next: (res) => {
        if (res) {
          this.scorecardData = res.scorecard || [];
          this.usageData = res.usage || [];
          
          this.totalSessions = this.usageData.reduce((acc, row) => acc + row.researchSessions, 0);
          const hallItem = this.scorecardData.find(s => s.id === 'hallucination-rate');
          if (hallItem) this.overallHallucination = hallItem.value;
        }
      },
      error: (e) => console.error("Failed to load reliability data", e)
    });
  }

  get totalAdvocates() {
    return this.usageData.reduce((a, r) => a + r.activeAdvocates, 0);
  }

  get avgTimeToReport() {
    return Math.round(this.usageData.reduce((a, r) => a + r.avgTimeToReportMins, 0) / (this.usageData.length || 1));
  }
}
