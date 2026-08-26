export interface CopilotMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface CopilotRequest {
  case_id: string;
  session_id?: string;
  messages: CopilotMessage[];
  question: string;
}

export interface CopilotResponse {
  answer: string;
  citations: string[];
  grounded: boolean;
  disclaimer: boolean;
}

export interface SearchResult {
  result_id: string;
  type: string;
  title: string;
  snippet: string;
  court: string | null;
  year: number | null;
  citation: string | null;
  relevance_score: number;
  source: string | null;
  source_url: string | null;
  bench: string | null;
  author: string | null;
}

export interface SearchResponse {
  query: string;
  results: SearchResult[];
  total: number;
  page: number;
  page_size: number;
  sources_checked: number;
  sources_failed: number;
  message: string | null;
}

export interface IngestResponse {
  ingested: number;
  source: string;
  message: string;
}

export interface CaseOverview {
  id: string;
  title: string;
  case_type?: string;
  status?: string;
  created_at?: string;
  last_updated?: string;
  // mapped from backend snake_case properties as per existing Next.js logic
}

export interface StatutoryDeadline {
  status: 'compliant' | 'approaching' | 'condonable' | 'breached';
  daysRemaining: number;
  daysElapsed: number;
  totalAllowedDays: number;
  ruleType: string;
  ruleLabel: string;
  sanctionNote: string;
  triggerEvent: string;
  targetDate: string;
  statutoryReference: string;
  condonableOuterDate?: string;
}
