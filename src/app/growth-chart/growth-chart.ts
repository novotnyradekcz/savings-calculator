import {
  AfterViewInit,
  Component,
  ElementRef,
  Input,
  OnChanges,
  OnDestroy,
  ViewChild,
  ChangeDetectionStrategy,
} from '@angular/core';
import {
  Chart,
  LineController,
  LineElement,
  PointElement,
  LinearScale,
  Tooltip,
  Filler,
} from 'chart.js';
import { GrowthPoint } from '../savings/savings-projection';

Chart.register(LineController, LineElement, PointElement, LinearScale, Tooltip, Filler);

@Component({
  selector: 'app-growth-chart',
  template: '<div class="chart-container"><canvas #canvas aria-hidden="true"></canvas></div>',
  changeDetection: ChangeDetectionStrategy.Eager,
  styles: '.chart-container { position: relative; height: 300px; width: 100%; }',
})
export class GrowthChart implements AfterViewInit, OnChanges, OnDestroy {
  @Input({ required: true }) points: GrowthPoint[] = [];
  @ViewChild('canvas') private canvas!: ElementRef<HTMLCanvasElement>;
  private chart?: Chart<'line', { x: number; y: number }[]>;

  ngAfterViewInit(): void {
    this.chart = new Chart(this.canvas.nativeElement, {
      type: 'line',
      data: {
        datasets: [
          {
            label: 'Savings',
            data: [],
            borderColor: '#16866a',
            backgroundColor: 'rgba(22, 134, 106, 0.10)',
            borderWidth: 3,
            pointRadius: 0,
            pointHitRadius: 12,
            pointHoverRadius: 5,
            fill: true,
            tension: 0.25,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { intersect: false, mode: 'index' },
        plugins: {
          tooltip: {
            callbacks: {
              title: (items) => `Year ${items[0].parsed.x}`,
              label: (item) => ` ${formatEuros(item.parsed.y ?? 0)}`,
            },
          },
        },
        scales: {
          x: {
            type: 'linear',
            grid: { display: false },
            ticks: { maxTicksLimit: 7, color: '#788a84', font: { size: 11 } },
            title: { display: true, text: 'Years', color: '#788a84' },
            border: { display: false },
          },
          y: {
            beginAtZero: true,
            grid: { color: '#edf2ef' },
            ticks: {
              maxTicksLimit: 5,
              color: '#788a84',
              font: { size: 11 },
              callback: (value) =>
                `€${new Intl.NumberFormat('en-IE', { notation: 'compact', maximumFractionDigits: 1 }).format(Number(value))}`,
            },
            border: { display: false },
          },
        },
      },
    });
    this.updateChart();
  }

  ngOnChanges(): void {
    this.updateChart();
  }

  ngOnDestroy(): void {
    this.chart?.destroy();
  }

  private updateChart(): void {
    if (!this.chart) return;
    this.chart.data.datasets[0].data = this.points.map((point) => ({
      x: point.year,
      y: point.balance,
    }));
    this.chart.update();
  }
}

function formatEuros(value: number): string {
  return new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR' }).format(value);
}
