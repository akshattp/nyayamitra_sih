import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { LucideAngularModule, Scale, ArrowRight, AlertCircle, Loader2, Mail, Lock, Eye, EyeOff, Hash, User, Phone, Briefcase } from 'lucide-angular';
import { AuthService } from '../../core/auth/auth.service';
import { LawFirmApiService } from '../../core/services/law-firm-api.service';
import { AuthBrandPanelComponent } from '../auth-screen/components/auth-brand-panel/auth-brand-panel.component';


@Component({
    selector: 'app-law-firm-login',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule, RouterLink, LucideAngularModule, AuthBrandPanelComponent],
    template: `
    <div class="min-h-screen flex bg-grid-pattern" style="background: var(--background)">
      <!-- Brand panel — left -->
      <div class="hidden lg:flex lg:w-1/2 xl:w-[55%] relative">
        <app-auth-brand-panel
          [titleLines]="lawFirmTitleLines"
          [subtitle]="lawFirmSubtitle"
          [stats]="lawFirmStats"
          [features]="lawFirmFeatures">
        </app-auth-brand-panel>
      </div>

      <!-- Form panel — right -->
      <div class="w-full lg:w-1/2 xl:w-[45%] flex items-center justify-center p-6 lg:p-12 relative z-10">
        <div class="w-full max-w-md">
          <!-- Mobile logo -->
          <div class="flex items-center gap-2 mb-8 lg:hidden">
            <div class="w-8 h-8 flex items-center justify-center">
              <img src="/assets/images/favicon.png" alt="NyayaMitra Logo" class="w-full h-full object-contain" />
            </div>
            <span class="text-lg font-bold text-foreground">NyayaMitra</span>
          </div>
        <!-- Header -->
        <div class="text-center mb-8">
          <div class="w-16 h-16 rounded-2xl bg-[var(--primary)]/10 text-[var(--primary)] flex items-center justify-center mx-auto mb-4">
            <lucide-icon [img]="Scale" [size]="32"></lucide-icon>
          </div>
          <h1 class="text-3xl font-bold text-foreground">Law Firm Portal</h1>
          <p class="text-muted-foreground mt-2">Access your firm's workspace</p>
        </div>

        <!-- Tab switcher -->
        <div class="flex rounded-xl p-1 mb-6" style="background: var(--muted); border: 1px solid var(--border)" role="tablist">
          <button role="tab" [attr.aria-selected]="activeTab === 'login'" (click)="activeTab = 'login'"
            class="flex-1 py-2.5 px-4 rounded-lg text-sm font-semibold transition-all duration-200"
            [ngClass]="activeTab === 'login' ? 'bg-[var(--primary)] text-white shadow-md' : 'text-muted-foreground hover:text-foreground'">
            Sign In
          </button>
          <button role="tab" [attr.aria-selected]="activeTab === 'register-lawyer'" (click)="activeTab = 'register-lawyer'"
            class="flex-1 py-2.5 px-4 rounded-lg text-sm font-semibold transition-all duration-200"
            [ngClass]="activeTab === 'register-lawyer' ? 'bg-[var(--primary)] text-white shadow-md' : 'text-muted-foreground hover:text-foreground'">
            Join as Lawyer
          </button>
        </div>

        <!-- LOGIN FORM -->
        <div *ngIf="activeTab === 'login'" class="bg-white rounded-[1.5rem] shadow-sm border border-black/5 p-6 shadow-[0_10px_40px_rgb(0,0,0,0.1)] animate-fade-in">
          <form [formGroup]="loginForm" (ngSubmit)="onLogin()" class="space-y-4 animate-fade-in">
            <div class="mb-5">
              <h2 class="text-xl font-bold text-foreground">Welcome back</h2>
              <p class="text-sm text-muted-foreground mt-1">Sign in to your law firm workspace</p>
            </div>

            <div *ngIf="error" class="flex items-start gap-2 rounded-lg p-3" style="background: rgba(248,113,113,0.15); border: 1px solid rgba(248,113,113,0.2)">
              <lucide-icon [img]="AlertCircle" [size]="15" class="text-error shrink-0 mt-0.5"></lucide-icon>
              <p class="text-sm text-error">{{ error }}</p>
            </div>

            <div>
              <label class="block text-sm font-medium text-foreground mb-1.5">Email Address</label>
              <div class="relative">
                <lucide-icon [img]="Mail" [size]="15" class="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"></lucide-icon>
                <input type="email" formControlName="email" class="input-field !pl-10" placeholder="advocate&#64;lawfirm.in" />
              </div>
            </div>

            <div>
              <label class="block text-sm font-medium text-foreground mb-1.5">Password</label>
              <div class="relative">
                <lucide-icon [img]="Lock" [size]="15" class="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"></lucide-icon>
                <input [type]="showPassword ? 'text' : 'password'" formControlName="password" class="input-field !pl-10 !pr-10" placeholder="••••••••••" />
                <button type="button" (click)="showPassword = !showPassword" class="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors">
                  <lucide-icon [img]="showPassword ? EyeOff : Eye" [size]="15"></lucide-icon>
                </button>
              </div>
            </div>

            <button type="submit" [disabled]="isLoading || loginForm.invalid"
              class="w-full flex items-center justify-center py-3 rounded-full btn-metallic bg-[var(--primary)] text-white font-medium hover:opacity-90 transition-opacity disabled:opacity-50">
              <ng-container *ngIf="isLoading; else notLoading">
                <lucide-icon [img]="Loader2" [size]="16" class="animate-spin mr-2"></lucide-icon>
                <span>Signing in...</span>
              </ng-container>
              <ng-template #notLoading><span>Sign In</span></ng-template>
            </button>
          </form>
        </div>

        <!-- LAWYER REGISTER FORM -->
        <div *ngIf="activeTab === 'register-lawyer'" class="bg-white rounded-[1.5rem] shadow-sm border border-black/5 p-6 shadow-[0_10px_40px_rgb(0,0,0,0.1)] animate-fade-in">
          <form [formGroup]="lawyerForm" (ngSubmit)="onRegisterLawyer()" class="space-y-4 animate-fade-in">
            <div class="mb-5">
              <h2 class="text-xl font-bold text-foreground">Join as a Lawyer</h2>
              <p class="text-sm text-muted-foreground mt-1">Enter the Firm Code provided by your firm administrator</p>
            </div>

            <div *ngIf="error" class="flex items-start gap-2 rounded-lg p-3" style="background: rgba(248,113,113,0.15); border: 1px solid rgba(248,113,113,0.2)">
              <lucide-icon [img]="AlertCircle" [size]="15" class="text-error shrink-0 mt-0.5"></lucide-icon>
              <p class="text-sm text-error">{{ error }}</p>
            </div>

            <div>
              <label class="block text-sm font-medium text-foreground mb-1.5">Firm Code</label>
              <div class="relative">
                <lucide-icon [img]="Hash" [size]="15" class="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"></lucide-icon>
                <input type="text" formControlName="firm_code" class="input-field !pl-10 font-mono" placeholder="LAW-XXXXXX" />
              </div>
            </div>

            <div>
              <label class="block text-sm font-medium text-foreground mb-1.5">Full Name</label>
              <div class="relative">
                <lucide-icon [img]="User" [size]="15" class="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"></lucide-icon>
                <input type="text" formControlName="name" class="input-field !pl-10" placeholder="Adv. Priya Verma" />
              </div>
            </div>

            <div>
              <label class="block text-sm font-medium text-foreground mb-1.5">Email</label>
              <div class="relative">
                <lucide-icon [img]="Mail" [size]="15" class="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"></lucide-icon>
                <input type="email" formControlName="email" class="input-field !pl-10" placeholder="priya&#64;lawfirm.in" />
              </div>
            </div>

            <div>
              <label class="block text-sm font-medium text-foreground mb-1.5">Password</label>
              <div class="relative">
                <lucide-icon [img]="Lock" [size]="15" class="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"></lucide-icon>
                <input [type]="showPassword ? 'text' : 'password'" formControlName="password" class="input-field !pl-10 !pr-10" placeholder="••••••••••" />
                <button type="button" (click)="showPassword = !showPassword" class="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors">
                  <lucide-icon [img]="showPassword ? EyeOff : Eye" [size]="15"></lucide-icon>
                </button>
              </div>
            </div>

            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-medium text-foreground mb-1.5">Phone</label>
                <div class="relative">
                  <lucide-icon [img]="Phone" [size]="15" class="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"></lucide-icon>
                  <input type="tel" formControlName="phone" class="input-field !pl-10" placeholder="+91 ..." />
                </div>
              </div>
              <div>
                <label class="block text-sm font-medium text-foreground mb-1.5">Specialization</label>
                <div class="relative">
                  <lucide-icon [img]="Briefcase" [size]="15" class="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"></lucide-icon>
                  <input type="text" formControlName="specialization" class="input-field !pl-10" placeholder="Corporate Law" />
                </div>
              </div>
            </div>

            <div>
              <label class="block text-sm font-medium text-foreground mb-1.5">Bar Council ID</label>
              <input type="text" formControlName="bar_council_id" class="input-field" placeholder="MH/12345/2020" />
            </div>

            <button type="submit" [disabled]="isLoading || lawyerForm.invalid"
              class="w-full flex items-center justify-center py-3 rounded-full btn-metallic bg-[var(--primary)] text-white font-medium hover:opacity-90 transition-opacity disabled:opacity-50">
              <ng-container *ngIf="isLoading; else notLoadingL">
                <lucide-icon [img]="Loader2" [size]="16" class="animate-spin mr-2"></lucide-icon>
                <span>Registering...</span>
              </ng-container>
              <ng-template #notLoadingL><span>Join Law Firm</span></ng-template>
            </button>
          </form>
        </div>

        <p class="text-center text-sm text-muted-foreground mt-6">
          Want to register a new firm?
          <a routerLink="/law-firm/register" class="text-[var(--primary)] hover:opacity-80 font-medium transition-opacity">Register here</a>
          <span class="mx-2">·</span>
          <a routerLink="/" class="text-[var(--primary)] hover:opacity-80 font-medium transition-opacity">Back to Home</a>
        </p>
      </div>
      </div>
    </div>
  `
})
export class LawFirmLoginComponent {
    private fb = inject(FormBuilder);
    private auth = inject(AuthService);
    private api = inject(LawFirmApiService);
    private router = inject(Router);

