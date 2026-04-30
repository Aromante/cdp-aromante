import { Component, OnInit, ChangeDetectorRef, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CdpService } from '../../core/services/cdp.service';
import { CustomerMonthly, CrmPerson, CohortRow, CohortActives } from '../../core/models/cdp.types';
import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);

@Component({
  selector: 'app-audience',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './audience.component.html',
  styleUrl: './audience.component.scss'
})
export class AudienceComponent implements OnInit, AfterViewInit {
  monthly: CustomerMonthly[] = [];
  atRisk: CrmPerson[] = [];
  cohorts: CohortRow[] = [];
  loading = true;
  activeTab: 'monthly' | 'atrisk' | 'cohorts' = 'monthly';
  exporting = false;

  // Cohort matrix state
  cohortMetric: 'revenue' | 'retention' | 'customers' = 'revenue';
  cohortMaxMonths = 24;
  cohortMonths: string[] = [];           // sorted DESC
  cohortMatrix: Record<string, CohortRow[]> = {}; // keyed by cohort_month
  cohortActivesMap: Record<string, number> = {};  // keyed by cohort_month
  matrixExpanded = false;  // collapsed by default — sticky cols are usually enough

  // Extremes (highest/lowest cohort for M1 Ret% and M1 AOV Δ) — computed after load
  bestRetMonth: string | null = null;
  worstRetMonth: string | null = null;
  bestAovMonth: string | null = null;
  worstAovMonth: string | null = null;
  // Top 5 best / worst cohortes by composite score (filtered size >= 1000)
  top5BestMonths: string[] = [];
  top5WorstMonths: string[] = [];

  @ViewChild('monthlyCanvas') monthlyCanvas!: ElementRef<HTMLCanvasElement>;
  private monthlyChart: Chart | null = null;

  // Computed
  latestMonth: CustomerMonthly | null = null;
  avgReturningPct = 0;

  // At Risk sorting
  sortKey: keyof CrmPerson = 'lifetime_spent';
  sortDir: 'asc' | 'desc' = 'desc';
  private readonly sortLabels: Partial<Record<keyof CrmPerson, string>> = {
    canonical_email: 'Email',
    first_name: 'Nombre',
    lifetime_orders: 'Ordenes',
    lifetime_spent: 'Lifetime Spent',
    days_since_last_order: 'Dias sin comprar',
    klaviyo_churn_probability: 'Churn Prob',
    klaviyo_total_clv: 'CLV',
  };

  constructor(private cdp: CdpService, private cdr: ChangeDetectorRef) {}

  ngOnInit() {
    Promise.all([
      this.cdp.getCustomerMonthly(),
      this.cdp.getAudienceAtRisk(500),
      this.cdp.getCohortRevenue(),
      this.cdp.getCohortActives()
    ]).then(([monthly, atRisk, cohorts, actives]) => {
      this.cohorts = cohorts.map(c => ({
        ...c,
        customers: Number(c.customers),
        orders: Number(c.orders),
        revenue: Number(c.revenue),
        months_since: Number(c.months_since)
      }));
      this.cohortActivesMap = {};
      for (const a of actives) {
        this.cohortActivesMap[a.cohort_month] = Number(a.actives_count);
      }
      this.buildCohortMatrix();
      this.monthly = monthly;
      this.atRisk = atRisk.map(p => ({
        ...p,
        lifetime_spent: Number(p.lifetime_spent),
        lifetime_orders: Number(p.lifetime_orders),
        avg_order_value: p.avg_order_value !== null ? Number(p.avg_order_value) : null,
        klaviyo_churn_probability: p.klaviyo_churn_probability !== null && p.klaviyo_churn_probability !== undefined
          ? Number(p.klaviyo_churn_probability) : null,
        klaviyo_total_clv: (p as any).klaviyo_total_clv !== undefined && (p as any).klaviyo_total_clv !== null
          ? Number((p as any).klaviyo_total_clv) : null,
      }));
      if (monthly.length) {
        this.latestMonth = monthly[monthly.length - 1];
        const recent = monthly.slice(-12);
        this.avgReturningPct = recent.reduce((s, m) => s + Number(m.pct_returning_revenue ?? 0), 0) / recent.length;
      }
    }).catch(e => console.error('Audience error:', e))
      .finally(() => { this.loading = false; this.cdr.detectChanges(); this.buildChart(); });
  }

