'use client';
import React, { useState } from 'react';
import LoginForm from './LoginForm';
import RegisterForm from './RegisterForm';
import AuthBrandPanel from './AuthBrandPanel';

export default function AuthScreen() {
  const [activeTab, setActiveTab] = useState<'login' | 'register'>('login');

  return (
    <div
      className="min-h-screen flex bg-grid-pattern"
      style={{ background: 'var(--background)' }}
    >

      {/* Brand panel — left */}
      <div className="hidden lg:flex lg:w-1/2 xl:w-[55%] relative">
        <AuthBrandPanel />
      </div>

      {/* Form panel — right */}
      <div className="w-full lg:w-1/2 xl:w-[45%] flex items-center justify-center p-6 lg:p-12 relative z-10">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="w-8 h-8 flex items-center justify-center">
              <img src="/assets/images/app_logo.png" alt="NyayaMitra Logo" className="w-full h-full object-contain" />
            </div>
            <span className="text-lg font-bold text-foreground">NyayaMitra</span>
          </div>

          {/* Tab switcher */}
          <div
            className="flex rounded-xl p-1 mb-6"
            style={{ background: 'var(--muted)', border: '1px solid var(--border)' }}
            role="tablist"
          >
            {(['login', 'register'] as const).map((tab) => (
              <button
                key={`auth-tab-${tab}`}
                role="tab"
                aria-selected={activeTab === tab}
                onClick={() => setActiveTab(tab)}
                className={`
                  flex-1 py-2.5 px-4 rounded-lg text-sm font-semibold transition-all duration-200
                  ${activeTab === tab
                    ? 'bg-[var(--primary)] text-white shadow-md'
                    : 'text-muted-foreground hover:text-foreground'
                  }
                `}
              >
                {tab === 'login' ? 'Sign In' : 'Create Account'}
              </button>
            ))}
          </div>

          {/* Form card */}
          <div className="glass-card-elevated p-6 shadow-elevated">
            {activeTab === 'login' ? (
              <LoginForm onSwitchToRegister={() => setActiveTab('register')} />
            ) : (
              <RegisterForm onSwitchToLogin={() => setActiveTab('login')} />
            )}
          </div>

          {/* Demo credentials */}
          <DemoCredentials onFill={(email, password) => {
            // Credentials auto-fill handled inside LoginForm via event
          }} />
        </div>
      </div>
    </div>
  );
}

function DemoCredentials({ onFill }: { onFill: (email: string, password: string) => void }) {
  const [copied, setCopied] = useState<string | null>(null);

  const credentials = [
    { role: 'Advocate', email: 'priya.sharma@legalfirm.in', password: 'NyayaMitra@2026' },
    { role: 'Admin', email: 'admin.nyaya@supremecourt.in', password: 'AdminGuard@2026' },
  ];

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(key);
      setTimeout(() => setCopied(null), 2000);
    });
  };

  return (
    <div className="mt-4 rounded-xl p-4"
      style={{ background: 'var(--muted)', border: '1px solid var(--border)' }}>
      <p className="text-xs font-semibold text-primary mb-3 flex items-center gap-1.5">
        <span className="w-1.5 h-1.5 rounded-full bg-primary inline-block" />
        Demo Credentials
      </p>
      <div className="space-y-3">
        {credentials.map((cred) => (
          <div key={`demo-${cred.role}`}
            className="flex flex-col gap-1.5 text-xs rounded-lg p-3"
            style={{ background: 'var(--muted)' }}>
            <div className="flex items-center gap-2">
              <span className="badge badge-info shrink-0">{cred.role}</span>
              <span className="text-muted-foreground flex-1 font-mono truncate">{cred.email}</span>
              <button
                onClick={() => handleCopy(cred.email, `${cred.role}-email`)}
                className="text-muted-foreground hover:text-foreground transition-colors px-1.5 py-0.5 rounded text-2xs bg-background/50"
                title="Copy email"
              >
                {copied === `${cred.role}-email` ? '✓' : 'Copy'}
              </button>
            </div>
            <div className="flex items-center gap-2 ml-14">
              <span className="text-muted-foreground/70 text-2xs uppercase tracking-wider shrink-0">PW:</span>
              <span className="text-foreground flex-1 font-mono">{cred.password}</span>
              <button
                onClick={() => handleCopy(cred.password, `${cred.role}-password`)}
                className="text-muted-foreground hover:text-foreground transition-colors px-1.5 py-0.5 rounded text-2xs bg-background/50"
                title="Copy password"
              >
                {copied === `${cred.role}-password` ? '✓' : 'Copy'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}