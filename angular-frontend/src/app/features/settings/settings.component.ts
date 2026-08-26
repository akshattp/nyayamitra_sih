import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule, User, Settings, Shield, Bell, Save } from 'lucide-angular';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  templateUrl: './settings.component.html',
  styleUrls: ['./settings.component.css']
})
export class SettingsComponent {
  icons = {
    User,
    Settings,
    Shield,
    Bell,
    Save
  };

  tabs = [
    { id: 'profile', label: 'Profile', icon: 'User' },
    { id: 'preferences', label: 'Preferences', icon: 'Settings' },
    { id: 'security', label: 'Security', icon: 'Shield' },
    { id: 'notifications', label: 'Notifications', icon: 'Bell' },
  ];

  activeTab = 'profile';

  setActiveTab(tabId: string) {
    this.activeTab = tabId;
  }

  getIcon(iconStr: string): any {
    return (this.icons as any)[iconStr];
  }
}
