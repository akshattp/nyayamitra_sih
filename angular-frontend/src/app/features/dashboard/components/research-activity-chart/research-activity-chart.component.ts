import { Component, AfterViewInit, ViewChild, ElementRef, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);

@Component({
  selector: 'app-research-activity-chart',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './research-activity-chart.component.html'
})
export class ResearchActivityChartComponent implements AfterViewInit, OnDestroy {
  @ViewChild('chartCanvas') chartCanvas!: ElementRef<HTMLCanvasElement>;
  chart: any;

  legends = [
    { label: 'Sessions', color: '#2563eb' },
    { label: 'Citations', color: '#06b6d4' },
    { label: 'Verifications', color: '#4ade80' },
  ];

  ngAfterViewInit() {
    this.createChart();
  }

  ngOnDestroy() {
    if (this.chart) {
      this.chart.destroy();
    }
  }

  createChart() {
    const ctx = this.chartCanvas.nativeElement.getContext('2d');
    if (!ctx) return;

    // Create gradients
    const gradSessions = ctx.createLinearGradient(0, 0, 0, 220);
    gradSessions.addColorStop(0, 'rgba(37, 99, 235, 0.3)');
    gradSessions.addColorStop(1, 'rgba(37, 99, 235, 0)');

    const gradCitations = ctx.createLinearGradient(0, 0, 0, 220);
    gradCitations.addColorStop(0, 'rgba(6, 182, 212, 0.25)');
    gradCitations.addColorStop(1, 'rgba(6, 182, 212, 0)');

    const gradVerif = ctx.createLinearGradient(0, 0, 0, 220);
    gradVerif.addColorStop(0, 'rgba(74, 222, 128, 0.2)');
    gradVerif.addColorStop(1, 'rgba(74, 222, 128, 0)');

    this.chart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: ['03 Aug', '04 Aug', '05 Aug', '06 Aug', '07 Aug', '08 Aug', '09 Aug', '10 Aug', '11 Aug', '12 Aug', '13 Aug', '14 Aug', '15 Aug', '16 Aug'],
        datasets: [
          {
            label: 'Sessions',
            data: [4, 2, 6, 3, 8, 5, 1, 7, 9, 4, 6, 11, 8, 6],
            borderColor: '#2563eb',
            backgroundColor: gradSessions,
            borderWidth: 2,
            fill: true,
            tension: 0.4,
            pointRadius: 0,
            pointHoverRadius: 4
          },
          {
            label: 'Citations',
            data: [12, 6, 18, 9, 24, 15, 4, 21, 28, 13, 17, 33, 26, 19],
            borderColor: '#06b6d4',
            backgroundColor: gradCitations,
            borderWidth: 2,
            fill: true,
            tension: 0.4,
            pointRadius: 0,
            pointHoverRadius: 4
          },
          {
            label: 'Verifications',
            data: [9, 5, 14, 7, 21, 12, 3, 18, 25, 10, 14, 29, 22, 16],
            borderColor: '#4ade80',
            backgroundColor: gradVerif,
            borderWidth: 2,
            fill: true,
            tension: 0.4,
            pointRadius: 0,
            pointHoverRadius: 4
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
          mode: 'index',
          intersect: false,
        },
        plugins: {
          legend: {
            display: false
          },
          tooltip: {
            backgroundColor: 'rgba(255, 255, 255, 0.95)',
            titleColor: '#0f172a',
            bodyColor: '#334155',
            borderColor: 'rgba(0, 0, 0, 0.1)',
            borderWidth: 1,
            padding: 10,
            displayColors: true,
            boxPadding: 4,
            titleFont: { size: 12, weight: 'bold' },
            bodyFont: { size: 11, weight: 'bold' }
          }
        },
        scales: {
          x: {
            grid: {
              display: false,
            },
            border: {
              display: false
            },
            ticks: {
              color: '#64748b',
              font: { size: 11 }
            }
          },
          y: {
            grid: {
              color: 'rgba(255, 255, 255, 0.05)'
            },
            border: {
              display: false,
              dash: [3, 3]
            },
            ticks: {
              color: '#64748b',
              font: { size: 11 }
            }
          }
        }
      }
    });
  }
}
