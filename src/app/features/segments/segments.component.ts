import { Component, OnInit, ChangeDetectorRef, ElementRef, ViewChild, AfterViewChecked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CdpService } from '../../core/services/cdp.service';
import { RfmCell, RfmSummary, RfmPersonRow } from '../../core/models/cdp.types';

interface SegmentMeta {
  label: string;
  color: string;
  description: string;
  action: string;
}

interface ArrowDef {
  x1: number; y1: number;
  x2: number; y2: number;
  dir: 'right' | 'up';
}

@Component({
  selector: 'app-segments',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './segments.component.html',
  styleUrl: './segments.component.scss'
})
export class SegmentsComponent implements OnInit, AfterViewChecked {
  @ViewChild('mergedGrid', { static: false }) mergedGridRef!: ElementRef<HTMLElement>;

  grid: RfmCell[] = [];
  summary: RfmSummary[] = [];
  loading = true;
  totalCustomers = 0;
  totalRevenue = 0;
  totalOrders = 0;
  hoveredSegment: string | null = null;
  hoveredCell: { r: number; fm: number } | null = null;
  hoveredMacro: string | null = null;
  expandedSegment: string | null = null;
  // 0 = granular (25 cells), 1 = segments (10), 2 = macro (3)
  level: 0 | 1 | 2 = 0;
  metric: 'revenue' | 'orders' = 'revenue';
  arrowDef: ArrowDef | null = null;
  private needsArrowRecalc = false;

  // Movement map: segment → target segment (next realistic step toward Champions)
  // dir: the direction the arrow points at the shared edge
  readonly movementMap: Record<string, { target: string; dir: 'right' | 'up' }> = {
    loyal:            { target: 'champions',      dir: 'right' },  // shared vertical edge
    active:           { target: 'champions',      dir: 'up' },     // shared horizontal edge at R5
    needs_attention:  { target: 'active',         dir: 'right' },  // shared vertical edge
    new:              { target: 'active',         dir: 'up' },     // shared horizontal edge at R5
    promising:        { target: 'active',         dir: 'up' },     // shared horizontal edge at R4
    almost_lost:      { target: 'promising',      dir: 'right' },  // shared vertical edge
    previously_loyal: { target: 'loyal',          dir: 'right' },  // shared vertical edge
    at_risk:          { target: 'needs_attention', dir: 'right' },  // shared vertical edge at FM3
    dormant:          { target: 'almost_lost',    dir: 'right' },  // shared vertical edge at FM1
  };

  readonly macroGroups: { id: string; label: string; color: string; description: string; segments: string[] }[] = [
    { id: 'actives',   label: 'Actives',   color: '#1e40af', description: 'Champions + Loyal + Active + Needs Attention',   segments: ['champions','loyal','active','needs_attention'] },
    { id: 'recents',   label: 'Recents',   color: '#4f46e5', description: 'New + Promising + Almost Lost',                    segments: ['new','promising','almost_lost'] },
    { id: 'inactives', label: 'Inactives', color: '#e0e7ff', description: 'At Risk + Previously Loyal + Dormant',             segments: ['at_risk','previously_loyal','dormant'] },
  ];

  readonly macroRegions: Record<string, { fmMin: number; fmMax: number; rMin: number; rMax: number }> = {
    actives:   { fmMin: 3, fmMax: 5, rMin: 3, rMax: 5 },
    recents:   { fmMin: 1, fmMax: 2, rMin: 3, rMax: 5 },
    inactives: { fmMin: 1, fmMax: 5, rMin: 1, rMax: 2 },
  };

  readonly segmentOrder: string[] = [
    'champions','loyal','previously_loyal','active','needs_attention',
    'at_risk','new','promising','almost_lost','dormant'
  ];

  readonly segmentRegions: Record<string, { fmMin: number; fmMax: number; rMin: number; rMax: number }> = {
    champions:        { fmMin: 4, fmMax: 5, rMin: 5, rMax: 5 },
    loyal:            { fmMin: 4, fmMax: 5, rMin: 3, rMax: 4 },
    previously_loyal: { fmMin: 4, fmMax: 5, rMin: 1, rMax: 2 },
    active:           { fmMin: 3, fmMax: 3, rMin: 4, rMax: 5 },
    needs_attention:  { fmMin: 3, fmMax: 3, rMin: 3, rMax: 3 },
    at_risk:          { fmMin: 2, fmMax: 3, rMin: 1, rMax: 2 },
    new:              { fmMin: 1, fmMax: 2, rMin: 5, rMax: 5 },
    promising:        { fmMin: 1, fmMax: 2, rMin: 4, rMax: 4 },
    almost_lost:      { fmMin: 1, fmMax: 2, rMin: 3, rMax: 3 },
    dormant:          { fmMin: 1, fmMax: 1, rMin: 1, rMax: 2 },
  };

