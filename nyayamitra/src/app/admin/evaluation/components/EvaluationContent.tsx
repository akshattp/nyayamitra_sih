'use client';
import React, { useState } from 'react';
import { ThemeToggle } from '@/components/ThemeToggle';
import { BarChart3, TrendingUp, Clock, CheckCircle } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';

const accuracyData = [
  { month: 'Jan', accuracy: 82 },
  { month: 'Feb', accuracy: 85 },
  { month: 'Mar', accuracy: 89 },
  { month: 'Apr', accuracy: 91 },
  { month: 'May', accuracy: 94 },
  { month: 'Jun', accuracy: 96 },
];

const timeData = [
  { month: 'Jan', hours: 45 },
  { month: 'Feb', hours: 38 },
  { month: 'Mar', hours: 30 },
  { month: 'Apr', hours: 25 },
  { month: 'May', hours: 18 },
  { month: 'Jun', hours: 12 },
];

export default function EvaluationContent() {
  const [timeRange, setTimeRange] = useState('6M');

  return (
    <div className="min-h-screen bg-grid-pattern pb-20">
      <header className="sticky top-0 z-30 px-6 lg:px-8 h-16 flex items-center justify-between bg-background/90 border-b border-border backdrop-blur-md"
        >
        <div>
          <h1 className="text-lg font-bold text-foreground">AI Evaluation Metrics</h1>
          <p className="text-xs text-muted-foreground">Monitor performance, accuracy, and efficiency gains</p>
        </div>
        <div className="flex items-center gap-2">
          {['1M', '3M', '6M', '1Y'].map(range => (
            <button
              key={range}
              onClick={() => setTimeRange(range)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                timeRange === range ? 'bg-primary text-primary-foreground' : 'bg-foreground/5 text-muted-foreground hover:bg-foreground/10'
              }`}
            >
              {range}
            </button>
          ))}
        </div>
      </header>

      <div className="px-6 lg:px-8 xl:px-10 py-6 max-w-screen-2xl mx-auto">
        {/* KPIs */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="glass-panel p-5 rounded-xl border border-border">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 rounded-lg bg-success/10 text-success"><CheckCircle size={18} /></div>
              <p className="text-xs font-semibold text-muted-foreground uppercase">AI Accuracy</p>
            </div>
            <h3 className="text-2xl font-bold text-foreground">96.4%</h3>
            <p className="text-xs text-success mt-1 flex items-center gap-1"><TrendingUp size={12} /> +2.4% vs last period</p>
          </div>
          <div className="glass-panel p-5 rounded-xl border border-border">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 rounded-lg bg-primary/10 text-primary"><Clock size={18} /></div>
              <p className="text-xs font-semibold text-muted-foreground uppercase">Avg Draft Time</p>
            </div>
            <h3 className="text-2xl font-bold text-foreground">12m</h3>
            <p className="text-xs text-success mt-1 flex items-center gap-1"><TrendingUp size={12} /> -6m vs last period</p>
          </div>
          <div className="glass-panel p-5 rounded-xl border border-border">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 rounded-lg bg-info/10 text-info"><BarChart3 size={18} /></div>
              <p className="text-xs font-semibold text-muted-foreground uppercase">Citations Found</p>
            </div>
            <h3 className="text-2xl font-bold text-foreground">4,281</h3>
            <p className="text-xs text-muted-foreground mt-1">Across 156 cases</p>
          </div>
          <div className="glass-panel p-5 rounded-xl border border-border">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 rounded-lg text-warning" style={{ background: 'rgba(234, 179, 8, 0.1)' }}><CheckCircle size={18} /></div>
              <p className="text-xs font-semibold text-muted-foreground uppercase">NyayaGuard Fixes</p>
            </div>
            <h3 className="text-2xl font-bold text-foreground">142</h3>
            <p className="text-xs text-muted-foreground mt-1">Hallucinations prevented</p>
          </div>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="glass-panel p-6 rounded-xl border border-border">
            <h3 className="text-sm font-bold text-foreground mb-6 uppercase tracking-wider">Prediction Accuracy Over Time</h3>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={accuracyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                  <XAxis dataKey="month" stroke="rgba(255,255,255,0.3)" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="rgba(255,255,255,0.3)" fontSize={12} tickLine={false} axisLine={false} domain={[0, 100]} tickFormatter={(val) => `${val}%`} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'rgba(15,23,42,0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                    itemStyle={{ color: '#e2e8f0' }}
                  />
                  <Line type="monotone" dataKey="accuracy" stroke="#3b82f6" strokeWidth={3} dot={{ r: 4, fill: '#3b82f6', strokeWidth: 0 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="glass-panel p-6 rounded-xl border border-border">
            <h3 className="text-sm font-bold text-foreground mb-6 uppercase tracking-wider">Hours Saved on Research</h3>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={timeData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                  <XAxis dataKey="month" stroke="rgba(255,255,255,0.3)" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="rgba(255,255,255,0.3)" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'rgba(15,23,42,0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                    itemStyle={{ color: '#e2e8f0' }}
                    cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                  />
                  <Bar dataKey="hours" fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
