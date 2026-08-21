import React, { useState } from 'react';
import { Star, Filter } from 'lucide-react';
import NyayaGuardBadge from '@/components/NyayaGuardBadge';
import { VerificationStatus } from '@/components/NyayaGuardBadge';

const precedents = [
  {
    id: 'prec-001',
    citation: 'AIR 1984 SC 1622',
    caseName: 'Sharad Birdhichand Sarda v. State of Maharashtra',
    court: 'Supreme Court of India',
    year: '1984',
    bench: '3-Judge Bench',
    coram: 'Fazal Ali, Varadarajan, Sarkaria JJ.',
    relevance: 98,
    nyayaGuard: 'VERIFIED' as VerificationStatus,
    principle: 'Five conditions for circumstantial evidence to sustain conviction — chain of circumstances must be complete and consistent only with guilt of accused.',
    applicationToCase: 'Prosecution\'s case rests substantially on circumstantial evidence (CCTV, forensics, eyewitnesses). This precedent sets the threshold the prosecution must meet.',
    tags: ['Circumstantial Evidence', 'Conviction Standard', 'Criminal'],
    starred: true,
  },
  {
    id: 'prec-002',
    citation: 'AIR 1945 PC 118',
    caseName: 'Mahbub Shah v. King Emperor',
    court: 'Privy Council',
    year: '1945',
    bench: 'Privy Council',
    coram: 'Lord Thankerton',
    relevance: 92,
    nyayaGuard: 'VERIFIED' as VerificationStatus,
    principle: 'Common intention under IPC § 34 requires prior meeting of minds — mere simultaneous acts insufficient; pre-arranged plan must be established.',
    applicationToCase: 'Key precedent for § 34 charge. If prosecution cannot establish prior meeting of minds, § 34 charge may fail.',
    tags: ['Common Intention', 'IPC § 34', 'Joint Liability'],
    starred: true,
  },
  {
    id: 'prec-003',
    citation: '(2005) 3 SCC 114',
    caseName: 'State of UP v. Satish',
    court: 'Supreme Court of India',
    year: '2005',
    bench: '2-Judge Bench',
    coram: 'Arijit Pasayat, C.K. Thakker JJ.',
    relevance: 87,
    nyayaGuard: 'VERIFIED' as VerificationStatus,
    principle: 'Eyewitness testimony of a single credible witness is sufficient for conviction — corroboration not always required if witness is reliable and consistent.',
    applicationToCase: 'Prosecution has three eyewitnesses. Defence will challenge credibility. This precedent supports prosecution if even one witness is found credible.',
    tags: ['Eyewitness', 'Credibility', 'Criminal Evidence'],
    starred: false,
  },
  {
    id: 'prec-004',
    citation: 'AIR 1955 SC 216',
    caseName: 'Pandurang v. State of Hyderabad',
    court: 'Supreme Court of India',
    year: '1955',
    bench: '5-Judge Constitution Bench',
    coram: 'Bose, Vivian Bose JJ.',
    relevance: 85,
    nyayaGuard: 'PARTIALLY_VERIFIED' as VerificationStatus,
    principle: 'Participation in criminal act need not be active — presence and facilitation with common intention is sufficient to attract § 34 liability.',
    applicationToCase: 'Strengthens prosecution\'s § 34 case if accused\'s presence at scene is established — active participation need not be proved.',
    tags: ['IPC § 34', 'Presence', 'Facilitation'],
    starred: false,
  },
  {
    id: 'prec-005',
    citation: 'AIR 1963 SC 1113',
    caseName: 'Pyare Lal Bhargava v. State of Rajasthan',
    court: 'Supreme Court of India',
    year: '1963',
    bench: '3-Judge Bench',
    coram: 'Subba Rao, Raghubar Dayal, Mudholkar JJ.',
    relevance: 81,
    nyayaGuard: 'VERIFIED' as VerificationStatus,
    principle: 'Confession recorded under CrPC § 164 must be voluntary — Magistrate must satisfy himself that it is not induced by threat, promise, or inducement.',
    applicationToCase: 'If confession was not truly voluntary, defence can challenge admissibility. Magistrate\'s satisfaction note is crucial evidence.',
    tags: ['CrPC § 164', 'Confession', 'Admissibility'],
    starred: false,
  },
  {
    id: 'prec-006',
    citation: '(2009) 6 SCC 498',
    caseName: 'Arjun Marik v. State of Bihar',
    court: 'Supreme Court of India',
    year: '2009',
    bench: '2-Judge Bench',
    coram: 'Altamas Kabir, Markandey Katju JJ.',
    relevance: 74,
    nyayaGuard: 'PARTIALLY_VERIFIED' as VerificationStatus,
    principle: 'Alibi defence must be considered with same degree of scrutiny as prosecution evidence — if alibi creates reasonable doubt, accused entitled to benefit of doubt.',
    applicationToCase: 'Defence\'s Pune alibi — if bus ticket and witnesses support it, creates reasonable doubt which must result in acquittal.',
    tags: ['Alibi', 'Reasonable Doubt', 'Defence'],
    starred: false,
  },
  {
    id: 'prec-007',
    citation: 'AIR 1973 SC 2773',
    caseName: 'Ram Narain v. State of UP',
    court: 'Supreme Court of India',
    year: '1973',
    bench: '3-Judge Bench',
    coram: 'Ray, Beg, Dwivedi JJ.',
    relevance: 69,
    nyayaGuard: 'UNVERIFIED' as VerificationStatus,
    principle: 'Expert opinion is advisory — court not bound by expert\'s conclusion and must apply judicial mind to assess probative value of forensic evidence.',
    applicationToCase: 'Blood type evidence alone insufficient for conviction — court will weigh it alongside other evidence.',
    tags: ['Expert Evidence', 'Forensic', 'Probative Value'],
    starred: false,
  },
  {
    id: 'prec-008',
    citation: '(2019) 8 SCC 1',
    caseName: 'K.M. Nanavati v. State of Maharashtra',
    court: 'Supreme Court of India',
    year: '1961',
    bench: 'Constitution Bench',
    coram: 'Sinha CJI, Kapur, Dayal, Mudholkar, Wanchoo JJ.',
    relevance: 62,
    nyayaGuard: 'UNVERIFIED' as VerificationStatus,
    principle: 'Grave and sudden provocation as exception to murder — must be genuine, immediate, and of such nature as to deprive ordinary person of self-control.',
    applicationToCase: 'Defence may explore provocation argument as fallback — reduces charge from murder (§ 302) to culpable homicide (§ 304 IPC).',
    tags: ['Provocation', 'Exception to Murder', 'IPC § 300'],
    starred: false,
  },
  {
    id: 'prec-009',
    citation: '(2021) 4 SCC 429',
    caseName: 'Sonu @ Sunil v. State of Madhya Pradesh',
    court: 'Supreme Court of India',
    year: '2021',
    bench: '2-Judge Bench',
    coram: 'D.Y. Chandrachud, M.R. Shah JJ.',
    relevance: 78,
    nyayaGuard: 'VERIFIED' as VerificationStatus,
    principle: 'Minor discrepancies in eyewitness testimony do not discredit the witness — natural variation in recollection does not amount to contradiction.',
    applicationToCase: 'Prosecution witnesses may have minor inconsistencies across statements. This precedent protects prosecution from discrediting on trivial grounds.',
    tags: ['Eyewitness', 'Discrepancy', 'Credibility'],
    starred: false,
  },
  {
    id: 'prec-010',
    citation: 'AIR 1952 SC 54',
    caseName: 'Hanumant v. State of Madhya Pradesh',
    court: 'Supreme Court of India',
    year: '1952',
    bench: '5-Judge Constitution Bench',
    coram: 'Mahajan CJI et al.',
    relevance: 83,
    nyayaGuard: 'VERIFIED' as VerificationStatus,
    principle: 'In cases based on circumstantial evidence, the circumstances must be fully established, consistent only with guilt of accused, and exclude every other hypothesis.',
    applicationToCase: 'Supplements Sharad Sarda — prosecution\'s chain of circumstances must be complete. Any gap in chain benefits the accused.',
    tags: ['Circumstantial Evidence', 'Criminal', 'Proof Standard'],
    starred: true,
  },
  {
    id: 'prec-011',
    citation: '(2014) 2 SCC 1',
    caseName: 'Bachan Singh v. State of Punjab',
    court: 'Supreme Court of India',
    year: '1980',
    bench: '5-Judge Constitution Bench',
    coram: 'Y.V. Chandrachud CJI et al.',
    relevance: 55,
    nyayaGuard: 'PARTIALLY_VERIFIED' as VerificationStatus,
    principle: 'Death sentence reserved for rarest of rare cases — court must weigh aggravating and mitigating circumstances before imposing capital punishment.',
    applicationToCase: 'Relevant only if accused is convicted under § 302 IPC — court must apply rarest of rare test before imposing death penalty.',
    tags: ['Death Penalty', 'Sentencing', 'Rarest of Rare'],
    starred: false,
  },
];

