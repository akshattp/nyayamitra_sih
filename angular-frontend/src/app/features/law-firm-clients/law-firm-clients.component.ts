import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule, Search, Plus, Building2, User, Phone, Mail, Activity, X, Edit } from 'lucide-angular';
import { LawFirmApiService } from '../../core/services/law-firm-api.service';

@Component({
  selector: 'app-clients-page',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule],
  template: `
    <div class="px-8 py-8 h-full overflow-y-auto w-full max-w-[1400px] mx-auto space-y-6 shrink-0 relative">
      <!-- Header -->
      <div class="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <h1 class="text-3xl font-bold tracking-tight text-foreground flex items-center gap-3">
            <lucide-icon [img]="Building2" [size]="28" class="text-[var(--primary)]"></lucide-icon>
            Firm Clients
          </h1>
          <p class="text-muted-foreground mt-1 text-sm">
            Manage your firm's clients and their contact information.
          </p>
        </div>
        <button *ngIf="isFirmAdmin" (click)="showCreateModal = true" class="px-4 py-2 bg-[var(--primary)] hover:bg-[var(--primary)]/90 text-white font-medium rounded-lg transition-colors flex items-center gap-2">
          <lucide-icon [img]="Plus" [size]="16"></lucide-icon>
          New Client
        </button>
      </div>

      <!-- Toolbar -->
      <div class="relative z-10 flex items-center gap-3 mb-6">
        <div class="relative flex-1 max-w-md">
          <lucide-icon [img]="Search" [size]="16" class="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"></lucide-icon>
          <input 
            type="text" 
            [(ngModel)]="searchQuery" 
            placeholder="Search clients by name, email or company..." 
            class="input-field pl-10"
          />
        </div>
      </div>

      <!-- Clients Loading -->
      <div *ngIf="isLoading" class="relative z-10 flex flex-col items-center justify-center p-16 space-y-4">
        <div class="animate-spin text-[var(--primary)]"><lucide-icon [img]="Activity" [size]="32"></lucide-icon></div>
        <p class="text-muted-foreground">Loading clients...</p>
      </div>

      <!-- Empty State -->
      <div *ngIf="!isLoading && filteredClients.length === 0" class="relative z-10 issue-card flex flex-col items-center justify-center py-16 shadow-sm border border-[var(--border)] text-center">
        <div class="w-16 h-16 rounded-full bg-[var(--muted)] flex items-center justify-center mx-auto mb-4 text-muted-foreground border border-[var(--border)]">
          <lucide-icon [img]="Building2" [size]="24"></lucide-icon>
        </div>
        <h3 class="text-lg font-medium text-foreground mb-2">No Clients Found</h3>
        <p class="text-muted-foreground text-sm max-w-md mx-auto mb-6">There are no clients matching your search.</p>
        <button *ngIf="isFirmAdmin" (click)="showCreateModal = true" class="px-4 py-2 bg-[var(--primary)] hover:bg-[var(--primary)]/90 text-white text-sm font-medium rounded-lg transition-colors inline-block">
          Add Client
        </button>
      </div>

      <!-- Clients List (Table) -->
      <div *ngIf="!isLoading && filteredClients.length > 0" class="relative z-10 bg-white border border-[var(--border)] rounded-xl shadow-sm overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse">
            <thead>
              <tr class="bg-[var(--secondary)] border-b border-[var(--border)]">
                <th class="px-6 py-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Client / Company</th>
                <th class="px-6 py-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Contact Details</th>
                <th class="px-6 py-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Address</th>
                <th class="px-6 py-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[var(--border)]">
              <tr *ngFor="let client of filteredClients" class="hover:bg-[var(--secondary)]/50 transition-colors">
                <td class="px-6 py-4">
                  <div class="flex items-center gap-3">
                    <div class="w-10 h-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-sm">
                      {{ client.name.substring(0,2).toUpperCase() }}
                    </div>
                    <div>
                      <p class="font-bold text-foreground text-sm">{{ client.name }}</p>
                      <p class="text-xs text-muted-foreground mt-0.5">{{ client.company || 'Individual' }}</p>
                    </div>
                  </div>
                </td>
                <td class="px-6 py-4">
                  <div class="flex flex-col gap-1.5 text-sm text-foreground">
                    <div class="flex items-center gap-2" *ngIf="client.email">
                       <lucide-icon [img]="Mail" [size]="14" class="text-muted-foreground"></lucide-icon>
                       {{ client.email }}
                    </div>
                    <div class="flex items-center gap-2" *ngIf="client.phone">
                       <lucide-icon [img]="Phone" [size]="14" class="text-muted-foreground"></lucide-icon>
                       {{ client.phone }}
                    </div>
                    <div class="text-muted-foreground text-xs italic" *ngIf="!client.phone && !client.email">No contact info</div>
                  </div>
                </td>
                <td class="px-6 py-4 text-sm text-muted-foreground truncate max-w-[200px]" [title]="client.address">
                  {{ client.address || 'N/A' }}
                </td>
                <td class="px-6 py-4 text-right">
                  <button *ngIf="isFirmAdmin" (click)="openEditModal(client)" class="text-[var(--primary)] hover:bg-[var(--primary)]/10 p-2 rounded-lg transition-colors" title="Edit Client">
                    <lucide-icon [img]="Edit" [size]="16"></lucide-icon>
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Create Client Modal -->
    <div *ngIf="showCreateModal" class="fixed inset-0 z-50 flex items-center justify-center bg-foreground/20 backdrop-blur-sm p-4">
      <div class="bg-white border border-[var(--border)] rounded-2xl shadow-2xl w-full max-w-md overflow-hidden flex flex-col">
        <div class="p-5 border-b border-[var(--border)] flex justify-between items-center bg-[var(--secondary)]">
          <h2 class="text-lg font-bold text-foreground">Add New Client</h2>
          <button (click)="showCreateModal = false" class="text-muted-foreground hover:text-foreground transition-colors p-1 rounded hover:bg-black/5">
            <lucide-icon [img]="X" [size]="18"></lucide-icon>
          </button>
        </div>
        
        <div class="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
          <div>
            <label class="block text-sm font-medium text-foreground mb-1">Full Name *</label>
            <input type="text" [(ngModel)]="newClientData.name" placeholder="E.g. Vikram Sharma" class="input-field">
          </div>
          
          <div>
            <label class="block text-sm font-medium text-foreground mb-1">Company / Organization (Optional)</label>
            <input type="text" [(ngModel)]="newClientData.company" placeholder="E.g. Nexus Corp Ltd" class="input-field">
          </div>
          
          <div>
            <label class="block text-sm font-medium text-foreground mb-1">Email Address</label>
            <input type="email" [(ngModel)]="newClientData.email" placeholder="E.g. vikram@example.com" class="input-field">
          </div>
          
          <div>
            <label class="block text-sm font-medium text-foreground mb-1">Phone Number</label>
            <input type="text" [(ngModel)]="newClientData.phone" placeholder="+91 99999 99999" class="input-field">
          </div>
          
          <div>
            <label class="block text-sm font-medium text-foreground mb-1">Address</label>
            <textarea [(ngModel)]="newClientData.address" placeholder="Client physical address" class="input-field min-h-[80px] resize-y"></textarea>
          </div>
        </div>
        
        <div class="p-5 border-t border-[var(--border)] bg-[var(--secondary)] flex justify-end gap-3">
          <button (click)="showCreateModal = false" [disabled]="isSaving" class="btn-secondary">Cancel</button>
          <button (click)="submitClient()" [disabled]="isSaving || !newClientData.name" class="px-4 py-2 bg-[var(--primary)] hover:bg-[var(--primary)]/90 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2">
            <lucide-icon *ngIf="isSaving" [img]="Activity" [size]="14" class="animate-spin"></lucide-icon>
            {{ isSaving ? 'Saving...' : 'Add Client' }}
          </button>
        </div>
      </div>
    </div>
    
    <!-- Edit Client Modal -->
    <div *ngIf="showEditModal" class="fixed inset-0 z-50 flex items-center justify-center bg-foreground/20 backdrop-blur-sm p-4">
      <div class="bg-white border border-[var(--border)] rounded-2xl shadow-2xl w-full max-w-md overflow-hidden flex flex-col">
        <div class="p-5 border-b border-[var(--border)] flex justify-between items-center bg-[var(--secondary)]">
          <h2 class="text-lg font-bold text-foreground">Edit Client</h2>
          <button (click)="showEditModal = false" class="text-muted-foreground hover:text-foreground transition-colors p-1 rounded hover:bg-black/5">
            <lucide-icon [img]="X" [size]="18"></lucide-icon>
          </button>
        </div>
        
        <div class="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
          <div>
            <label class="block text-sm font-medium text-foreground mb-1">Full Name *</label>
            <input type="text" [(ngModel)]="editClientData.name" placeholder="E.g. Vikram Sharma" class="input-field">
          </div>
          
          <div>
            <label class="block text-sm font-medium text-foreground mb-1">Company / Organization (Optional)</label>
            <input type="text" [(ngModel)]="editClientData.company" placeholder="E.g. Nexus Corp Ltd" class="input-field">
          </div>
          
          <div>
            <label class="block text-sm font-medium text-foreground mb-1">Email Address</label>
            <input type="email" [(ngModel)]="editClientData.email" placeholder="E.g. vikram@example.com" class="input-field">
          </div>
          
          <div>
            <label class="block text-sm font-medium text-foreground mb-1">Phone Number</label>
            <input type="text" [(ngModel)]="editClientData.phone" placeholder="+91 99999 99999" class="input-field">
          </div>
          
          <div>
            <label class="block text-sm font-medium text-foreground mb-1">Address</label>
            <textarea [(ngModel)]="editClientData.address" placeholder="Client physical address" class="input-field min-h-[80px] resize-y"></textarea>
          </div>
        </div>
        
        <div class="p-5 border-t border-[var(--border)] bg-[var(--secondary)] flex justify-end gap-3">
          <button (click)="showEditModal = false" [disabled]="isSaving" class="btn-secondary">Cancel</button>
          <button (click)="submitEditClient()" [disabled]="isSaving || !editClientData.name" class="px-4 py-2 bg-[var(--primary)] hover:bg-[var(--primary)]/90 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2">
            <lucide-icon *ngIf="isSaving" [img]="Activity" [size]="14" class="animate-spin"></lucide-icon>
            {{ isSaving ? 'Saving...' : 'Save Changes' }}
          </button>
        </div>
      </div>
    </div>
  `
})
export class ClientsPageComponent implements OnInit {
  api = inject(LawFirmApiService);

