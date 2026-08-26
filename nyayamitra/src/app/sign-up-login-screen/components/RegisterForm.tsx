'use client';
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Eye, EyeOff, Loader2, Mail, Lock, User, AlertCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

interface RegisterFormData {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
  agreeTerms: boolean;
}

interface RegisterFormProps {
  onSwitchToLogin: () => void;
}

function getPasswordStrength(password: string): { score: number; label: string; color: string } {
  let score = 0;
  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  if (password.length >= 12) score++;

  if (score <= 1) return { score, label: 'Weak', color: 'bg-error' };
  if (score <= 2) return { score, label: 'Fair', color: 'bg-warning' };
  if (score <= 3) return { score, label: 'Good', color: 'bg-primary' };
  return { score, label: 'Strong', color: 'bg-success' };
}

export default function RegisterForm({ onSwitchToLogin }: RegisterFormProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<RegisterFormData>();

  const passwordValue = watch('password', '');
  const strength = getPasswordStrength(passwordValue);

  const onSubmit = async (data: RegisterFormData) => {
    setIsLoading(true);
    try {
      const { createUserWithEmailAndPassword } = await import('firebase/auth');
      const { auth } = await import('@/services/firebase');
      await createUserWithEmailAndPassword(auth, data.email, data.password);
      toast.success('Account created!', {
        description: 'Welcome to NyayaMitra. Your workspace is ready.',
      });
      router.push('/dashboard');
    } catch (err: any) {
      setIsLoading(false);
      const msg =
        err?.code === 'auth/email-already-in-use'
          ? 'An account with this email already exists.'
          : 'Registration failed. Please try again.';
      toast.error(msg);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <div className="mb-5">
        <h2 className="text-xl font-bold text-foreground">Create your account</h2>
        <p className="text-sm text-muted-foreground mt-1">Start your legal research journey</p>
      </div>

      {/* Google Sign-Up */}
      <button
        type="button"
        onClick={async () => {
          setIsLoading(true);
          try {
            const { signInWithPopup, GoogleAuthProvider } = await import('firebase/auth');
            const { auth } = await import('@/services/firebase');
            const provider = new GoogleAuthProvider();
            await signInWithPopup(auth, provider);
            toast.success('Account ready!', { description: 'Signed up with Google.' });
            router.push('/dashboard');
          } catch (err: any) {
            setIsLoading(false);
            if (err?.code !== 'auth/popup-closed-by-user') {
              toast.error('Google sign-up failed. Try again.');
            }
          }
        }}
        disabled={isLoading}
        className="w-full flex items-center justify-center gap-3 py-2.5 px-4 rounded-xl text-sm font-medium transition-all disabled:opacity-50 mb-3"
        style={{ background: 'var(--muted)', border: '1px solid var(--border)', color: 'var(--foreground)' }}
      >
        <svg width="18" height="18" viewBox="0 0 18 18" xmlns="http://www.w3.org/2000/svg">
          <path d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.874 2.684-6.615z" fill="#4285F4" />
          <path d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z" fill="#34A853" />
          <path d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332z" fill="#FBBC05" />
          <path d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.958L3.964 6.29C4.672 4.163 6.656 3.58 9 3.58z" fill="#EA4335" />
        </svg>
        Continue with Google
      </button>

      {/* Divider */}
      <div className="flex items-center gap-3 mb-3">
        <div className="flex-1 h-px" style={{ background: 'var(--muted)' }} />
        <span className="text-xs text-muted-foreground">or sign up with email</span>
        <div className="flex-1 h-px" style={{ background: 'var(--muted)' }} />
      </div>

      {/* Full Name */}
      <div className="mb-3.5">
        <label htmlFor="reg-fullname" className="block text-sm font-medium text-foreground mb-1.5">
          Full Name
        </label>
        <div className="relative">
          <User size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            id="reg-fullname"
            type="text"
            autoComplete="name"
            placeholder="Adv. Priya Sharma"
            className={`input-field !pl-9 ${errors.fullName ? 'border-error/50' : ''}`}
            {...register('fullName', {
              required: 'Full name is required',
              minLength: { value: 3, message: 'Name must be at least 3 characters' },
            })}
          />
        </div>
        {errors.fullName && (
          <p className="text-xs text-error mt-1 flex items-center gap-1">
            <AlertCircle size={11} />{errors.fullName.message}
          </p>
        )}
      </div>

      {/* Email */}
      <div className="mb-3.5">
        <label htmlFor="reg-email" className="block text-sm font-medium text-foreground mb-1.5">
          Email Address
        </label>
        <div className="relative">
          <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            id="reg-email"
            type="email"
            autoComplete="email"
            placeholder="advocate@legalfirm.in"
            className={`input-field !pl-9 ${errors.email ? 'border-error/50' : ''}`}
            {...register('email', {
              required: 'Email is required',
              pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Enter a valid email address' },
            })}
          />
        </div>
        {errors.email && (
          <p className="text-xs text-error mt-1 flex items-center gap-1">
            <AlertCircle size={11} />{errors.email.message}
          </p>
        )}
      </div>

      {/* Password */}
      <div className="mb-3.5">
        <label htmlFor="reg-password" className="block text-sm font-medium text-foreground mb-1.5">
          Password
        </label>
        <div className="relative">
          <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            id="reg-password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            placeholder="Minimum 8 characters"
            className={`input-field !pl-9 !pr-10 ${errors.password ? 'border-error/50' : ''}`}
            {...register('password', {
              required: 'Password is required',
              minLength: { value: 8, message: 'Password must be at least 8 characters' },
            })}
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
          </button>
        </div>
        {passwordValue && (
          <div className="mt-2">
            <div className="flex gap-1 mb-1">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={`strength-bar-${i}`}
                  className={`h-1 flex-1 rounded-full transition-all duration-300 ${i <= strength.score ? strength.color : 'bg-white/10'
                    }`}
                />
              ))}
            </div>
            <p className="text-xs text-muted-foreground">
              Password strength: <span className={`font-medium ${strength.label === 'Strong' ? 'text-success' :
                strength.label === 'Good' ? 'text-primary' :
                  strength.label === 'Fair' ? 'text-warning' : 'text-error'
                }`}>{strength.label}</span>
            </p>
          </div>
        )}
        {errors.password && (
          <p className="text-xs text-error mt-1 flex items-center gap-1">
            <AlertCircle size={11} />{errors.password.message}
          </p>
        )}
      </div>

      {/* Confirm password */}
      <div className="mb-4">
        <label htmlFor="reg-confirm" className="block text-sm font-medium text-foreground mb-1.5">
          Confirm Password
        </label>
        <div className="relative">
          <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            id="reg-confirm"
            type={showConfirm ? 'text' : 'password'}
            autoComplete="new-password"
            placeholder="Re-enter password"
            className={`input-field !pl-9 !pr-10 ${errors.confirmPassword ? 'border-error/50' : ''}`}
            {...register('confirmPassword', {
              required: 'Please confirm your password',
              validate: (val) => val === passwordValue || 'Passwords do not match',
            })}
          />
          <button
            type="button"
            onClick={() => setShowConfirm(!showConfirm)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
            aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
          >
            {showConfirm ? <EyeOff size={15} /> : <Eye size={15} />}
          </button>
        </div>
        {errors.confirmPassword && (
          <p className="text-xs text-error mt-1 flex items-center gap-1">
            <AlertCircle size={11} />{errors.confirmPassword.message}
          </p>
        )}
      </div>

      {/* Terms */}
      <div className="mb-5">
        <div className="flex items-start gap-2">
          <input
            id="agree-terms"
            type="checkbox"
            className="w-4 h-4 rounded mt-0.5 shrink-0"
            style={{ accentColor: 'var(--primary)' }}
            {...register('agreeTerms', {
              required: 'You must agree to the terms to continue',
            })}
          />
          <label htmlFor="agree-terms" className="text-xs text-muted-foreground leading-relaxed">
            I agree to NyayaMitra's{' '}
            <a href="#" className="text-primary hover:text-accent transition-colors">Terms of Service</a>
            {' '}and{' '}
            <a href="#" className="text-primary hover:text-accent transition-colors">Privacy Policy</a>
            . I understand that case documents are stored locally and not uploaded to any server.
          </label>
        </div>
        {errors.agreeTerms && (
          <p className="text-xs text-error mt-1 flex items-center gap-1">
            <AlertCircle size={11} />{errors.agreeTerms.message}
          </p>
        )}
      </div>

      {/* Submit */}
      <button
        type="submit"
        disabled={isLoading}
        className="w-full flex items-center justify-center py-3 rounded-xl bg-[var(--primary)] text-white font-medium hover:opacity-90 transition-opacity"
      >
        {isLoading ? (
          <>
            <Loader2 size={16} className="animate-spin" />
            <span>Creating account...</span>
          </>
        ) : (
          'Create NyayaMitra Account'
        )}
      </button>

      <p className="text-center text-sm text-muted-foreground mt-4">
        Already have an account?{' '}
        <button
          type="button"
          onClick={onSwitchToLogin}
          className="text-[var(--primary)] hover:opacity-80 font-medium transition-opacity"
        >
          Sign in
        </button>
      </p>
    </form>
  );
}