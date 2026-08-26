import { Component, Input, Output, EventEmitter, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { LucideAngularModule, ChevronLeft, Download, Share2, MoreHorizontal, Bot, Scale, Calendar, User, Building2, Loader2, ShieldCheck } from 'lucide-angular';

@Component({
  selector: 'app-case-workspace-header',
  standalone: true,
  imports: [CommonModule, RouterModule, LucideAngularModule],
  templateUrl: './case-workspace-header.component.html',
  styleUrls: ['./case-workspace-header.component.css']
})
export class CaseWorkspaceHeaderComponent {
  @Input() copilotOpen = false;
  @Input() caseData: any = null;
  @Input() isResearching = false;
  
  @Output() toggleCopilot = new EventEmitter<void>();
  @Output() startResearch = new EventEmitter<void>();

  icons = { ChevronLeft, Download, Share2, MoreHorizontal, Bot, Scale, Calendar, User, Building2, Loader2, ShieldCheck };

  router = inject(Router);

  getBackRoute(): string {
    const url = this.router.url;
    if (url.includes('/law-firm/')) return '/law-firm/cases';
    if (url.includes('/gov/')) return '/gov/cases';
    return '/workspace/cases';
  }

  exportAction() {
    alert("Exporting workspace data as PDF... (Working Prototype)");
  }
  shareAction() {
    alert("Generating secure sharing link... (Working Prototype)");
  }
  moreAction() {
    alert("Opening additional workspace settings... (Working Prototype)");
  }
}