    readonly Scale = Scale; readonly ArrowRight = ArrowRight; readonly AlertCircle = AlertCircle;
    readonly Loader2 = Loader2; readonly Mail = Mail; readonly Lock = Lock;
    readonly Eye = Eye; readonly EyeOff = EyeOff; readonly Hash = Hash;
    readonly User = User; readonly Phone = Phone; readonly Briefcase = Briefcase;

    
    lawFirmTitleLines = ['Manage Cases.', 'Collaborate Securely.', 'Grow Your Firm.'];
    lawFirmSubtitle = 'The ultimate operating system for Indian Law Firms — unifying litigation management, associate collaboration, and AI-powered research.';
    lawFirmStats = [
      { value: 'Enterprise', label: 'Grade Security' },
      { value: 'Unlimited', label: 'Case Workspaces' },
      { value: '100%', label: 'Data Sovereignty' },
    ];
    lawFirmFeatures = [
      { icon: Briefcase, text: 'Centralized firm-wide case management and assignment' },
      { icon: Scale, text: 'Shared access to the AI legal research copilot' },
      { icon: Lock, text: 'Role-based access controls and secure client data' },
      { icon: User, text: 'Automated performance tracking for junior associates' },
    ];

    activeTab: 'login' | 'register-lawyer' = 'login';
    showPassword = false; isLoading = false; error: string | null = null;