  ngAfterViewInit() {
    if (!this.loading) this.buildChart();
  }

  buildChart() {
    if (!this.monthlyCanvas?.nativeElement || !this.monthly.length) return;
    if (this.monthlyChart) this.monthlyChart.destroy();

    const labels = this.monthly.map(m => {
      const [y, mo] = String(m.mes).split('-').map(Number);
      const d = new Date(y, mo - 1, 1);
      return d.toLocaleDateString('es-MX', { month: 'short', year: '2-digit' });
    });

    this.monthlyChart = new Chart(this.monthlyCanvas.nativeElement, {
      type: 'bar',
      data: {
        labels,
        datasets: [
          {
            label: 'Nuevos',
            data: this.monthly.map(m => Number(m.new_revenue)),
            backgroundColor: '#3b82f680',
            borderRadius: 4,
            stack: 'revenue'
          },
          {
            label: 'Recurrentes',
            data: this.monthly.map(m => Number(m.returning_revenue)),
            backgroundColor: '#22c55e80',
            borderRadius: 4,
            stack: 'revenue'
          }
        ]
      },
      options: {
        responsive: true,
        interaction: { mode: 'index', intersect: false },
        scales: {
          x: { grid: { color: '#2a2a3e' }, ticks: { color: '#6c6c88', font: { size: 10 } } },
          y: {
            grid: { color: '#2a2a3e' }, ticks: { color: '#6c6c88',
              callback: (v: any) => v >= 1_000_000 ? (v / 1_000_000).toFixed(1) + 'M' : v >= 1000 ? (v / 1000).toFixed(0) + 'K' : v
            }
          }
        },
        plugins: {
          legend: { labels: { color: '#a0a0b8', padding: 16, font: { size: 12 } } }
        }
      }
    });
  }

  setTab(tab: 'monthly' | 'atrisk' | 'cohorts') {
    this.activeTab = tab;
    if (tab === 'monthly') setTimeout(() => this.buildChart(), 50);
  }

  // ===== Cohort matrix =====
  buildCohortMatrix() {
    const map: Record<string, CohortRow[]> = {};
    for (const row of this.cohorts) {
      (map[row.cohort_month] ||= []).push(row);
    }
    this.cohortMatrix = map;
    this.cohortMonths = Object.keys(map).sort((a, b) => b.localeCompare(a)); // desc
    this.computeExtremes();
  }

  // Find highest/lowest cohort for M1 Ret% and M1 AOV Δ + top/bottom 5 composite.
  // Only consider cohorts with M2 data (guarantees M1 is complete).
  // Top 5 ranking requires size >= 1000 to filter out noise from tiny cohorts.
  computeExtremes() {
    this.bestRetMonth = null;
    this.worstRetMonth = null;
    this.bestAovMonth = null;
    this.worstAovMonth = null;
    let maxRet = -Infinity, minRet = Infinity;
    let maxAov = -Infinity, minAov = Infinity;
    const scored: Array<{ month: string; score: number }> = [];
    for (const m of this.cohortMonths) {
      const m0 = this.cohortCell(m, 0);
      const m1 = this.cohortCell(m, 1);
      const m2 = this.cohortCell(m, 2);
      if (!m0 || !m1 || !m2 || !m0.customers || !m1.customers) continue;
      const ret = (m1.customers / m0.customers) * 100;
      const m0Aov = m0.revenue / m0.customers;
      const m1Aov = m1.revenue / m1.customers;
      const delta = m0Aov ? ((m1Aov - m0Aov) / m0Aov) * 100 : 0;
      if (ret > maxRet) { maxRet = ret; this.bestRetMonth = m; }
      if (ret < minRet) { minRet = ret; this.worstRetMonth = m; }
      if (delta > maxAov) { maxAov = delta; this.bestAovMonth = m; }
      if (delta < minAov) { minAov = delta; this.worstAovMonth = m; }
      if (m0.customers >= 1000) {
        scored.push({ month: m, score: ret * 2 + delta * 0.3 });
      }
    }
    scored.sort((a, b) => b.score - a.score);
    this.top5BestMonths = scored.slice(0, 5).map(s => s.month);
    this.top5WorstMonths = scored.slice(-5).map(s => s.month);
  }

