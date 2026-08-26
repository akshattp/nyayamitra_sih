import React, { useState } from 'react';
import { CitationVerification } from '../../types';
import { ShieldCheck, ShieldAlert, AlertOctagon, HelpCircle, FileSearch, CheckCircle2, XCircle } from 'lucide-react';

interface NyayaGuardBadgeProps {
  citation: CitationVerification | {
    citationText: string;
    status: 'VERIFIED' | 'HALLUCINATED' | 'OVERRULED' | 'MISQUOTED';
    confidence?: number;
    sourceTextMatched?: string;
    rejectionReason?: string;
    suggestedCorrection?: string;
    bench?: string;
    volumeOrPage?: string;
    ratioSummary?: string;
  };
  showFullDetails?: boolean;
}

export const NyayaGuardBadge: React.FC<NyayaGuardBadgeProps> = ({ citation, showFullDetails = false }) => {
  const [isOpen, setIsOpen] = useState(false);

  const isVerified = citation.status === 'VERIFIED';
  const isOverruled = citation.status === 'OVERRULED';
  const isHallucinated = citation.status === 'HALLUCINATED';
  const isMisquoted = citation.status === 'MISQUOTED';

  const badgeClass = isVerified
    ? 'animate-stamp-drop bg-[#137333]/10 text-[#137333] border border-[#137333]/40 hover:bg-[#137333]/15'
    : 'animate-refusal-shake bg-[#7A1C1C]/10 text-[#7A1C1C] border border-[#7A1C1C]/40 hover:bg-[#7A1C1C]/15';

  const icon = isVerified ? (
    <ShieldCheck className="w-3.5 h-3.5 mr-1.5 shrink-0 text-[#137333]" />
  ) : isOverruled ? (
    <AlertOctagon className="w-3.5 h-3.5 mr-1.5 shrink-0 text-[#B45309]" />
  ) : (
    <ShieldAlert className="w-3.5 h-3.5 mr-1.5 shrink-0 text-[#7A1C1C]" />
  );

  const label = isVerified
    ? 'NYAYAGUARD™ VERIFIED'
    : isOverruled
    ? 'OVERRULED PRECEDENT'
    : isMisquoted
    ? 'MISATTRIBUTED RATIO'
    : 'HALLUCINATION REJECTED';

  return (
    <div className="relative inline-block font-mono text-xs my-1">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`inline-flex items-center px-2.5 py-1 rounded font-medium transition-colors cursor-pointer text-left ${badgeClass}`}
        title="Click to inspect NyayaGuard™ AST Verification Details"
      >
        {icon}
        <span className="font-semibold">{citation.citationText}</span>
        <span className="ml-2 text-[10px] px-1.5 py-0.2 rounded font-bold uppercase tracking-wider bg-white/70 border border-current">
          {label}
        </span>
      </button>

      {/* Tooltip / Modal Inspector on hover or click */}
      {(isOpen || showFullDetails) && (
        <div className="absolute z-40 left-0 top-full mt-2 w-96 bg-[#FCFAF7] border-2 border-[#E6E1D8] rounded-md shadow-xl p-4 text-[#111822] text-left animate-stamp-drop">
          <div className="flex items-start justify-between border-b border-[#E6E1D8] pb-2 mb-2.5">
            <div className="flex items-center space-x-1.5">
              <span className={isVerified ? 'court-stamp-emerald text-[10px]' : 'court-stamp text-[10px]'}>
                {isVerified ? 'AUTHENTIC GAZETTE MATCH' : 'NYAYAGUARD REFUSAL'}
              </span>
            </div>
            {!showFullDetails && (
              <button
                onClick={() => setIsOpen(false)}
                className="text-[#111822]/40 hover:text-[#111822] font-mono text-xs font-bold"
              >
                ✕
              </button>
            )}
          </div>

          <div className="space-y-2 font-sans text-xs">
            <div>
              <span className="font-mono text-[10px] uppercase text-[#111822]/60 block">Citation Tested:</span>
              <p className="font-mono font-semibold text-[#111822] bg-[#FAF8F5] p-1.5 rounded border border-[#E6E1D8]">
                {citation.citationText}
              </p>
            </div>

            {citation.bench && (
              <div>
                <span className="font-mono text-[10px] uppercase text-[#111822]/60 block">Bench / Reporter:</span>
                <p className="text-[#111822]/90">{citation.bench} ({citation.volumeOrPage || 'SCC / AIR / ILR'})</p>
              </div>
            )}

            {isVerified ? (
              <div className="bg-[#137333]/5 border-l-2 border-[#137333] p-2 rounded-r">
                <span className="font-mono text-[10px] uppercase font-bold text-[#137333] flex items-center mb-1">
                  <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                  Grounded Judicial Corpus Text
                </span>
                <p className="text-[#111822] italic text-[11px] leading-relaxed">
                  {citation.sourceTextMatched || 'Exact AST match in Supreme Court Reports & SCC Database.'}
                </p>
              </div>
            ) : (
              <div className="bg-[#7A1C1C]/5 border-l-2 border-[#7A1C1C] p-2 rounded-r">
                <span className="font-mono text-[10px] uppercase font-bold text-[#7A1C1C] flex items-center mb-1">
                  <XCircle className="w-3.5 h-3.5 mr-1" />
                  Anti-Hallucination Discrepancy
                </span>
                <p className="text-[#7A1C1C] font-medium text-[11px] mb-1">
                  {citation.rejectionReason || 'No canonical match found in verified judicial gazettes.'}
                </p>
                <div className="text-[11px] text-[#111822]/80 mt-1">
                  <span className="font-mono font-bold text-[10px] text-[#111822]/60">Source Comparison: </span>
                  {citation.sourceTextMatched}
                </div>
                {citation.suggestedCorrection && (
                  <div className="mt-2 pt-1 border-t border-[#7A1C1C]/20 text-[11px] text-[#137333] font-medium">
                    <span className="font-mono font-bold text-[10px]">Correction: </span>
                    {citation.suggestedCorrection}
                  </div>
                )}
              </div>
            )}

            <div className="pt-2 border-t border-[#E6E1D8] flex items-center justify-between text-[10px] font-mono text-[#111822]/60">
              <span>NyayaGuard™ Engine v2.4</span>
              <span>Deterministic Hash Check</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
