import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { SidebarComponent } from '../../shared/components/sidebar/sidebar.component';

@Component({
  selector: 'app-workspace-layout',
  standalone: true,
  imports: [CommonModule, RouterModule, SidebarComponent],
  templateUrl: './workspace-layout.component.html',
  styleUrls: ['./workspace-layout.component.css']
})
export class WorkspaceLayoutComponent {
  sidebarCollapsed = false;
}
