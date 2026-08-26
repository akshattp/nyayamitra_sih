import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule, Plus, Search, Filter, FolderOpen, Users, Building, Activity, X, Edit, FileText, UploadCloud, CheckCircle2, ArrowRight, BookOpen } from 'lucide-angular';
import { LawFirmApiService } from '../../core/services/law-firm-api.service';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-law-firm-cases',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, LucideAngularModule],
  template: `
    <div class="px-8 py-8 h-full overflow-y-auto w-full max-w-[1400px] mx-auto space-y-6 shrink-0 relative">
      <!-- Background Effect -->
      <div class="absolute inset-0 z-0 pointer-events-none overflow-hidden">
        <div class="absolute top-[-10%] right-[-5%] w-96 h-96 bg-[var(--primary)]/10 blur-[120px] rounded-full"></div>
      </div>

      <!-- Header -->
      <div class="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <h1 class="text-3xl font-bold tracking-tight text-foreground flex items-center gap-3">
            <lucide-icon [img]="FolderOpen" [size]="28" class="text-[var(--primary)]"></lucide-icon>
            Firm Cases
          </h1>
          <p class="text-muted-foreground mt-1 text-sm">
            Manage your firm's cases, view statuses, and assign lawyers.
          </p>
        </div>
        <button *ngIf="isFirmAdmin" (click)="openCreateModal()" class="px-4 py-2 bg-[var(--primary)] hover:bg-[var(--primary)]/90 text-white font-medium rounded-lg transition-colors flex items-center gap-2">
          <lucide-icon [img]="Plus" [size]="16"></lucide-icon>
          New Case
        </button>
      </div>

      <!-- Sleek Toolbar -->
      <div class="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-8 bg-white p-1.5 rounded-2xl shadow-sm border border-black/5">
        
        <!-- Search -->
        <div class="relative flex-1 max-w-md flex items-center pl-4">
          <lucide-icon [img]="Search" [size]="18" class="text-muted-foreground/60 pointer-events-none shrink-0 flex items-center"></lucide-icon>
          <input 
            type="text" 
            [(ngModel)]="searchQuery" 
            (ngModelChange)="filterCases()"
            placeholder="Search cases by title or ID..." 
            class="w-full bg-transparent border-none focus:ring-0 pl-3 pr-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/50 font-semibold outline-none"
          />
        </div>

        <div class="w-px h-8 bg-black/5 hidden sm:block mx-2"></div>

        <!-- Filters -->
        <div class="flex items-center gap-1 overflow-x-auto scrollbar-none">
          <button 
            (click)="setStatusFilter('')" 
            [ngClass]="statusFilter === '' ? 'bg-[var(--primary)] text-white shadow-sm' : 'text-muted-foreground hover:bg-black/5 hover:text-foreground'"
            class="px-4 py-2 rounded-xl text-sm font-bold transition-all whitespace-nowrap">
            All Cases
          </button>
          <button 
            (click)="setStatusFilter('pending')" 
            [ngClass]="statusFilter === 'pending' ? 'bg-orange-500 text-white shadow-sm shadow-orange-500/20' : 'text-muted-foreground hover:bg-black/5 hover:text-foreground'"
            class="px-4 py-2 rounded-xl text-sm font-bold transition-all whitespace-nowrap">
            Pending
          </button>
          <button 
            (click)="setStatusFilter('active')" 
            [ngClass]="statusFilter === 'active' ? 'bg-emerald-500 text-white shadow-sm shadow-emerald-500/20' : 'text-muted-foreground hover:bg-black/5 hover:text-foreground'"
            class="px-4 py-2 rounded-xl text-sm font-bold transition-all whitespace-nowrap">
            Active
          </button>
          <button 
            (click)="setStatusFilter('completed')" 
            [ngClass]="statusFilter === 'completed' ? 'bg-blue-500 text-white shadow-sm shadow-blue-500/20' : 'text-muted-foreground hover:bg-black/5 hover:text-foreground'"
            class="px-4 py-2 rounded-xl text-sm font-bold transition-all whitespace-nowrap">
            Completed
          </button>
        </div>
      </div>

      <div *ngIf="isLoading" class="relative z-10 flex flex-col items-center justify-center p-16 space-y-6">
        <div class="book-loader-front">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">
            <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path>
            <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path>
            <path class="page-flip" d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path>
            <path class="page-flip delay-1" d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path>
            <path class="page-flip delay-2" d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path>
          </svg>
        </div>
        <p class="text-muted-foreground font-semibold uppercase tracking-widest text-sm">Loading Cases...</p>
      </div>

      <div *ngIf="!isLoading && filteredCases.length === 0" class="relative z-10 issue-card flex flex-col items-center justify-center py-16 shadow-sm border border-[var(--border)] text-center">
        <div class="w-16 h-16 rounded-full bg-[var(--muted)] flex items-center justify-center mx-auto mb-4 text-muted-foreground border border-[var(--border)]">
          <lucide-icon [img]="FolderOpen" [size]="24"></lucide-icon>
        </div>
        <h3 class="text-lg font-medium text-foreground mb-2">No Cases Found</h3>
        <p class="text-muted-foreground text-sm max-w-md mx-auto mb-6">There are no cases matching your filters.</p>
        <button *ngIf="isFirmAdmin" (click)="openCreateModal()" class="px-4 py-2 bg-[var(--primary)] hover:bg-[var(--primary)]/90 text-white text-sm font-medium rounded-lg transition-colors inline-block">
          Add Case
        </button>
      </div>

      <div *ngIf="!isLoading && filteredCases.length > 0" class="relative z-10 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        <div *ngFor="let c of filteredCases" class="bg-white rounded-[1.5rem] shadow-[0_4px_20px_rgb(0,0,0,0.04)] border border-black/5 flex flex-col group hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] hover:border-[var(--primary)]/30 transition-all duration-300 overflow-hidden flex flex-col relative">
          
          <div class="p-6 border-b border-black/5 flex justify-between items-start relative bg-gradient-to-b from-slate-50/50 to-white">
            <div>
              <h3 class="text-xl font-bold text-foreground line-clamp-1 group-hover:text-[var(--primary)] transition-colors">{{ c.title || 'Untitled Case' }}</h3>
            </div>
            <div class="flex gap-2 items-center shrink-0">
              <span class="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide shadow-sm" 
                    [ngClass]="{
                      'bg-orange-100 text-orange-600': c.status === 'pending',
                      'bg-emerald-100 text-emerald-600': c.status === 'active',
                      'bg-blue-100 text-blue-600': c.status === 'completed'
                    }">
                {{ c.status || 'pending' }}
              </span>
              <button *ngIf="isFirmAdmin" (click)="openEditModal(c)" class="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-[var(--primary)] hover:bg-black/5 rounded-full transition-all p-1.5" title="Edit Case">
                <lucide-icon [img]="Edit" [size]="16"></lucide-icon>
              </button>
            </div>
          </div>
          
          <div class="p-6 flex-1 flex flex-col gap-6 bg-white">
            <!-- Client Section -->
            <div class="flex items-center gap-4 text-sm group/client relative">
              <div class="w-10 h-10 rounded-2xl bg-[var(--primary)]/10 text-[var(--primary)] flex items-center justify-center shrink-0 shadow-sm border border-[var(--primary)]/10">
                <lucide-icon [img]="Building" [size]="18"></lucide-icon>
              </div>
              <div class="min-w-0 flex-1 flex flex-col justify-center">
                <p class="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mb-0.5">Client</p>
                <p class="text-[15px] font-medium text-foreground truncate">{{ getClientName(c.client_id) || 'Unassigned' }}</p>
              </div>
            </div>
            
            <!-- Lawyers Section -->
            <div class="flex items-center gap-4 text-sm group/assign relative">
              <div class="w-10 h-10 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 shadow-sm border border-blue-100">
                <lucide-icon [img]="Users" [size]="18"></lucide-icon>
              </div>
              <div class="min-w-0 flex-1 flex flex-col justify-center">
                <p class="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mb-0.5">Assigned Lawyers</p>
                <p class="text-[15px] font-medium text-foreground truncate">
                  {{ c.assigned_lawyers?.length ? c.assigned_lawyers.length + ' Lawyer(s)' : 'Not Assigned' }}
                </p>
              </div>
              <button *ngIf="isFirmAdmin" (click)="openAssignModal(c)" class="opacity-0 group-hover/assign:opacity-100 bg-white shadow-sm hover:shadow text-xs py-1.5 px-3 rounded-lg transition-all font-semibold text-[var(--primary)] border border-black/5 absolute right-0">
                Assign
              </button>
            </div>
          </div>
          
          <div class="p-5 border-t border-black/5 bg-slate-50/50 flex gap-2">
            <a [routerLink]="['/law-firm/cases/workspace', c.id]" class="flex-1 flex justify-center items-center gap-2 py-2.5 bg-white border border-black/10 hover:border-[var(--primary)]/50 hover:text-[var(--primary)] text-foreground font-semibold text-[14px] rounded-xl transition-all shadow-sm">
              Open Workspace
              <lucide-icon [img]="ArrowRight" [size]="16"></lucide-icon>
            </a>
          </div>
        </div>
      </div>

    </div>

    <!-- Create Case Modal -->
    <div *ngIf="showCreateModal" class="fixed inset-0 z-50 flex items-center justify-center bg-foreground/20 backdrop-blur-sm p-4">
      <div class="bg-white border border-[var(--border)] rounded-2xl shadow-2xl w-full max-w-md overflow-hidden flex flex-col">
        <div class="p-5 border-b border-[var(--border)] flex justify-between items-center bg-[var(--secondary)]">
          <h2 class="text-lg font-bold text-foreground">Create New Case</h2>
          <button (click)="closeModals()" class="text-muted-foreground hover:text-foreground transition-colors p-1 rounded hover:bg-black/5">
            <lucide-icon [img]="X" [size]="18"></lucide-icon>
          </button>
        </div>
        
        <div class="p-6 space-y-4">
          <div>
            <label class="block text-sm font-medium text-foreground mb-1">Case Title</label>
            <input type="text" [(ngModel)]="newCaseData.title" placeholder="e.g. Corp vs. State Restructuring" class="input-field">
          </div>
          
          <div>
            <label class="block text-sm font-medium text-foreground mb-1">Client</label>
            <select [(ngModel)]="newCaseData.client_id" class="input-field appearance-none cursor-pointer">
              <option value="" disabled selected>Select a client...</option>
              <option *ngFor="let client of clients" [value]="client.id">{{ client.name }} ({{ client.organization || 'Individual' }})</option>
            </select>
          </div>
          
          <div>
            <label class="block text-sm font-medium text-foreground mb-1">Initial Lawyer Assignment (Optional)</label>
            <select [(ngModel)]="newCaseData.lawyer_uid" class="input-field appearance-none cursor-pointer">
               <option value="" selected>Do not assign yet</option>
               <option *ngFor="let lawyer of lawyers" [value]="lawyer.uid">{{ lawyer.name }}</option>
            </select>
          </div>

          <div>
            <label class="block text-sm font-medium text-foreground mb-1">Initial Document (Optional)</label>
            <label *ngIf="!newCaseFile" class="border-2 border-dashed border-[var(--border)] hover:border-[var(--primary)] rounded-xl py-6 flex flex-col items-center justify-center text-center bg-[var(--input)] hover:bg-[var(--secondary)] transition-colors cursor-pointer group">
              <input type="file" class="hidden" accept=".pdf,.docx,.txt" (change)="onFileSelected($event)" />
              <lucide-icon [img]="UploadCloud" [size]="20" class="text-primary mb-2"></lucide-icon>
              <span class="text-xs text-muted-foreground group-hover:text-primary transition-colors">Click to upload document</span>
            </label>
            
            <div *ngIf="newCaseFile" class="flex items-center justify-between p-3 rounded-lg border border-[var(--border)] bg-[var(--muted)]">
              <div class="flex items-center gap-2 overflow-hidden">
                <lucide-icon [img]="CheckCircle2" [size]="16" class="text-success shrink-0"></lucide-icon>
                <span class="text-sm font-medium text-foreground truncate">{{ newCaseFile.name }}</span>
              </div>
              <button (click)="newCaseFile = null" class="text-xs text-red-500 hover:text-red-400 p-1 shrink-0">Remove</button>
            </div>
          </div>
        </div>
        
        <div class="p-5 border-t border-[var(--border)] bg-[var(--secondary)] flex justify-end gap-3">
          <button (click)="closeModals()" [disabled]="isSaving" class="btn-secondary">Cancel</button>
          <button (click)="submitCase()" [disabled]="isSaving || !newCaseData.title" class="px-4 py-2 bg-[var(--primary)] hover:bg-[var(--primary)]/90 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2">
            <lucide-icon *ngIf="isSaving" [img]="Activity" [size]="14" class="animate-spin"></lucide-icon>
            {{ isSaving ? 'Creating...' : 'Create Case' }}
          </button>
        </div>
      </div>
    </div>
    
    <!-- Assign Lawyer Modal -->
    <div *ngIf="showAssignModal" class="fixed inset-0 z-50 flex items-center justify-center bg-foreground/20 backdrop-blur-sm p-4">
      <div class="bg-white border border-[var(--border)] rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden flex flex-col">
        <div class="p-5 border-b border-[var(--border)] flex justify-between items-center bg-[var(--secondary)]">
          <h2 class="text-lg font-bold text-foreground">Assign Lawyer</h2>
          <button (click)="closeModals()" class="text-muted-foreground hover:text-foreground transition-colors p-1 rounded hover:bg-black/5">
            <lucide-icon [img]="X" [size]="18"></lucide-icon>
          </button>
        </div>
        
        <div class="p-6 space-y-4">
          <p class="text-sm text-foreground block mb-2">Assigning to case: <span class="font-bold text-primary">{{ targetCase?.title }}</span></p>
          <div>
            <label class="block text-sm font-medium text-foreground mb-1">Select Lawyer</label>
            <select [(ngModel)]="assignLawyerUid" class="input-field appearance-none cursor-pointer">
              <option value="" disabled selected>Select a lawyer...</option>
              <option *ngFor="let lawyer of lawyers" [value]="lawyer.uid">{{ lawyer.name }} ({{ lawyer.email }})</option>
            </select>
          </div>
        </div>
        
        <div class="p-5 border-t border-[var(--border)] bg-[var(--secondary)] flex justify-end gap-3">
          <button (click)="closeModals()" [disabled]="isSaving" class="btn-secondary">Cancel</button>
          <button (click)="submitAssignment()" [disabled]="isSaving || !assignLawyerUid" class="px-4 py-2 bg-[var(--primary)] hover:bg-[var(--primary)]/90 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50 flex items-center gap-2">
            <lucide-icon *ngIf="isSaving" [img]="Activity" [size]="14" class="animate-spin"></lucide-icon>
            {{ isSaving ? 'Assigning...' : 'Assign Lawyer' }}
          </button>
        </div>
      </div>
    </div>
  <!-- Edit Case Modal -->
    <div *ngIf="showEditModal" class="fixed inset-0 z-50 flex items-center justify-center bg-foreground/20 backdrop-blur-sm p-4">
      <div class="bg-white border border-[var(--border)] rounded-2xl shadow-2xl w-full max-w-md overflow-hidden flex flex-col">
        <div class="p-5 border-b border-[var(--border)] flex justify-between items-center bg-[var(--secondary)]">
          <h2 class="text-lg font-bold text-foreground">Edit Case</h2>
          <button (click)="closeModals()" class="text-muted-foreground hover:text-foreground transition-colors p-1 rounded hover:bg-black/5">
            <lucide-icon [img]="X" [size]="18"></lucide-icon>
          </button>
        </div>
        
        <div class="p-6 space-y-4">
          <div>
            <label class="block text-sm font-medium text-foreground mb-1">Case Title</label>
            <input type="text" [(ngModel)]="editCaseData.title" class="input-field">
          </div>
          
          <div>
            <label class="block text-sm font-medium text-foreground mb-1">Status</label>
            <select [(ngModel)]="editCaseData.status" class="input-field appearance-none cursor-pointer">
              <option value="pending">Pending</option>
              <option value="active">Active</option>
              <option value="completed">Completed</option>
            </select>
          </div>
        </div>
        
        <div class="p-5 border-t border-[var(--border)] bg-[var(--secondary)] flex justify-end gap-3">
          <button (click)="closeModals()" [disabled]="isSaving" class="btn-secondary">Cancel</button>
          <button (click)="submitEditCase()" [disabled]="isSaving || !editCaseData.title" class="px-4 py-2 bg-[var(--primary)] hover:bg-[var(--primary)]/90 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2">
            <lucide-icon *ngIf="isSaving" [img]="Activity" [size]="14" class="animate-spin"></lucide-icon>
            {{ isSaving ? 'Saving...' : 'Save Changes' }}
          </button>
        </div>
      </div>
    </div>
  `
})
export class CasesPageComponent implements OnInit {
  api = inject(LawFirmApiService);
  mainApi = inject(ApiService);
  auth = inject(AuthService);
  router = inject(Router);

