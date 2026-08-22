'use client';
import React, { useState } from 'react';
import CaseWorkspaceHeader from './CaseWorkspaceHeader';
import ResearchPipelineBar from './ResearchPipelineBar';
import CaseWorkspaceTabs from './CaseWorkspaceTabs';
import CopilotSidebar from './CopilotSidebar';

export default function CaseWorkspaceContent() {
  const [copilotOpen, setCopilotOpen] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  return (
    <div className="min-h-screen flex flex-col">
      <CaseWorkspaceHeader
        copilotOpen={copilotOpen}
        onToggleCopilot={() => setCopilotOpen(!copilotOpen)}
      />
      <ResearchPipelineBar />

      <div className="flex flex-1 overflow-hidden">
        {/* Main workspace */}
        <div
          className="flex-1 min-w-0 overflow-y-auto scrollbar-thin transition-all duration-300"
          style={{ maxHeight: 'calc(100vh - 128px)' }}
        >
          <CaseWorkspaceTabs activeTab={activeTab} onTabChange={setActiveTab} />
        </div>

        {/* Copilot sidebar */}
        <div
          className="shrink-0 overflow-hidden transition-all duration-300"
          style={{
            width: copilotOpen ? '360px' : '0px',
            borderLeft: copilotOpen ? '1px solid rgba(255,255,255,0.06)' : 'none',
          }}
        >
          {copilotOpen && <CopilotSidebar />}
        </div>
      </div>
    </div>
  );
}