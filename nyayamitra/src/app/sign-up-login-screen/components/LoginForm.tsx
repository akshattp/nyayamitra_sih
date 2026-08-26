'use client';
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Eye, EyeOff, Loader2, Mail, Lock, AlertCircle } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { signInWithEmailAndPassword, signInWithPopup, GoogleAuthProvider, createUserWithEmailAndPassword } from 'firebase/auth';
import { auth } from '@/services/firebase';

interface LoginFormData {
  email: string;
  password: string;
  rememberMe: boolean;
}

interface LoginFormProps {
  onSwitchToRegister: () => void;
}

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
    try {
      let loginSuccessful = false;
      try {
        await signInWithEmailAndPassword(auth, data.email, data.password);
        loginSuccessful = true;
      } catch (err: any) {
        const isDemo = data.email === 'priya.sharma@legalfirm.in' || data.email === 'admin.nyaya@supremecourt.in';
        if (isDemo && (err?.code === 'auth/user-not-found' || err?.code === 'auth/invalid-credential')) {
          // Auto-create the demo user if it doesn't exist yet
          await createUserWithEmailAndPassword(auth, data.email, data.password);
          loginSuccessful = true;
        } else {
          throw err; // Re-throw for normal error handling
        }
      }

      if (loginSuccessful) {
        const isGov = data.email.includes('supremecourt') || data.email.includes('gov');
        toast.success(isGov ? 'Welcome back, Admin!' : 'Welcome back, Advocate!', {
          description: 'Redirecting to your dashboard...',
        });
        router.push(isGov ? '/gov/dashboard' : '/dashboard');
      }
    } catch (err: any) {
      setIsLoading(false);
      const code = err?.code || '';
      const msg = err?.message || 'Sign in failed. Please try again.';
      setError('root', { message: msg });
    }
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
          style={{ background: 'rgba(248,113,113,0.15)', border: '1px solid rgba(248,113,113,0.2)' }}>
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
            className={`input-field !pl-9 ${errors.email ? 'border-error/50 focus:border-error' : ''}`}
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
          <Link href="/forgot-password" className="text-xs text-[var(--primary)] hover:opacity-80 transition-opacity">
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
            className={`input-field !pl-9 !pr-10 ${errors.password ? 'border-error/50' : ''}`}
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

      {/* Google Sign-In */}
      <button
        type="button"
        onClick={async () => {
          setIsLoading(true);
          try {
            const provider = new GoogleAuthProvider();
            const result = await signInWithPopup(auth, provider);
            const isGov = result.user.email?.includes('supremecourt') || result.user.email?.includes('gov');
            toast.success('Welcome!', { description: 'Signed in with Google.' });
            router.push(isGov ? '/gov/dashboard' : '/dashboard');
          } catch (err: any) {
            setIsLoading(false);
            if (err?.code !== 'auth/popup-closed-by-user') {
              setError('root', { message: 'Google sign-in failed. Try again.' });
            }
          }
        }}
        disabled={isLoading}
        className="w-full flex items-center justify-center gap-3 py-2.5 px-4 rounded-xl text-sm font-medium transition-all disabled:opacity-50"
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
      <div className="flex items-center gap-3 my-1">
        <div className="flex-1 h-px" style={{ background: 'var(--muted)' }} />
        <span className="text-xs text-muted-foreground">or</span>
        <div className="flex-1 h-px" style={{ background: 'var(--muted)' }} />
      </div>

      {/* Submit */}
      <button
        type="submit"
        disabled={isLoading}
        className="w-full flex items-center justify-center py-3 rounded-xl bg-[var(--primary)] text-white font-medium hover:opacity-90 transition-opacity"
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
          className="text-[var(--primary)] hover:opacity-80 font-medium transition-opacity"
        >
          Create an account
        </button>
      </p>
    </form>
  );
}