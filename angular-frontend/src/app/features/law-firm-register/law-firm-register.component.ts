import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { LucideAngularModule, Building2, ArrowRight, AlertCircle, Loader2, CheckCircle2, Mail, Lock, Eye, EyeOff, Phone, MapPin, User } from 'lucide-angular';
import { LawFirmApiService } from '../../core/services/law-firm-api.service';

@Component({
  selector: 'app-law-firm-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, LucideAngularModule],
  template: `
    <div class="min-h-screen flex items-center justify-center p-6" style="background: var(--background)">
      <div class="w-full max-w-lg">
        <!-- Header -->
        <div class="text-center mb-8">
          <div class="w-16 h-16 rounded-2xl bg-[var(--primary)]/10 text-[var(--primary)] flex items-center justify-center mx-auto mb-4">
            <lucide-icon [img]="Building2" [size]="32"></lucide-icon>
          </div>
          <h1 class="text-3xl font-bold text-foreground">Register Your Law Firm</h1>
          <p class="text-muted-foreground mt-2">Create your firm account to get started with NyayaMitra</p>
        </div>

        <!-- Success state -->
        <div *ngIf="success" class="glass-card-elevated p-8 shadow-elevated text-center space-y-4">
          <div class="w-16 h-16 rounded-full bg-[var(--success)]/10 flex items-center justify-center mx-auto">
            <lucide-icon [img]="CheckCircle2" [size]="32" class="text-[var(--success)]"></lucide-icon>
          </div>
          <h2 class="text-xl font-bold text-foreground">Firm Registered Successfully!</h2>
          <p class="text-muted-foreground text-sm">Your firm is pending approval by the platform administrator.</p>
          <div class="p-4 rounded-xl" style="background: var(--muted); border: 1px solid var(--border)">
            <p class="text-xs text-muted-foreground mb-1">Your Firm Code</p>
            <p class="text-2xl font-bold font-mono text-[var(--primary)]">{{ firmCode }}</p>
            <p class="text-xs text-muted-foreground mt-2">Share this code with your lawyers so they can register.</p>
          </div>
          <a routerLink="/law-firm/login" class="inline-flex items-center space-x-2 px-6 py-3 rounded-xl bg-[var(--primary)] text-white font-medium hover:opacity-90 transition-opacity">
            <span>Go to Login</span>
            <lucide-icon [img]="ArrowRight" [size]="16"></lucide-icon>
          </a>
        </div>

        <!-- Form -->
        <form *ngIf="!success" [formGroup]="form" (ngSubmit)="onSubmit()" class="glass-card-elevated p-6 shadow-elevated space-y-4">
          <div *ngIf="error" class="flex items-start gap-2 rounded-lg p-3" style="background: rgba(248,113,113,0.15); border: 1px solid rgba(248,113,113,0.2)">
            <lucide-icon [img]="AlertCircle" [size]="15" class="text-error shrink-0 mt-0.5"></lucide-icon>
            <p class="text-sm text-error">{{ error }}</p>
          </div>

          <h2 class="text-lg font-bold text-foreground">Firm Details</h2>

          <div>
            <label class="block text-sm font-medium text-foreground mb-1.5">Firm Name</label>
            <div class="relative">
              <lucide-icon [img]="Building2" [size]="15" class="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"></lucide-icon>
              <input type="text" formControlName="firm_name" class="input-field !pl-10" placeholder="Sharma & Associates LLP" />
            </div>
          </div>

          <div>
            <label class="block text-sm font-medium text-foreground mb-1.5">Firm Email</label>
            <div class="relative">
              <lucide-icon [img]="Mail" [size]="15" class="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"></lucide-icon>
              <input type="email" formControlName="firm_email" class="input-field !pl-10" placeholder="contact&#64;sharmalaw.in" />
            </div>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-foreground mb-1.5">Phone</label>
              <div class="relative">
                <lucide-icon [img]="Phone" [size]="15" class="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"></lucide-icon>
                <input type="tel" formControlName="phone" class="input-field !pl-10" placeholder="+91 98765 43210" />
              </div>
            </div>
            <div>
              <label class="block text-sm font-medium text-foreground mb-1.5">Address</label>
              <div class="relative">
                <lucide-icon [img]="MapPin" [size]="15" class="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"></lucide-icon>
                <input type="text" formControlName="address" class="input-field !pl-10" placeholder="Mumbai, MH" />
              </div>
            </div>
          </div>

          <hr style="border-color: var(--border)" />
          <h2 class="text-lg font-bold text-foreground">Admin Account</h2>

          <div>
            <label class="block text-sm font-medium text-foreground mb-1.5">Admin Name</label>
            <div class="relative">
              <lucide-icon [img]="User" [size]="15" class="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"></lucide-icon>
              <input type="text" formControlName="admin_name" class="input-field !pl-10" placeholder="Adv. Rajesh Sharma" />
            </div>
          </div>

          <div>
            <label class="block text-sm font-medium text-foreground mb-1.5">Admin Email</label>
            <div class="relative">
              <lucide-icon [img]="Mail" [size]="15" class="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"></lucide-icon>
              <input type="email" formControlName="admin_email" class="input-field !pl-10" placeholder="rajesh&#64;sharmalaw.in" />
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

          <button type="submit" [disabled]="isLoading || form.invalid"
            class="w-full flex items-center justify-center py-3 rounded-xl bg-[var(--primary)] text-white font-medium hover:opacity-90 transition-opacity disabled:opacity-50">
            <ng-container *ngIf="isLoading; else notLoading">
              <lucide-icon [img]="Loader2" [size]="16" class="animate-spin mr-2"></lucide-icon>
              <span>Registering...</span>
            </ng-container>
            <ng-template #notLoading>
              <span>Register Law Firm</span>
            </ng-template>
          </button>

          <p class="text-center text-sm text-muted-foreground">
            Already have an account?
            <a routerLink="/law-firm/login" class="text-[var(--primary)] hover:opacity-80 font-medium transition-opacity">Sign in</a>
          </p>
        </form>
      </div>
    </div>
  `
})
export class LawFirmRegisterComponent {
  private fb = inject(FormBuilder);
  private api = inject(LawFirmApiService);
  private router = inject(Router);

  readonly Building2 = Building2; readonly ArrowRight = ArrowRight; readonly AlertCircle = AlertCircle;
  readonly Loader2 = Loader2; readonly CheckCircle2 = CheckCircle2; readonly Mail = Mail;
  readonly Lock = Lock; readonly Eye = Eye; readonly EyeOff = EyeOff;
  readonly Phone = Phone; readonly MapPin = MapPin; readonly User = User;

  showPassword = false; isLoading = false; error: string | null = null;
  success = false; firmCode = '';

  form: FormGroup = this.fb.group({
    firm_name: ['', [Validators.required, Validators.minLength(2)]],
    firm_email: ['', [Validators.required, Validators.email]],
    phone: [''],
    address: [''],
    admin_name: ['', [Validators.required, Validators.minLength(2)]],
    admin_email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  onSubmit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.isLoading = true; this.error = null;
    this.api.registerFirm(this.form.value).subscribe({
      next: (res) => {
        this.firmCode = res.firm_code;
        this.success = true;
        this.isLoading = false;
      },
      error: (err) => {
        this.error = err.error?.detail || 'Registration failed. Please try again.';
        this.isLoading = false;
      }
    });
  }
}
