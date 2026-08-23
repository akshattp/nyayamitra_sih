'use client';

import React, { useState } from 'react';
import GovSidebar from '@/components/gov/GovSidebar';
import GovPageHeader from '@/components/gov/GovPageHeader';
import ProtectedLayout from '@/components/ProtectedLayout';
import {
  FileText,
  Bell,
  Users,
  Shield,
  MapPin,
  Download,
  Plus,
  Trash2,
  Check,
  ChevronDown,
} from 'lucide-react';

// ── Types ──────────────────────────────────────────────────────────────────
interface RbacUser {
  id: string;
  name: string;
  email: string;
  court: string;
  role: 'judge' | 'registrar' | 'ministry_admin';
}

// ── Mock Data ──────────────────────────────────────────────────────────────
const initialRbacUsers: RbacUser[] = [
  { id: 'u-001', name: 'Justice A.K. Sharma', email: 'aksharma@delhihc.gov.in', court: 'Delhi High Court', role: 'judge' },
  { id: 'u-002', name: 'Registrar P. Nair', email: 'pnair@bombayhc.gov.in', court: 'Bombay High Court', role: 'registrar' },
  { id: 'u-003', name: 'Justice R. Venkatesh', email: 'rvenkatesh@madrashc.gov.in', court: 'Madras High Court', role: 'judge' },
  { id: 'u-004', name: 'Adm. S. Banerjee', email: 'sbanerjee@doj.gov.in', court: 'Ministry of Law & Justice', role: 'ministry_admin' },
  { id: 'u-005', name: 'Justice M. Reddy', email: 'mreddy@tshc.gov.in', court: 'Telangana High Court', role: 'judge' },
  { id: 'u-006', name: 'Registrar K. Patel', email: 'kpatel@gujarathc.gov.in', court: 'Gujarat High Court', role: 'registrar' },
];

const allIndianJurisdictions = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
  'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka',
  'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram',
  'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu',
  'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
  'Delhi', 'Jammu & Kashmir', 'Ladakh', 'Chandigarh', 'Puducherry',
  'Andaman & Nicobar', 'Dadra & Nagar Haveli', 'Lakshadweep',
];

const ROLE_LABELS: Record<string, string> = {
  judge: 'High Court Judge',
  registrar: 'Court Registrar',
  ministry_admin: 'Ministry Admin',
};

// ── Section Header ─────────────────────────────────────────────────────────
function SectionHeader({ icon, title, subtitle }: { icon: React.ReactNode; title: string; subtitle?: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, marginBottom: 20 }}>
      <div
        style={{
          width: 36,
          height: 36,
          borderRadius: 9,
          background: 'rgba(6,182,212,0.1)',
          border: '1px solid rgba(6,182,212,0.2)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
          color: 'var(--accent)',
        }}
      >
        {icon}
      </div>
      <div>
        <h2 style={{ fontSize: 15, fontWeight: 700, color: 'var(--foreground)', margin: 0 }}>{title}</h2>
        {subtitle && <p style={{ fontSize: 12, color: 'var(--muted-foreground)', margin: '3px 0 0' }}>{subtitle}</p>}
      </div>
    </div>
  );
}

