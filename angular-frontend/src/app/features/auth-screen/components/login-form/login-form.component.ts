import { Component, EventEmitter, Output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { LucideAngularModule, AlertCircle, Mail, Lock, Eye, EyeOff, Loader2 } from 'lucide-angular';
import { AuthService } from '../../../../core/auth/auth.service';

@Component({
  selector: 'app-login-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, LucideAngularModule],
  templateUrl: './login-form.component.html',
  styleUrl: './login-form.component.css'
})
export class LoginFormComponent {
  @Output() switchToRegister = new EventEmitter<void>();

  loginForm: FormGroup;
  showPassword = false;
  isLoading = false;
  rootError: string | null = null;

  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);

  readonly AlertCircle = AlertCircle;
  readonly Mail = Mail;
  readonly Lock = Lock;
  readonly Eye = Eye;
  readonly EyeOff = EyeOff;
  readonly Loader2 = Loader2;

  constructor() {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      rememberMe: [false]
    });
  }

  isInvalid(controlName: string): boolean {
    const control = this.loginForm.get(controlName);
    return !!(control && control.invalid && (control.dirty || control.touched));
  }

  getErrorMessage(controlName: string): string {
    const control = this.loginForm.get(controlName);
    if (!control || !control.errors) return '';
    if (control.errors['required']) return `${controlName} is required`;
    if (control.errors['email']) return 'Enter a valid email address';
    if (control.errors['minlength']) return `${controlName} must be at least ${control.errors['minlength'].requiredLength} characters`;
    return 'Invalid input';
  }

  async onSubmit() {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    this.rootError = null;

    try {
      const { email, password } = this.loginForm.value;
      const isGov = email.includes('supremecourt') || email.includes('gov');
      
      // Attempt login
      await this.auth.signIn(email, password);
      this.router.navigate([isGov ? '/gov/dashboard' : '/workspace/dashboard']);
    } catch (err: any) {
      const code = err?.code || '';
      if (code === 'auth/user-not-found' || code === 'auth/invalid-credential') {
        const { email, password } = this.loginForm.value;
        const isDemo = email === 'priya.sharma@legalfirm.in' || email === 'admin.nyaya@supremecourt.in';
        
        if (isDemo) {
           try {
             await this.auth.signUp(email, password);
             const isGov = email.includes('supremecourt') || email.includes('gov');
             this.router.navigate([isGov ? '/gov/dashboard' : '/workspace/dashboard']);
           } catch (signupErr) {
             this.rootError = 'Demo auto-signup failed.';
           }
        } else {
           this.rootError = 'Invalid email or password. Please try again.';
        }
      } else if (code === 'auth/too-many-requests') {
        this.rootError = 'Too many attempts. Please wait a moment.';
      } else {
        this.rootError = 'Sign in failed. Please try again.';
      }
    } finally {
      this.isLoading = false;
    }
  }

  async onGoogleSignIn() {
    this.isLoading = true;
    this.rootError = null;
    try {
      const result = await this.auth.signInWithGoogle();
      const email = result.user?.email || '';
      const isGov = email.includes('supremecourt') || email.includes('gov');
      this.router.navigate([isGov ? '/gov/dashboard' : '/workspace/dashboard']);
    } catch (err: any) {
      if (err?.code !== 'auth/popup-closed-by-user') {
        this.rootError = 'Google sign-in failed. Try again.';
      }
    } finally {
      this.isLoading = false;
    }
  }

  onSwitchToRegister() {
    this.switchToRegister.emit();
  }
}
