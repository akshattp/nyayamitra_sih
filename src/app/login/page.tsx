'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { Shield, Scale, Eye, EyeOff } from 'lucide-react';

export default function LoginPage() {
  const { login, isAuthenticated, isLoading } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // If already authenticated, redirect to dashboard
  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.replace('/');
    }
  }, [isAuthenticated, isLoading, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password.trim()) {
      setError('Please enter your credentials.');
      return;
    }
    setSubmitting(true);
    // BACKEND INTEGRATION POINT: Replace with Firebase signInWithEmailAndPassword
    // Simulate async auth
    await new Promise((r) => setTimeout(r, 600));
    login();
    router.replace('/');
  };

  const handleDemoLogin = async () => {
    setSubmitting(true);
    await new Promise((r) => setTimeout(r, 400));
    login();
    router.replace('/');
  };

  if (isLoading) return null;

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'var(--background)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
        fontFamily: 'var(--font-sans)',
      }}
    >
      {/* Background grid */}
      <div
        style={{
          position: 'fixed',
          inset: 0,
          backgroundImage:
            'linear-gradient(rgba(30,41,59,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(30,41,59,0.3) 1px, transparent 1px)',
          backgroundSize: '40px 40px',
          pointerEvents: 'none',
        }}
      />

      <div style={{ width: '100%', maxWidth: 420, position: 'relative', zIndex: 1 }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 14,
              background: 'rgba(6,182,212,0.1)',
              border: '1px solid rgba(6,182,212,0.25)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 16px',
            }}
          >
            <Scale size={26} style={{ color: 'var(--accent)' }} />
          </div>
          <h1
            style={{
              fontSize: 22,
              fontWeight: 700,
              color: 'var(--foreground)',
              letterSpacing: '-0.02em',
              marginBottom: 4,
            }}
          >
            NyayaMitra
          </h1>
          <p style={{ fontSize: 13, color: 'var(--muted-foreground)', fontWeight: 500 }}>
            Government Portal — Judicial Compliance Command
          </p>
        </div>

        {/* Card */}
        <div
          className="glass-card"
          style={{ borderRadius: 16, padding: 32 }}
        >
          <h2
            style={{
              fontSize: 16,
              fontWeight: 600,
              color: 'var(--foreground)',
              marginBottom: 24,
            }}
          >
            Sign in to your account
          </h2>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {/* Email */}
            <div>
              <label
                htmlFor="email"
                style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--muted-foreground)', marginBottom: 6, letterSpacing: '0.04em', textTransform: 'uppercase' }}
              >
                Email Address
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="judge@courts.gov.in"
                autoComplete="email"
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  background: 'rgba(15,23,42,0.8)',
                  border: '1px solid var(--border)',
                  borderRadius: 8,
                  color: 'var(--foreground)',
                  fontSize: 14,
                  outline: 'none',
                  fontFamily: 'var(--font-sans)',
                }}
              />
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="password"
                style={{ display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--muted-foreground)', marginBottom: 6, letterSpacing: '0.04em', textTransform: 'uppercase' }}
              >
                Password
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  style={{
                    width: '100%',
                    padding: '10px 40px 10px 14px',
                    background: 'rgba(15,23,42,0.8)',
                    border: '1px solid var(--border)',
                    borderRadius: 8,
                    color: 'var(--foreground)',
                    fontSize: 14,
                    outline: 'none',
                    fontFamily: 'var(--font-sans)',
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: 'absolute',
                    right: 12,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    color: 'var(--muted-foreground)',
                    padding: 0,
                    display: 'flex',
                  }}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {error && (
              <p style={{ fontSize: 13, color: 'var(--compliance-red)', margin: 0 }}>{error}</p>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={submitting}
              style={{
                width: '100%',
                padding: '11px 16px',
                background: submitting ? 'rgba(6,182,212,0.4)' : 'var(--accent)',
                border: 'none',
                borderRadius: 8,
                color: '#0B1426',
                fontSize: 14,
                fontWeight: 700,
                cursor: submitting ? 'not-allowed' : 'pointer',
                fontFamily: 'var(--font-sans)',
                transition: 'opacity 150ms ease',
                marginTop: 4,
              }}
            >
              {submitting ? 'Signing in…' : 'Sign In'}
            </button>
          </form>

          {/* Divider */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '20px 0' }}>
            <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
            <span style={{ fontSize: 12, color: 'var(--muted-foreground)' }}>or</span>
            <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
          </div>

          {/* Demo login */}
          <button
            onClick={handleDemoLogin}
            disabled={submitting}
            style={{
              width: '100%',
              padding: '10px 16px',
              background: 'rgba(30,41,59,0.8)',
              border: '1px solid var(--border)',
              borderRadius: 8,
              color: 'var(--foreground)',
              fontSize: 13,
              fontWeight: 600,
              cursor: submitting ? 'not-allowed' : 'pointer',
              fontFamily: 'var(--font-sans)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
            }}
          >
            <Shield size={14} style={{ color: 'var(--compliance-green)' }} />
            Continue as Demo Judge (SIH 2026 Prototype)
          </button>
        </div>

        {/* Footer note */}
        <p style={{ textAlign: 'center', fontSize: 11, color: 'var(--muted-foreground)', marginTop: 20, lineHeight: 1.6 }}>
          Department of Justice · Ministry of Law & Justice, India<br />
          Prototype — SIH 2026 · No real case data
        </p>
      </div>
    </div>
  );
}
