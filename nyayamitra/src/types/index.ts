export type UserRole = 'lawyer' | 'ministry';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  designation: string;
  organization: string;
  barCouncilOrRegistryId?: string;
  barCouncilId?: string;
  avatarUrl?: string;
}

export type StatutoryRuleType = 
  | 'ORDER_VIII_RULE_1' // 120-day limit for Written Statement
  | 'ORDER_XV_A_RULE_1'  // 28-day window for first Case Management Hearing
  | 'ORDER_XV_A_RULE_8'  // 180-day trial disposal from first CMH
  | 'SEC_12A_PRE_INSTITUTION' // Mandatory pre-institution mediation 3+2 months
  | 'SEC_34_3_ARBITRATION'; // 90+30 days challenge to award

export type StatutoryStatus = 'compliant' | 'approaching' | 'condonable' | 'breached';

export interface StatutoryDeadline {
  id: string;
  ruleType: StatutoryRuleType;
  ruleLabel: string;
  statutoryReference: string;
  triggerEvent: string;
  startDate: string; // ISO date
  targetDate: string; // ISO date
  condonableOuterDate?: string; // ISO date if condonation allowed
  daysElapsed: number;
  daysRemaining: number;
  totalAllowedDays: number;
  condonableDays?: number;
  status: StatutoryStatus;
  sanctionNote: string;
  caseId: string;
  caseNumber: string;
}

export interface CaseDocument {
  id: string;
  title: string;
  category: 'Plaint' | 'Written Statement' | 'Affidavit' | 'Contract' | 'Notice' | 'Court Order' | 'Arbitration Agreement';
  fileSize: string;
  uploadDate: string;
  extractedTextSnippet: string;
  verified: boolean;
}

export interface LegalIssue {
  id: string;
  title: string;
  statute: string;
  relevantSections: string[];
  burdenOfProof: 'Plaintiff' | 'Defendant' | 'Neutral';
  confidenceScore: number;
  status: 'Framed' | 'Disputed' | 'Resolved';
}

export interface LegalFact {
  id: string;
  factText: string;
  sourceDocId?: string;
  sourceDocName?: string;
  admittedByOppositeParty: boolean | null; // null = disputed
  dateOfOccurrence?: string;
}

export interface CaseRecord {
  id: string;
  caseNumber: string; // e.g. "COMM. SUIT (L) NO. 104 OF 2024"
  title: string; // e.g. "Tata Consultancy Ltd. v. Delta Infotech Pvt. Ltd."
  court: string; // e.g. "High Court of Judicature at Bombay (Commercial Division)"
  judge: string;
  suitValuationINR: number; // e.g. 45000000 (Specified Value under Commercial Courts Act >= 3 Lakhs)
  filingDate: string;
  summonsServiceDate: string;
  firstCMHDate?: string;
  stage: 'Summons Served' | 'Pleadings Complete' | 'Case Management Hearing' | 'Evidence' | 'Final Arguments' | 'Decree Reserved' | 'Disposed';
  plaintiff: string;
  plaintiffCounsel: string;
  defendant: string;
  defendantCounsel: string;
  summary: string;
  facts: LegalFact[];
  issues: LegalIssue[];
  documents: CaseDocument[];
  deadlines: StatutoryDeadline[];
  notes: string[];
  updatedAt: string;
}

export interface CitationVerification {
  id: string;
  citationText: string; // e.g. "SCG Contracts (India) Pvt. Ltd. v. K.S. Chamankar Infrastructure (2019) 12 SCC 210"
  reporter: string; // e.g. "SCC", "AIR", "SCR", "ILR"
  court: string;
  year: number;
  volumeOrPage: string;
  status: 'VERIFIED' | 'HALLUCINATED' | 'OVERRULED' | 'MISQUOTED';
  confidence: number; // 0-100
  ratioSummary?: string;
  bench: string;
  citedForProposition: string;
  sourceTextMatched: string;
  rejectionReason?: string;
  suggestedCorrection?: string;
  isBareAct?: boolean;
}

export interface ResearchSession {
  id: string;
  caseId?: string;
  query: string;
  timestamp: string;
  extractedFacts: string[];
  framedIssues: string[];
  identifiedLaws: {
    statute: string;
    section: string;
    description: string;
    applicabilityNote: string;
  }[];
  precedents: {
    title: string;
    citation: string;
    court: string;
    year: string;
    ratio: string;
    relevanceScore: number;
    verificationStatus: 'VERIFIED' | 'HALLUCINATED' | 'OVERRULED' | 'MISQUOTED';
    verificationDetails?: CitationVerification;
  }[];
  draftArgument: string;
}

export interface BareActItem {
  id: string;
  code: string; // e.g. "CCA_2015", "CPC_1908", "ICA_1872", "ACA_1996"
  shortTitle: string;
  fullTitle: string;
  enactedYear: number;
  commercialCourtRelevance: string;
  sections: {
    sectionNumber: string;
    heading: string;
    subsections: string[];
    amendedByCommercialCourtsAct?: boolean;
    keyRulings?: string[];
  }[];
}

export interface MinistryKPI {
  totalCommercialSuits: number;
  averageDisposalDays: number;
  statutoryComplianceRatePercent: number;
  writtenStatementDefaultRatePercent: number;
  cmhAdherencePercent: number;
  preInstitutionMediationSettlementPercent: number;
  divisionBreakdown: {
    divisionName: string;
    activeCases: number;
    disposedThisYear: number;
    avgDisposalDays: number;
    complianceScore: number;
    highRiskCases: number;
  }[];
}
