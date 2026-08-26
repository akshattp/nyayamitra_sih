import { Routes } from '@angular/router';
import { authGuard } from './core/auth/auth.guard';
import { WorkspaceLayoutComponent } from './layouts/workspace-layout/workspace-layout.component';
import { GovLayoutComponent } from './layouts/gov-layout/gov-layout.component';
import { LandingComponent } from './features/landing/landing.component';
import { AuthScreenComponent } from './features/auth-screen/auth-screen.component';

export const routes: Routes = [
  { path: '', component: LandingComponent },
  { path: 'login', component: AuthScreenComponent },
  {
    path: 'workspace',
    component: WorkspaceLayoutComponent,
    canActivate: [authGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', loadComponent: () => import('./features/dashboard/dashboard.component').then(c => c.DashboardComponent) },
      { path: 'cases', loadComponent: () => import('./features/cases/cases.component').then(c => c.CasesComponent) },
      { path: 'cases/new', loadComponent: () => import('./features/cases/new-case/new-case.component').then(c => c.NewCaseComponent) },
      { path: 'cases/workspace/:id', loadComponent: () => import('./features/case-workspace/case-workspace.component').then(c => c.CaseWorkspaceComponent) },
      { path: 'search', loadComponent: () => import('./features/search/search.component').then(c => c.SearchComponent) },
      { path: 'admin/knowledge-base', loadComponent: () => import('./features/admin/knowledge-base/knowledge-base.component').then(c => c.KnowledgeBaseComponent) },
      { path: 'admin/evaluation', loadComponent: () => import('./features/admin/evaluation/evaluation.component').then(c => c.EvaluationComponent) },
      { path: 'settings', loadComponent: () => import('./features/settings/settings.component').then(c => c.SettingsComponent) },
    ]
  },
  {
    path: 'gov',
    component: GovLayoutComponent,
    canActivate: [authGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', loadComponent: () => import('./features/gov-dashboard/gov-dashboard.component').then(c => c.GovDashboardComponent) },
      { path: 'compliance', loadComponent: () => import('./features/gov-compliance/gov-compliance.component').then(c => c.GovComplianceComponent) },
      { path: 'analytics', loadComponent: () => import('./features/gov-analytics/gov-analytics.component').then(c => c.GovAnalyticsComponent) },
      { path: 'reliability', loadComponent: () => import('./features/gov-reliability/gov-reliability.component').then(c => c.GovReliabilityComponent) },
      { path: 'admin', loadComponent: () => import('./features/gov-admin/gov-admin.component').then(c => c.GovAdminComponent) },
      { path: 'audit/:id', loadComponent: () => import('./features/case-audit/case-audit.component').then(c => c.CaseAuditComponent) },
      { path: 'reports', loadComponent: () => import('./features/gov-reports/gov-reports.component').then(c => c.GovReportsComponent) },
    ]
  },
  {
    path: 'law-firm/register',
    loadComponent: () => import('./features/law-firm-register/law-firm-register.component').then(m => m.LawFirmRegisterComponent)
  },
  {
    path: 'law-firm/login',
    loadComponent: () => import('./features/law-firm-login/law-firm-login.component').then(m => m.LawFirmLoginComponent)
  },
  {
    path: 'saas-admin',
    loadComponent: () => import('./features/saas-admin/saas-admin.component').then(m => m.SaasAdminComponent),
    canActivate: [authGuard]
  },
  {
    path: 'law-firm',
    loadComponent: () => import('./layouts/law-firm-layout/law-firm-layout.component').then(m => m.LawFirmLayoutComponent),
    canActivate: [authGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', loadComponent: () => import('./features/law-firm-dashboard/law-firm-dashboard.component').then(m => m.LawFirmDashboardComponent) },
      { path: 'cases', loadComponent: () => import('./features/law-firm-cases/law-firm-cases.component').then(m => m.CasesPageComponent) },
      { path: 'cases/workspace/:id', loadComponent: () => import('./features/case-workspace/case-workspace.component').then(m => m.CaseWorkspaceComponent) },
      { path: 'clients', loadComponent: () => import('./features/law-firm-clients/law-firm-clients.component').then(m => m.ClientsPageComponent) },
      { path: 'lawyers', loadComponent: () => import('./features/law-firm-lawyers/law-firm-lawyers.component').then(m => m.LawyersPageComponent) },
      { path: 'admin/knowledge-base', loadComponent: () => import('./features/admin/knowledge-base/knowledge-base.component').then(m => m.KnowledgeBaseComponent) },
      { path: 'settings', loadComponent: () => import('./features/law-firm-settings/law-firm-settings.component').then(m => m.SettingsPageComponent) }
    ]
  },
  { path: '**', redirectTo: '' }
];