  Plus = Plus; Search = Search; Filter = Filter; FolderOpen = FolderOpen; Users = Users; Building = Building; Activity = Activity; X = X; Edit = Edit; FileText = FileText; UploadCloud = UploadCloud; CheckCircle2 = CheckCircle2; ArrowRight = ArrowRight; BookOpen = BookOpen;

  firmId = '';
  isFirmAdmin = false;
  isLoading = true;
  isSaving = false;

  cases: any[] = [];
  filteredCases: any[] = [];
  clients: any[] = [];
  lawyers: any[] = [];

  searchQuery = '';
  statusFilter = '';

  showCreateModal = false;
  showAssignModal = false;
  showEditModal = false;
  targetCase: any = null;
  assignLawyerUid = '';

  newCaseData = {
    title: '',
    client_id: '',
    lawyer_uid: ''
  };

  newCaseFile: File | null = null;

  editCaseData = {
    id: '',
    title: '',
    status: ''
  };

  ngOnInit() {
    this.api.getUserProfile().subscribe({
      next: (profile) => {
        this.firmId = profile.firm_id;
        this.isFirmAdmin = profile.role === 'firm_admin';
        if (this.firmId) {
          this.loadData();
        }
      },
      error: () => this.isLoading = false
    });
  }

  loadData() {
    this.isLoading = true;

    // Fetch cases
    this.api.getCases(this.firmId, this.statusFilter).subscribe({
      next: (res) => {
        this.cases = res;
        this.filterCases();
        this.isLoading = false;
      },
      error: () => this.isLoading = false
    });

    // Fire and forget lookups
    if (this.clients.length === 0) {
      this.api.getClients(this.firmId).subscribe(res => this.clients = res);
    }
    if (this.lawyers.length === 0) {
      this.api.getLawyers(this.firmId).subscribe(res => this.lawyers = res);
    }
  }

