import { Component, Input, OnChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule, CheckCircle2, Loader2, Circle, RefreshCw } from 'lucide-angular';

type PipelineStage =
  | 'idle' | 'understanding' | 'identifying_issues' | 'identifying_statutes'
  | 'planning' | 'retrieving' | 'reranking' | 'verifying' | 'synthesizing'
  | 'completed' | 'failed';

const stageOrder: PipelineStage[] = [
  'understanding', 'identifying_issues', 'identifying_statutes', 'planning',
  'retrieving', 'reranking', 'verifying', 'synthesizing',
];

@Component({
  selector: 'app-research-pipeline-bar',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  templateUrl: './research-pipeline-bar.component.html',
  styleUrls: ['./research-pipeline-bar.component.css']
})
export class ResearchPipelineBarComponent implements OnChanges {
  @Input() currentStage = 'idle';

  icons = { CheckCircle2, Loader2, Circle, RefreshCw };
  Math = Math;

  pipelineSteps = [
    { id: 'step-understanding', key: 'understanding', label: 'Understanding', short: 'Understand' },
    { id: 'step-issues', key: 'identifying_issues', label: 'Identifying Issues', short: 'Issues' },
    { id: 'step-statutes', key: 'identifying_statutes', label: 'Finding Statutes', short: 'Statutes' },
    { id: 'step-planning', key: 'planning', label: 'Planning', short: 'Plan' },
    { id: 'step-retrieving', key: 'retrieving', label: 'Retrieving', short: 'Retrieve' },
    { id: 'step-reranking', key: 'reranking', label: 'Re-ranking', short: 'Rerank' },
    { id: 'step-verifying', key: 'verifying', label: 'Verifying', short: 'Verify' },
    { id: 'step-synthesizing', key: 'synthesizing', label: 'Synthesizing', short: 'Synthesize' },
  ];

  isPolling = false;
  mappedStage: PipelineStage = 'idle';
  currentIndex = -1;
  stageOrder = stageOrder;

  ngOnChanges() {
    this.isPolling = this.currentStage !== 'idle' && this.currentStage !== 'completed' && this.currentStage !== 'failed';
    this.mappedStage = this.currentStage as PipelineStage;
    if (this.currentStage === 'started' || this.currentStage === 'processing') this.mappedStage = 'understanding';
    this.currentIndex = stageOrder.indexOf(this.mappedStage);
  }

  getStepStatus(stepKey: string) {
    const stepIndex = stageOrder.indexOf(stepKey as PipelineStage);
    if (this.currentStage === 'completed') return 'done';
    if (this.currentStage === 'failed') return stepIndex <= this.currentIndex ? 'done' : 'pending';
    if (stepIndex < this.currentIndex) return 'done';
    if (stepIndex === this.currentIndex) return this.isPolling ? 'active' : 'pending';
    return 'pending';
  }
}