    loginForm: FormGroup = this.fb.group({
        email: ['', [Validators.required, Validators.email]],
        password: ['', [Validators.required, Validators.minLength(6)]],
    });

    lawyerForm: FormGroup = this.fb.group({
        firm_code: ['', [Validators.required, Validators.minLength(4)]],
        name: ['', [Validators.required, Validators.minLength(2)]],
        email: ['', [Validators.required, Validators.email]],
        password: ['', [Validators.required, Validators.minLength(6)]],
        phone: [''],
        specialization: [''],
        bar_council_id: [''],
    });

    async onLogin() {
        if (this.loginForm.invalid) { this.loginForm.markAllAsTouched(); return; }
        this.isLoading = true; this.error = null;
        try {
            const { email, password } = this.loginForm.value;
            await this.auth.signIn(email, password);
            // Fetch profile to get firm_id
            this.api.getUserProfile().subscribe({
                next: (profile) => {
                    if (profile.firm_id) {
                        this.router.navigate(['/law-firm/dashboard']);
                    } else {
                        this.error = 'No firm association found for this account.';
                    }
                    this.isLoading = false;
                },
                error: () => {
                    this.router.navigate(['/law-firm/dashboard']);
                    this.isLoading = false;
                }
            });
        } catch (err: any) {
            this.error = err?.code === 'auth/invalid-credential'
                ? 'Invalid email or password.'
                : 'Sign in failed. Please try again.';
            this.isLoading = false;
        }
    }

    onRegisterLawyer() {
        if (this.lawyerForm.invalid) { this.lawyerForm.markAllAsTouched(); return; }
        this.isLoading = true; this.error = null;
        this.api.registerLawyer(this.lawyerForm.value).subscribe({
            next: () => {
                this.activeTab = 'login';
                this.isLoading = false;
            },
            error: (err) => {
                this.error = err.error?.detail || 'Registration failed.';
                this.isLoading = false;
            }
        });
    }
}
