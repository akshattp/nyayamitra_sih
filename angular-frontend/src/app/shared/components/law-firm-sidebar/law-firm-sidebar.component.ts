import { Component, inject, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, RouterLink, RouterLinkActive, Router, NavigationEnd } from '@angular/router';
import { LucideAngularModule, LayoutDashboard, Database, Users, Users2, FolderOpen, Settings, LogOut, Search, Scale, ChevronLeft, ChevronRight } from 'lucide-angular';
import { AuthService } from '../../../core/auth/auth.service';
import { LawFirmApiService } from '../../../core/services/law-firm-api.service';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-law-firm-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule, LucideAngularModule],
  template: `
    <aside
      class="fixed top-0 left-0 h-screen sidebar-transition z-40 flex flex-col bg-transparent"
      [style.width]="collapsed ? '64px' : '256px'"
    >
      <!-- Logo -->
      <div class="flex items-center h-20 px-6 shrink-0 mt-2">
        <div class="flex items-center gap-3 min-w-0">
          <div class="w-10 h-10 bg-[var(--primary)] rounded-full flex items-center justify-center text-white font-bold shadow-sm"><lucide-icon [img]="Scale" [size]="20"></lucide-icon></div>
          <span *ngIf="!collapsed" class="font-bold text-xl text-foreground truncate tracking-tight">
            NyayaMitra
          </span>
        </div>
      </div>

      <!-- Nav -->
      <nav class="flex-1 overflow-y-auto scrollbar-thin py-4 px-4 space-y-1">
        <div class="mb-6">
          <p *ngIf="!collapsed" class="text-xs font-semibold text-muted-foreground/60 uppercase tracking-wider px-3 mb-3">Product</p>
          
          <a *ngIf="isFirmAdmin" routerLink="/law-firm/dashboard" [title]="collapsed ? 'Dashboard' : ''" class="flex items-center gap-3 px-3 py-3 rounded-2xl group transition-all duration-200" [ngClass]="activePath.includes('/dashboard') ? 'bg-white text-foreground shadow-[0_2px_10px_rgb(0,0,0,0.06)]' : 'text-muted-foreground hover:bg-black/5 hover:text-foreground'">
            <lucide-icon [img]="LayoutDashboard" [size]="20" class="shrink-0" [ngClass]="activePath.includes('/dashboard') ? 'text-[var(--primary)]' : ''"></lucide-icon>
            <span *ngIf="!collapsed" class="text-[15px] font-semibold flex-1 truncate">Overview</span>
          </a>
          
          <a routerLink="/law-firm/cases" [title]="collapsed ? 'Cases' : ''" class="flex items-center gap-3 px-3 py-3 rounded-2xl group transition-all duration-200" [ngClass]="activePath.includes('/cases') ? 'bg-white text-foreground shadow-[0_2px_10px_rgb(0,0,0,0.06)]' : 'text-muted-foreground hover:bg-black/5 hover:text-foreground'">
            <lucide-icon [img]="FolderOpen" [size]="20" class="shrink-0" [ngClass]="activePath.includes('/cases') ? 'text-[var(--primary)]' : ''"></lucide-icon>
            <span *ngIf="!collapsed" class="text-[15px] font-semibold flex-1 truncate">Cases</span>
            <span *ngIf="!collapsed && activePath.includes('/cases')" class="px-2 py-0.5 rounded-full bg-orange-100 text-orange-600 text-xs font-bold">3</span>
          </a>
          
          <a *ngIf="isFirmAdmin" routerLink="/law-firm/clients" [title]="collapsed ? 'Clients' : ''" class="flex items-center gap-3 px-3 py-3 rounded-2xl group transition-all duration-200" [ngClass]="activePath.includes('/clients') ? 'bg-white text-foreground shadow-[0_2px_10px_rgb(0,0,0,0.06)]' : 'text-muted-foreground hover:bg-black/5 hover:text-foreground'">
            <lucide-icon [img]="Users2" [size]="20" class="shrink-0" [ngClass]="activePath.includes('/clients') ? 'text-[var(--primary)]' : ''"></lucide-icon>
            <span *ngIf="!collapsed" class="text-[15px] font-semibold flex-1 truncate">Customers</span>
          </a>
          
          <a *ngIf="isFirmAdmin" routerLink="/law-firm/lawyers" [title]="collapsed ? 'Lawyers' : ''" class="flex items-center gap-3 px-3 py-3 rounded-2xl group transition-all duration-200" [ngClass]="activePath.includes('/lawyers') ? 'bg-white text-foreground shadow-[0_2px_10px_rgb(0,0,0,0.06)]' : 'text-muted-foreground hover:bg-black/5 hover:text-foreground'">
            <lucide-icon [img]="Users" [size]="20" class="shrink-0" [ngClass]="activePath.includes('/lawyers') ? 'text-[var(--primary)]' : ''"></lucide-icon>
            <span *ngIf="!collapsed" class="text-[15px] font-semibold flex-1 truncate">Staff</span>
          </a>
        </div>
        
        <div class="mb-6">
          <p *ngIf="!collapsed" class="text-xs font-semibold text-muted-foreground/60 uppercase tracking-wider px-3 mb-3">Library</p>
          <a routerLink="/law-firm/admin/knowledge-base" [title]="collapsed ? 'Knowledge Base' : ''" class="flex items-center gap-3 px-3 py-3 rounded-2xl group transition-all duration-200" [ngClass]="activePath.includes('knowledge-base') ? 'bg-white text-foreground shadow-[0_2px_10px_rgb(0,0,0,0.06)]' : 'text-muted-foreground hover:bg-black/5 hover:text-foreground'">
            <lucide-icon [img]="Database" [size]="20" class="shrink-0" [ngClass]="activePath.includes('knowledge-base') ? 'text-[var(--primary)]' : ''"></lucide-icon>
            <span *ngIf="!collapsed" class="text-[15px] font-semibold flex-1 truncate">Released Docs</span>
            <span *ngIf="!collapsed && activePath.includes('knowledge-base')" class="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-600 text-xs font-bold">8</span>
          </a>
        </div>

        <div class="mb-6">
          <p *ngIf="!collapsed" class="text-xs font-semibold text-muted-foreground/60 uppercase tracking-wider px-3 mb-3">System</p>
          <a routerLink="/law-firm/settings" [title]="collapsed ? 'Settings' : ''" class="flex items-center gap-3 px-3 py-3 rounded-2xl group transition-all duration-200" [ngClass]="activePath.includes('/settings') ? 'bg-white text-foreground shadow-[0_2px_10px_rgb(0,0,0,0.06)]' : 'text-muted-foreground hover:bg-black/5 hover:text-foreground'">
            <lucide-icon [img]="Settings" [size]="20" class="shrink-0" [ngClass]="activePath.includes('/settings') ? 'text-[var(--primary)]' : ''"></lucide-icon>
            <span *ngIf="!collapsed" class="text-[15px] font-semibold flex-1 truncate">Settings</span>
          </a>
        </div>
      </nav>

      <!-- User profile -->
      <div class="shrink-0 p-4 mb-4 mx-2">
        <div class="flex items-center gap-3 bg-white/50 border border-black/5 p-2 rounded-2xl shadow-sm" [class.justify-center]="collapsed">
          <div class="w-10 h-10 rounded-xl bg-[var(--primary)] flex items-center justify-center text-white text-sm font-bold shrink-0 shadow-sm">
            {{ initials() }}
          </div>
          <div *ngIf="!collapsed" class="flex-1 min-w-0">
            <p class="text-[15px] font-semibold text-foreground truncate">{{ displayName() }}</p>
            <p class="text-xs text-muted-foreground truncate">{{ roleLabel }}</p>
          </div>
          <button *ngIf="!collapsed" (click)="onSignOut()" class="text-muted-foreground hover:text-error transition-colors p-2 rounded-lg hover:bg-red-50" title="Sign out">
            <lucide-icon [img]="LogOut" [size]="18"></lucide-icon>
          </button>
        </div>
      </div>

      <!-- Collapse toggle -->
      <button
        (click)="collapsed = !collapsed"
        class="absolute -right-3 top-24 w-7 h-7 rounded-full flex items-center justify-center transition-all hover:scale-110 shadow-md border border-black/5"
        style="background: #fff; color: var(--foreground);"
        [attr.aria-label]="collapsed ? 'Expand sidebar' : 'Collapse sidebar'"
      >
        <lucide-icon *ngIf="collapsed" [img]="ChevronRight" [size]="14"></lucide-icon>
        <lucide-icon *ngIf="!collapsed" [img]="ChevronLeft" [size]="14"></lucide-icon>
      </button>
    </aside>
  `,
  styles: [`
    .sidebar-transition {
      transition: width 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    }
  `]
})
export class LawFirmSidebarComponent implements OnInit {
  auth = inject(AuthService);
  api = inject(LawFirmApiService);
  router = inject(Router);

  Scale = Scale; LayoutDashboard = LayoutDashboard; Users = Users; Users2 = Users2; FolderOpen = FolderOpen; Settings = Settings; LogOut = LogOut; Database = Database;
  ChevronLeft = ChevronLeft; ChevronRight = ChevronRight;

  collapsed = false;
  activePath = '';

  isFirmAdmin = true;
  roleLabel = 'Law Firm Portal';

  displayName = computed(() => {
    const user = this.auth.currentUser();
    return user?.displayName || user?.email?.split('@')[0] || 'Firm Professional';
  });

  initials = computed(() => {
    return this.displayName().substring(0, 2).toUpperCase();
  });

  constructor() {
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe((event: any) => {
      this.activePath = event.urlAfterRedirects;
    });
  }

  ngOnInit() {
    this.api.getUserProfile().subscribe((profile) => {
      this.isFirmAdmin = profile?.role === 'firm_admin';
      this.roleLabel = this.isFirmAdmin ? 'Firm Administrator' : 'Firm Lawyer';
    });
  }

  async onSignOut() {
    await this.auth.signOut();
    this.router.navigate(['/']);
  }
}