  Building2 = Building2; Search = Search; Plus = Plus; Activity = Activity; X = X; Edit = Edit;
  User = User; Phone = Phone; Mail = Mail;

  firmId = '';
  isFirmAdmin = false;
  isLoading = true;
  isSaving = false;

  clients: any[] = [];
  searchQuery = '';
  showCreateModal = false;
  showEditModal = false;

  newClientData = {
    name: '',
    email: '',
    phone: '',
    company: '',
    address: ''
  };

  editClientData = {
    id: '',
    name: '',
    email: '',
    phone: '',
    company: '',
    address: ''
  };

  get filteredClients() {
    if (!this.searchQuery) return this.clients;
    const sq = this.searchQuery.toLowerCase();
    return this.clients.filter(c =>
      c.name?.toLowerCase().includes(sq) ||
      c.email?.toLowerCase().includes(sq) ||
      c.company?.toLowerCase().includes(sq)
    );
  }

  ngOnInit() {
    this.api.getUserProfile().subscribe({
      next: (profile) => {
        this.firmId = profile.firm_id;
        this.isFirmAdmin = profile.role === 'firm_admin';
        if (this.firmId) {
          this.loadClients();
        }
      },
      error: () => this.isLoading = false
    });
  }

  loadClients() {
    this.isLoading = true;
    this.api.getClients(this.firmId).subscribe({
      next: (res) => {
        this.clients = res;
        this.isLoading = false;
      },
      error: () => this.isLoading = false
    });
  }

