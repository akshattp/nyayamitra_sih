import React, { useState } from 'react';
import { Star, Filter } from 'lucide-react';
import NyayaGuardBadge from '@/components/NyayaGuardBadge';
import { VerificationStatus } from '@/components/NyayaGuardBadge';



export default function PrecedentsTab({ caseData }: { caseData?: any }) {
  const [filter, setFilter] = useState<'all' | 'verified' | 'starred'>('all');
  const [sortBy, setSortBy] = useState<'relevance' | 'year'>('relevance');

  const precedents = caseData?.precedents || [];

  const filtered = precedents
    .filter((p: any) => {
      if (filter === 'verified') return p.nyayaguard_verified;
      if (filter === 'starred') return false; // not implemented
      return true;
    })
    .sort((a: any, b: any) => {
      if (sortBy === 'year') return b.year - a.year;
      return (b.relevance_score || 0) - (a.relevance_score || 0);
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
            style={{ border: '1px solid var(--border)', background: 'var(--muted)' }}>
            {[
              { key: 'all', label: 'All' },
              { key: 'verified', label: 'Verified' },
              { key: 'starred', label: 'Starred' },
            ].map((f) => (
              <button
                key={`prec-filter-${f.key}`}
                onClick={() => setFilter(f.key as typeof filter)}
                className={`px-3 py-1.5 text-xs font-medium transition-all ${filter === f.key
                  ? 'gradient-bg text-white' : 'text-muted-foreground hover:text-foreground'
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
        {filtered.length === 0 ? (
          <div className="text-sm text-muted-foreground p-6 glass-card">No precedents available. Depending on filters or case status...</div>
        ) : (
          filtered.map((prec: any, index: number) => (
            <div key={prec.precedent_id || index} className="glass-card p-4 hover-glow">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-start gap-3 mb-2">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <span className="font-mono text-xs font-bold text-primary">{prec.citation}</span>
                        <NyayaGuardBadge status={prec.nyayaguard_verified ? 'VERIFIED' : 'UNVERIFIED'} size="sm" />
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${prec.relation_type === 'supporting' ? 'bg-success/10 text-success' :
                          prec.relation_type === 'distinguishing' ? 'bg-primary/10 text-primary' : 'bg-warning/10 text-warning'
                          }`}>{prec.relation_type || 'supporting'}</span>
                      </div>
                      <h4 className="text-sm font-semibold text-foreground">
                        <a
                          href={`https://www.google.com/search?q=${encodeURIComponent(prec.case_name + ' ' + prec.citation)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="hover:underline hover:text-primary transition-colors"
                        >
                          {prec.case_name}
                        </a>
                      </h4>
                      <div className="flex items-center gap-3 mt-1 flex-wrap">
                        <span className="text-xs text-muted-foreground">{prec.court}</span>
                        <span className="text-xs text-muted-foreground">•</span>
                        <span className="text-xs text-muted-foreground">{prec.year}</span>
                      </div>
                    </div>
                    <div className="shrink-0 text-right">
                      <div className="text-xs text-muted-foreground mb-0.5">Relevance</div>
                      <div className={`text-xl font-bold tabular-nums ${(prec.relevance_score || 0) * 100 >= 90 ? 'text-success' :
                        (prec.relevance_score || 0) * 100 >= 75 ? 'text-primary' :
                          (prec.relevance_score || 0) * 100 >= 60 ? 'text-warning' : 'text-muted-foreground'
                        }`}>{Math.round((prec.relevance_score || 0) * 100)}%</div>
                    </div>
                  </div>

                  <div className="rounded-lg p-3 mb-3"
                    style={{ background: 'var(--muted)', border: '1px solid var(--border)' }}>
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">Legal Principle</p>
                    <p className="text-sm text-foreground leading-relaxed">{prec.principle}</p>
                  </div>

                  <div className="rounded-lg p-3 mb-3 relative overflow-hidden"
                    style={{ background: 'rgba(37,99,235,0.05)', border: '1px solid rgba(37,99,235,0.1)' }}>
                    {prec.nyayaguard_verified && (
                      <div className="absolute top-0 right-0 w-1 bg-success h-full" />
                    )}
                    <p className="text-xs font-semibold text-primary uppercase tracking-wide mb-1 mt-1">Evidence (Extracted Paragraph)</p>
                    <p className="text-xs text-muted-foreground leading-relaxed italic border-l-2 border-white/10 pl-2">
                      "{prec.evidence || prec.principle}"
                    </p>
                    <p className="text-xs font-semibold text-primary uppercase tracking-wide mb-1 mt-3">Why This Matters</p>
                    <p className="text-xs text-muted-foreground leading-relaxed">{prec.applicability}</p>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}