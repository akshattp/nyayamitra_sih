import { Component, OnInit, OnDestroy, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { LucideAngularModule, Plus, RefreshCw, Bell } from 'lucide-angular';
import { AuthService } from '../../core/auth/auth.service';
import { DashboardKpiCardsComponent } from './components/dashboard-kpi-cards/dashboard-kpi-cards.component';
import { RecentCasesTableComponent } from './components/recent-cases-table/recent-cases-table.component';
import { ActivityFeedComponent } from './components/activity-feed/activity-feed.component';
import { ResearchActivityChartComponent } from './components/research-activity-chart/research-activity-chart.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    LucideAngularModule,
    DashboardKpiCardsComponent,
    RecentCasesTableComponent,
    ActivityFeedComponent,
    ResearchActivityChartComponent
  ],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit, OnDestroy {
  auth = inject(AuthService);
  
  icons = { Plus, RefreshCw, Bell };
  
  isRefreshing = false;
  currentTime = '';
  greeting = 'Good evening';
  
  private timeInterval: any;

  firstName = computed(() => {
    const user = this.auth.currentUser();
    const displayName = user?.displayName || user?.email?.split('@')[0] || 'Advocate';
    return displayName.split(' ')[0];
  });

  ngOnInit() {
    this.updateTime();
    this.timeInterval = setInterval(() => this.updateTime(), 60000);
  }

  ngOnDestroy() {
    if (this.timeInterval) {
      clearInterval(this.timeInterval);
    }
  }

  updateTime() {
    const istStr = new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" });
    const istDate = new Date(istStr);

    const dateFormatter = new Intl.DateTimeFormat('en-GB', {
      day: '2-digit', month: 'short', year: 'numeric',
    });
    const timeFormatter = new Intl.DateTimeFormat('en-GB', {
      hour: '2-digit', minute: '2-digit', hour12: false,
    });

    this.currentTime = `${dateFormatter.format(istDate)}, ${timeFormatter.format(istDate)} IST`;

    const hour = istDate.getHours();
    if (hour < 12) this.greeting = 'Good morning';
    else if (hour < 17) this.greeting = 'Good afternoon';
    else this.greeting = 'Good evening';
  }

  handleRefresh() {
    this.isRefreshing = true;
    setTimeout(() => this.isRefreshing = false, 1500);
  }
}