  submitClient() {
    if (!this.newClientData.name) return;
    this.isSaving = true;

    this.api.createClient(this.firmId, this.newClientData).subscribe({
      next: () => {
        this.newClientData = { name: '', email: '', phone: '', company: '', address: '' };
        this.showCreateModal = false;
        this.loadClients();
        this.isSaving = false;
      },
      error: (err) => {
        console.error('Error creating client:', err);
        this.isSaving = false;
        alert('Failed to create client. Please try again.');
      }
    });
  }

  openEditModal(client: any) {
    this.editClientData = {
      id: client.id,
      name: client.name || '',
      email: client.email || '',
      phone: client.phone || '',
      company: client.company || '',
      address: client.address || ''
    };
    this.showEditModal = true;
  }

  submitEditClient() {
    if (!this.editClientData.name) return;
    this.isSaving = true;

    this.api.updateClient(this.firmId, this.editClientData.id, {
      name: this.editClientData.name,
      email: this.editClientData.email,
      phone: this.editClientData.phone,
      company: this.editClientData.company,
      address: this.editClientData.address
    }).subscribe({
      next: () => {
        this.showEditModal = false;
        this.loadClients();
        this.isSaving = false;
      },
      error: (err) => {
        console.error('Error updating client:', err);
        this.isSaving = false;
        alert('Failed to update client.');
      }
    });
  }
}
