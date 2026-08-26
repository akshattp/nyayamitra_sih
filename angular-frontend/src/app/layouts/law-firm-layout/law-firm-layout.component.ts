import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { LawFirmSidebarComponent } from '../../shared/components/law-firm-sidebar/law-firm-sidebar.component';

@Component({
  selector: 'app-law-firm-layout',
  standalone: true,
  imports: [CommonModule, RouterModule, LawFirmSidebarComponent],
  template: `
    <div class="page-layout bg-[var(--muted)] h-screen text-foreground overflow-hidden flex">
      <app-law-firm-sidebar #sidebar></app-law-firm-sidebar>
      <main
        class="page-content transition-all duration-300 h-[calc(100vh-2rem)] my-4 mr-4 bg-white rounded-[2.5rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-black/5 overflow-y-auto relative flex flex-col"
        [style.marginLeft]="sidebar.collapsed ? '80px' : '272px'"
      >
        <router-outlet></router-outlet>
      </main>
    </div>
  `
})
export class LawFirmLayoutComponent { }
