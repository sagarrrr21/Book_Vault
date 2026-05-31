import {
  Component,
  OnInit,
  OnDestroy,
  ViewChild,
  ElementRef,
  inject,
  signal,
  DestroyRef
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subscription } from 'rxjs';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatCardModule } from '@angular/material/card';
import { MatGridListModule } from '@angular/material/grid-list';
import { MatIconModule } from '@angular/material/icon';
import { Chart, registerables } from 'chart.js';
import { IRecord } from '../../models/record';
import { map } from 'rxjs';
import { ISummary } from '../../models/summary';
import { dashboardConstant } from '../../constants/dashboard.constant';
Chart.register(...registerables);
import { ChangeDetectorRef } from '@angular/core';
import { ThemeService } from '../../services/theme.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DashboardService } from '../../services/dashboard.service';
import { EStatus } from '../../enum/status';

@Component({
  selector: 'app-dashboard-component',
  imports: [CommonModule, MatToolbarModule, MatCardModule, MatGridListModule, MatIconModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent implements OnInit, OnDestroy {
  @ViewChild('genreCanvas') genreCanvasRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('statusCanvas') statusCanvasRef!: ElementRef<HTMLCanvasElement>;

  records!: IRecord[];
  summary: ISummary = {
    total: 0,
    owned: 0,
    wishlist: 0,
    sold: 0
  };
  private dashboardSrv = inject(DashboardService);
  private cdr = inject(ChangeDetectorRef);
  private themeSrv = inject(ThemeService);

  private destroyRef = inject(DestroyRef);

  private genreChart!: Chart;
  private statusChart!: Chart;
  private subscriptions: Subscription = new Subscription();
  activeColor = signal<string>('');

  ngOnInit() {
    this.getRecords();
    this.getThemes();
  }

  constructor() {
    this.themeSrv.backgroundColor.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (data) => {
        this.activeColor.set(data);
      }
    });
  }

  ngOnDestroy() {
    this.genreChart?.destroy();
    this.statusChart?.destroy();
    this.subscriptions.unsubscribe();
  }

  private getThemes(): void {
    this.themeSrv
      .getCurrentTheme()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (theme) => {
          this.activeColor.set(theme.backgroundColor);
        }
      });
  }

  private getRecords(): void {
    const recordsSub = this.dashboardSrv
      .getDashboardData()
      .pipe(
        map((data) => {
          const records = data.records;
          const statuses = data.statuses;

          return {
            records,
            summary: {
              total: records.length,

              owned: statuses.filter((s) => s.status === EStatus.Owned).length,

              wishlist: statuses.filter((s) => s.status === EStatus.Wishlist).length,

              sold: statuses.filter((s) => s.status === EStatus.Owned).length
            }
          };
        })
      )
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data) => {
          this.records = data.records;
          this.summary = data.summary;

          this.cdr.detectChanges();

          if (this.genreCanvasRef && this.statusCanvasRef) {
            this.initCharts(this.records, this.summary);
          }
        }
      });

    this.subscriptions.add(recordsSub);
  }

  private initCharts(records: IRecord[], summary: ISummary): void {
    this.genreChart?.destroy();
    this.statusChart?.destroy();

    this.createGenreChart(records);
    this.createStatusChart(summary);
  }

  private createGenreChart(records: IRecord[]): void {
    if (!this.genreCanvasRef) {
      return;
    }

    const genreMap: Record<string, number> = records.reduce(
      (acc, rec) => {
        acc[rec.genre] = (acc[rec.genre] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>
    );

    this.genreChart = new Chart(this.genreCanvasRef.nativeElement, {
      type: 'doughnut',
      data: {
        labels: Object.keys(genreMap),
        datasets: [
          {
            data: Object.values(genreMap),
            backgroundColor: [
              '#3f51b5',
              '#e91e63',
              '#ffc107',
              '#4caf50',
              '#9c27b0',
              '#00bcd4',
              '#1ee9d5',
              '#b3e91e'
            ]
          }
        ]
      },
      options: { responsive: true, plugins: { legend: { position: 'bottom' } } }
    });
  }

  private createStatusChart(summary: ISummary): void {
    if (!this.statusCanvasRef) {
      return;
    }

    this.statusChart = new Chart(this.statusCanvasRef.nativeElement, {
      type: 'bar',
      data: {
        labels: [
          dashboardConstant.TotalRecord,
          dashboardConstant.Owned,
          dashboardConstant.Wishlist,
          dashboardConstant.Sold
        ],
        datasets: [
          {
            label: 'Inventory Status',
            data: [summary.total, summary.owned, summary.wishlist, summary.sold],
            backgroundColor: ['#7ccfc8', '#3f51b5', '#ffc107', '#f44336']
          }
        ]
      },
      options: { responsive: true }
    });
  }
}
