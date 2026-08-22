'use client';
import React, { useState } from 'react';
import { ThemeToggle } from '@/components/ThemeToggle';
import { User, Settings, Shield, Bell, Save } from 'lucide-react';

const tabs = [
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'preferences', label: 'Preferences', icon: Settings },
  { id: 'security', label: 'Security', icon: Shield },
  { id: 'notifications', label: 'Notifications', icon: Bell },
];

export default function SettingsContent() {
  const [activeTab, setActiveTab] = useState('profile');

  return (
    <div className="min-h-screen bg-grid-pattern pb-20">
      <header className="sticky top-0 z-30 px-6 lg:px-8 h-16 flex items-center justify-between bg-background/90 border-b border-border backdrop-blur-md"
        >
        <div>
          <h1 className="text-lg font-bold text-foreground">Settings</h1>
          <p className="text-xs text-muted-foreground">Manage your account and application preferences</p>
        </div>
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <button className="btn-primary text-sm py-2 px-4 gap-2">
            <Save size={14} />
            Save Changes
          </button>
        </div>
      </header>

      <div className="px-6 lg:px-8 xl:px-10 py-8 max-w-5xl mx-auto flex flex-col md:flex-row gap-8">
        {/* Settings Sidebar */}
        <div className="w-full md:w-64 shrink-0 space-y-1">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                activeTab === tab.id
                  ? 'bg-primary/10 text-primary border border-primary/20'
                  : 'text-muted-foreground hover:bg-foreground/5 hover:text-foreground border border-transparent'
              }`}
            >
              <tab.icon size={18} />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Main Content Area */}
        <div className="flex-1 glass-panel p-6 lg:p-8 rounded-xl border border-border">
          {activeTab === 'profile' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-bold text-foreground">Profile Information</h2>
                <p className="text-sm text-muted-foreground mt-1">Update your personal details and public profile.</p>
              </div>
              <div className="border-t border-border pt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1.5 uppercase">First Name</label>
                  <input type="text" className="input-field w-full py-2.5" defaultValue="Priya" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1.5 uppercase">Last Name</label>
                  <input type="text" className="input-field w-full py-2.5" defaultValue="Sharma" />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-muted-foreground mb-1.5 uppercase">Email Address</label>
                  <input type="email" className="input-field w-full py-2.5" defaultValue="priya.sharma@legalfirm.in" />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-muted-foreground mb-1.5 uppercase">Bio</label>
                  <textarea className="input-field w-full py-3 h-24 resize-none" defaultValue="Senior Advocate specializing in Constitutional and Criminal law." />
                </div>
              </div>
            </div>
          )}

          {activeTab === 'preferences' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-bold text-foreground">Application Preferences</h2>
                <p className="text-sm text-muted-foreground mt-1">Customize your NyayaMitra experience.</p>
              </div>
              <div className="border-t border-border pt-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-medium text-foreground">Dark Mode</h3>
                    <p className="text-xs text-muted-foreground">Toggle dark mode on or off.</p>
                  </div>
                  <div className="w-10 h-5 bg-primary rounded-full relative cursor-pointer">
                    <div className="w-4 h-4 bg-white rounded-full absolute right-0.5 top-0.5" />
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-medium text-foreground">Compact View</h3>
                    <p className="text-xs text-muted-foreground">Decrease spacing in tables and lists.</p>
                  </div>
                  <div className="w-10 h-5 bg-foreground/10 rounded-full relative cursor-pointer">
                    <div className="w-4 h-4 bg-white rounded-full absolute left-0.5 top-0.5" />
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'security' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-bold text-foreground">Security</h2>
                <p className="text-sm text-muted-foreground mt-1">Manage your passwords and 2FA settings.</p>
              </div>
              <div className="border-t border-border pt-6 space-y-6">
                <div>
                  <button className="btn-ghost py-2 px-4 border border-border text-sm">Change Password</button>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-foreground mb-2">Two-Factor Authentication</h3>
                  <p className="text-xs text-muted-foreground mb-3">Add an extra layer of security to your account.</p>
                  <button className="btn-primary py-2 px-4 text-sm">Enable 2FA</button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'notifications' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-bold text-foreground">Notifications</h2>
                <p className="text-sm text-muted-foreground mt-1">Choose what updates you want to receive.</p>
              </div>
              <div className="border-t border-border pt-6 space-y-4">
                {[
                  { title: 'Case Updates', desc: 'Get notified when a case status changes' },
                  { title: 'NyayaGuard Alerts', desc: 'Critical alerts regarding citations and hallucinations' },
                  { title: 'Weekly Reports', desc: 'Summary of your workspace activity' },
                ].map((notif, i) => (
                  <div key={i} className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-medium text-foreground">{notif.title}</h3>
                      <p className="text-xs text-muted-foreground">{notif.desc}</p>
                    </div>
                    <div className="w-10 h-5 bg-primary rounded-full relative cursor-pointer">
                      <div className="w-4 h-4 bg-white rounded-full absolute right-0.5 top-0.5" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