  readonly rScores = [1, 2, 3, 4, 5];
  readonly fmScores = [5, 4, 3, 2, 1];

  readonly segmentMeta: Record<string, SegmentMeta> = {
    champions:        { label: 'Champions',        color: '#1e3a8a', description: 'Clientes reciente, alta frecuencia y gasto', action: 'Retener con beneficios exclusivos, early access' },
    loyal:            { label: 'Loyal',            color: '#1e40af', description: 'Compradores frecuentes de alto valor',          action: 'Loyalty programs, referidos, cross-sell' },
    active:           { label: 'Active',           color: '#2563eb', description: 'Compras recientes, frecuencia baja-media',      action: 'Activar segunda compra, cross-sell' },
    new:              { label: 'New',              color: '#1d4ed8', description: 'Primera compra muy reciente',                   action: 'Onboarding, welcome flow' },
    promising:        { label: 'Promising',        color: '#3b82f6', description: 'Recientes con potencial bajo',                  action: 'Incentivar recompra con descuento' },
    needs_attention:  { label: 'Needs Attention',  color: '#6366f1', description: 'Valor medio, recencia media',                   action: 'Engagement email, re-engagement' },
    almost_lost:      { label: 'Almost Lost',      color: '#a5b4fc', description: 'Recencia media, valor bajo',                    action: 'Oferta fuerte de reactivacion' },
    at_risk:          { label: 'At Risk',          color: '#93c5fd', description: 'Valor medio, ya no compra hace tiempo',         action: 'Winback campaign urgente' },
    previously_loyal: { label: 'Previously Loyal', color: '#c7d2fe', description: 'Eran de alto valor, ya no compran',             action: 'VIP winback, recuperacion premium' },
    dormant:          { label: 'Dormant',          color: '#e0e7ff', description: 'Bajo valor, muy antiguos',                      action: 'Suppressed list o limpieza' }
  };

  constructor(private cdp: CdpService, private cdr: ChangeDetectorRef) {}

  ngOnInit() {
    Promise.all([
      this.cdp.getRfmGrid(),
      this.cdp.getRfmSummary()
    ])
    .then(([grid, summary]) => {
      this.grid = grid.map(c => ({ ...c, customers: Number(c.customers), total_revenue: Number(c.total_revenue), avg_spent: Number(c.avg_spent), avg_orders: Number(c.avg_orders), avg_days_since_last: Number(c.avg_days_since_last) }));
      this.summary = summary.map(s => ({ ...s, customers: Number(s.customers), pct: Number(s.pct), total_revenue: Number(s.total_revenue), avg_spent: Number(s.avg_spent), avg_orders: Number(s.avg_orders), avg_days_since_last: Number(s.avg_days_since_last) }));
      this.totalCustomers = this.summary.reduce((a, s) => a + s.customers, 0);
      this.totalRevenue = this.summary.reduce((a, s) => a + s.total_revenue, 0);
      this.totalOrders = this.summary.reduce((a, s) => a + Math.round(s.customers * s.avg_orders), 0);
    })
    .catch(e => console.error('RFM error:', e))
    .finally(() => { this.loading = false; this.cdr.detectChanges(); });
  }

  ngAfterViewChecked() {
    if (this.needsArrowRecalc) {
      this.needsArrowRecalc = false;
      this.recalcArrow();
    }
  }

  getCell(r: number, fm: number): RfmCell | undefined {
    return this.grid.find(c => c.r === r && c.fm === fm);
  }

  getSegmentForCell(r: number, fm: number): string {
    if (fm === 5 || fm === 4) {
      if (r === 5) return 'champions';
      if (r >= 3) return 'loyal';
      return 'previously_loyal';
    }
    if (fm === 3) {
      if (r >= 4) return 'active';
      if (r === 3) return 'needs_attention';
      return 'at_risk';
    }
    if (fm === 2) {
      if (r === 5) return 'new';
      if (r === 4) return 'promising';
      if (r === 3) return 'almost_lost';
      return 'at_risk';
    }
    // fm === 1
    if (r === 5) return 'new';
    if (r === 4) return 'promising';
    if (r === 3) return 'almost_lost';
    return 'dormant';
  }

