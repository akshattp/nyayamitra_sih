'use client';
import React from 'react';
import OverviewTab from './tabs/OverviewTab';
import FactsTab from './tabs/FactsTab';
import IssuesTab from './tabs/IssuesTab';
import LawsTab from './tabs/LawsTab';
import PrecedentsTab from './tabs/PrecedentsTab';
import ResearchTrailTab from './tabs/ResearchTrailTab';
import CitationsTab from './tabs/CitationsTab';
import ReportTab from './tabs/ReportTab';
import KnowledgeImportTab from './tabs/KnowledgeImportTab';

const tabs = [
  { id: 'overview', label: 'Overview', badge: null },
  { id: 'facts', label: 'Facts', badge: '6' },
  { id: 'issues', label: 'Issues', badge: '4' },
  { id: 'laws', label: 'Laws', badge: '8' },
  { id: 'precedents', label: 'Precedents', badge: '11' },
  { id: 'research-trail', label: 'Research Trail', badge: null },
  { id: 'citations', label: 'Citations', badge: '11' },
  { id: 'report', label: 'Report', badge: null },
  { id: 'knowledge-import', label: 'Knowledge Import', badge: null },
];

interface CaseWorkspaceTabsProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

const tabComponents: Record<string, React.ComponentType> = {
  overview: OverviewTab,
  facts: FactsTab,
  issues: IssuesTab,
  laws: LawsTab,
  precedents: PrecedentsTab,
  'research-trail': ResearchTrailTab,
  citations: CitationsTab,
  report: ReportTab,
  'knowledge-import': KnowledgeImportTab,
};

export default function CaseWorkspaceTabs({ activeTab, onTabChange }: CaseWorkspaceTabsProps) {
  const ActiveComponent = tabComponents[activeTab] || OverviewTab;

  return (
    <div className="flex flex-col h-full">
      {/* Tab bar */}
      <div
        className="flex items-center gap-0.5 px-6 overflow-x-auto scrollbar-thin shrink-0"
        style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}
        role="tablist"
      >
        {tabs.map((tab) => (
          <button
            key={`ws-tab-${tab.id}`}
            role="tab"
            aria-selected={activeTab === tab.id}
            onClick={() => onTabChange(tab.id)}
            className={`
              flex items-center gap-1.5 px-4 py-3.5 text-sm font-medium whitespace-nowrap
              border-b-2 transition-all duration-150 tab-transition
              ${activeTab === tab.id
                ? 'border-primary text-primary' :'border-transparent text-muted-foreground hover:text-foreground hover:border-white/20'
              }
            `}
          >
            {tab.label}
            {tab.badge && (
              <span
                className={`badge text-2xs px-1.5 py-0.5 ${
                  activeTab === tab.id ? 'badge-info' : 'badge-neutral'
                }`}
              >
                {tab.badge}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div className="flex-1 overflow-y-auto scrollbar-thin p-6 animate-fade-in">
        <ActiveComponent />
      </div>
    </div>
  );
}