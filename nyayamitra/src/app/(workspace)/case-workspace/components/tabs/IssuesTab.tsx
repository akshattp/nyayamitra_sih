import React from 'react';
import { CheckCircle2, Clock } from 'lucide-react';

const issues = [
  {
    id: 'issue-001',
    number: 'I-1',
    title: 'Whether the accused was present at the scene of crime on 14/03/2026',
    type: 'Factual',
    status: 'Contested',
    priority: 'Critical',
    relatedStatutes: ['IPC § 302', 'IPC § 34'],
    relatedPrecedents: ['Sharad Birdhichand Sarda v. State of Maharashtra (1984)', 'State of UP v. Satish (2005)'],
    analysis: 'Eyewitness testimony vs. alibi defence creates a direct conflict on the core factual issue. Credibility of witnesses and documentary evidence (CCTV, bus ticket) will be determinative.',
    researchStatus: 'completed',
  },
  {
    id: 'issue-002',
    number: 'I-2',
    title: 'Whether common intention under IPC § 34 is established beyond reasonable doubt',
    type: 'Legal',
    status: 'Under Research',
    priority: 'High',
    relatedStatutes: ['IPC § 34', 'IPC § 302'],
    relatedPrecedents: ['Mahbub Shah v. King Emperor (1945)', 'Pandurang v. State of Hyderabad (1955)'],
    analysis: 'Prosecution must prove pre-arranged plan or spontaneous common intention. Mere presence at the scene is insufficient — requires active participation or facilitation.',
    researchStatus: 'active',
  },
  {
    id: 'issue-003',
    number: 'I-3',
    title: 'Admissibility of confession recorded under CrPC § 164',
    type: 'Procedural',
    status: 'Identified',
    priority: 'High',
    relatedStatutes: ['CrPC § 164', 'Indian Evidence Act § 25', 'Indian Evidence Act § 26'],
    relatedPrecedents: ['Pyare Lal Bhargava v. State of Rajasthan (1963)'],
    analysis: 'Confession made before Magistrate must comply with CrPC § 164 requirements. Any procedural irregularity may render the confession inadmissible.',
    researchStatus: 'pending',
  },
  {
    id: 'issue-004',
    number: 'I-4',
    title: 'Evidentiary value of forensic blood type analysis',
    type: 'Evidentiary',
    status: 'Identified',
    priority: 'Medium',
    relatedStatutes: ['Indian Evidence Act § 45', 'Indian Evidence Act § 293'],
    relatedPrecedents: ['Ram Narain v. State of UP (1973)'],
    analysis: 'Expert opinion on forensic evidence is admissible under § 45. However, blood type alone (without DNA) has limited probative value and cannot be sole basis for conviction.',
    researchStatus: 'pending',
  },
];

const priorityStyles: Record<string, string> = {
  Critical: 'badge badge-error',
  High: 'badge badge-warning',
  Medium: 'badge badge-info',
  Low: 'badge badge-neutral',
};

const statusStyles: Record<string, string> = {
  Contested: 'badge badge-error',
  'Under Research': 'badge badge-cyan',
  Identified: 'badge badge-neutral',
  Resolved: 'badge badge-success',
};

const researchStatusIcons: Record<string, React.ReactNode> = {
  completed: <CheckCircle2 size={13} className="text-success" />,
  active: <Clock size={13} className="text-warning animate-pulse" />,
  pending: <Clock size={13} className="text-muted-foreground" />,
};

export default function IssuesTab({ caseData }: { caseData?: any }) {
  const extractedIssues = caseData?.issues || [];

  return (
    <div className="max-w-screen-xl space-y-4">
      <div className="flex items-center justify-between mb-2">
        <div>
          <h3 className="text-sm font-semibold text-foreground">Legal Issues Identified</h3>
          <p className="text-xs text-muted-foreground mt-0.5">Issues extracted and classified by AI — verify completeness</p>
        </div>
        <div className="flex gap-2">
          <span className="badge badge-info">{extractedIssues.length} issues found</span>
        </div>
      </div>

      {extractedIssues.length === 0 ? (
        <div className="text-sm text-muted-foreground p-6">No issues extracted yet. Please run Phase 2 research.</div>
      ) : (
        <div className="space-y-4">
          {extractedIssues.map((issue: any, index: number) => (
            <div key={issue.issue_id || index} className="glass-card p-5 hover-glow">
              <div className="flex items-start justify-between gap-4 mb-3">
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  <div
                    className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 font-bold text-xs"
                    style={{ background: 'var(--primary-light)', color: 'var(--primary)', border: '1px solid var(--border)' }}
                  >
                    I-{index + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1.5">
                      <span className="badge badge-warning">Confidence: {Math.round((issue.confidence || 0) * 100)}%</span>
                      <span className="tag text-2xs">{issue.category}</span>
                    </div>
                    <h4 className="text-sm font-semibold text-foreground leading-snug">{issue.issue}</h4>
                  </div>
                </div>
              </div>

              <p className="text-sm text-muted-foreground leading-relaxed mb-4 ml-11">{issue.description}</p>

              <div className="ml-11 grid grid-cols-1 lg:grid-cols-2 gap-3">
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Supporting Evidence</p>
                  <div className="flex flex-col gap-1.5">
                    {(issue.supporting_evidence || []).map((s: string, idx: number) => (
                      <span key={`ev-${idx}`} className="text-xs text-muted-foreground truncate flex items-center gap-2">
                        <CheckCircle2 size={12} className="text-primary" /> {s}
                      </span>
                    ))}
                  </div>
                </div>
                {issue.source_page && (
                  <div>
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Source Page</p>
                    <p className="text-xs text-muted-foreground">Page {issue.source_page}</p>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}