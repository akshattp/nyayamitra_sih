// Centralized API client for NyayaMitra backend (http://localhost:8000)
const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
    const res = await fetch(`${API_BASE}${path}`, {
        cache: 'no-store',
        ...options,
        headers: {
            'Content-Type': 'application/json',
            ...options?.headers,
        },
    });
    if (!res.ok) {
        const err = await res.text();
        throw new Error(err || `API error ${res.status}`);
    }
    return res.json() as Promise<T>;
}

// ── Health ────────────────────────────────────────────────────────────────────
export async function healthCheck() {
    return apiFetch<{ status: string; knowledge_base_size: number; demo_mode: boolean }>('/api/health');
}

// ── Copilot ───────────────────────────────────────────────────────────────────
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

export async function copilotChat(req: CopilotRequest): Promise<CopilotResponse> {
    return apiFetch<CopilotResponse>('/api/copilot', {
        method: 'POST',
        body: JSON.stringify(req),
    });
}

// ── Search ────────────────────────────────────────────────────────────────────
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

export async function searchKnowledgeBase(
    q: string,
    opts?: { court?: string; year_min?: number; year_max?: number; topic?: string; page?: number }
): Promise<SearchResponse> {
    const params = new URLSearchParams({ q });
    if (opts?.court) params.set('court', opts.court);
    if (opts?.year_min) params.set('year_min', String(opts.year_min));
    if (opts?.year_max) params.set('year_max', String(opts.year_max));
    if (opts?.topic) params.set('topic', opts.topic);
    if (opts?.page) params.set('page', String(opts.page));
    return apiFetch<SearchResponse>(`/api/search?${params.toString()}`);
}

// ── File Ingest ───────────────────────────────────────────────────────────────
export interface IngestResponse {
    ingested: number;
    source: string;
    message: string;
}

export async function uploadDocument(file: File): Promise<IngestResponse> {
    const formData = new FormData();
    formData.append('file', file);
    const res = await fetch(`${API_BASE}/api/ingest/upload`, {
        method: 'POST',
        body: formData,
        // No Content-Type header — browser sets multipart boundary automatically
    });
    if (!res.ok) {
        const err = await res.text();
        throw new Error(err || `Upload error ${res.status}`);
    }
    return res.json() as Promise<IngestResponse>;
}

export async function uploadAndAnalyze(caseId: string, file: File): Promise<{ session_id: string; status: string; message: string }> {
    const formData = new FormData();
    formData.append('file', file);
    const res = await fetch(`${API_BASE}/api/cases/${caseId}/upload-and-analyze`, {
        method: 'POST',
        body: formData,
    });
    if (!res.ok) {
        const err = await res.text();
        throw new Error(err || `Upload and Analyze error ${res.status}`);
    }
    return res.json();
}

export async function startResearch(caseId: string): Promise<{ session_id: string; status: string; message: string }> {
    const res = await fetch(`${API_BASE}/api/cases/${caseId}/start-research`, {
        method: 'POST',
    });
    if (!res.ok) {
        const err = await res.text();
        throw new Error(err || `Start research error ${res.status}`);
    }
    return res.json();
}

export async function fetchCaseWorkspace(caseId: string): Promise<any> {
    return apiFetch(`/api/cases/${caseId}`, {
        method: 'GET',
    }).catch(e => {
        if (e.message.includes('404')) return null;
        throw e;
    });
}

export async function fetchRecentCases(): Promise<{ cases: any[] }> {
    return apiFetch(`/api/cases`, {
        method: 'GET',
    });
}

export async function deleteCase(caseId: string): Promise<{ message: string }> {
    return apiFetch(`/api/cases/${caseId}`, {
        method: 'DELETE',
    });
}
