import { Component, EventEmitter, Output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, AbstractControl, ValidationErrors } from '@angular/forms';
import { Router } from '@angular/router';
import { LucideAngularModule, AlertCircle, Mail, Lock, User, Eye, EyeOff, Loader2 } from 'lucide-angular';
import { AuthService } from '../../../../core/auth/auth.service';

@Component({
  selector: 'app-register-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, LucideAngularModule],
  templateUrl: './register-form.component.html',
  styleUrl: './register-form.component.css'
})
export class RegisterFormComponent {
  @Output() switchToLogin = new EventEmitter<void>();

  registerForm: FormGroup;
  showPassword = false;
  showConfirm = false;
  isLoading = false;

  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);

  readonly AlertCircle = AlertCircle;
  readonly Mail = Mail;
  readonly Lock = Lock;
  readonly User = User;
  readonly Eye = Eye;
  readonly EyeOff = EyeOff;
  readonly Loader2 = Loader2;

  constructor() {
    this.registerForm = this.fb.group({
      firstName: ['', [Validators.required, Validators.minLength(2)]],
      lastName: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', [Validators.required]],
      agreeTerms: [false, [Validators.requiredTrue]]
    }, { validators: this.passwordMatchValidator });
  }

  passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
    const password = control.get('password')?.value;
    const confirmPassword = control.get('confirmPassword')?.value;
    if (password !== confirmPassword) {
      control.get('confirmPassword')?.setErrors({ mismatch: true });
      return { mismatch: true };
    }
    return null;
  }

  get passwordStrength() {
    const password = this.registerForm.get('password')?.value || '';
    let score = 0;
    
    if (password.length > 0) {
      if (password.length >= 8) score++;
      if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score++;
      if (/[0-9]/.test(password)) score++;
      if (/[^A-Za-z0-9]/.test(password)) score++;
    }

    if (score <= 1) return { score: 1, label: 'Inadmissible', color: 'bg-red-500', textColor: 'text-red-500' };
    if (score === 2) return { score: 2, label: 'Vulnerable', color: 'bg-orange-500', textColor: 'text-orange-500' };
    if (score === 3) return { score: 3, label: 'Reasonable', color: 'bg-yellow-500', textColor: 'text-yellow-500' };
    return { score: 4, label: 'Ironclad', color: 'bg-green-500', textColor: 'text-green-500' };
  }

  isInvalid(controlName: string): boolean {
    const control = this.registerForm.get(controlName);
    return !!(control && control.invalid && (control.dirty || control.touched));
  }

  getErrorMessage(controlName: string): string {
    const control = this.registerForm.get(controlName);
    if (!control || !control.errors) return '';
    if (controlName === 'confirmPassword' && control.errors['mismatch']) return 'Passwords do not match';
    if (control.errors['required']) {
      const formattedName = controlName.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase());
      return `${formattedName} is required`;
    }
    if (control.errors['requiredTrue']) return 'You must agree to the terms to continue';
    if (control.errors['email']) return 'Enter a valid email address';
    if (control.errors['minlength']) return `Minimum ${control.errors['minlength'].requiredLength} characters`;
    return 'Invalid input';
  }

  async onSubmit() {
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    try {
      const { email, password } = this.registerForm.value;
      await this.auth.signUp(email, password);
      this.router.navigate(['/workspace/dashboard']);
    } catch (err: any) {
      console.error(err);
      if (err?.code === 'auth/email-already-in-use') {
        alert('An account with this email already exists.');
      } else {
        alert('Registration failed. Please try again.');
      }
    } finally {
      this.isLoading = false;
    }
  }

  async onGoogleSignUp() {
    this.isLoading = true;
    try {
      const result = await this.auth.signInWithGoogle();
      const email = result.user?.email || '';
      const isGov = email.includes('supremecourt') || email.includes('gov');
      this.router.navigate([isGov ? '/gov/dashboard' : '/workspace/dashboard']);
    } catch (err: any) {
      if (err?.code !== 'auth/popup-closed-by-user') {
        alert('Google sign-up failed. Try again.');
      }
    } finally {
      this.isLoading = false;
    }
  }

  onSwitchToLogin() {
    this.switchToLogin.emit();
  }
}