export default function PrecedentsTab() {
  const [filter, setFilter] = useState<'all' | 'verified' | 'starred'>('all');
  const [sortBy, setSortBy] = useState<'relevance' | 'year'>('relevance');

  const filtered = precedents
    .filter((p) => {
      if (filter === 'verified') return p.nyayaGuard === 'VERIFIED';
      if (filter === 'starred') return p.starred;
      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'year') return parseInt(b.year) - parseInt(a.year);
      return b.relevance - a.relevance;
    });

  return (
    <div className="max-w-screen-xl space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3 mb-2">
        <div>
          <h3 className="text-sm font-semibold text-foreground">Case Precedents</h3>
          <p className="text-xs text-muted-foreground mt-0.5">{precedents.length} precedents identified — sorted by relevance</p>
        </div>
        <div className="flex items-center gap-2">
          {/* Filter */}
          <div className="flex rounded-lg overflow-hidden"
            style={{ border: '1px solid rgba(255,255,255,0.08)', background: 'rgba(255,255,255,0.03)' }}>
            {[
              { key: 'all', label: 'All' },
              { key: 'verified', label: 'Verified' },
              { key: 'starred', label: 'Starred' },
            ].map((f) => (
              <button
                key={`prec-filter-${f.key}`}
                onClick={() => setFilter(f.key as typeof filter)}
                className={`px-3 py-1.5 text-xs font-medium transition-all ${
                  filter === f.key
                    ? 'gradient-bg text-white' :'text-muted-foreground hover:text-foreground'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
          {/* Sort */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="input-field py-1.5 text-xs w-auto pr-8"
          >
            <option value="relevance">Sort: Relevance</option>
            <option value="year">Sort: Year</option>
          </select>
        </div>
      </div>

      <div className="space-y-3">
        {filtered.map((prec) => (
          <div key={prec.id} className="glass-card p-4 hover-glow">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-start gap-3 mb-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <span className="font-mono text-xs font-bold text-primary">{prec.citation}</span>
                      <NyayaGuardBadge status={prec.nyayaGuard} size="sm" />
                      {prec.starred && (
                        <Star size={12} className="text-warning fill-warning" />
                      )}
                    </div>
                    <h4 className="text-sm font-semibold text-foreground">{prec.caseName}</h4>
                    <div className="flex items-center gap-3 mt-1 flex-wrap">
                      <span className="text-xs text-muted-foreground">{prec.court}</span>
                      <span className="text-xs text-muted-foreground">•</span>
                      <span className="text-xs text-muted-foreground">{prec.year}</span>
                      <span className="text-xs text-muted-foreground">•</span>
                      <span className="text-xs text-muted-foreground">{prec.bench}</span>
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    <div className="text-xs text-muted-foreground mb-0.5">Relevance</div>
                    <div className={`text-xl font-bold tabular-nums ${
                      prec.relevance >= 90 ? 'text-success' :
                      prec.relevance >= 75 ? 'text-primary' :
                      prec.relevance >= 60 ? 'text-warning' : 'text-muted-foreground'
                    }`}>{prec.relevance}%</div>
                  </div>
                </div>

                <div className="rounded-lg p-3 mb-3"
                  style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">Legal Principle</p>
                  <p className="text-sm text-foreground leading-relaxed">{prec.principle}</p>
                </div>

                <div className="rounded-lg p-3 mb-3"
                  style={{ background: 'rgba(37,99,235,0.05)', border: '1px solid rgba(37,99,235,0.1)' }}>
                  <p className="text-xs font-semibold text-primary uppercase tracking-wide mb-1">Application to This Case</p>
                  <p className="text-xs text-muted-foreground leading-relaxed">{prec.applicationToCase}</p>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {prec.tags.map((tag) => (
                    <span key={`prec-${prec.id}-tag-${tag}`} className="tag">{tag}</span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}