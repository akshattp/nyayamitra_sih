import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { LucideAngularModule, Plus, RefreshCw, Search, Filter } from 'lucide-angular';
import { RecentCasesTableComponent } from '../dashboard/components/recent-cases-table/recent-cases-table.component';

@Component({
  selector: 'app-cases',
  standalone: true,
  imports: [CommonModule, RouterModule, LucideAngularModule, RecentCasesTableComponent],
  templateUrl: './cases.component.html',
  styleUrls: ['./cases.component.css']
})
export class CasesComponent {
  icons = { Plus, RefreshCw, Search, Filter };
  isRefreshing = false;

  kpis = [
    { label: 'Active Cases', value: '24', trend: '+3 this month' },
    { label: 'Pending Review', value: '7', trend: 'Requires attention' },
    { label: 'Closed (YTD)', value: '156', trend: '+12% vs last year' },
    { label: 'Avg Resolution', value: '42 Days', trend: '-5 days improvement' },
  ];

  handleRefresh() {
    this.isRefreshing = true;
    setTimeout(() => this.isRefreshing = false, 1500);
  }
}
