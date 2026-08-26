import { Component, OnInit, OnDestroy, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule, BarChart3, TrendingUp, Clock, CheckCircle, Trophy, Briefcase, Star } from 'lucide-angular';
import { Chart, ChartConfiguration, registerables } from 'chart.js';

Chart.register(...registerables);

@Component({
  selector: 'app-evaluation',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  templateUrl: './evaluation.component.html',
  styleUrls: ['./evaluation.component.css']
})
export class EvaluationComponent implements AfterViewInit, OnDestroy {
  @ViewChild('accuracyChart') accuracyChartRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('timeChart') timeChartRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('outcomesChart') outcomesChartRef!: ElementRef<HTMLCanvasElement>;

  private accuracyChart: Chart | null = null;
  private timeChart: Chart | null = null;
  private outcomesChart: Chart | null = null;

  icons = {
    BarChart3,
    TrendingUp,
    Clock,
    CheckCircle,
    Trophy,
    Briefcase,
    Star
  };

  timeRange = '6M';
  timeRanges = ['1M', '3M', '6M', '1Y'];

  performanceData = [
    { month: 'Jan', winRate: 75 },
    { month: 'Feb', winRate: 78 },
    { month: 'Mar', winRate: 80 },
    { month: 'Apr', winRate: 83 },
    { month: 'May', winRate: 85 },
    { month: 'Jun', winRate: 88 },
  ];

  casesData = [
    { month: 'Jan', cases: 12 },
    { month: 'Feb', cases: 18 },
    { month: 'Mar', cases: 24 },
    { month: 'Apr', cases: 30 },
    { month: 'May', cases: 35 },
    { month: 'Jun', cases: 42 },
  ];

  recentPerformance = [
    { client: 'TechCorp Solutions', type: 'IP Litigation', status: 'Won', date: '2026-08-15', revenue: '₹4,50,000' },
    { client: 'Sharma Properties', type: 'Real Estate Dispute', status: 'Settled', date: '2026-08-12', revenue: '₹1,20,000' },
    { client: 'Mehta Group', type: 'Breach of Contract', status: 'Pending', date: '2026-08-05', revenue: '₹3,00,000' },
    { client: 'Rao Logistics', type: 'Employment Law', status: 'Won', date: '2026-07-28', revenue: '₹2,50,000' },
  ];

  setTimeRange(range: string) {
    this.timeRange = range;
  }

  ngAfterViewInit() {
    this.initAccuracyChart();
    this.initTimeChart();
    this.initOutcomesChart();
  }

  ngOnDestroy() {
    if (this.accuracyChart) this.accuracyChart.destroy();
    if (this.timeChart) this.timeChart.destroy();
    if (this.outcomesChart) this.outcomesChart.destroy();
  }

  private initAccuracyChart() {
    const ctx = this.accuracyChartRef.nativeElement.getContext('2d');
    if (!ctx) return;

    const config: ChartConfiguration = {
      type: 'line',
      data: {
        labels: this.performanceData.map(d => d.month),
        datasets: [{
          label: 'Win Rate (%)',
          data: this.performanceData.map(d => d.winRate),
          borderColor: '#7A1C1C',
          backgroundColor: '#7A1C1C',
          tension: 0.4,
          borderWidth: 3,
          pointRadius: 4,
          pointBackgroundColor: '#7A1C1C',
          pointBorderWidth: 0,
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          y: {
            min: 0,
            max: 100,
            grid: {
              color: 'rgba(0, 0, 0, 0.05)',
            },
            ticks: {
              color: '#64748b',
              callback: (value) => `${value}%`
            },
            border: { display: false }
          },
          x: {
            grid: {
              display: false
            },
            ticks: {
              color: '#64748b'
            },
            border: { display: false }
          }
        },
        plugins: {
          legend: {
            display: false
          },
          tooltip: {
            backgroundColor: 'rgba(255, 255, 255, 0.95)',
            titleColor: '#0f172a',
            bodyColor: '#334155',
            borderColor: 'rgba(0,0,0,0.1)',
            borderWidth: 1,
            padding: 10,
            callbacks: {
              label: (ctx) => `Win Rate: ${ctx.raw}%`
            }
          }
        }
      }
    };
    this.accuracyChart = new Chart(ctx, config);
  }

  private initTimeChart() {
    const ctx = this.timeChartRef.nativeElement.getContext('2d');
    if (!ctx) return;

    const config: ChartConfiguration = {
      type: 'bar',
      data: {
        labels: this.casesData.map(d => d.month),
        datasets: [{
          label: 'Cases Handled',
          data: this.casesData.map(d => d.cases),
          backgroundColor: '#10b981',
          borderRadius: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          y: {
            beginAtZero: true,
            grid: {
              color: 'rgba(0, 0, 0, 0.05)',
            },
            ticks: {
              color: '#64748b',
            },
            border: { display: false }
          },
          x: {
            grid: {
              display: false
            },
            ticks: {
              color: '#64748b'
            },
            border: { display: false }
          }
        },
        plugins: {
          legend: {
            display: false
          },
          tooltip: {
            backgroundColor: 'rgba(255, 255, 255, 0.95)',
            titleColor: '#0f172a',
            bodyColor: '#334155',
            borderColor: 'rgba(0,0,0,0.1)',
            borderWidth: 1,
            padding: 10,
          }
        }
      }
    };
    this.timeChart = new Chart(ctx, config);
  }

  private initOutcomesChart() {
    const ctx = this.outcomesChartRef.nativeElement.getContext('2d');
    if (!ctx) return;

    const config: any = {
      type: 'doughnut',
      data: {
        labels: ['Won', 'Settled', 'Pending', 'Lost'],
        datasets: [{
          data: [45, 30, 15, 10],
          backgroundColor: ['#10b981', '#3b82f6', '#f59e0b', '#ef4444'],
          borderWidth: 0,
          hoverOffset: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '75%',
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              color: '#64748b',
              usePointStyle: true,
              padding: 20
            }
          },
          tooltip: {
            backgroundColor: 'rgba(255, 255, 255, 0.95)',
            titleColor: '#0f172a',
            bodyColor: '#334155',
            borderColor: 'rgba(0,0,0,0.1)',
            borderWidth: 1,
            padding: 10,
          }
        }
      }
    };
    this.outcomesChart = new Chart(ctx, config);
  }
}
