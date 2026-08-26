'use client';
import React, { useState, useEffect } from 'react';
import { CheckCircle2, Loader2, Circle, RefreshCw } from 'lucide-react';

const pipelineSteps = [
  { id: 'step-understanding', key: 'understanding', label: 'Understanding', short: 'Understand' },
  { id: 'step-issues', key: 'identifying_issues', label: 'Identifying Issues', short: 'Issues' },
  { id: 'step-statutes', key: 'identifying_statutes', label: 'Finding Statutes', short: 'Statutes' },
  { id: 'step-planning', key: 'planning', label: 'Planning', short: 'Plan' },
  { id: 'step-retrieving', key: 'retrieving', label: 'Retrieving', short: 'Retrieve' },
  { id: 'step-reranking', key: 'reranking', label: 'Re-ranking', short: 'Rerank' },
  { id: 'step-verifying', key: 'verifying', label: 'Verifying', short: 'Verify' },
  { id: 'step-synthesizing', key: 'synthesizing', label: 'Synthesizing', short: 'Synthesize' },
];

type PipelineStage =
  | 'idle' | 'understanding' | 'identifying_issues' | 'identifying_statutes'
  | 'planning' | 'retrieving' | 'reranking' | 'verifying' | 'synthesizing'
  | 'completed' | 'failed';

const stageOrder: PipelineStage[] = [
  'understanding', 'identifying_issues', 'identifying_statutes', 'planning',
  'retrieving', 'reranking', 'verifying', 'synthesizing',
];

export default function ResearchPipelineBar({ currentStage = 'idle' }: { currentStage?: string }) {
  const isPolling = currentStage !== 'idle' && currentStage !== 'completed' && currentStage !== 'failed';

  // Map backend status to pipeline stage order
  let mappedStage = currentStage as PipelineStage;
  if (currentStage === 'started' || currentStage === 'processing') mappedStage = 'understanding';

  const currentIndex = stageOrder.indexOf(mappedStage);

  const getStepStatus = (stepKey: string) => {
    const stepIndex = stageOrder.indexOf(stepKey as PipelineStage);
    if (currentStage === 'completed') return 'done';
    if (currentStage === 'failed') return stepIndex <= currentIndex ? 'done' : 'pending';
    if (stepIndex < currentIndex) return 'done';
    if (stepIndex === currentIndex) return isPolling ? 'active' : 'pending';
    return 'pending';
  };

  return (
    <div
      className="px-6 py-3 bg-muted/30 border-b border-border"
    >
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1.5 shrink-0">
          {isPolling && currentStage !== 'completed' && currentStage !== 'failed' && (
            <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
          )}
          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
            Pipeline
          </span>
        </div>

        {/* Steps */}
        <div className="flex items-center gap-1 flex-1 overflow-x-auto scrollbar-thin">
          {pipelineSteps.map((step, i) => {
            const status = getStepStatus(step.key);
            return (
              <React.Fragment key={step.id}>
                <div
                  className={`
                    flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg shrink-0 text-xs font-medium transition-all
                    ${status === 'active' ? 'pipeline-step-active pipeline-pulse text-primary' : ''}
                    ${status === 'done' ? 'pipeline-step-done text-success' : ''}
                    ${status === 'pending' ? 'pipeline-step-pending text-muted-foreground' : ''}
                  `}
                  style={{ border: '1px solid transparent' }}
                >
                  {status === 'done' && <CheckCircle2 size={11} />}
                  {status === 'active' && <Loader2 size={11} className="animate-spin" />}
                  {status === 'pending' && <Circle size={11} />}
                  <span className="hidden sm:inline">{step.short}</span>
                </div>
                {i < pipelineSteps.length - 1 && (
                  <div
                    className="w-4 h-px shrink-0"
                    style={{
                      background: status === 'done' || getStepStatus(pipelineSteps[i + 1].key) === 'done'
                        ? 'var(--success)' : 'var(--border)',
                      opacity: status === 'done' || getStepStatus(pipelineSteps[i + 1].key) === 'done' ? 0.3 : 1
                    }}
                  />
                )}
              </React.Fragment>
            );
          })}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 shrink-0">
          {currentStage === 'completed' || currentStage === 'failed' ? (
            <button className="btn-ghost text-xs py-1.5 px-3">
              <RefreshCw size={12} />
              Re-run
            </button>
          ) : (
            <span className="text-xs text-muted-foreground">
              Step {Math.max(0, currentIndex) + 1} of {stageOrder.length}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}