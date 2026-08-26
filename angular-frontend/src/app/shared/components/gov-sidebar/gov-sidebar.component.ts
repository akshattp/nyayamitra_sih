import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router, NavigationEnd } from '@angular/router';
import { LucideAngularModule, LayoutDashboard, AlertTriangle, BarChart2, ShieldCheck, Landmark, Settings, LogOut, Shield, ChevronLeft, ChevronRight, FileText } from 'lucide-angular';
import { filter } from 'rxjs/operators';
import { GovApiService } from '../../../core/services/gov-api.service';

@Component({
  selector: 'app-gov-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule, LucideAngularModule],
  templateUrl: './gov-sidebar.component.html',
  styleUrls: ['./gov-sidebar.component.css']
})
export class GovSidebarComponent {
  @Input() collapsed = false;
  @Output() toggleCollapse = new EventEmitter<void>();

  // Expose icons
  icons = { Shield, LogOut, ChevronLeft, ChevronRight, Settings };

  navGroups = [
    {
      label: 'Command',
      items: [
        { label: 'Command Dashboard', href: '/gov/dashboard', icon: LayoutDashboard },
        { label: 'Compliance & Deadlines', href: '/gov/compliance', icon: AlertTriangle },
      ],
    },
    {
      label: 'Intelligence',
      items: [
        { label: 'Jurisdiction Analytics', href: '/gov/analytics', icon: BarChart2 },
      ],
    },
  ];

  mockGovUser = {
    name: 'Hon. Justice Verma',
    email: 'verma.hc@ecourts.gov.in',
    role: 'Registrar, Delhi High Court',
    initials: 'JV',
  };

  activePath = '';
  govApi: GovApiService;
  isDemo$: any;

  constructor(private router: Router, govApi: GovApiService) {
    this.govApi = govApi;
    this.isDemo$ = govApi.isDemoMode$;
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe((event: any) => {
      this.activePath = event.urlAfterRedirects;
    });
  }

  handleSignOut() {
    this.router.navigate(['/login']);
  }

  toggleDemo() {
    this.govApi.toggleDemoMode();
    // Force reload current route to fetch fresh data
    const currentUrl = this.router.url;
    this.router.navigateByUrl('/', { skipLocationChange: true }).then(() => {
      this.router.navigate([currentUrl]);
    });
  }
}
