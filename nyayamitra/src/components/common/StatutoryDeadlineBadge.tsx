import React, { useState } from 'react';
import { StatutoryDeadline } from '../../types';
import { Clock, AlertTriangle, AlertOctagon, CheckCircle2, Info } from 'lucide-react';
import { formatLegalDate } from '../../utils/dateMath';

interface StatutoryDeadlineBadgeProps {
  deadline: StatutoryDeadline;
  compact?: boolean;
}

export const StatutoryDeadlineBadge: React.FC<StatutoryDeadlineBadgeProps> = ({ deadline, compact = false }) => {
  const [showTooltip, setShowTooltip] = useState(false);

  const isCompliant = deadline.status === 'compliant';
  const isApproaching = deadline.status === 'approaching';
  const isCondonable = deadline.status === 'condonable';
  const isBreached = deadline.status === 'breached';

  let bgClass = 'bg-[#137333]/10 text-[#137333] border-[#137333]/30';
  let icon = <CheckCircle2 className="w-3.5 h-3.5 mr-1 text-[#137333]" />;
  let labelText = 'COMPLIANT';

  if (isApproaching) {
    bgClass = 'bg-[#B45309]/10 text-[#B45309] border-[#B45309]/30';
    icon = <Clock className="w-3.5 h-3.5 mr-1 text-[#B45309]" />;
    labelText = 'APPROACHING DEADLINE';
  } else if (isCondonable) {
    bgClass = 'bg-[#B45309]/10 text-[#B45309] border-[#B45309]/30';
    icon = <AlertTriangle className="w-3.5 h-3.5 mr-1 text-[#B45309]" />;
    labelText = 'CONDONABLE ZONE';
  } else if (isBreached) {
    bgClass = 'bg-[#7A1C1C]/10 text-[#7A1C1C] border-[#7A1C1C]/40';
    icon = <AlertOctagon className="w-3.5 h-3.5 mr-1 text-[#7A1C1C]" />;
    labelText = 'STATUTORY BAR / FORFEITURE';
  }

  if (compact) {
    return (
      <div className="relative inline-block">
        <button
          type="button"
          onMouseEnter={() => setShowTooltip(true)}
          onMouseLeave={() => setShowTooltip(false)}
          onClick={() => setShowTooltip(!showTooltip)}
          className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-mono border ${bgClass}`}
        >
          {icon}
          <span className="font-semibold">{deadline.daysRemaining > 0 ? `${deadline.daysRemaining}d left` : `${Math.abs(deadline.daysRemaining)}d overdue`}</span>
          <span className="ml-1 opacity-75">({deadline.ruleType.replace('ORDER_', 'O.').replace('_RULE_', ' R.')})</span>
        </button>

        {showTooltip && (
          <div className="absolute z-50 left-0 bottom-full mb-1.5 w-72 bg-[#FCFAF7] border border-[#E6E1D8] shadow-lg rounded p-3 text-left font-sans text-xs text-[#111822] animate-stamp-drop pointer-events-none">
            <p className="font-mono text-[10px] uppercase font-bold text-[#7A1C1C] mb-1">
              {deadline.ruleLabel}
            </p>
            <p className="text-[11px] leading-snug text-[#111822]/90 mb-2">
              {deadline.sanctionNote}
            </p>
            <div className="border-t border-[#E6E1D8] pt-1.5 flex justify-between font-mono text-[10px] text-[#111822]/60">
              <span>Trigger: {deadline.triggerEvent}</span>
              <span>Limit: {formatLegalDate(deadline.condonableOuterDate || deadline.targetDate)}</span>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="p-3.5 rounded-lg border border-[#E6E1D8] bg-[#FAF8F5] transition-all hover:border-[#111822]/30">
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center space-x-2">
            <span className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-mono font-bold border ${bgClass}`}>
              {icon}
              {labelText}
            </span>
            <span className="font-mono text-xs text-[#111822]/60">
              {deadline.statutoryReference}
            </span>
          </div>
          <h4 className="font-serif text-sm font-semibold text-[#111822] mt-1.5">
            {deadline.ruleLabel}
          </h4>
        </div>
        <div className="text-right font-mono">
          <span className={`text-base font-bold ${isBreached ? 'text-[#7A1C1C]' : isCondonable || isApproaching ? 'text-[#B45309]' : 'text-[#137333]'}`}>
            {deadline.daysRemaining >= 0 ? `${deadline.daysRemaining} Days` : `${Math.abs(deadline.daysRemaining)} Days Overdue`}
          </span>
          <span className="block text-[10px] text-[#111822]/60">
            Elapsed: {deadline.daysElapsed} of {deadline.totalAllowedDays} days
          </span>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mt-3 w-full bg-[#E6E1D8] h-1.5 rounded-full overflow-hidden">
        <div
          className={`h-full transition-all duration-500 ${isBreached ? 'bg-[#7A1C1C]' : isCondonable || isApproaching ? 'bg-[#B45309]' : 'bg-[#137333]'}`}
          style={{ width: `${Math.min(100, (deadline.daysElapsed / deadline.totalAllowedDays) * 100)}%` }}
        />
      </div>

      <div className="mt-2.5 flex items-start space-x-2 text-xs bg-[#FCFAF7] p-2 rounded border border-[#E6E1D8]/60">
        <Info className="w-3.5 h-3.5 text-[#7A1C1C] shrink-0 mt-0.5" />
        <p className="text-[11px] leading-relaxed text-[#111822]/90">
          <strong className="font-semibold text-[#111822]">Statutory Effect: </strong>
          {deadline.sanctionNote}
        </p>
      </div>
    </div>
  );
};