  cellClass(r: number, fm: number): string {
    const seg = this.getSegmentForCell(r, fm);
    const isHovered = this.hoveredCell?.r === r && this.hoveredCell?.fm === fm;
    const inExpandedSeg = this.expandedSegment === seg;
    return 'cell-' + seg
      + (isHovered ? ' highlighted' : '')
      + (inExpandedSeg ? ' in-expanded' : '');
  }

  cellData(r: number, fm: number): RfmCell | undefined {
    return this.getCell(r, fm);
  }

  cellsForSegment(seg: string): RfmCell[] {
    return this.grid
      .filter(c => this.getSegmentForCell(c.r, c.fm) === seg)
      .sort((a, b) => (b.fm - a.fm) || (b.r - a.r));
  }

  toggleExpand(seg: string) {
    this.expandedSegment = this.expandedSegment === seg ? null : seg;
  }

  setLevel(l: number) {
    if (l < 0 || l > 2) return;
    this.level = l as 0 | 1 | 2;
    this.hoveredCell = null;
    this.hoveredSegment = null;
    this.hoveredMacro = null;
    this.arrowDef = null;
  }

  // Segment hover for level 1 — with arrows + dimming
  onSegmentEnter(seg: string) {
    this.hoveredSegment = seg;
    this.needsArrowRecalc = true;
  }

  onSegmentLeave() {
    this.hoveredSegment = null;
    this.arrowDef = null;
  }

  getMovementTarget(seg: string): string | null {
    return this.movementMap[seg]?.target ?? null;
  }

  isSegmentDimmed(seg: string): boolean {
    if (!this.hoveredSegment || this.level !== 1) return false;
    if (seg === this.hoveredSegment) return false;
    const target = this.getMovementTarget(this.hoveredSegment);
    if (target === seg) return false;
    return true;
  }

  isSegmentTarget(seg: string): boolean {
    if (!this.hoveredSegment || this.level !== 1) return false;
    return this.getMovementTarget(this.hoveredSegment) === seg;
  }

  private recalcArrow() {
    if (!this.hoveredSegment || this.level !== 1 || !this.mergedGridRef) {
      this.arrowDef = null;
      return;
    }
    const move = this.movementMap[this.hoveredSegment];
    if (!move) { this.arrowDef = null; return; }

    const gridEl = this.mergedGridRef.nativeElement;
    const srcEl = gridEl.querySelector(`[data-segment="${this.hoveredSegment}"]`) as HTMLElement;
    const dstEl = gridEl.querySelector(`[data-segment="${move.target}"]`) as HTMLElement;
    if (!srcEl || !dstEl) { this.arrowDef = null; return; }

    const gridRect = gridEl.getBoundingClientRect();
    const src = srcEl.getBoundingClientRect();
    const dst = dstEl.getBoundingClientRect();

    const ARROW_LEN = 30;
    let x1: number, y1: number, x2: number, y2: number;

    if (move.dir === 'right') {
      // Arrow at the vertical shared edge (src right / dst left)
      const edgeX = ((src.right + dst.left) / 2) - gridRect.left;
      // Center vertically on the overlapping range
      const overlapTop = Math.max(src.top, dst.top);
      const overlapBot = Math.min(src.bottom, dst.bottom);
      const edgeY = ((overlapTop + overlapBot) / 2) - gridRect.top;
      x1 = edgeX - ARROW_LEN / 2;
      y1 = edgeY;
      x2 = edgeX + ARROW_LEN / 2;
      y2 = edgeY;
    } else {
      // 'up' — arrow at horizontal shared edge (src top / dst bottom)
      const edgeY = ((src.top + dst.bottom) / 2) - gridRect.top;
      // Center horizontally on the overlapping range
      const overlapLeft = Math.max(src.left, dst.left);
      const overlapRight = Math.min(src.right, dst.right);
      const edgeX = ((overlapLeft + overlapRight) / 2) - gridRect.left;
      x1 = edgeX;
      y1 = edgeY + ARROW_LEN / 2;
      x2 = edgeX;
      y2 = edgeY - ARROW_LEN / 2;
    }

    this.arrowDef = { x1, y1, x2, y2, dir: move.dir };
    this.cdr.detectChanges();
  }

  regionStyle(seg: string): { [k: string]: string } {
    const reg = this.segmentRegions[seg];
    if (!reg) return {};
    return this.regionCss(reg.fmMin, reg.fmMax, reg.rMin, reg.rMax);
  }

