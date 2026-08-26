'use client';
import React, { useEffect, useState } from 'react';
import { ThemeToggle } from '@/components/ThemeToggle';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';

export default function AnalyticsContent() {
  const [heatmap, setHeatmap] = useState<any[]>([]);
  const [benchmark, setBenchmark] = useState<any[]>([]);
  const [trend, setTrend] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch('http://localhost:8000/api/gov/analytics/heatmap').then(r => r.json()),
      fetch('http://localhost:8000/api/gov/analytics/benchmark').then(r => r.json()),
      fetch('http://localhost:8000/api/gov/analytics/trend').then(r => r.json())
    ]).then(([h, b, t]) => {
      setHeatmap(h);
      setBenchmark(b);
      setTrend(t);
      setLoading(false);
    }).catch(() => {
      setHeatmap([{ court: 'Delhi HC', compliance_rate: 0.85, case_count: 1200 }, { court: 'Bombay HC', compliance_rate: 0.72, case_count: 950 }, { court: 'Madras HC', compliance_rate: 0.65, case_count: 800 }]);
      setBenchmark([{ court: 'Delhi HC', compliance_rate: 85 }, { court: 'Bombay HC', compliance_rate: 72 }]);
      setTrend([{ date: 'Jan', pendency_count: 1400 }, { date: 'Feb', pendency_count: 1350 }, { date: 'Mar', pendency_count: 1300 }]);
      setLoading(false);
    });
  }, []);

  return (
    <div className="min-h-screen pb-20 bg-grid-pattern">
      <header className="sticky top-0 z-30 px-6 lg:px-8 h-16 flex items-center justify-between bg-background/90 border-b border-border backdrop-blur-md">
        <h1 className="text-lg font-bold text-foreground">Jurisdiction Analytics</h1>
        <div className="flex items-center gap-3">
          <ThemeToggle />
        </div>
      </header>

      <div className="px-6 lg:px-8 xl:px-10 py-8 max-w-7xl mx-auto space-y-6">
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Heatmap */}
          <div className="glass-card p-6 flex flex-col h-[400px]">
            <h2 className="text-sm font-bold text-foreground mb-4">Compliance Heatmap</h2>
            {loading ? <div className="m-auto text-muted-foreground">Loading...</div> : (
              <div className="flex-1 grid grid-cols-3 gap-4">
                {heatmap.map((item, i) => {
                  const val = item.compliance_rate;
                  // Color scale: red -> amber -> green
                  const bg = val > 0.8 ? 'bg-success/20 border-success/40' : val > 0.7 ? 'bg-warning/20 border-warning/40' : 'bg-error/20 border-error/40';
                  const text = val > 0.8 ? 'text-success' : val > 0.7 ? 'text-warning' : 'text-error';
                  
                  return (
                    <div key={i} className={`heatmap-cell border p-4 flex flex-col items-center justify-center text-center ${bg}`}>
                      <div className="text-sm font-bold text-foreground mb-2">{item.court}</div>
                      <div className={`text-2xl font-black ${text}`}>{(val * 100).toFixed(1)}%</div>
                      <div className="text-xs text-muted-foreground mt-1">{item.case_count} cases</div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Trend Chart */}
          <div className="glass-card p-6 flex flex-col h-[400px]">
            <h2 className="text-sm font-bold text-foreground mb-4">Historical Pendency Trend</h2>
            {loading ? <div className="m-auto text-muted-foreground">Loading...</div> : (
              <div className="flex-1 w-full min-h-0">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={trend}>
                    <defs>
                      <linearGradient id="colorPendency" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="var(--primary)" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                    <XAxis dataKey="date" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: 'var(--background)', borderColor: 'var(--border)', borderRadius: '8px', color: 'var(--foreground)' }}
                      itemStyle={{ color: 'var(--primary)' }}
                    />
                    <Area type="monotone" dataKey="pendency_count" stroke="var(--primary)" strokeWidth={3} fillOpacity={1} fill="url(#colorPendency)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </div>

        {/* Benchmarking */}
        <div className="glass-card p-6 h-[400px] flex flex-col">
          <h2 className="text-sm font-bold text-foreground mb-4">Cross-Jurisdiction Benchmarking (Compliance %)</h2>
          {loading ? <div className="m-auto text-muted-foreground">Loading...</div> : (
            <div className="flex-1 w-full min-h-0">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={benchmark} layout="vertical" margin={{ top: 0, right: 30, left: 40, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={true} vertical={true} />
                  <XAxis type="number" domain={[0, 100]} stroke="#94a3b8" fontSize={12} />
                  <YAxis dataKey="court" type="category" stroke="#94a3b8" fontSize={12} width={100} />
                  <Tooltip 
                    cursor={{fill: 'var(--muted)'}}
                    contentStyle={{ backgroundColor: 'var(--background)', borderColor: 'var(--border)', borderRadius: '8px', color: 'var(--foreground)' }}
                  />
                  <Bar dataKey="compliance_rate" fill="var(--primary)" radius={[0, 4, 4, 0]} barSize={24} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
