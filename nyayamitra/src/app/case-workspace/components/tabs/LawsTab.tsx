import React from 'react';
import { CheckCircle2, AlertCircle } from 'lucide-react';

const statutes = [
  {
    id: 'statute-001',
    code: 'IPC § 302',
    title: 'Punishment for Murder',
    act: 'Indian Penal Code, 1860',
    fullText: 'Whoever commits murder shall be punished with death, or imprisonment for life, and shall also be liable to fine.',
    relevance: 'Primary charge. Prosecution must establish all ingredients of murder under § 300 IPC — intention, knowledge, and the act causing death.',
    relevanceScore: 98,
    applicability: 'Direct',
    verified: true,
  },
  {
    id: 'statute-002',
    code: 'IPC § 34',
    title: 'Acts done by several persons in furtherance of common intention',
    act: 'Indian Penal Code, 1860',
    fullText: 'When a criminal act is done by several persons in furtherance of the common intention of all, each of such persons is liable for that act in the same manner as if it were done by him alone.',
    relevance: 'Invoked to establish joint liability. Whether accused acted in concert with others — requires proof of pre-arranged plan or spontaneous common intention at the time of act.',
    relevanceScore: 91,
    applicability: 'Direct',
    verified: true,
  },
  {
    id: 'statute-003',
    code: 'CrPC § 164',
    title: 'Recording of confessions and statements',
    act: 'Code of Criminal Procedure, 1973',
    fullText: 'Any Metropolitan Magistrate or Judicial Magistrate may, whether or not he has jurisdiction in the case, record any confession or statement made to him in the course of an investigation under this Chapter or under any other law for the time being in force...',
    relevance: 'Governs admissibility of accused\'s confession. Non-compliance with procedural safeguards under § 164 may render confession inadmissible.',
    relevanceScore: 84,
    applicability: 'Procedural',
    verified: true,
  },
  {
    id: 'statute-004',
    code: 'Evidence Act § 45',
    title: 'Opinions of experts',
    act: 'Indian Evidence Act, 1872',
    fullText: 'When the Court has to form an opinion upon a point of foreign law, or of science, or art, or as to identity of handwriting or finger impressions, the opinions upon that point of persons specially skilled in such foreign law, science or art, or in questions as to identity of handwriting or finger impressions are relevant facts.',
    relevance: 'Governs admissibility of forensic expert opinion on blood type and CCTV analysis. Expert must be qualified and opinion must be based on sufficient material.',
    relevanceScore: 79,
    applicability: 'Evidentiary',
    verified: true,
  },
  {
    id: 'statute-005',
    code: 'Evidence Act § 25',
    title: 'Confession to police officer not to be proved',
    act: 'Indian Evidence Act, 1872',
    fullText: 'No confession made to a police officer shall be proved as against a person accused of any offence.',
    relevance: 'Critical protection for accused. Any confession made to police is absolutely inadmissible. Only confessions before Magistrate under CrPC § 164 are admissible.',
    relevanceScore: 88,
    applicability: 'Defence',
    verified: true,
  },
  {
    id: 'statute-006',
    code: 'CrPC § 437',
    title: 'When bail may be taken in case of non-bailable offence',
    act: 'Code of Criminal Procedure, 1973',
    fullText: 'When any person accused of, or suspected of, the commission of any non-bailable offence is arrested or detained without warrant by an officer in charge of a police station or appears or is brought before a Court other than the High Court or Court of Session...',
    relevance: 'IPC § 302 is non-bailable. Bail application before Sessions Court — court may consider gravity of offence, evidence, and risk of flight when deciding bail.',
    relevanceScore: 72,
    applicability: 'Procedural',
    verified: false,
  },
  {
    id: 'statute-007',
    code: 'Evidence Act § 3',
    title: 'Interpretation clause — "Proved", "Disproved", "Not proved"',
    act: 'Indian Evidence Act, 1872',
    fullText: 'A fact is said to be proved when, after considering the matters before it, the Court either believes it to exist, or considers its existence so probable that a prudent man ought, under the circumstances of the particular case, to act upon the supposition that it exists.',
    relevance: 'Standard of proof — prosecution must prove guilt beyond reasonable doubt. Defence need only create reasonable doubt.',
    relevanceScore: 68,
    applicability: 'Foundational',
    verified: true,
  },
  {
    id: 'statute-008',
    code: 'IPC § 300',
    title: 'Murder',
    act: 'Indian Penal Code, 1860',
    fullText: 'Except in the cases hereinafter excepted, culpable homicide is murder, if the act by which the death is caused is done with the intention of causing death...',
    relevance: 'Defines ingredients of murder — must be established before § 302 punishment applies. Defence may argue culpable homicide not amounting to murder (§ 304 IPC).',
    relevanceScore: 95,
    applicability: 'Direct',
    verified: true,
  },
];

const applicabilityStyles: Record<string, string> = {
  Direct: 'badge badge-error',
  Procedural: 'badge badge-warning',
  Evidentiary: 'badge badge-info',
  Defence: 'badge badge-cyan',
  Foundational: 'badge badge-neutral',
};

export default function LawsTab() {
  return (
    <div className="max-w-screen-xl space-y-3">
      <div className="flex items-center justify-between mb-2">
        <div>
          <h3 className="text-sm font-semibold text-foreground">Applicable Statutes</h3>
          <p className="text-xs text-muted-foreground mt-0.5">Identified across IPC, CrPC, and Indian Evidence Act</p>
        </div>
        <div className="flex gap-2">
          <span className="badge badge-success">{statutes.filter(s => s.verified).length} Verified</span>
          <span className="badge badge-warning">{statutes.filter(s => !s.verified).length} Pending</span>
        </div>
      </div>

      {statutes.map((statute) => (
        <div key={statute.id} className="glass-card p-4 hover-glow">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3 flex-1 min-w-0">
              <div
                className="px-2.5 py-1.5 rounded-lg shrink-0 text-xs font-bold font-mono"
                style={{ background: 'rgba(37,99,235,0.12)', color: '#60a5fa', border: '1px solid rgba(37,99,235,0.2)' }}
              >
                {statute.code}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <h4 className="text-sm font-semibold text-foreground">{statute.title}</h4>
                  <span className={applicabilityStyles[statute.applicability]}>{statute.applicability}</span>
                  {statute.verified
                    ? <CheckCircle2 size={13} className="text-success" />
                    : <AlertCircle size={13} className="text-warning" />
                  }
                </div>
                <p className="text-xs text-muted-foreground mb-2 font-medium">{statute.act}</p>
                <p className="text-xs text-muted-foreground leading-relaxed mb-3 italic border-l-2 border-primary/20 pl-3">
                  &ldquo;{statute.fullText}&rdquo;
                </p>
                <div className="rounded-lg p-3"
                  style={{ background: 'rgba(37,99,235,0.05)', border: '1px solid rgba(37,99,235,0.1)' }}>
                  <p className="text-xs font-semibold text-primary mb-1">Relevance to Case</p>
                  <p className="text-xs text-muted-foreground leading-relaxed">{statute.relevance}</p>
                </div>
              </div>
            </div>
            <div className="shrink-0 text-right">
              <div className="text-xs text-muted-foreground mb-1">Relevance</div>
              <div className={`text-lg font-bold tabular-nums ${
                statute.relevanceScore >= 90 ? 'text-success' :
                statute.relevanceScore >= 75 ? 'text-primary' : 'text-warning'
              }`}>{statute.relevanceScore}%</div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}