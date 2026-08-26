import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule, FolderOpen, FlaskConical, ShieldCheck, FileText, TrendingUp, AlertTriangle, Minus } from 'lucide-angular';

@Component({
  selector: 'app-dashboard-kpi-cards',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  templateUrl: './dashboard-kpi-cards.component.html'
})
export class DashboardKpiCardsComponent {
  icons = { AlertTriangle, TrendingUp, Minus };
  
  kpiCards = [
    {
      id: 'kpi-active-cases',
      label: 'Active Cases',
      value: '8',
      subtext: '3 under research',
      trend: '+2 this week',
      trendDir: 'up',
      icon: FolderOpen,
      accent: 'rgba(37,99,235,0.15)',
      accentBorder: 'rgba(37,99,235,0.25)',
      iconColor: 'text-primary',
      alert: false,
    },
    {
      id: 'kpi-research-sessions',
      label: 'Research Sessions',
      value: '34',
      subtext: '6 completed today',
      trend: '+18% vs last week',
      trendDir: 'up',
      icon: FlaskConical,
      accent: 'rgba(6,182,212,0.1)',
      accentBorder: 'rgba(6,182,212,0.2)',
      iconColor: 'text-accent',
      alert: false,
    },
    {
      id: 'kpi-verified-citations',
      label: 'Verified Citations',
      value: '127',
      subtext: '2 pending review',
      trend: '94.7% accuracy',
      trendDir: 'neutral',
      icon: ShieldCheck,
      accent: 'rgba(74,222,128,0.08)',
      accentBorder: 'rgba(74,222,128,0.2)',
      iconColor: 'text-success',
      alert: false,
    },
    {
      id: 'kpi-docs-processed',
      label: 'Docs Processed',
      value: '43',
      subtext: '2 failed to parse',
      trend: '2 parse errors',
      trendDir: 'down',
      icon: FileText,
      accent: 'rgba(245,158,11,0.08)',
      accentBorder: 'rgba(245,158,11,0.25)',
      iconColor: 'text-warning',
      alert: true,
    },
  ];
}
