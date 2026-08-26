import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, from, switchMap } from 'rxjs';
import { AuthService } from '../auth/auth.service';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class LawFirmApiService {
    private http = inject(HttpClient);
    private auth = inject(AuthService);
    private apiUrl = environment.apiUrl || 'http://localhost:8000';

    private getAuthHeaders(): Observable<HttpHeaders> {
        return from(this.auth.getToken()).pipe(
            switchMap(token => {
                const headers = new HttpHeaders({
                    'Content-Type': 'application/json',
                    ...(token ? { 'Authorization': `Bearer ${token}` } : {})
                });
                return [headers];
            })
        );
    }

    private authGet<T>(url: string): Observable<T> {
        return this.getAuthHeaders().pipe(
            switchMap(headers => this.http.get<T>(url, { headers }))
        );
    }

    private authPost<T>(url: string, body: any): Observable<T> {
        return this.getAuthHeaders().pipe(
            switchMap(headers => this.http.post<T>(url, body, { headers }))
        );
    }

    private authPatch<T>(url: string, body: any): Observable<T> {
        return this.getAuthHeaders().pipe(
            switchMap(headers => this.http.patch<T>(url, body, { headers }))
        );
    }

    // ── Public (no auth) ──
    registerFirm(data: any): Observable<any> {
        return this.http.post(`${this.apiUrl}/api/law-firm/register`, data);
    }

    registerLawyer(data: any): Observable<any> {
        return this.http.post(`${this.apiUrl}/api/law-firm/lawyer/register`, data);
    }

    validateFirmCode(code: string): Observable<any> {
        return this.http.get(`${this.apiUrl}/api/law-firm/validate-code/${code}`);
    }

    getUserProfile(): Observable<any> {
        return this.authGet(`${this.apiUrl}/api/law-firm/user-profile`);
    }

    // ── Dashboard ──
    getDashboard(firmId: string): Observable<any> {
        return this.authGet(`${this.apiUrl}/api/law-firm/${firmId}/dashboard`);
    }

    // ── Lawyers ──
    getLawyers(firmId: string): Observable<any[]> {
        return this.authGet(`${this.apiUrl}/api/law-firm/${firmId}/lawyers`);
    }

    updateLawyerStatus(firmId: string, uid: string, status: string): Observable<any> {
        return this.authPatch(`${this.apiUrl}/api/law-firm/${firmId}/lawyers/${uid}?status=${status}`, {});
    }

    // ── Clients ──
    getClients(firmId: string): Observable<any[]> {
        return this.authGet(`${this.apiUrl}/api/law-firm/${firmId}/clients`);
    }

    createClient(firmId: string, data: any): Observable<any> {
        return this.authPost(`${this.apiUrl}/api/law-firm/${firmId}/clients`, data);
    }

    getClient(firmId: string, clientId: string): Observable<any> {
        return this.authGet(`${this.apiUrl}/api/law-firm/${firmId}/clients/${clientId}`);
    }

    updateClient(firmId: string, clientId: string, data: any): Observable<any> {
        return this.authPatch(`${this.apiUrl}/api/law-firm/${firmId}/clients/${clientId}`, data);
    }

    // ── Cases ──
    getCases(firmId: string, statusFilter?: string): Observable<any[]> {
        let url = `${this.apiUrl}/api/law-firm/${firmId}/cases`;
        if (statusFilter) url += `?status=${statusFilter}`;
        return this.authGet(url);
    }

    createCase(firmId: string, data: any): Observable<any> {
        return this.authPost(`${this.apiUrl}/api/law-firm/${firmId}/cases`, data);
    }

    getCase(firmId: string, caseId: string): Observable<any> {
        return this.authGet(`${this.apiUrl}/api/law-firm/${firmId}/cases/${caseId}`);
    }

    updateCase(firmId: string, caseId: string, data: any): Observable<any> {
        return this.authPatch(`${this.apiUrl}/api/law-firm/${firmId}/cases/${caseId}`, data);
    }

    assignLawyer(firmId: string, caseId: string, lawyerUid: string): Observable<any> {
        return this.authPost(`${this.apiUrl}/api/law-firm/${firmId}/cases/${caseId}/assign`, { lawyer_uid: lawyerUid });
    }

    addCaseActivity(firmId: string, caseId: string, data: any): Observable<any> {
        return this.authPost(`${this.apiUrl}/api/law-firm/${firmId}/cases/${caseId}/activity`, data);
    }

    // ── Firm Profile ──
    getFirmProfile(firmId: string): Observable<any> {
        return this.authGet(`${this.apiUrl}/api/law-firm/${firmId}/profile`);
    }

    updateFirmProfile(firmId: string, data: any): Observable<any> {
        return this.authPatch(`${this.apiUrl}/api/law-firm/${firmId}/profile`, data);
    }

    // ── SaaS Admin ──
    getAllFirmRequests(): Observable<any[]> {
        return this.authGet(`${this.apiUrl}/api/saas-admin/firms`);
    }

    updateFirmStatus(firmId: string, status: string): Observable<any> {
        return this.authPatch(`${this.apiUrl}/api/saas-admin/firms/${firmId}/status`, { status });
    }

    setupSaasAdmin(): Observable<any> {
        return this.authPost(`${this.apiUrl}/api/saas-admin/setup`, {});
    }
}