// ── Main Page ──────────────────────────────────────────────────────────────
export default function ReportsSettingsPage() {
  // Section 1 — Export Reports
  const [reportType, setReportType] = useState('ministry_briefing');
  const [dateFrom, setDateFrom] = useState('2026-01-01');
  const [dateTo, setDateTo] = useState('2026-08-21');
  const [reportScope, setReportScope] = useState('All India');
  const [generating, setGenerating] = useState(false);
  const [generated, setGenerated] = useState(false);

  // Section 2 — Alert Threshold
  const [threshold, setThreshold] = useState(15);
  const [emailAlert, setEmailAlert] = useState(true);
  const [inAppAlert, setInAppAlert] = useState(true);
  const [alertSaved, setAlertSaved] = useState(false);

  // Section 3 — RBAC
  const [rbacUsers, setRbacUsers] = useState<RbacUser[]>(initialRbacUsers);

  // Section 5 — Pilot Scope
  const [pilotJurisdictions, setPilotJurisdictions] = useState<string[]>([
    'Delhi', 'Maharashtra', 'Tamil Nadu', 'Karnataka', 'Telangana',
    'Gujarat', 'West Bengal', 'Uttar Pradesh',
  ]);
  const [addingJurisdiction, setAddingJurisdiction] = useState('');

  const user = {
    id: 'user-001',
    name: 'Hon. Justice Radhika Menon',
    role: 'ministry_admin' as const,
    court: 'Supreme Court of India',
    jurisdiction: 'National',
    avatarInitials: 'RM',
  };

  const handleGenerateReport = async () => {
    setGenerating(true);
    setGenerated(false);
    // BACKEND INTEGRATION POINT: POST /api/gov/reports/generate
    await new Promise((r) => setTimeout(r, 1600));
    setGenerating(false);
    setGenerated(true);
  };

  const handleSaveAlerts = async () => {
    // BACKEND INTEGRATION POINT: PUT /api/gov/alert-config
    await new Promise((r) => setTimeout(r, 400));
    setAlertSaved(true);
    setTimeout(() => setAlertSaved(false), 2500);
  };

  const handleRoleChange = (userId: string, newRole: RbacUser['role']) => {
    setRbacUsers((prev) => prev.map((u) => u.id === userId ? { ...u, role: newRole } : u));
  };

  const handleAddJurisdiction = () => {
    if (addingJurisdiction && !pilotJurisdictions.includes(addingJurisdiction)) {
      setPilotJurisdictions((prev) => [...prev, addingJurisdiction].sort());
      setAddingJurisdiction('');
    }
  };

  const handleRemoveJurisdiction = (j: string) => {
    setPilotJurisdictions((prev) => prev.filter((x) => x !== j));
  };

  const availableToAdd = allIndianJurisdictions.filter((j) => !pilotJurisdictions.includes(j));

  return (
    <ProtectedLayout>
      <div className="page-layout">
        <GovSidebar user={user} />
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          <GovPageHeader
            user={user}
            title="Reports &amp; Settings"
            subtitle="Export compliance reports, configure alerts, manage access control, and pilot scope"
            lastSync="21 Aug 2026, 14:28 IST"
          />

          <main
            className="flex-1 overflow-y-auto px-6 lg:px-10 py-6 max-w-screen-2xl mx-auto w-full"
            style={{ scrollbarWidth: 'thin', scrollbarColor: '#1E293B transparent' }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>

              {/* ── Section 1: Export Reports ── */}
              <div className="glass-card" style={{ borderRadius: 14, padding: '24px' }}>
                <SectionHeader
                  icon={<FileText size={16} />}
                  title="Exportable Compliance Reports"
                  subtitle="Generate and download statutory compliance reports for ministry briefings and eCourts submissions"
                />

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 20 }}>
                  {/* Report Type */}
                  <div>
                    <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: 'var(--muted-foreground)', marginBottom: 6, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                      Report Type
                    </label>
                    <div style={{ position: 'relative' }}>
                      <select
                        value={reportType}
                        onChange={(e) => setReportType(e.target.value)}
                        style={{
                          width: '100%',
                          padding: '9px 32px 9px 12px',
                          background: 'rgba(15,23,42,0.8)',
                          border: '1px solid var(--border)',
                          borderRadius: 8,
                          color: 'var(--foreground)',
                          fontSize: 13,
                          fontFamily: 'var(--font-sans)',
                          appearance: 'none',
                          cursor: 'pointer',
                        }}
                      >
                        <option value="ministry_briefing">Ministry Briefing</option>
                        <option value="ecourts_phase3">eCourts Phase III Submission</option>
                        <option value="custom">Custom Report</option>
                      </select>
                      <ChevronDown size={13} style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--muted-foreground)', pointerEvents: 'none' }} />
                    </div>
                  </div>

                  {/* Date From */}
                  <div>
                    <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: 'var(--muted-foreground)', marginBottom: 6, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                      From Date
                    </label>
                    <input
                      type="date"
                      value={dateFrom}
                      onChange={(e) => setDateFrom(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '9px 12px',
                        background: 'rgba(15,23,42,0.8)',
                        border: '1px solid var(--border)',
                        borderRadius: 8,
                        color: 'var(--foreground)',
                        fontSize: 13,
                        fontFamily: 'var(--font-sans)',
                        colorScheme: 'dark',
                      }}
                    />
                  </div>

                  {/* Date To */}
                  <div>
                    <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: 'var(--muted-foreground)', marginBottom: 6, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                      To Date
                    </label>
                    <input
                      type="date"
                      value={dateTo}
                      onChange={(e) => setDateTo(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '9px 12px',
                        background: 'rgba(15,23,42,0.8)',
                        border: '1px solid var(--border)',
                        borderRadius: 8,
                        color: 'var(--foreground)',
                        fontSize: 13,
                        fontFamily: 'var(--font-sans)',
                        colorScheme: 'dark',
                      }}
                    />
                  </div>

                  {/* Jurisdiction Scope */}
                  <div>
                    <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: 'var(--muted-foreground)', marginBottom: 6, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                      Jurisdiction Scope
                    </label>
                    <div style={{ position: 'relative' }}>
                      <select
                        value={reportScope}
                        onChange={(e) => setReportScope(e.target.value)}
                        style={{
                          width: '100%',
                          padding: '9px 32px 9px 12px',
                          background: 'rgba(15,23,42,0.8)',
                          border: '1px solid var(--border)',
                          borderRadius: 8,
                          color: 'var(--foreground)',
                          fontSize: 13,
                          fontFamily: 'var(--font-sans)',
                          appearance: 'none',
                          cursor: 'pointer',
                        }}
                      >
                        <option value="All India">All India</option>
                        {pilotJurisdictions.map((j) => (
                          <option key={j} value={j}>{j}</option>
                        ))}
                      </select>
                      <ChevronDown size={13} style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--muted-foreground)', pointerEvents: 'none' }} />
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <button
                    onClick={handleGenerateReport}
                    disabled={generating}
                    style={{
                      padding: '9px 20px',
                      background: generating ? 'rgba(6,182,212,0.3)' : 'var(--accent)',
                      border: 'none',
                      borderRadius: 8,
                      color: '#0B1426',
                      fontSize: 13,
                      fontWeight: 700,
                      cursor: generating ? 'not-allowed' : 'pointer',
                      fontFamily: 'var(--font-sans)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                    }}
                  >
                    <Download size={14} />
                    {generating ? 'Generating…' : 'Generate Report'}
                  </button>
                  {generated && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--compliance-green)', fontSize: 13, fontWeight: 600 }}>
                      <Check size={14} />
                      Report ready — PDF download initiated
                    </div>
                  )}
                </div>
              </div>

              {/* ── Section 2: Alert Threshold ── */}
              <div className="glass-card" style={{ borderRadius: 14, padding: '24px' }}>
                <SectionHeader
                  icon={<Bell size={16} />}
                  title="Alert Threshold Configuration"
                  subtitle="Set when breach-rate alerts are triggered and how they are delivered"
                />

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 24, alignItems: 'flex-end' }}>
                  <div>
                    <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: 'var(--muted-foreground)', marginBottom: 6, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                      Notify when court breach rate exceeds
                    </label>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <input
                        type="number"
                        min={1}
                        max={100}
                        value={threshold}
                        onChange={(e) => setThreshold(Number(e.target.value))}
                        style={{
                          width: 80,
                          padding: '9px 12px',
                          background: 'rgba(15,23,42,0.8)',
                          border: '1px solid var(--border)',
                          borderRadius: 8,
                          color: 'var(--foreground)',
                          fontSize: 14,
                          fontWeight: 700,
                          fontFamily: 'var(--font-sans)',
                          textAlign: 'center',
                        }}
                      />
                      <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--foreground)' }}>%</span>
                    </div>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: 'var(--muted-foreground)', marginBottom: 10, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                      Notification Channels
                    </label>
                    <div style={{ display: 'flex', gap: 16 }}>
                      {[
                        { key: 'email', label: 'Email', checked: emailAlert, onChange: () => setEmailAlert(!emailAlert) },
                        { key: 'inapp', label: 'In-App', checked: inAppAlert, onChange: () => setInAppAlert(!inAppAlert) },
                      ].map((ch) => (
                        <label key={ch.key} style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                          <div
                            onClick={ch.onChange}
                            style={{
                              width: 18,
                              height: 18,
                              borderRadius: 4,
                              border: `1px solid ${ch.checked ? 'var(--accent)' : 'var(--border)'}`,
                              background: ch.checked ? 'rgba(6,182,212,0.15)' : 'transparent',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              cursor: 'pointer',
                              flexShrink: 0,
                            }}
                          >
                            {ch.checked && <Check size={11} style={{ color: 'var(--accent)' }} />}
                          </div>
                          <span style={{ fontSize: 13, color: 'var(--foreground)', fontWeight: 500 }}>{ch.label}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <button
                    onClick={handleSaveAlerts}
                    style={{
                      padding: '9px 18px',
                      background: alertSaved ? 'rgba(74,222,128,0.1)' : 'rgba(30,41,59,0.8)',
                      border: `1px solid ${alertSaved ? 'rgba(74,222,128,0.3)' : 'var(--border)'}`,
                      borderRadius: 8,
                      color: alertSaved ? 'var(--compliance-green)' : 'var(--foreground)',
                      fontSize: 13,
                      fontWeight: 600,
                      cursor: 'pointer',
                      fontFamily: 'var(--font-sans)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      transition: 'all 200ms ease',
                    }}
                  >
                    {alertSaved ? <><Check size={13} /> Saved</> : 'Save Configuration'}
                  </button>
                </div>
              </div>

              {/* ── Section 3: RBAC ── */}
              <div className="glass-card" style={{ borderRadius: 14, overflow: 'hidden' }}>
                <div style={{ padding: '24px 24px 16px' }}>
                  <SectionHeader
                    icon={<Users size={16} />}
                    title="Role-Based Access Control"
                    subtitle="Manage user roles for this jurisdiction — Ministry Admin tier only"
                  />
                </div>
                <div style={{ overflowX: 'auto' }}>
                  <table className="gov-dense" style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr>
                        <th style={{ textAlign: 'left', paddingLeft: 24 }}>Name</th>
                        <th style={{ textAlign: 'left' }}>Email</th>
                        <th style={{ textAlign: 'left' }}>Court</th>
                        <th style={{ textAlign: 'left' }}>Role</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rbacUsers.map((u) => (
                        <tr key={u.id}>
                          <td style={{ paddingLeft: 24 }}>
                            <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--foreground)' }}>{u.name}</span>
                          </td>
                          <td>
                            <span style={{ fontSize: 12, color: 'var(--muted-foreground)', fontFamily: 'var(--font-mono)' }}>{u.email}</span>
                          </td>
                          <td>
                            <span style={{ fontSize: 12, color: 'var(--muted-foreground)' }}>{u.court}</span>
                          </td>
                          <td>
                            <div style={{ position: 'relative', display: 'inline-block' }}>
                              <select
                                value={u.role}
                                onChange={(e) => handleRoleChange(u.id, e.target.value as RbacUser['role'])}
                                style={{
                                  padding: '4px 28px 4px 10px',
                                  background: 'rgba(15,23,42,0.8)',
                                  border: '1px solid var(--border)',
                                  borderRadius: 6,
                                  color: 'var(--foreground)',
                                  fontSize: 12,
                                  fontFamily: 'var(--font-sans)',
                                  appearance: 'none',
                                  cursor: 'pointer',
                                }}
                              >
                                <option value="judge">High Court Judge</option>
                                <option value="registrar">Court Registrar</option>
                                <option value="ministry_admin">Ministry Admin</option>
                              </select>
                              <ChevronDown size={11} style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', color: 'var(--muted-foreground)', pointerEvents: 'none' }} />
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* ── Section 4: DPDP Governance Notice ── */}
              <div
                style={{
                  borderRadius: 14,
                  padding: '20px 24px',
                  background: 'rgba(74,222,128,0.04)',
                  border: '1px solid rgba(74,222,128,0.2)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, marginBottom: 16 }}>
                  <Shield size={16} style={{ color: 'var(--compliance-green)', flexShrink: 0, marginTop: 1 }} />
                  <div>
                    <h2 style={{ fontSize: 15, fontWeight: 700, color: 'var(--compliance-green)', margin: 0 }}>
                      DPDP Data Governance Notice
                    </h2>
                    <p style={{ fontSize: 12, color: 'rgba(74,222,128,0.7)', margin: '3px 0 0' }}>
                      Digital Personal Data Protection Act, 2023 — Compliance Posture
                    </p>
                  </div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {[
                    {
                      title: 'Aggregate-Only Ministry Views',
                      desc: 'All data surfaced at the Ministry tier is aggregated at court/jurisdiction level. No individual litigant records, case content, or personally identifiable information is accessible from this portal.',
                    },
                    {
                      title: 'No Litigant-Level Data at Policy Tier',
                      desc: 'Compliance metrics, pendency counts, and breach alerts are computed server-side and transmitted as aggregate statistics only. Raw case data never leaves the court-level processing boundary.',
                    },
                    {
                      title: 'Session-Scoped Case Processing',
                      desc: 'Any case-level data accessed by advocates via the Lawyer Portal is session-scoped and not retained beyond the active research session. No case content is stored in this portal\'s database.',
                    },
                  ].map((item, i) => (
                    <div
                      key={i}
                      style={{
                        display: 'flex',
                        gap: 12,
                        padding: '12px 14px',
                        background: 'rgba(74,222,128,0.04)',
                        borderRadius: 8,
                        border: '1px solid rgba(74,222,128,0.1)',
                      }}
                    >
                      <div
                        style={{
                          width: 20,
                          height: 20,
                          borderRadius: '50%',
                          background: 'rgba(74,222,128,0.15)',
                          border: '1px solid rgba(74,222,128,0.3)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                          marginTop: 1,
                        }}
                      >
                        <Check size={11} style={{ color: 'var(--compliance-green)' }} />
                      </div>
                      <div>
                        <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--compliance-green)', margin: '0 0 3px' }}>{item.title}</p>
                        <p style={{ fontSize: 12, color: 'rgba(74,222,128,0.7)', margin: 0, lineHeight: 1.6 }}>{item.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* ── Section 5: Pilot Scope ── */}
              <div className="glass-card" style={{ borderRadius: 14, padding: '24px' }}>
                <SectionHeader
                  icon={<MapPin size={16} />}
                  title="Pilot-Scope Deployment Configuration"
                  subtitle="Jurisdictions currently in-scope for this NyayaMitra deployment — Ministry Admin only"
                />

                {/* Current jurisdictions */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 20 }}>
                  {pilotJurisdictions.map((j) => (
                    <div
                      key={j}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                        padding: '5px 10px 5px 12px',
                        background: 'rgba(6,182,212,0.08)',
                        border: '1px solid rgba(6,182,212,0.2)',
                        borderRadius: 9999,
                        fontSize: 12,
                        fontWeight: 600,
                        color: 'var(--accent)',
                      }}
                    >
                      {j}
                      <button
                        onClick={() => handleRemoveJurisdiction(j)}
                        style={{
                          background: 'none',
                          border: 'none',
                          cursor: 'pointer',
                          padding: 0,
                          color: 'rgba(6,182,212,0.5)',
                          display: 'flex',
                          alignItems: 'center',
                          lineHeight: 1,
                        }}
                        aria-label={`Remove ${j}`}
                      >
                        <Trash2 size={11} />
                      </button>
                    </div>
                  ))}
                </div>

                {/* Add jurisdiction */}
                {availableToAdd.length > 0 && (
                  <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                    <div style={{ position: 'relative' }}>
                      <select
                        value={addingJurisdiction}
                        onChange={(e) => setAddingJurisdiction(e.target.value)}
                        style={{
                          padding: '8px 32px 8px 12px',
                          background: 'rgba(15,23,42,0.8)',
                          border: '1px solid var(--border)',
                          borderRadius: 8,
                          color: addingJurisdiction ? 'var(--foreground)' : 'var(--muted-foreground)',
                          fontSize: 13,
                          fontFamily: 'var(--font-sans)',
                          appearance: 'none',
                          cursor: 'pointer',
                          minWidth: 200,
                        }}
                      >
                        <option value="">Select jurisdiction to add…</option>
                        {availableToAdd.map((j) => (
                          <option key={j} value={j}>{j}</option>
                        ))}
                      </select>
                      <ChevronDown size={13} style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--muted-foreground)', pointerEvents: 'none' }} />
                    </div>
                    <button
                      onClick={handleAddJurisdiction}
                      disabled={!addingJurisdiction}
                      style={{
                        padding: '8px 14px',
                        background: addingJurisdiction ? 'rgba(6,182,212,0.1)' : 'rgba(30,41,59,0.5)',
                        border: `1px solid ${addingJurisdiction ? 'rgba(6,182,212,0.25)' : 'var(--border)'}`,
                        borderRadius: 8,
                        color: addingJurisdiction ? 'var(--accent)' : 'var(--muted-foreground)',
                        fontSize: 13,
                        fontWeight: 600,
                        cursor: addingJurisdiction ? 'pointer' : 'not-allowed',
                        fontFamily: 'var(--font-sans)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6,
                      }}
                    >
                      <Plus size={13} />
                      Add
                    </button>
                  </div>
                )}

                <p style={{ fontSize: 11, color: 'var(--muted-foreground)', marginTop: 14 }}>
                  {pilotJurisdictions.length} of {allIndianJurisdictions.length} Indian states/UTs in pilot scope
                </p>
              </div>

            </div>
          </main>
        </div>
      </div>
    </ProtectedLayout>
  );
}
