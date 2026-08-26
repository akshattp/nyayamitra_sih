import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { GovSidebarComponent } from '../../shared/components/gov-sidebar/gov-sidebar.component';
import { GovApiService } from '../../core/services/gov-api.service';

@Component({
  selector: 'app-gov-layout',
  standalone: true,
  imports: [CommonModule, RouterModule, GovSidebarComponent],
  templateUrl: './gov-layout.component.html',
  styleUrls: ['./gov-layout.component.css']
})
export class GovLayoutComponent {
  govApi = inject(GovApiService);
  sidebarCollapsed = false;
}
