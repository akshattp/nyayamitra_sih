import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, catchError, of, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  CopilotRequest,
  CopilotResponse,
  SearchResponse,
  IngestResponse
} from '../models/models';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private http = inject(HttpClient);
  private apiUrl = environment.apiUrl;

  healthCheck(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/api/health`);
  }

  copilotChat(req: CopilotRequest): Observable<CopilotResponse> {
    return this.http.post<CopilotResponse>(`${this.apiUrl}/api/copilot`, req);
  }

  searchKnowledgeBase(
    q: string,
    opts?: { court?: string; year_min?: number; year_max?: number; topic?: string; page?: number }
  ): Observable<SearchResponse> {
    let params = new HttpParams().set('q', q);

    if (opts) {
      if (opts.court) params = params.set('court', opts.court);
      if (opts.year_min) params = params.set('year_min', opts.year_min.toString());
      if (opts.year_max) params = params.set('year_max', opts.year_max.toString());
      if (opts.topic) params = params.set('topic', opts.topic);
      if (opts.page) params = params.set('page', opts.page.toString());
    }

    return this.http.get<SearchResponse>(`${this.apiUrl}/api/search`, { params });
  }

  // Live Indian Kanoon Knowledge Base Endpoints (Matches new backend routing)
  searchKnowledgeBaseLive(q: string, pageSize: number = 12, page: number = 1): Observable<any> {
    let params = new HttpParams()
      .set('q', q)
      .set('page_size', pageSize.toString())
      .set('page', page.toString());

    return this.http.get<any>(`${this.apiUrl}/api/knowledge-base/search`, { params });
  }

  getKnowledgeBaseEntity(entityId: string): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/api/knowledge-base/entities/${encodeURIComponent(entityId)}`);
  }

  getKnowledgeBaseEntityNetwork(entityId: string, q: string, limit: number = 18): Observable<any> {
    let params = new HttpParams()
      .set('q', q)
      .set('limit', limit.toString());

    return this.http.get<any>(`${this.apiUrl}/api/knowledge-base/entities/${encodeURIComponent(entityId)}/network`, { params });
  }

  uploadDocument(file: File): Observable<IngestResponse> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<IngestResponse>(`${this.apiUrl}/api/ingest/upload`, formData);
  }

  uploadAndAnalyze(caseId: string, file: File): Observable<any> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<any>(`${this.apiUrl}/api/cases/${caseId}/upload-and-analyze`, formData);
  }

  startResearch(caseId: string): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/api/cases/${caseId}/start-research`, {});
  }

  fetchCaseWorkspace(caseId: string): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/api/cases/${caseId}`).pipe(
      catchError(err => {
        if (err.status === 404) {
          return of(null);
        }
        return throwError(() => err);
      })
    );
  }

  fetchRecentCases(): Observable<{ cases: any[] }> {
    return this.http.get<{ cases: any[] }>(`${this.apiUrl}/api/cases`);
  }

  deleteCase(caseId: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.apiUrl}/api/cases/${caseId}`);
  }
}
