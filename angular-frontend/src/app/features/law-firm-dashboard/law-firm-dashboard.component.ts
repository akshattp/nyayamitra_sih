import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule, Users, FolderOpen, Folder, AlertCircle, Clock, Building2, Building, Monitor, Activity } from 'lucide-angular';
import { LawFirmApiService } from '../../core/services/law-firm-api.service';
import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-law-firm-dashboard',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  template: `
    <div class="px-8 py-8 h-full overflow-y-auto w-full max-w-[1400px] mx-auto space-y-6 shrink-0 relative">
      <!-- Background Effect -->
      <div class="absolute inset-0 z-0 pointer-events-none overflow-hidden">
        <div class="absolute top-[-10%] right-[-5%] w-96 h-96 bg-[var(--primary)]/10 blur-[120px] rounded-full"></div>
        <div class="absolute bottom-[-10%] left-[-5%] w-96 h-96 bg-blue-500/10 blur-[120px] rounded-full"></div>
      </div>

      <!-- Header -->
      <div class="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <h1 class="text-3xl font-bold tracking-tight text-foreground">
            Firm Dashboard
          </h1>
          <p class="text-muted-foreground mt-1 text-sm flex items-center gap-2">
            Welcome back, <span class="font-medium text-foreground">{{ userName }}</span>. Here's your workspace overview.
          </p>
        </div>
      </div>

      <div *ngIf="isLoading" class="relative z-10 flex flex-col items-center justify-center p-16 space-y-4">
        <div class="w-8 h-8 rounded-full border-2 border-[var(--primary)] border-t-transparent animate-spin"></div>
        <p class="text-muted-foreground">Loading workspace data...</p>
      </div>

      <div *ngIf="!isLoading && data" class="relative z-10 space-y-6">
        <!-- Stats Grid -->
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <!-- Total Cases -->
          <div class="bg-white border border-[var(--border)] rounded-2xl p-5 shadow-[0_4px_24px_-8px_rgba(0,0,0,0.05)] transition-all flex flex-col justify-between min-h-[120px]">
            <div class="flex items-center justify-between pointer-events-none">
              <p class="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Total Cases</p>
              <div class="p-2 bg-[var(--primary)]/10 rounded-lg text-[var(--primary)]">
                <lucide-icon [img]="FolderOpen" [size]="16"></lucide-icon>
              </div>
            </div>
            <p class="text-4xl font-bold text-foreground mt-2 pointer-events-none">{{ data.overview.total_cases }}</p>
          </div>

          <!-- Active Cases -->
          <div class="bg-white border border-[var(--border)] rounded-2xl p-5 shadow-[0_4px_24px_-8px_rgba(0,0,0,0.05)] transition-all flex flex-col justify-between min-h-[120px]">
            <div class="flex items-center justify-between pointer-events-none">
              <p class="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Active Cases</p>
              <div class="p-2 bg-emerald-500/10 rounded-lg text-emerald-500">
                <lucide-icon [img]="FolderOpen" [size]="16"></lucide-icon>
              </div>
            </div>
            <p class="text-4xl font-bold text-foreground mt-2 pointer-events-none">{{ data.overview.active_cases }}</p>
          </div>

          <!-- Lawyers -->
          <div class="bg-white border border-[var(--border)] rounded-2xl p-5 shadow-[0_4px_24px_-8px_rgba(0,0,0,0.05)] transition-all flex flex-col justify-between min-h-[120px]">
            <div class="flex items-center justify-between pointer-events-none">
              <p class="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Total Lawyers</p>
              <div class="p-2 bg-blue-500/10 rounded-lg text-blue-500">
                <lucide-icon [img]="Users" [size]="16"></lucide-icon>
              </div>
            </div>
            <p class="text-4xl font-bold text-foreground mt-2 pointer-events-none">{{ data.overview.total_lawyers }}</p>
          </div>

          <!-- Clients -->
          <div class="bg-white border border-[var(--border)] rounded-2xl p-5 shadow-[0_4px_24px_-8px_rgba(0,0,0,0.05)] transition-all flex flex-col justify-between min-h-[120px]">
            <div class="flex items-center justify-between pointer-events-none">
              <p class="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Total Clients</p>
              <div class="p-2 bg-orange-500/10 rounded-lg text-orange-500">
                <lucide-icon [img]="Building2" [size]="16"></lucide-icon>
              </div>
            </div>
            <p class="text-4xl font-bold text-foreground mt-2 pointer-events-none">{{ data.overview.total_clients }}</p>
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <!-- Recent Activity -->
          <div class="bg-white border border-[var(--border)] rounded-2xl p-6 shadow-[0_4px_24px_-8px_rgba(0,0,0,0.05)] h-[400px] flex flex-col">
            <h2 class="text-lg font-semibold text-foreground mb-4">Recent Activity</h2>
            <div class="flex-1 overflow-y-auto space-y-4 pr-2 scrollbar-thin">
              <p *ngIf="data.recent_activity.length === 0" class="text-sm text-muted-foreground text-center mt-10">No recent activity.</p>
              <div *ngFor="let act of data.recent_activity" class="flex gap-4 group">
                <div class="mt-1">
                  <div class="w-2 h-2 rounded-full bg-[var(--primary)] group-hover:scale-125 transition-transform"></div>
                </div>
                <div class="flex-1 space-y-1">
                  <p class="text-sm font-medium text-foreground">{{ act.action }}</p>
                  <p class="text-xs text-muted-foreground">{{ act.description }}</p>
                  <p class="text-2xs text-muted-foreground/60">{{ act.timestamp | date:'medium' }} by {{ act.user_name }}</p>
                </div>
              </div>
            </div>
          </div>

          <!-- Lawyer Workload -->
          <div class="bg-white border border-[var(--border)] rounded-2xl p-6 shadow-[0_4px_24px_-8px_rgba(0,0,0,0.05)] h-[400px] flex flex-col">
            <h2 class="text-lg font-semibold text-foreground mb-4">Lawyer Workload</h2>
            <div class="flex-1 overflow-y-auto pr-2 scrollbar-thin">
              <p *ngIf="data.lawyer_workload.length === 0" class="text-sm text-muted-foreground text-center mt-10">No workload data.</p>
              <table *ngIf="data.lawyer_workload.length > 0" class="w-full text-sm">
                <thead>
                  <tr class="border-b border-border/50">
                    <th class="text-left py-3 font-medium text-muted-foreground">Lawyer Name</th>
                    <th class="text-right py-3 font-medium text-muted-foreground">Active Cases</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-[var(--border)]">
                  <tr *ngFor="let lw of data.lawyer_workload" class="hover:bg-[var(--secondary)]/50 transition-colors">
                    <td class="py-3 flex items-center gap-3">
                      <div class="w-6 h-6 rounded-full bg-primary/20 text-primary flex items-center justify-center text-2xs font-bold">{{ lw.name.substring(0, 2).toUpperCase() }}</div>
                      <span class="text-foreground">{{ lw.name }}</span>
                    </td>
                    <td class="py-3 text-right">
                      <span class="px-2.5 py-1 rounded bg-[var(--primary)]/10 text-[var(--primary)] font-medium text-xs">{{ lw.assigned_cases }}</span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class LawFirmDashboardComponent implements OnInit {
  api = inject(LawFirmApiService);
  auth = inject(AuthService);
  Users = Users; FolderOpen = FolderOpen; AlertCircle = AlertCircle; Clock = Clock; Building2 = Building2; Folder = Folder; Building = Building; Monitor = Monitor; Activity = Activity;
  isLoading = true;
  data: any = null;
  userName = '';
  firmId = '';

  ngOnInit() {
    this.userName = this.auth.currentUser()?.displayName || 'User';
    this.api.getUserProfile().subscribe({
      next: (profile) => {
        this.firmId = profile.firm_id;
        if (this.firmId) this.loadDashboard();
      },
      error: () => this.isLoading = false
    });
  }

  loadDashboard() {
    this.api.getDashboard(this.firmId).subscribe({
      next: (res) => {
        this.data = res;
        this.isLoading = false;
      },
      error: () => this.isLoading = false
    });
  }
}