  setStatusFilter(status: string) {
    this.statusFilter = status;
    this.loadData();
  }

  filterCases() {
    if (!this.searchQuery) {
      this.filteredCases = this.cases;
      return;
    }
    const q = this.searchQuery.toLowerCase();
    this.filteredCases = this.cases.filter(c =>
      (c.title || '').toLowerCase().includes(q) ||
      (c.id || '').toLowerCase().includes(q)
    );
  }

  getClientName(clientId: string): string {
    if (!clientId) return '';
    const client = this.clients.find(c => c.id === clientId);
    return client ? (client.organization || client.name) : clientId;
  }

  openCreateModal() {
    this.newCaseData = { title: '', client_id: '', lawyer_uid: '' };
    this.newCaseFile = null;
    this.showCreateModal = true;
  }

  openAssignModal(caseData: any) {
    this.targetCase = caseData;
    this.assignLawyerUid = '';
    this.showAssignModal = true;
  }

  openEditModal(caseData: any) {
    this.editCaseData = {
      id: caseData.id,
      title: caseData.title || '',
      status: caseData.status || 'pending'
    };
    this.showEditModal = true;
  }

  closeModals() {
    this.showCreateModal = false;
    this.showAssignModal = false;
    this.showEditModal = false;
    this.newCaseFile = null;
  }

