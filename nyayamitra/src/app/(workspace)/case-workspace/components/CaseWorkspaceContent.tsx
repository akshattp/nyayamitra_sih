'use client';
import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import CaseWorkspaceHeader from './CaseWorkspaceHeader';
import ResearchPipelineBar from './ResearchPipelineBar';
import CaseWorkspaceTabs from './CaseWorkspaceTabs';
import CopilotSidebar from './CopilotSidebar';
import { fetchCaseWorkspace, startResearch } from '@/services/api';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';

export default function CaseWorkspaceContent() {
  const searchParams = useSearchParams();
  const caseIdFromUrl = searchParams.get('caseId');

  const [copilotOpen, setCopilotOpen] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [caseData, setCaseData] = useState<any>(null);
  const [isResearching, setIsResearching] = useState(false);

  const activeCaseId = caseIdFromUrl || 'CASE-123';

  const MOCK_CASE_DATA = {
    id: activeCaseId,
    title: 'TechCorp vs DataSystems (Demo Case)',
    court: 'Delhi High Court',
    year: 2026,
    status: 'completed',
    parties: { petitioner: 'TechCorp Ltd', respondent: 'DataSystems Inc' },
    summary: 'A dispute regarding intellectual property infringement and breach of contract related to proprietary algorithms.',
    facts: ['TechCorp patented algorithm X in 2023.', 'DataSystems released a similar product in 2025.'],
    issues: [{ id: 'i1', question: 'Whether DataSystems infringed upon TechCorp\'s patent?', tags: ['IP', 'Patent'] }],
    laws_applied: [{ act: 'Patents Act, 1970', section: 'Section 104' }],
    precedents: []
  };

  useEffect(() => {
    async function loadCase() {
      try {
        const data = await fetchCaseWorkspace(activeCaseId);
        if (data && Object.keys(data).length > 0) {
          if (!data.title) {
            data.title = data.case_type ? `${data.case_type} (${data.id})` : `Case Tracker: ${data.id}`;
          }
          setCaseData(data);
        } else {
          // If case doesn't exist or is an empty shell, show mock data so demo is usable
          setCaseData({ ...MOCK_CASE_DATA, status: data?.status || MOCK_CASE_DATA.status });
        }
      } catch (e: any) {
        if (!e.message.includes("404")) {
          console.warn("Using demo case data. Backend fetch failed:", e.message);
        }
        setCaseData(MOCK_CASE_DATA);
      }
    }
    loadCase();
  }, [activeCaseId]);

  const ACTIVE_STATUSES = ['started', 'processing', 'pending', 'understanding', 'identifying_issues', 'identifying_statutes', 'planning', 'retrieving', 'reranking', 'verifying', 'synthesizing'];

  // Poll while research is processing — continues until COMPLETED or FAILED
  useEffect(() => {
    if (!ACTIVE_STATUSES.includes(caseData?.status)) return;
    const interval = setInterval(async () => {
      try {
        const data = await fetchCaseWorkspace(activeCaseId);
        if (data) {
          setCaseData(data);
          if (data.status === 'completed') {
            setActiveTab('precedents');
            setIsResearching(false);
            toast.success("Research completed! See Verified Precedents.");
            clearInterval(interval);
          } else if (data.status === 'failed') {
            setIsResearching(false);
            toast.error("Research failed", { description: data.error || "An error occurred during research." });
            clearInterval(interval);
          }
        }
      } catch (e) {
        console.error(e);
      }
    }, 8000);
    return () => clearInterval(interval);
  }, [activeCaseId, caseData?.status]);

  const handleStartResearch = async () => {
    setIsResearching(true);
    try {
      await startResearch(activeCaseId);
      toast.success("Research Pipeline Started");
      setCaseData((prev: any) => ({ ...prev, status: 'started' }));
      // isResearching stays true — polling will set it false on COMPLETED/FAILED
    } catch (e: any) {
      setIsResearching(false);
      toast.error("Research Error", { description: e.message });
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <CaseWorkspaceHeader
        copilotOpen={copilotOpen}
        onToggleCopilot={() => setCopilotOpen(!copilotOpen)}
        caseData={caseData}
        onStartResearch={handleStartResearch}
        isResearching={isResearching}
      />
      <ResearchPipelineBar currentStage={caseData?.status || 'idle'} />

      <div className="flex flex-1 overflow-hidden">
        {/* Main workspace */}
        <div
          className="flex-1 min-w-0 overflow-y-auto scrollbar-thin transition-all duration-300 relative"
          style={{ maxHeight: 'calc(100vh - 128px)' }}
        >
          {isResearching ? (
            <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-background/60 backdrop-blur-md">
              <Loader2 size={42} className="animate-spin text-primary mb-4 block" />
              <div className="text-sm font-semibold tracking-wide uppercase text-primary animate-pulse">Starting Research Pipeline</div>
              <p className="text-xs text-muted-foreground mt-2 max-w-xs text-center opacity-70">
                NyayaMitra is initializing the legal AI agents.
              </p>
            </div>
          ) : null}
          <CaseWorkspaceTabs activeTab={activeTab} onTabChange={setActiveTab} caseData={caseData} />
        </div>

        {/* Copilot sidebar */}
        <div
          className="shrink-0 overflow-hidden transition-all duration-300"
          style={{
            width: copilotOpen ? '360px' : '0px',
            borderLeft: copilotOpen ? '1px solid rgba(255,255,255,0.06)' : 'none',
          }}
        >
          {copilotOpen && <CopilotSidebar caseData={caseData} />}
        </div>
      </div>
    </div>
  );
}