  cohortColumns(): number[] {
    return Array.from({ length: this.cohortMaxMonths }, (_, i) => i);
  }

  cohortSize(month: string): number {
    return this.cohortMatrix[month]?.find(r => r.months_since === 0)?.customers ?? 0;
  }

  cohortMes0Revenue(month: string): number {
    return this.cohortMatrix[month]?.find(r => r.months_since === 0)?.revenue ?? 0;
  }

  cohortCell(month: string, ms: number): CohortRow | undefined {
    return this.cohortMatrix[month]?.find(r => r.months_since === ms);
  }

  cohortValue(month: string, ms: number): string {
    const cell = this.cohortCell(month, ms);
    if (!cell) return '';
    if (this.cohortMetric === 'revenue') return this.fmt(cell.revenue);
    if (this.cohortMetric === 'customers') return cell.customers.toLocaleString();
    // retention %
    const base = this.cohortMes0Revenue(month);
    if (!base) return '';
    return ((cell.revenue / base) * 100).toFixed(1) + '%';
  }

  cohortIntensity(month: string, ms: number): number {
    // returns 0..1 for heatmap shading
    const cell = this.cohortCell(month, ms);
    if (!cell) return 0;
    if (ms === 0) return 1; // baseline always full
    if (this.cohortMetric === 'retention') {
      const base = this.cohortMes0Revenue(month);
      return base ? Math.min(cell.revenue / base, 1) : 0;
    }
    // For revenue/customers: scale vs cohort's mes0
    if (this.cohortMetric === 'revenue') {
      const base = this.cohortMes0Revenue(month);
      return base ? Math.min(cell.revenue / base, 1) : 0;
    }
    const baseC = this.cohortSize(month);
    return baseC ? Math.min(cell.customers / baseC, 1) : 0;
  }

  cohortBg(month: string, ms: number): string {
    const cell = this.cohortCell(month, ms);
    if (!cell) return 'transparent';
    if (ms === 0) return 'transparent'; // M0 no color, no choca con columnas sticky
    const i = this.cohortIntensity(month, ms);
    // base color teal, alpha scales 0.05..0.85
    const alpha = (0.05 + i * 0.80).toFixed(2);
    return `rgba(34, 197, 94, ${alpha})`;
  }

  cohortMonthLabel(m: string): string {
    // Parse YYYY-MM-DD as local date to avoid UTC timezone shifting back a month
    const [y, mo] = m.split('-').map(Number);
    const d = new Date(y, mo - 1, 1);
    return d.toLocaleDateString('es-MX', { month: 'short', year: '2-digit' });
  }

  setCohortMetric(metric: 'revenue' | 'retention' | 'customers') {
    this.cohortMetric = metric;
  }

  toggleMatrixExpanded() {
    this.matrixExpanded = !this.matrixExpanded;
  }

  cohortTotalRevenue(month: string): number {
    return (this.cohortMatrix[month] ?? []).reduce((a, r) => a + r.revenue, 0);
  }

  cohortActivesCount(month: string): number {
    return this.cohortActivesMap[month] ?? 0;
  }

  cohortActivesPct(month: string): string {
    const size = this.cohortSize(month);
    const actives = this.cohortActivesCount(month);
    if (!size) return '—';
    return ((actives / size) * 100).toFixed(1) + '%';
  }

  // M1 quality signature: retention % and AOV delta vs M0
  m1CustRet(month: string): string {
    const m0 = this.cohortCell(month, 0);
    const m1 = this.cohortCell(month, 1);
    if (!m0 || !m1 || !m0.customers) return '—';
    return ((m1.customers / m0.customers) * 100).toFixed(1) + '%';
  }

  m1CustRetClass(month: string): string {
    const m0 = this.cohortCell(month, 0);
    const m1 = this.cohortCell(month, 1);
    if (!m0 || !m1 || !m0.customers) return '';
    const pct = (m1.customers / m0.customers) * 100;
    // 5 tiers: worst <2%, weak 2-3.5%, neutral 3.5-5%, good 5-7%, excellent >=7%
    if (pct < 2) return 'tier-1';
    if (pct < 3.5) return 'tier-2';
    if (pct < 5) return 'tier-3';
    if (pct < 7) return 'tier-4';
    return 'tier-5';
  }

