import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule, ShieldCheck, Check, X } from 'lucide-angular';
import { LawFirmApiService } from '../../core/services/law-firm-api.service';

@Component({
    selector: 'app-saas-admin',
    standalone: true,
    imports: [CommonModule, LucideAngularModule],
    template: `
    <div class="min-h-screen bg-[var(--background)] p-8">
      <div class="max-w-5xl mx-auto space-y-6">
        <div class="flex items-center space-x-3 mb-8">
          <div class="w-12 h-12 rounded-xl bg-[var(--primary)] text-primary-foreground flex items-center justify-center">
            <lucide-icon [img]="ShieldCheck" [size]="24"></lucide-icon>
          </div>
          <div>
            <h1 class="text-3xl font-bold text-foreground">SaaS Administration</h1>
            <p class="text-muted-foreground">Manage Law Firm portal access requests</p>
          </div>
        </div>

        <div *ngIf="isLoading" class="flex justify-center p-12">
           <div class="w-8 h-8 rounded-full border-2 border-[var(--primary)] border-t-transparent animate-spin"></div>
        </div>

        <div *ngIf="!isLoading" class="glass-card-elevated rounded-2xl overflow-hidden border border-border">
          <table class="w-full text-sm text-left">
            <thead class="text-xs text-muted-foreground bg-muted/50 border-b border-border">
              <tr>
                <th class="px-6 py-4 font-medium uppercase tracking-wider">Firm Name</th>
                <th class="px-6 py-4 font-medium uppercase tracking-wider">Admin Contact</th>
                <th class="px-6 py-4 font-medium uppercase tracking-wider">Date</th>
                <th class="px-6 py-4 font-medium uppercase tracking-wider">Status</th>
                <th class="px-6 py-4 font-medium uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-border">
              <tr *ngIf="firms.length === 0">
                <td colspan="5" class="px-6 py-8 text-center text-muted-foreground">No firm requests found.</td>
              </tr>
              <tr *ngFor="let firm of firms" class="hover:bg-muted/30 transition-colors">
                <td class="px-6 py-4">
                  <div class="font-bold text-foreground">{{ firm.firm_name }}</div>
                  <div class="text-xs text-muted-foreground">Code: {{ firm.firm_code }}</div>
                </td>
                <td class="px-6 py-4">
                  <div class="text-foreground">{{ firm.email }}</div>
                  <div class="text-xs text-muted-foreground">{{ firm.phone || 'No phone' }}</div>
                </td>
                <td class="px-6 py-4 text-muted-foreground">{{ firm.created_at | date }}</td>
                <td class="px-6 py-4">
                  <span class="px-2.5 py-1 text-xs font-semibold rounded-full border"
                    [ngClass]="{
                      'bg-yellow-500/10 text-yellow-600 border-yellow-500/20': firm.status === 'pending',
                      'bg-green-500/10 text-green-600 border-green-500/20': firm.status === 'approved',
                      'bg-red-500/10 text-red-600 border-red-500/20': firm.status === 'rejected'
                    }">
                    {{ firm.status | uppercase }}
                  </span>
                </td>
                <td class="px-6 py-4 text-right space-x-2">
                  <button *ngIf="firm.status === 'pending'" (click)="updateStatus(firm.id, 'approved')" class="inline-flex items-center px-3 py-1.5 text-xs font-medium bg-[var(--success)] text-white rounded hover:opacity-90">
                    <lucide-icon [img]="Check" [size]="14" class="mr-1"></lucide-icon> Approve
                  </button>
                  <button *ngIf="firm.status === 'pending'" (click)="updateStatus(firm.id, 'rejected')" class="inline-flex items-center px-3 py-1.5 text-xs font-medium bg-red-600 text-white rounded hover:opacity-90">
                    <lucide-icon [img]="X" [size]="14" class="mr-1"></lucide-icon> Reject
                  </button>
                  <span *ngIf="firm.status !== 'pending'" class="text-xs text-muted-foreground">Resolved</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `
})
export class SaasAdminComponent implements OnInit {
    api = inject(LawFirmApiService);
    ShieldCheck = ShieldCheck; Check = Check; X = X;

    firms: any[] = [];
    isLoading = true;

    ngOnInit() {
        this.loadFirms();
    }

    loadFirms() {
        this.api.getAllFirmRequests().subscribe({
            next: (res) => {
                this.firms = res;
                this.isLoading = false;
            },
            error: (err) => {
                console.error(err);
                this.isLoading = false;
            }
        });
    }

    updateStatus(id: string, status: string) {
        this.api.updateFirmStatus(id, status).subscribe({
            next: () => this.loadFirms(),
            error: (err) => console.error(err)
        });
    }
}