  onFileSelected(event: any) {
    if (event.target.files && event.target.files.length > 0) {
      this.newCaseFile = event.target.files[0];
    }
  }

  submitCase() {
    if (!this.newCaseData.title) return;
    this.isSaving = true;

    this.api.createCase(this.firmId, this.newCaseData).subscribe({
      next: (res) => {
        const caseId = res.id;

        // If there's a file, we run it through the OCR extraction pipeline
        if (this.newCaseFile) {
          this.mainApi.uploadAndAnalyze(caseId, this.newCaseFile).subscribe({
            next: () => {
              this.isSaving = false;
              this.closeModals();
              this.router.navigate(['/law-firm/cases/workspace', caseId]);
            },
            error: (err) => {
              console.error('File extraction failed:', err);
              this.isSaving = false;
              this.closeModals();
              // Still navigate since the case was created, but alert the user
              alert('Case created, but initial file extraction failed.');
              this.router.navigate(['/law-firm/cases/workspace', caseId]);
            }
          });
        } else {
          this.isSaving = false;
          this.closeModals();
          this.router.navigate(['/law-firm/cases/workspace', caseId]);
        }
      },
      error: (err) => {
        console.error('Failed to create case:', err);
        this.isSaving = false;
      }
    });
  }

  submitEditCase() {
    if (!this.editCaseData.title) return;
    this.isSaving = true;
    this.api.updateCase(this.firmId, this.editCaseData.id, {
      title: this.editCaseData.title,
      status: this.editCaseData.status
    }).subscribe({
      next: () => {
        this.isSaving = false;
        this.closeModals();
        this.loadData();
      },
      error: (e) => {
        this.isSaving = false;
        alert('Failed to update case: ' + e.message);
      }
    });
  }

  submitAssignment() {
    if (!this.targetCase || !this.assignLawyerUid) return;

    this.isSaving = true;
    this.api.assignLawyer(this.firmId, this.targetCase.id, this.assignLawyerUid).subscribe({
      next: () => {
        this.isSaving = false;
        this.closeModals();
        this.loadData();
      },
      error: (e) => {
        this.isSaving = false;
        alert('Failed to assign lawyer: ' + e.message);
      }
    });
  }
}
