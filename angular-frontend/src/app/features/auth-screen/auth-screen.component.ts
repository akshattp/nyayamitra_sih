import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LoginFormComponent } from './components/login-form/login-form.component';
import { RegisterFormComponent } from './components/register-form/register-form.component';
import { AuthBrandPanelComponent } from './components/auth-brand-panel/auth-brand-panel.component';

@Component({
  selector: 'app-auth-screen',
  standalone: true,
  imports: [CommonModule, LoginFormComponent, RegisterFormComponent, AuthBrandPanelComponent],
  templateUrl: './auth-screen.component.html',
  styleUrl: './auth-screen.component.css'
})
export class AuthScreenComponent {
  activeTab: 'login' | 'register' = 'login';
  copied: string | null = null;

  setActiveTab(tab: 'login' | 'register') {
    this.activeTab = tab;
  }

  handleCopy(text: string, key: string) {
    navigator.clipboard.writeText(text).then(() => {
      this.copied = key;
      setTimeout(() => this.copied = null, 2000);
    });
  }
}
