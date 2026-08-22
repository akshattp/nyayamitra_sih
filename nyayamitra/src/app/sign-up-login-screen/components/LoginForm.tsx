'use client';
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Eye, EyeOff, Loader2, Mail, Lock, AlertCircle } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

interface LoginFormData {
  email: string;
  password: string;
  rememberMe: boolean;
}

interface LoginFormProps {
  onSwitchToRegister: () => void;
}

// Mock credentials for demo
const DEMO_CREDENTIALS = [
  { email: 'priya.sharma@legalfirm.in', password: 'NyayaMitra@2026' },
  { email: 'admin.nyaya@supremecourt.in', password: 'AdminGuard@2026' },
];

export default function LoginForm({ onSwitchToRegister }: LoginFormProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<LoginFormData>({
    defaultValues: { rememberMe: false },
  });

  const onSubmit = async (data: LoginFormData) => {
    setIsLoading(true);

    // Simulate auth delay
    await new Promise((r) => setTimeout(r, 1200));

    // Backend integration point: replace with Firebase signInWithEmailAndPassword
    const validUser = DEMO_CREDENTIALS.find(
      (c) => c.email === data.email && c.password === data.password
    );

    if (!validUser) {
      setIsLoading(false);
      setError('root', {
        message: 'Invalid credentials — use the demo accounts below to sign in',
      });
      return;
    }

    const isGov = validUser.email.includes('supremecourt');

    toast.success(isGov ? 'Welcome back, Admin!' : 'Welcome back, Advocate!', {
      description: 'Redirecting to your dashboard...',
    });
    router.push(isGov ? '/gov/dashboard' : '/dashboard');
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <div className="mb-5">
        <h2 className="text-xl font-bold text-foreground">Welcome back</h2>
        <p className="text-sm text-muted-foreground mt-1">Sign in to your NyayaMitra workspace</p>
      </div>

      {/* Root error */}
      {errors.root && (
        <div className="flex items-start gap-2 rounded-lg p-3 mb-4"
          style={{ background: 'rgba(248,113,113,0.08)', border: '1px solid rgba(248,113,113,0.2)' }}>
          <AlertCircle size={15} className="text-error shrink-0 mt-0.5" />
          <p className="text-sm text-error">{errors.root.message}</p>
        </div>
      )}

      {/* Email */}
      <div className="mb-4">
        <label htmlFor="login-email" className="block text-sm font-medium text-foreground mb-1.5">
          Email Address
        </label>
        <div className="relative">
          <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            placeholder="advocate@legalfirm.in"
            className={`input-field pl-9 ${errors.email ? 'border-error/50 focus:border-error' : ''}`}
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
      <div className="mb-4">
        <div className="flex items-center justify-between mb-1.5">
          <label htmlFor="login-password" className="text-sm font-medium text-foreground">
            Password
          </label>
          <Link href="/forgot-password" className="text-xs text-primary hover:text-accent transition-colors">
            Forgot password?
          </Link>
        </div>
        <div className="relative">
          <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            id="login-password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            placeholder="••••••••••"
            className={`input-field pl-9 pr-10 ${errors.password ? 'border-error/50' : ''}`}
            {...register('password', {
              required: 'Password is required',
              minLength: { value: 6, message: 'Password must be at least 6 characters' },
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
        {errors.password && (
          <p className="text-xs text-error mt-1 flex items-center gap-1">
            <AlertCircle size={11} />{errors.password.message}
          </p>
        )}
      </div>

      {/* Remember me */}
      <div className="flex items-center gap-2 mb-5">
        <input
          id="remember-me"
          type="checkbox"
          className="w-4 h-4 rounded"
          style={{ accentColor: 'var(--primary)' }}
          {...register('rememberMe')}
        />
        <label htmlFor="remember-me" className="text-sm text-muted-foreground">
          Keep me signed in for 30 days
        </label>
      </div>

      {/* Submit */}
      <button
        type="submit"
        disabled={isLoading}
        className="btn-primary w-full justify-center py-3"
        style={{ minWidth: '200px' }}
      >
        {isLoading ? (
          <>
            <Loader2 size={16} className="animate-spin" />
            <span>Signing in...</span>
          </>
        ) : (
          'Sign In to NyayaMitra'
        )}
      </button>

      <p className="text-center text-sm text-muted-foreground mt-4">
        New to NyayaMitra?{' '}
        <button
          type="button"
          onClick={onSwitchToRegister}
          className="text-primary hover:text-accent font-medium transition-colors"
        >
          Create an account
        </button>
      </p>
    </form>
  );
}