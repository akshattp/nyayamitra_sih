import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { LucideAngularModule, Loader2 } from 'lucide-angular';
import { ApiService } from '../../core/services/api.service';
import { CaseWorkspaceHeaderComponent } from './components/case-workspace-header/case-workspace-header.component';
import { ResearchPipelineBarComponent } from './components/research-pipeline-bar/research-pipeline-bar.component';
import { CaseWorkspaceTabsComponent } from './components/case-workspace-tabs/case-workspace-tabs.component';
import { CopilotSidebarComponent } from './components/copilot-sidebar/copilot-sidebar.component';

@Component({
  selector: 'app-case-workspace',
  standalone: true,
  imports: [
    CommonModule,
    LucideAngularModule,
    CaseWorkspaceHeaderComponent,
    ResearchPipelineBarComponent,
    CaseWorkspaceTabsComponent,
    CopilotSidebarComponent
  ],
  templateUrl: './case-workspace.component.html',
  styleUrls: ['./case-workspace.component.css']
})
export class CaseWorkspaceComponent implements OnInit, OnDestroy {
  route = inject(ActivatedRoute);
  api = inject(ApiService);
  icons = { Loader2 };

  copilotOpen = true;
  activeTab = 'overview';
  caseData: any = null;
  isResearching = false;
  activeCaseId = '';

  private pollInterval: any;

  MOCK_CASE_DATA = {
    id: '',
    title: 'TechCorp vs DataSystems (Demo Case)',
    court: 'Delhi High Court',
    year: 2026,
    status: 'completed',
    parties: [{ name: 'TechCorp Ltd' }, { name: 'DataSystems Inc' }],
    summary: 'A dispute regarding intellectual property infringement and breach of contract related to proprietary algorithms.',
    facts: ['TechCorp patented algorithm X in 2023.', 'DataSystems released a similar product in 2025.'],
    issues: [{ id: 'i1', question: "Whether DataSystems infringed upon TechCorp's patent?", tags: ['IP', 'Patent'] }],
    laws_applied: [{ act: 'Patents Act, 1970', section: 'Section 104' }],
    precedents: []
  };

  ngOnInit() {
    this.route.paramMap.subscribe(params => {
      this.activeCaseId = params.get('id') || 'CASE-123';
      this.MOCK_CASE_DATA.id = this.activeCaseId;
      this.loadCase();
    });
  }

  ngOnDestroy() {
    this.stopPolling();
  }

  loadCase() {
    this.api.fetchCaseWorkspace(this.activeCaseId).subscribe({
      next: (data: any) => {
        if (data && Object.keys(data).length > 0) {
          if (!data.title) {
            data.title = data.case_type ? `${data.case_type} (${data.id})` : `Case Tracker: ${data.id}`;
          }
          this.caseData = data;
        } else {
          this.caseData = { ...this.MOCK_CASE_DATA, status: data?.status || this.MOCK_CASE_DATA.status };
        }
        this.checkPolling();
      },
      error: (e: any) => {
        console.warn("Using demo case data. Backend fetch failed:", e.message);
        this.caseData = { ...this.MOCK_CASE_DATA };
      }
    });
  }

  checkPolling() {
    const status = this.caseData?.status;
    if (status === 'started' || status === 'processing') {
      if (!this.pollInterval) {
        this.pollInterval = setInterval(() => this.pollStatus(), 3000);
      }
    } else {
      this.stopPolling();
    }
  }

  stopPolling() {
    if (this.pollInterval) {
      clearInterval(this.pollInterval);
      this.pollInterval = null;
    }
  }

  pollStatus() {
    this.api.fetchCaseWorkspace(this.activeCaseId).subscribe({
      next: (data: any) => {
        if (data) {
          this.caseData = data;
          if (data.status === 'completed') {
            this.activeTab = 'precedents';
            alert("Research completed! See Verified Precedents.");
            this.stopPolling();
          }
        }
      },
      error: (e: any) => console.error(e)
    });
  }

  handleStartResearch() {
    this.isResearching = true;
    this.api.startResearch(this.activeCaseId).subscribe({
      next: () => {
        alert("Research Pipeline Started");
        this.caseData = { ...this.caseData, status: 'started' };
        this.isResearching = false;
        this.checkPolling();
      },
      error: (e: any) => {
        alert("Research Error: " + e.message);
        this.isResearching = false;
      }
    });
  }
}
