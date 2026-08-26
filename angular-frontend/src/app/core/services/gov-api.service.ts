import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, forkJoin, map } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface GovDashboardData {
  totalPending: number;
  complianceRate: number;
  approachingBreach: number;
  inBreach: number;
  cases: any[];
}

@Injectable({
  providedIn: 'root'
})
export class GovApiService {
  public isDemoMode$ = new BehaviorSubject<boolean>(true);

  toggleDemoMode() {
    this.isDemoMode$.next(!this.isDemoMode$.value);
  }

  private http = inject(HttpClient);
  private apiUrl = environment.apiUrl;

  getDashboard(court: string = 'delhi'): Observable<GovDashboardData> {
    return forkJoin({
      stats: this.http.get<any>(`${this.apiUrl}/api/gov/dashboard-stats?court=${court}`),
      queue: this.http.get<any>(`${this.apiUrl}/api/gov/compliance-queue?court=${court}`)
    }).pipe(
      map(res => ({
        totalPending: res.stats.total_pending || 0,
        complianceRate: res.stats.compliance_rate || 0,
        approachingBreach: res.stats.approaching || 0,
        inBreach: res.stats.in_breach || 0,
        cases: res.queue.items || []
      }))
    );
  }

  getCompliance(court: string = 'delhi'): Observable<{ cases: any[] }> {
    return this.http.get<any>(`${this.apiUrl}/api/gov/compliance-queue?court=${court}`).pipe(
      map(res => ({ cases: res.items || [] }))
    );
  }

  getAnalytics(): Observable<any> {
    return forkJoin({
      heatmap: this.http.get<any>(`${this.apiUrl}/api/gov/analytics/heatmap`),
      benchmark: this.http.get<any>(`${this.apiUrl}/api/gov/analytics/benchmark`),
      trend: this.http.get<any>(`${this.apiUrl}/api/gov/analytics/trend?period=weekly`)
    }).pipe(
      map(res => ({
        heatmap: res.heatmap.heatmap,
        benchmark: res.benchmark,
        trendData: res.trend.trend
      }))
    );
  }

  getReliability(): Observable<any> {
    return forkJoin({
      scorecard: this.http.get<any>(`${this.apiUrl}/api/gov/reliability-scorecard`),
      usage: this.http.get<any>(`${this.apiUrl}/api/gov/usage-report`)
    }).pipe(
      map(res => ({
        scorecard: [
          { id: 'verified-citation', label: 'Verified Citation Rate', value: res.scorecard.verified_citation_rate, unit: '%', iconName: 'ShieldCheck' },
          { id: 'avg-latency', label: 'Avg. Verification Latency', value: res.scorecard.avg_latency_ms, unit: 'ms', iconName: 'Clock' }
        ],
        usage: res.usage || []
      }))
    );
  }

  getAdmin(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/api/ministry/admin?demo=${this.isDemoMode$.value}`);
    // left on ministry for roster data as gov_routes.py doesn't have an exact roster route
  }

  getCaseAuditRecord(caseId: string): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/api/gov/compliance/${caseId}/audit`);
  }
}
