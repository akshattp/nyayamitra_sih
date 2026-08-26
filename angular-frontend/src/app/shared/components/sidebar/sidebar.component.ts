import { Component, Input, Output, EventEmitter, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router, NavigationEnd } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import { LucideAngularModule, LayoutDashboard, FolderOpen, Search, Settings, Shield, Database, BarChart3, ChevronLeft, ChevronRight, LogOut, Plus } from 'lucide-angular';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule, LucideAngularModule],
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.css']
})
export class SidebarComponent {
  @Input() collapsed = false;
  @Output() toggleCollapse = new EventEmitter<void>();

  auth = inject(AuthService);
  router = inject(Router);

  // Expose icons for template
  icons = {
    Shield, ChevronLeft, ChevronRight, LogOut
  };

  navGroups = [
    {
      label: 'Workspace',
      items: [
        { label: 'Dashboard', href: '/workspace/dashboard', icon: LayoutDashboard, badge: null },
        { label: 'Cases', href: '/workspace/cases', icon: FolderOpen, badge: '3' },
        { label: 'New Case', href: '/workspace/cases/new', icon: Plus, badge: null },
        { label: 'Search', href: '/workspace/search', icon: Search, badge: null },
      ],
    },
    {
      label: 'Admin',
      items: [
        { label: 'Knowledge Base', href: '/workspace/admin/knowledge-base', icon: Database, badge: null },
        { label: 'Analytics', href: '/workspace/admin/evaluation', icon: BarChart3, badge: null },
      ],
    },
    {
      label: 'Account',
      items: [
        { label: 'Settings', href: '/workspace/settings', icon: Settings, badge: null },
      ],
    },
  ];

  activePath = '';

  displayName = computed(() => {
    const user = this.auth.currentUser();
    return user?.displayName || user?.email?.split('@')[0] || 'Advocate';
  });

  role = computed(() => {
    const user = this.auth.currentUser();
    return user?.email || 'Logged In';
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

  async handleLogout() {
    await this.auth.signOut();
    this.router.navigate(['/login']);
  }
}
