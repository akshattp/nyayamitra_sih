'use client';

import React from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { Scale, ShieldCheck, Clock, CheckCircle2, AlertTriangle, ArrowRight, Building2, ShieldAlert, Gavel, Layers } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)] selection:bg-[var(--primary)]/20 relative overflow-hidden">
      
      {/* Top Header */}
      <header className="fixed top-0 w-full border-b border-[var(--border)] bg-[var(--background)]/80 backdrop-blur-md px-6 py-4 flex items-center justify-between z-50">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-md bg-[var(--primary)] text-white flex items-center justify-center shadow-md">
            <Scale className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-sans text-xl font-bold tracking-tight">
                NyayaMitra AI
              </span>
              <span className="font-mono text-[9px] px-2 py-0.5 rounded font-bold uppercase tracking-wider bg-[var(--primary)]/10 text-[var(--primary)] border border-[var(--primary)]/30">
                COMMERCIAL BENCH
              </span>
            </div>
            <p className="text-[11px] font-mono text-[var(--muted-foreground)] hidden sm:block">
              Assistive Legal Intelligence & Statutory Triage Platform
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-4">
          <Link
            href="/login"
            className="inline-flex items-center space-x-1.5 px-5 py-2 rounded-md bg-[var(--primary)] text-white hover:opacity-90 text-sm font-medium transition-opacity shadow-sm"
          >
            <span>Enter Portal</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="relative pt-32 pb-24">
        
        {/* HERO SECTION */}
        <section className="min-h-[80vh] flex flex-col items-center justify-center px-6 text-center">
          <motion.img 
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            src="/assets/images/app_logo.png" 
            alt="NyayaMitra Logo" 
            className="w-32 h-32 md:w-40 md:h-40 mb-8 object-contain drop-shadow-sm" 
          />
          
          <motion.div 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.8 }}
            className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-[var(--secondary)] border border-[var(--border)] text-xs font-mono text-[var(--primary)] mb-6 shadow-sm"
          >
            <Gavel className="w-4 h-4" />
            <span>COMMERCIAL COURTS ACT, 2015 COMPLIANCE ENGINE</span>
          </motion.div>

          <motion.h1 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.8 }}
            className="font-sans text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight leading-[1.1] max-w-5xl mx-auto"
          >
            Deterministic Statutory Triage & <br/> Zero-Hallucination Legal Intelligence
          </motion.h1>

          <motion.p 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.7, duration: 0.8 }}
            className="font-sans text-lg md:text-xl text-[var(--muted-foreground)] leading-relaxed max-w-3xl mx-auto mt-8"
          >
            NyayaMitra AI powers Indian Commercial Courts with mathematical statutory deadline verification, automated multi-agent case parsing, and <strong className="font-semibold text-[var(--foreground)]">NyayaGuard™</strong> zero-LLM citation verification against authenticated judicial gazettes.
          </motion.p>
        </section>

        {/* CORE PILLARS (SCROLL REVEAL) */}
        <section className="max-w-6xl mx-auto px-6 py-24 relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <PillarCard 
              icon={<Clock />} 
              title="Deterministic Date-Math" 
              delay={0}
              desc="Real commercial court clocks tracking Order VIII Rule 1 (120-day WS limit), Order XV-A Rule 1 (28-day CMH window), and Order XV-A Rule 8 (180-day trial disposal)."
            />
            <PillarCard 
              icon={<Layers />} 
              title="Multi-Agent Brief Pipeline" 
              delay={0.2}
              desc="Automated extraction of undisputed facts, algorithmic issue framing, Bare Act statutory tagging, and grounded legal memorandum drafting."
            />
            <PillarCard 
              icon={<Building2 />} 
              title="Dual-Portal Architecture" 
              delay={0.4}
              desc="Dedicated operational workspace for Senior Counsel & law firms paired with pan-jurisdiction pendency auditing for the Ministry of Law & Registry officers."
            />
          </div>
        </section>

        {/* NYAYAGUARD SHOWCASE */}
        <section className="py-24 px-6 relative z-10">
          <div className="max-w-6xl mx-auto">
            <motion.div 
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              viewport={{ once: true, margin: "-10%" }}
              className="bg-[var(--secondary)] border border-[var(--border)] rounded-2xl p-8 md:p-12 shadow-sm space-y-10"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[var(--border)] pb-6">
                <div>
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-[var(--success)]/10 rounded-lg">
                      <ShieldCheck className="w-8 h-8 text-[var(--success)]" />
                    </div>
                    <h2 className="font-sans text-3xl font-bold">
                      NyayaGuard™ Verification
                    </h2>
                  </div>
                  <p className="text-sm font-mono text-[var(--muted-foreground)] mt-3">
                    Zero-LLM AST parsing against SCC Online, AIR, and Supreme Court canonical hashes.
                  </p>
                </div>
                <div className="flex flex-col items-end space-y-2 font-mono text-xs">
                  <span className="px-3 py-1 bg-[var(--success)]/10 text-[var(--success)] font-bold rounded">100% REPRODUCIBLE</span>
                  <span className="px-3 py-1 bg-[var(--background)] border border-[var(--border)] text-[var(--foreground)] font-bold rounded">NO FABRICATED BENCHES</span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Authentic Example */}
                <motion.div 
                  initial={{ x: -30, opacity: 0 }}
                  whileInView={{ x: 0, opacity: 1 }}
                  transition={{ delay: 0.2, duration: 0.6 }}
                  viewport={{ once: true }}
                  className="p-6 rounded-xl bg-[var(--background)] border-l-4 border-[var(--success)] shadow-sm space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-sm font-bold text-[var(--success)] flex items-center">
                      <CheckCircle2 className="w-5 h-5 mr-2" />
                      AUTHENTICATED RECORD
                    </span>
                  </div>
                  <p className="font-mono text-sm font-semibold">
                    SCG Contracts (India) Pvt. Ltd. v. K.S. Chamankar Infrastructure (2019) 12 SCC 210
                  </p>
                  <div className="text-sm text-[var(--muted-foreground)] leading-relaxed italic bg-[var(--secondary)] p-4 rounded border border-[var(--border)]">
                    "The consequence of forfeiture of right to file the written statement is mandatory on expiry of 120 days from summons service."
                  </div>
                  <div className="text-xs font-mono text-[var(--success)] font-medium flex items-center">
                    <CheckCircle2 className="w-4 h-4 mr-1" />
                    Validated against Order VIII Rule 1 CPC
                  </div>
                </motion.div>

                {/* Hallucinated Example */}
                <motion.div 
                  initial={{ x: 30, opacity: 0 }}
                  whileInView={{ x: 0, opacity: 1 }}
                  transition={{ delay: 0.4, duration: 0.6 }}
                  viewport={{ once: true }}
                  className="p-6 rounded-xl bg-[var(--background)] border-l-4 border-[var(--primary)] shadow-sm space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-sm font-bold text-[var(--primary)] flex items-center">
                      <ShieldAlert className="w-5 h-5 mr-2" />
                      HALLUCINATION INTERCEPTED
                    </span>
                  </div>
                  <p className="font-mono text-sm font-semibold">
                    Vanguard Global Corp v. Union of India (2023) 8 SCC 412
                  </p>
                  <div className="text-sm text-[var(--primary)] leading-relaxed font-sans bg-[var(--secondary)] p-4 rounded border border-[var(--primary)]/20">
                    <strong>Discrepancy:</strong> Phantom citation. No volume exists in SCC 2023. Claimed proposition directly contradicts binding Supreme Court ratio.
                  </div>
                  <div className="text-xs font-mono text-[var(--primary)] font-medium flex items-center">
                    <AlertTriangle className="w-4 h-4 mr-1" />
                    Blocked before entering pleadings
                  </div>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* BOTTOM CTA */}
        <section className="py-24 px-6 relative z-10 text-center">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-10%" }}
            className="max-w-3xl mx-auto space-y-8"
          >
            <h2 className="font-sans text-4xl md:text-5xl font-bold">Ready to modernize your legal workflow?</h2>
            <p className="text-[var(--muted-foreground)] text-lg">Join the beta for India's most secure commercial court analytics and drafting platform.</p>
            <div className="flex flex-col sm:flex-row justify-center items-center gap-4 pt-6">
              <Link
                href="/login"
                className="px-8 py-4 rounded-lg bg-[var(--primary)] text-white hover:opacity-90 text-lg font-medium shadow-md transition-opacity flex items-center justify-center space-x-2"
              >
                <span>Enter The Portal</span>
                <ArrowRight className="w-5 h-5" />
              </Link>
            </div>
          </motion.div>
        </section>

      </main>

      {/* Footer */}
      <footer className="border-t border-[var(--border)] bg-[var(--secondary)] px-6 py-10 text-center relative z-10">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 font-mono text-xs text-[var(--muted-foreground)]">
          <div className="flex items-center space-x-2">
            <Scale className="w-4 h-4 text-[var(--primary)]" />
            <span className="font-bold text-[var(--foreground)]">NyayaMitra AI</span>
            <span>— Indian Commercial Courts Intelligence</span>
          </div>
          <div>
            <span>Order VIII Rule 1 CPC & Commercial Courts Act, 2015 Compliant</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

// Subcomponent for Pillars
function PillarCard({ icon, title, desc, delay }: { icon: React.ReactNode, title: string, desc: string, delay: number }) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-10%" }}
      transition={{ duration: 0.6, delay }}
      className="p-8 rounded-xl bg-[var(--background)] border border-[var(--border)] shadow-sm hover:shadow-md transition-shadow group space-y-4"
    >
      <div className="w-12 h-12 rounded-lg bg-[var(--primary)]/10 text-[var(--primary)] flex items-center justify-center group-hover:scale-110 transition-transform">
        {React.cloneElement(icon as React.ReactElement, { className: 'w-6 h-6' })}
      </div>
      <h3 className="font-sans text-xl font-bold">{title}</h3>
      <p className="text-sm text-[var(--muted-foreground)] leading-relaxed">
        {desc}
      </p>
    </motion.div>
  );
}