  macroRegionStyle(id: string): { [k: string]: string } {
    const reg = this.macroRegions[id];
    if (!reg) return {};
    return this.regionCss(reg.fmMin, reg.fmMax, reg.rMin, reg.rMax);
  }

  private regionCss(fmMin: number, fmMax: number, rMin: number, rMax: number): { [k: string]: string } {
    return {
      'grid-row': `${6 - fmMax} / ${7 - fmMin}`,
      'grid-column': `${rMin} / ${rMax + 1}`
    };
  }

  macroTotals(id: string): { customers: number; pct: number; total_revenue: number; avg_spent: number; avg_orders: number; avg_days_since_last: number } {
    const macro = this.macroGroups.find(m => m.id === id);
    if (!macro) return { customers: 0, pct: 0, total_revenue: 0, avg_spent: 0, avg_orders: 0, avg_days_since_last: 0 };
    const rows = this.summary.filter(s => macro.segments.includes(s.segment));
    const customers = rows.reduce((a, s) => a + s.customers, 0);
    const total_revenue = rows.reduce((a, s) => a + s.total_revenue, 0);
    const pct = rows.reduce((a, s) => a + s.pct, 0);
    const wAvg = (key: 'avg_spent' | 'avg_orders' | 'avg_days_since_last') =>
      customers > 0 ? rows.reduce((a, s) => a + (s[key] as number) * s.customers, 0) / customers : 0;
    return {
      customers, pct: Math.round(pct * 10) / 10, total_revenue,
      avg_spent: Math.round(wAvg('avg_spent')),
      avg_orders: Math.round(wAvg('avg_orders') * 10) / 10,
      avg_days_since_last: Math.round(wAvg('avg_days_since_last'))
    };
  }

  getCellColor(r: number, fm: number): string {
    return this.segmentMeta[this.getSegmentForCell(r, fm)]?.color ?? '#2a2a3e';
  }

  cellCustomers(r: number, fm: number): number {
    return this.getCell(r, fm)?.customers ?? 0;
  }

  cellPct(r: number, fm: number): string {
    const n = this.cellCustomers(r, fm);
    if (!this.totalCustomers) return '0';
    return ((n / this.totalCustomers) * 100).toFixed(1);
  }

  cellRevPct(r: number, fm: number): string {
    const cell = this.getCell(r, fm);
    if (!cell || !this.totalRevenue) return '0';
    return ((cell.total_revenue / this.totalRevenue) * 100).toFixed(1);
  }

  cellOrders(r: number, fm: number): number {
    const cell = this.getCell(r, fm);
    if (!cell) return 0;
    return Math.round(cell.customers * cell.avg_orders);
  }

  cellOrdersPct(r: number, fm: number): string {
    if (!this.totalOrders) return '0';
    return ((this.cellOrders(r, fm) / this.totalOrders) * 100).toFixed(1);
  }

  cellMetricPct(r: number, fm: number): string {
    return this.metric === 'revenue' ? this.cellRevPct(r, fm) : this.cellOrdersPct(r, fm);
  }

  segmentRevPct(seg: string): string {
    const s = this.summary.find(x => x.segment === seg);
    if (!s || !this.totalRevenue) return '0';
    return ((s.total_revenue / this.totalRevenue) * 100).toFixed(1);
  }

  segmentOrders(seg: string): number {
    const s = this.summary.find(x => x.segment === seg);
    if (!s) return 0;
    return Math.round(s.customers * s.avg_orders);
  }

  segmentOrdersPct(seg: string): string {
    if (!this.totalOrders) return '0';
    return ((this.segmentOrders(seg) / this.totalOrders) * 100).toFixed(1);
  }

  segmentMetricPct(seg: string): string {
    return this.metric === 'revenue' ? this.segmentRevPct(seg) : this.segmentOrdersPct(seg);
  }

  macroRevPct(id: string): string {
    const macro = this.macroGroups.find(m => m.id === id);
    if (!macro || !this.totalRevenue) return '0';
    const rev = this.summary
      .filter(s => macro.segments.includes(s.segment))
      .reduce((a, s) => a + s.total_revenue, 0);
    return ((rev / this.totalRevenue) * 100).toFixed(1);
  }

  macroOrdersPct(id: string): string {
    const macro = this.macroGroups.find(m => m.id === id);
    if (!macro || !this.totalOrders) return '0';
    const orders = this.summary
      .filter(s => macro.segments.includes(s.segment))
      .reduce((a, s) => a + Math.round(s.customers * s.avg_orders), 0);
    return ((orders / this.totalOrders) * 100).toFixed(1);
  }

