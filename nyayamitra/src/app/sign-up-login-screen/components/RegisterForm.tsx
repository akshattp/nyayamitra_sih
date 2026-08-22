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
    await new Promise((r) => setTimeout(r, 1500));

    // Backend integration point: replace with Firebase createUserWithEmailAndPassword + Firestore UserProfile
    toast.success('Account created!', {
      description: 'Welcome to NyayaMitra. Your workspace is ready.',
    });
    router.push('/dashboard');
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <div className="mb-5">
        <h2 className="text-xl font-bold text-foreground">Create your account</h2>
        <p className="text-sm text-muted-foreground mt-1">Start your legal research journey</p>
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
            className={`input-field pl-9 ${errors.fullName ? 'border-error/50' : ''}`}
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
            className={`input-field pl-9 ${errors.email ? 'border-error/50' : ''}`}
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
            className={`input-field pl-9 pr-10 ${errors.password ? 'border-error/50' : ''}`}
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
                  className={`h-1 flex-1 rounded-full transition-all duration-300 ${
                    i <= strength.score ? strength.color : 'bg-white/10'
                  }`}
                />
              ))}
            </div>
            <p className="text-xs text-muted-foreground">
              Password strength: <span className={`font-medium ${
                strength.label === 'Strong' ? 'text-success' :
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
            className={`input-field pl-9 pr-10 ${errors.confirmPassword ? 'border-error/50' : ''}`}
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
        className="btn-primary w-full justify-center py-3"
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
          className="text-primary hover:text-accent font-medium transition-colors"
        >
          Sign in
        </button>
      </p>
    </form>
  );
}