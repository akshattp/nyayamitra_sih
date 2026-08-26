import { StatutoryDeadline, StatutoryRuleType, StatutoryStatus } from '../types';

/**
 * Calculates days between two date strings (YYYY-MM-DD or ISO)
 */
export function getDaysDifference(startDateStr: string, endDateStr: string): number {
  const start = new Date(startDateStr);
  const end = new Date(endDateStr);
  const diffTime = end.getTime() - start.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

/**
 * Formats a date to Indian standard legal format (e.g. 14 Oct 2024)
 */
export function formatLegalDate(dateStr: string): string {
  if (!dateStr) return 'N/A';
  try {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return dateStr;
  }
}

/**
 * Adds days to a date and returns ISO string (YYYY-MM-DD)
 */
export function addDaysToDate(dateStr: string, days: number): string {
  const d = new Date(dateStr);
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}

/**
 * Computes deterministic Order VIII Rule 1 CPC calculation (Written Statement clock)
 * - 30 days: Standard timeline
 * - 120 days: Hard statutory forfeiture ceiling (SCG Contracts ratio)
 */
export function computeOrderVIIIRule1(
  summonsServiceDate: string,
  referenceDate: string = new Date().toISOString().split('T')[0],
  caseId: string = '',
  caseNumber: string = ''
): StatutoryDeadline {
  const daysElapsed = getDaysDifference(summonsServiceDate, referenceDate);
  const standardLimitDate = addDaysToDate(summonsServiceDate, 30);
  const hardOuterLimitDate = addDaysToDate(summonsServiceDate, 120);
  const daysRemaining = 120 - daysElapsed;

  let status: StatutoryStatus = 'compliant';
  let sanctionNote = '';

  if (daysElapsed <= 30) {
    status = 'compliant';
    sanctionNote = 'Within initial 30-day statutory window. Standard filing without costs.';
  } else if (daysElapsed <= 120) {
    status = 'condonable';
    sanctionNote = `Condonation required under Order VIII Rule 1 proviso (Commercial Courts Act amendment). Subject to reasoned order and costs. ${120 - daysElapsed} days left before permanent forfeiture.`;
  } else {
    status = 'breached';
    sanctionNote = 'CRITICAL STATUTORY BAR: 120-day ceiling breached. Right to file Written Statement irrevocably forfeited under SCG Contracts v. Chamankar (2019) 12 SCC 210.';
  }

  return {
    id: `dl-ws-${caseId || 'gen'}`,
    ruleType: 'ORDER_VIII_RULE_1',
    ruleLabel: 'Written Statement Deadline (Order VIII Rule 1 CPC)',
    statutoryReference: 'Order VIII Rule 1 CPC (as amended by Commercial Courts Act, 2015)',
    triggerEvent: `Service of Summons (${formatLegalDate(summonsServiceDate)})`,
    startDate: summonsServiceDate,
    targetDate: standardLimitDate,
    condonableOuterDate: hardOuterLimitDate,
    daysElapsed: Math.max(0, daysElapsed),
    daysRemaining: daysRemaining,
    totalAllowedDays: 120,
    condonableDays: 90,
    status,
    sanctionNote,
    caseId,
    caseNumber,
  };
}

/**
 * Computes deterministic Order XV-A Rule 1 CPC calculation (First CMH clock)
 * - 28 days (4 weeks) from completion of admission/denial
 */
export function computeOrderXVARule1(
  admissionDenialDate: string,
  referenceDate: string = new Date().toISOString().split('T')[0],
  caseId: string = '',
  caseNumber: string = ''
): StatutoryDeadline {
  const daysElapsed = getDaysDifference(admissionDenialDate, referenceDate);
  const targetDate = addDaysToDate(admissionDenialDate, 28);
  const daysRemaining = 28 - daysElapsed;

  let status: StatutoryStatus = 'compliant';
  let sanctionNote = '';

  if (daysElapsed <= 20) {
    status = 'compliant';
    sanctionNote = 'On schedule for First Case Management Hearing within 4-week statutory limit.';
  } else if (daysElapsed <= 28) {
    status = 'approaching';
    sanctionNote = `Approaching statutory 28-day CMH boundary. Registry notice recommended within ${28 - daysElapsed} days.`;
  } else {
    status = 'breached';
    sanctionNote = `CMH delay beyond 28 days from admission/denial. Registry compliance audit alert triggered.`;
  }

  return {
    id: `dl-cmh1-${caseId || 'gen'}`,
    ruleType: 'ORDER_XV_A_RULE_1',
    ruleLabel: 'First Case Management Hearing (Order XV-A Rule 1 CPC)',
    statutoryReference: 'Order XV-A Rule 1 CPC (as amended by Commercial Courts Act, 2015)',
    triggerEvent: `Admission/Denial Completed (${formatLegalDate(admissionDenialDate)})`,
    startDate: admissionDenialDate,
    targetDate,
    daysElapsed: Math.max(0, daysElapsed),
    daysRemaining,
    totalAllowedDays: 28,
    status,
    sanctionNote,
    caseId,
    caseNumber,
  };
}

/**
 * Computes deterministic Order XV-A Rule 8 CPC calculation (Trial disposal 180-day clock)
 * - 180 days (6 months) from first CMH date
 */
export function computeOrderXVARule8(
  firstCMHDate: string,
  referenceDate: string = new Date().toISOString().split('T')[0],
  caseId: string = '',
  caseNumber: string = ''
): StatutoryDeadline {
  const daysElapsed = getDaysDifference(firstCMHDate, referenceDate);
  const targetDate = addDaysToDate(firstCMHDate, 180);
  const daysRemaining = 180 - daysElapsed;

  let status: StatutoryStatus = 'compliant';
  let sanctionNote = '';

  if (daysElapsed <= 120) {
    status = 'compliant';
    sanctionNote = `Trial progressing within 180-day disposal statutory target (${180 - daysElapsed} days remaining).`;
  } else if (daysElapsed <= 180) {
    status = 'approaching';
    sanctionNote = `Statutory 6-month trial window closing soon. Arguments scheduling required (${180 - daysElapsed} days remaining).`;
  } else {
    status = 'breached';
    sanctionNote = `Trial exceeded 180 days statutory disposal target from First CMH. Reasoned extension order under Rule 8(2) required.`;
  }

  return {
    id: `dl-trial-${caseId || 'gen'}`,
    ruleType: 'ORDER_XV_A_RULE_8',
    ruleLabel: '180-Day Trial Disposal (Order XV-A Rule 8 CPC)',
    statutoryReference: 'Order XV-A Rule 8 CPC (as amended by Commercial Courts Act, 2015)',
    triggerEvent: `First CMH Convened (${formatLegalDate(firstCMHDate)})`,
    startDate: firstCMHDate,
    targetDate,
    daysElapsed: Math.max(0, daysElapsed),
    daysRemaining,
    totalAllowedDays: 180,
    status,
    sanctionNote,
    caseId,
    caseNumber,
  };
}