  macroMetricPct(id: string): string {
    return this.metric === 'revenue' ? this.macroRevPct(id) : this.macroOrdersPct(id);
  }

  metricLabel(): string {
    return this.metric === 'revenue' ? 'rev' : 'ord';
  }

  levelLabel(): string {
    return this.level === 0 ? 'Cuadrantes' : this.level === 1 ? 'Segmentos' : 'Grupos';
  }

  segmentTotals(seg: string): RfmSummary | undefined {
    return this.summary.find(s => s.segment === seg);
  }

  segmentLabel(seg: string): string {
    return this.segmentMeta[seg]?.label ?? seg;
  }

  segmentColor(seg: string): string {
    return this.segmentMeta[seg]?.color ?? '#6c4ab6';
  }

  fmt(n: number): string {
    if (n >= 1_000_000) return '$' + (n / 1_000_000).toFixed(1) + 'M';
    if (n >= 1_000) return '$' + (n / 1_000).toFixed(0) + 'K';
    return '$' + n.toFixed(0);
  }

  rLabel(r: number): string {
    const labels: Record<number, string> = { 5: '0-90 d', 4: '91-120 d', 3: '121-180 d', 2: '181-365 d', 1: '>365 d' };
    return labels[r];
  }

  fmLabel(fm: number): string {
    const letters: Record<number, string> = { 5: 'A', 4: 'B', 3: 'C', 2: 'D', 1: 'E' };
    return letters[fm] ?? fm.toString();
  }

  cellCode(r: number, fm: number): string {
    return this.fmLabel(fm) + r;
  }

  // CSV Download
  downloadingSegment: string | null = null;
  downloadError: string | null = null;

  private buildCsv(rows: RfmPersonRow[]): string {
    const headers = ['email','phone','whatsapp','first_name','last_name','orders','total_spent','aov','last_order','days_since_last','clv','churn_prob','r_score','fm_score','segment'];
    const csvRows = rows.map(r => [
      r.canonical_email ?? '',
      r.canonical_phone ?? '',
      r.wa_phone ?? '',
      r.first_name ?? '',
      r.last_name ?? '',
      r.lifetime_orders,
      r.lifetime_spent,
      r.avg_order_value ?? '',
      r.last_order_date ?? '',
      r.days_since_last_order ?? '',
      r.klaviyo_total_clv ?? '',
      r.klaviyo_churn_probability ?? '',
      r.rfm_r_score,
      r.rfm_fm_score,
      r.rfm_segment
    ].map(v => `"${String(v).replace(/"/g, '""')}"`).join(','));
    return [headers.join(','), ...csvRows].join('\n');
  }

  private triggerDownload(csv: string, filename: string) {
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  async downloadSegmentCsv(segment: string) {
    this.downloadingSegment = segment;
    this.downloadError = null;
    try {
      const rows = await this.cdp.getRfmSegmentPersons(segment);
      if (!rows.length) {
        this.downloadError = `Sin datos para segmento "${segment}"`;
        return;
      }
      this.triggerDownload(
        this.buildCsv(rows),
        `rfm_${segment}_${new Date().toISOString().slice(0, 10)}.csv`
      );
    } catch (e: any) {
      console.error('CSV download error:', e);
      this.downloadError = e?.message ?? 'Error al descargar CSV';
    } finally {
      this.downloadingSegment = null;
      this.cdr.detectChanges();
    }
  }

  async downloadAllCsv() {
    this.downloadingSegment = '__all__';
    this.downloadError = null;
    try {
      const allRows: RfmPersonRow[] = [];
      for (const seg of this.segmentOrder) {
        const rows = await this.cdp.getRfmSegmentPersons(seg);
        allRows.push(...rows);
      }
      if (!allRows.length) {
        this.downloadError = 'Sin datos para exportar';
        return;
      }
      // Deduplicate by email in case same person appears in multiple segments
      const seen = new Set<string>();
      const unique = allRows.filter(r => {
        const key = r.canonical_email ?? r.canonical_phone ?? Math.random().toString();
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
      this.triggerDownload(
        this.buildCsv(unique),
        `rfm_all_${new Date().toISOString().slice(0, 10)}.csv`
      );
    } catch (e: any) {
      console.error('CSV download all error:', e);
      this.downloadError = e?.message ?? 'Error al descargar CSV';
    } finally {
      this.downloadingSegment = null;
      this.cdr.detectChanges();
    }
  }
}
