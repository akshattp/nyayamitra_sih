import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule, ShieldCheck, FlaskConical, FileText, AlertTriangle, CheckCircle2, Clock } from 'lucide-angular';

@Component({
  selector: 'app-activity-feed',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  templateUrl: './activity-feed.component.html'
})
export class ActivityFeedComponent {
  activities = [
    {
      id: 'act-001',
      type: 'verification',
      icon: ShieldCheck,
      iconColor: 'text-success',
      iconBg: 'rgba(74,222,128,0.1)',
      message: 'Patel v. SEBI — 14 citations verified',
      sub: 'NyayaGuard: All 4 stages passed',
      time: '12 min ago',
    },
    {
      id: 'act-002',
      type: 'research',
      icon: FlaskConical,
      iconColor: 'text-accent',
      iconBg: 'rgba(6,182,212,0.1)',
      message: 'Sharma v. Maharashtra — Research synthesizing',
      sub: 'Pipeline stage 9 of 9',
      time: '34 min ago',
    },
    {
      id: 'act-003',
      type: 'warning',
      icon: AlertTriangle,
      iconColor: 'text-warning',
      iconBg: 'rgba(245,158,11,0.1)',
      message: 'Kapoor v. Kapoor — 2 doc parse errors',
      sub: 'affidavit_scan.pdf failed OCR',
      time: '1h 12m ago',
    },
    {
      id: 'act-004',
      type: 'document',
      icon: FileText,
      iconColor: 'text-primary',
      iconBg: 'rgba(37,99,235,0.1)',
      message: 'Mehta v. Union of India — 3 docs ingested',
      sub: 'petition.pdf, affidavit.pdf, exhibit_A.pdf',
      time: '2h 05m ago',
    },
    {
      id: 'act-005',
      type: 'completed',
      icon: CheckCircle2,
      iconColor: 'text-success',
      iconBg: 'rgba(74,222,128,0.08)',
      message: 'Reddy Estate — Report generated',
      sub: '19 citations, 8 statutes, 12 precedents',
      time: '3h 40m ago',
    },
    {
      id: 'act-006',
      type: 'research',
      icon: Clock,
      iconColor: 'text-muted-foreground',
      iconBg: 'rgba(148,163,184,0.08)',
      message: 'Singh v. Punjab HC — Research queued',
      sub: 'Awaiting pipeline slot',
      time: '5h 18m ago',
    },
  ];
}
