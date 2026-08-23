export type ComplianceStatus = 'ON_TRACK' | 'APPROACHING' | 'BREACHED';

export type DeadlineType =
  | 'CMH' |'Written Statement' |'Trial Disposal' |'Judgment Pronouncement';

export type UserRole = 'judge' | 'registrar' | 'ministry_admin';

export interface UserProfile {
  id: string;
  name: string;
  role: UserRole;
  court: string;
  jurisdiction: string;
  avatarInitials: string;
}

export interface StatCard {
  id: string;
  label: string;
  value: string | number;
  delta?: string;
  deltaDirection?: 'up' | 'down' | 'neutral';
  semanticColor: 'green' | 'amber' | 'red' | 'cyan' | 'neutral';
  icon: string;
  sublabel?: string;
}

export interface TrafficLightRow {
  id: string;
  deadlineType: DeadlineType;
  onTrack: number;
  approaching: number;
  breached: number;
  totalCases: number;
  statutoryProvision: string;
}

export interface BreachAlert {
  id: string;
  caseNumber: string;
  caseTitle: string;
  court: string;
  deadlineType: DeadlineType;
  daysOverdue: number;
  statutoryProvision: string;
  auditUrl: string;
}

export interface ComplianceQueueItem {
  id: string;
  caseNumber: string;
  caseTitle: string;
  court: string;
  jurisdiction: string;
  deadlineType: DeadlineType;
  daysRemaining: number; // negative = overdue
  status: ComplianceStatus;
  filingDate: string;
  deadlineDate: string;
  statutoryProvision: string;
  lastChecked: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  ruleApplied: string;
  outcome: ComplianceStatus;
  daysValue: number;
  systemActor: string;
  notes: string;
}

export interface PriorityAuditRecord {
  caseId: string;
  caseNumber: string;
  caseTitle: string;
  court: string;
  jurisdiction: string;
  judge: string;
  filingDate: string;
  deadlineDate: string;
  todayDate: string;
  deadlineType: DeadlineType;
  currentStatus: ComplianceStatus;
  daysRemaining: number;
  triggeringRule: {
    provision: string;
    provisionFull: string;
    computationFormula: string;
    statutoryLimitDays: number;
    computedDeadline: string;
    filingDate: string;
  };
  timelineNodes: TimelineNode[];
  auditLog: AuditLogEntry[];
}

export interface TimelineNode {
  id: string;
  label: string;
  date: string;
  status: 'completed' | 'current' | 'future' | 'overdue';
  description: string;
}

export interface HeatmapCell {
  id: string;
  court: string;
  week: string;
  breachCount: number;
  intensity: 0 | 1 | 2 | 3 | 4;
}

export interface BenchmarkResult {
  id: string;
  court: string;
  complianceRate: number;
  pendingCases: number;
  avgResolutionDays: number;
}

export interface TrendPoint {
  date: string;
  complianceRate: number;
  pendingCases: number;
  breachedCases: number;
}

export interface ReliabilityScorecard {
  verifiedCitationRate: number;
  recallAt10: number;
  hallucinationRate: number;
  avgVerificationLatencyMs: number;
}

export interface UsageAggregate {
  id: string;
  court: string;
  jurisdiction: string;
  activeAdvocates: number;
  researchSessions: number;
  avgTimeToReportMins: number;
}

export interface RosterReportItem {
  id: string;
  judge: string;
  court: string;
  totalCases: number;
  pendingCases: number;
  avgCaseAgeDays: number;
  complianceRate: number;
}

export interface AlertConfig {
  approachingThresholdDays: number;
  emailEnabled: boolean;
  inAppEnabled: boolean;
}

export interface PilotScopeConfig {
  jurisdictions: string[];
}