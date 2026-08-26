import React from 'react';
import type { Metadata, Viewport } from 'next';
import { Manrope } from 'next/font/google';
import '../styles/tailwind.css';
import { Toaster } from 'sonner';
import { ThemeProvider } from '@/components/ThemeProvider';

import { AuthProvider } from '@/contexts/AuthContext';

const manrope = Manrope({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-sans',
  display: 'swap',
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

export const metadata: Metadata = {
  title: 'NyayaMitra — AI Legal Research Copilot for Indian Advocates',
  description: 'NyayaMitra helps Indian advocates research cases, verify citations with NyayaGuard, and generate court-ready legal reports — all with privacy-first local storage.',
  icons: {
    icon: [{ url: '/favicon.ico', type: 'image/x-icon' }],
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={manrope.variable} suppressHydrationWarning>
      <body className={manrope.className}>
        <AuthProvider>
          <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
            {children}
            <Toaster
              position="bottom-right"
              toastOptions={{
                style: {
                  background: 'var(--background)',
                  border: '1px solid var(--border)',
                  color: 'var(--foreground)',
                  fontFamily: 'var(--font-sans)',
                  fontSize: '14px',
                  backdropFilter: 'blur(12px)',
                },
              }}
            />

            <script type="module" async src="https://static.rocket.new/rocket-web.js?_cfg=https%3A%2F%2Fnyayamitra3942back.builtwithrocket.new&_be=https%3A%2F%2Fappanalytics.rocket.new&_v=0.1.20" />
            <script type="module" defer src="https://static.rocket.new/rocket-shot.js?v=0.0.2" />
          </ThemeProvider>
        </AuthProvider>
      </body>
    </html>
  );
}