  m1AovDelta(month: string): string {
    const m0 = this.cohortCell(month, 0);
    const m1 = this.cohortCell(month, 1);
    if (!m0 || !m1 || !m0.customers || !m1.customers) return '—';
    const m0Aov = m0.revenue / m0.customers;
    const m1Aov = m1.revenue / m1.customers;
    if (!m0Aov) return '—';
    const delta = ((m1Aov - m0Aov) / m0Aov) * 100;
    return (delta >= 0 ? '+' : '') + delta.toFixed(0) + '%';
  }

  m1AovDeltaClass(month: string): string {
    const m0 = this.cohortCell(month, 0);
    const m1 = this.cohortCell(month, 1);
    if (!m0 || !m1 || !m0.customers || !m1.customers) return '';
    const m0Aov = m0.revenue / m0.customers;
    const m1Aov = m1.revenue / m1.customers;
    if (!m0Aov) return '';
    const delta = ((m1Aov - m0Aov) / m0Aov) * 100;
    // 5 tiers: bargain <-15%, trade-down -15 to -5%, neutral -5 to +5%, trade-up +5 to +15%, strong trade-up >=+15%
    if (delta < -15) return 'tier-1';
    if (delta < -5) return 'tier-2';
    if (delta < 5) return 'tier-3';
    if (delta < 15) return 'tier-4';
    return 'tier-5';
  }

  recencyBucket(days: number | null): string {
    if (days === null) return 'Sin datos';
    if (days <= 30) return '0-30 dias';
    if (days <= 60) return '31-60 dias';
    if (days <= 90) return '61-90 dias';
    if (days <= 180) return '91-180 dias';
    if (days <= 365) return '181-365 dias';
    return '365+ dias';
  }

  exportCsv() {
    this.exporting = true;
    this.cdp.getAudienceCustomers(5000).then(rows => {
      const header = 'email,first_name,last_name,segment,lifetime_spent,lifetime_orders,days_since_last_order,churn_probability\n';
      const csv = header + rows.map(r =>
        [r.canonical_email, r.first_name, r.last_name, r.primary_stage,
         r.lifetime_spent, r.lifetime_orders, r.days_since_last_order,
         r.klaviyo_churn_probability].join(',')
      ).join('\n');

      const blob = new Blob([csv], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `cdp_customers_${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    }).finally(() => { this.exporting = false; this.cdr.detectChanges(); });
  }

  sortBy(key: keyof CrmPerson) {
    if (this.sortKey === key) {
      this.sortDir = this.sortDir === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortKey = key;
      // Numeric fields default to desc, text fields to asc
      const numericFields: (keyof CrmPerson)[] = ['lifetime_orders', 'lifetime_spent', 'days_since_last_order', 'klaviyo_churn_probability', 'klaviyo_total_clv'];
      this.sortDir = numericFields.includes(key) ? 'desc' : 'asc';
    }
  }

  sortIndicator(key: keyof CrmPerson): string {
    if (this.sortKey !== key) return '';
    return this.sortDir === 'asc' ? '↑' : '↓';
  }

  sortLabel(key: keyof CrmPerson): string {
    return this.sortLabels[key] ?? String(key);
  }

  atRiskSorted(): CrmPerson[] {
    const key = this.sortKey;
    const dir = this.sortDir === 'asc' ? 1 : -1;
    return this.atRisk.slice().sort((a, b) => {
      const av = a[key];
      const bv = b[key];
      if (av === null || av === undefined) return 1;
      if (bv === null || bv === undefined) return -1;
      if (typeof av === 'number' && typeof bv === 'number') return (av - bv) * dir;
      return String(av).localeCompare(String(bv)) * dir;
    });
  }

  pctNewRevenue(m: CustomerMonthly): string {
    const total = Number(m.total_revenue);
    if (!total) return '0';
    return ((Number(m.new_revenue) / total) * 100).toFixed(1);
  }

  fmt(n: number): string {
    if (n >= 1_000_000) return '$' + (n / 1_000_000).toFixed(1) + 'M';
    if (n >= 1_000) return '$' + (n / 1_000).toFixed(0) + 'K';
    return '$' + n.toFixed(0);
  }
}
