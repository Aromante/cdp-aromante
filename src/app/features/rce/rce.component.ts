import { Component, OnInit, ChangeDetectorRef, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CdpService } from '../../core/services/cdp.service';
import { RceSnapshot } from '../../core/models/cdp.types';

interface CellMeta {
  label: string;
  color: string;
  description: string;
  action: string;
  gridRow: number;
  gridCol: number;
  segment: string;
  type: 'customer' | 'non_customer';
}

interface SegmentMeta {
  label: string;
  color: string;
  description: string;
  action: string;
  gridRow: number;  // 1=high eng, 2=low eng
  gridCol: number;  // 1=lost, 2=fading, 3=recent
}

interface ArrowDef {
  x1: number; y1: number;
  x2: number; y2: number;
}

@Component({
  selector: 'app-rce',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './rce.component.html',
  styleUrl: './rce.component.scss'
})
export class RceComponent implements OnInit {
  @ViewChild('rceGrid', { static: false }) rceGridRef!: ElementRef<HTMLElement>;
  @ViewChild('segGrid', { static: false }) segGridRef!: ElementRef<HTMLElement>;

  data: RceSnapshot[] = [];
  loading = true;
  totalProfiles = 0;
  totalCustomers = 0;
  totalNonCustomers = 0;
  hoveredCell: string | null = null;
  hoveredSeg: string | null = null;
  arrowDef: ArrowDef | null = null;
  level: 0 | 1 = 1; // 0=12 cells, 1=6 segments (default)

  // --- Level 0: 12-cell grid ---
  readonly cells: CellMeta[] = [
    // Row 1: High engagement, Customer
    { label: 'Cold Loyal',     color: '#7c3aed', description: 'Clientes con alto engagement que se enfrían (0 opens 90d)', action: 'Winback VIP, oferta exclusiva',               gridRow: 1, gridCol: 1, segment: 'slipping_away', type: 'customer' },
    { label: 'Loyal Reader',   color: '#1e40af', description: 'Clientes fieles, 13+ opens, sin clicks',                   action: 'Mejorar CTAs, cross-sell, contenido premium',  gridRow: 1, gridCol: 2, segment: 'loyal_reader',  type: 'customer' },
    { label: 'VIP',            color: '#1e3a8a', description: 'Clientes top: 13+ opens, clickean, compran',               action: 'Retener, early access, programa VIP',          gridRow: 1, gridCol: 3, segment: 'champion',      type: 'customer' },
    // Row 2: High engagement, Non-customer
    { label: 'Slipping Away',  color: '#a78bfa', description: 'Leads enganchados que se enfrían (0 opens 90d)',      action: 'Oferta primera compra urgente',                gridRow: 2, gridCol: 1, segment: 'slipping_away', type: 'non_customer' },
    { label: 'Window Shopper', color: '#3b82f6', description: 'Leads que leen todo (13+ opens) pero no clickean',    action: 'CTAs directos, incentivo primera compra',      gridRow: 2, gridCol: 2, segment: 'loyal_reader',  type: 'non_customer' },
    { label: 'Hot Prospect',   color: '#2563eb', description: 'Leads super enganchados: 13+ opens y clickean',      action: 'Conversion flow, descuento primera compra',    gridRow: 2, gridCol: 3, segment: 'champion',      type: 'non_customer' },
    // Row 3: Low engagement, Customer
    { label: 'Ghost Buyer',    color: '#6d28d9', description: 'Clientes que dejaron de abrir emails (0 opens 180d)',       action: 'Winback, cambio de canal (WA/SMS)',            gridRow: 3, gridCol: 1, segment: 'ghost',          type: 'customer' },
    { label: 'Silent Buyer',   color: '#4f46e5', description: 'Clientes con pocos opens (1-12), sin clicks',              action: 'Re-engagement, subject line A/B',              gridRow: 3, gridCol: 2, segment: 'passive',        type: 'customer' },
    { label: 'Curious Buyer',  color: '#4338ca', description: 'Clientes recientes, pocos opens (1-12) pero clickean',     action: 'Nurture, contenido personalizado',             gridRow: 3, gridCol: 3, segment: 'curious',        type: 'customer' },
    // Row 4: Low engagement, Non-customer
    { label: 'Ghost',          color: '#e0e7ff', description: 'Leads que no abren nada (0 opens 180d)',              action: 'Sunset flow, limpieza eventual',               gridRow: 4, gridCol: 1, segment: 'ghost',          type: 'non_customer' },
    { label: 'Observer',       color: '#a5b4fc', description: 'Leads con pocos opens (1-12), sin clicks',           action: 'Re-engagement, oferta introductoria',          gridRow: 4, gridCol: 2, segment: 'passive',        type: 'non_customer' },
    { label: 'Curious',        color: '#818cf8', description: 'Leads recientes, pocos opens (1-12) pero clickean',  action: 'Onboarding flow, storytelling',                gridRow: 4, gridCol: 3, segment: 'curious',        type: 'non_customer' },
  ];

  // Level 0 movement map
  readonly movementMap: Record<string, { target: string; dir: 'right' | 'up' }> = {
    slipping_away_customer:    { target: 'loyal_reader_customer',     dir: 'right' },
    loyal_reader_customer:     { target: 'champion_customer',         dir: 'right' },
    ghost_customer:            { target: 'passive_customer',          dir: 'right' },
    passive_customer:          { target: 'curious_customer',          dir: 'right' },
    curious_customer:          { target: 'champion_customer',         dir: 'up' },
    champion_non_customer:     { target: 'champion_customer',         dir: 'up' },
    loyal_reader_non_customer: { target: 'loyal_reader_customer',     dir: 'up' },
    slipping_away_non_customer:{ target: 'loyal_reader_non_customer', dir: 'right' },
    curious_non_customer:      { target: 'curious_customer',          dir: 'up' },
    passive_non_customer:      { target: 'curious_non_customer',      dir: 'right' },
    ghost_non_customer:        { target: 'passive_non_customer',      dir: 'right' },
  };

  // --- Level 1: 6 segments (Klaviyo) ---
  readonly segmentOrder = ['slipping_away', 'loyal_reader', 'champion', 'ghost', 'passive', 'curious'];

  readonly segmentMeta: Record<string, SegmentMeta> = {
    champion:      { label: 'Champion',      color: '#1e3a8a', description: '13+ opens, clickean, recientes (<90d)',         action: 'Retener, programa VIP',                    gridRow: 1, gridCol: 3 },
    loyal_reader:  { label: 'Loyal Reader',  color: '#1e40af', description: '13+ opens, sin clicks, recientes (<90d)',      action: 'Mejorar CTAs, contenido premium',          gridRow: 1, gridCol: 2 },
    slipping_away: { label: 'Slipping Away', color: '#7c3aed', description: 'Abrieron en 180d pero no en 90d',              action: 'Winback, oferta urgente',                  gridRow: 1, gridCol: 1 },
    curious:       { label: 'Curious',       color: '#4338ca', description: '1-12 opens, clickean, recientes (<90d)',       action: 'Nurture, contenido personalizado',         gridRow: 3, gridCol: 3 },
    passive:       { label: 'Passive',       color: '#4f46e5', description: '1-12 opens, sin clicks, recientes (<90d)',     action: 'Re-engagement, subject line A/B',          gridRow: 3, gridCol: 2 },
    ghost:         { label: 'Ghost',         color: '#6d28d9', description: '0 opens en 180d',                               action: 'Sunset flow, cambio de canal',             gridRow: 3, gridCol: 1 },
  };

  // Level 1 movement map
  readonly segMovementMap: Record<string, { target: string; dir: 'right' | 'up' }> = {
    slipping_away: { target: 'loyal_reader', dir: 'right' },
    loyal_reader:  { target: 'champion',     dir: 'right' },
    ghost:         { target: 'passive',      dir: 'right' },
    passive:       { target: 'curious',      dir: 'right' },
    curious:       { target: 'champion',     dir: 'up' },
  };

  readonly colLabels = [
    { label: 'Perdido', sub: '180d+ sin abrir' },
    { label: 'Enfriandose', sub: '90-180d' },
    { label: 'Reciente', sub: '<90d' },
  ];

  readonly rowGroupLabels = [
    { rows: [1, 2], label: 'Alto', sub: '13+ opens' },
    { rows: [3, 4], label: 'Bajo', sub: '1-12 opens' },
  ];

  readonly typeLabels = [
    { row: 1, label: 'Cliente' },
    { row: 2, label: 'Lead' },
    { row: 3, label: 'Cliente' },
    { row: 4, label: 'Lead' },
  ];

  constructor(private cdp: CdpService, private cdr: ChangeDetectorRef) {}

  ngOnInit() {
    this.cdp.getRceSnapshot()
      .then(rows => {
        this.data = rows.map(r => ({
          ...r,
          profiles: Number(r.profiles),
          customer_count: Number(r.customer_count),
          non_customer_count: Number(r.non_customer_count),
          customer_pct: Number(r.customer_pct),
          pct_of_total: Number(r.pct_of_total),
        }));
        this.totalProfiles = this.data.reduce((a, r) => a + r.profiles, 0);
        this.totalCustomers = this.data.reduce((a, r) => a + r.customer_count, 0);
        this.totalNonCustomers = this.totalProfiles - this.totalCustomers;
      })
      .catch(e => console.error('RCE error:', e))
      .finally(() => { this.loading = false; this.cdr.detectChanges(); });
  }

  setLevel(l: 0 | 1) {
    this.level = l;
    this.hoveredCell = null;
    this.hoveredSeg = null;
    this.arrowDef = null;
  }

  levelLabel(): string {
    return this.level === 0 ? '12 segmentos' : '6 segmentos';
  }

  getSegment(name: string): RceSnapshot | undefined {
    return this.data.find(d => d.segment === name);
  }

  segRegionStyle(seg: string): { [k: string]: string } {
    const m = this.segmentMeta[seg];
    if (!m) return {};
    const rowEnd = m.gridRow + 2; // span 2 rows
    return {
      'grid-row': `${m.gridRow} / ${rowEnd}`,
      'grid-column': `${m.gridCol}`
    };
  }

  // --- Level 0 helpers ---

  cellId(cell: CellMeta): string {
    return `${cell.segment}_${cell.type}`;
  }

  cellCount(cell: CellMeta): number {
    const s = this.getSegment(cell.segment);
    if (!s) return 0;
    return cell.type === 'customer' ? s.customer_count : s.non_customer_count;
  }

  cellPct(cell: CellMeta): string {
    if (!this.totalProfiles) return '0';
    return ((this.cellCount(cell) / this.totalProfiles) * 100).toFixed(1);
  }

  cellPctOfType(cell: CellMeta): string {
    const total = cell.type === 'customer' ? this.totalCustomers : this.totalNonCustomers;
    if (!total) return '0';
    return ((this.cellCount(cell) / total) * 100).toFixed(1);
  }

  isLightBg(cell: CellMeta): boolean {
    return ['#e0e7ff', '#a5b4fc', '#a78bfa', '#818cf8'].includes(cell.color);
  }

  typeLabel(cell: CellMeta): string {
    return cell.type === 'customer' ? 'Cliente' : 'Lead';
  }

  fmtNum(n: number): string {
    if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + 'M';
    if (n >= 1_000) return (n / 1_000).toFixed(1) + 'K';
    return n.toLocaleString();
  }

  // --- Level 1 helpers ---

  segProfiles(seg: string): number {
    const s = this.getSegment(seg);
    return s ? s.profiles : 0;
  }

  segPct(seg: string): string {
    if (!this.totalProfiles) return '0';
    return ((this.segProfiles(seg) / this.totalProfiles) * 100).toFixed(1);
  }

  // --- Arrow & hover: Level 0 ---

  onCellEnter(cell: CellMeta) {
    this.hoveredCell = this.cellId(cell);
    this.cdr.detectChanges();
    requestAnimationFrame(() => {
      this.recalcArrow('cell');
      this.cdr.detectChanges();
    });
  }

  onCellLeave() {
    this.hoveredCell = null;
    this.arrowDef = null;
  }

  getMovementTarget(id: string): string | null {
    return this.movementMap[id]?.target ?? null;
  }

  getMovementTargetLabel(id: string): string {
    const targetId = this.getMovementTarget(id);
    if (!targetId) return '';
    const cell = this.cells.find(c => this.cellId(c) === targetId);
    return cell ? `${cell.label} (${this.typeLabel(cell)})` : '';
  }

  isCellDimmed(cell: CellMeta): boolean {
    if (!this.hoveredCell || !this.movementMap[this.hoveredCell]) return false;
    const id = this.cellId(cell);
    if (id === this.hoveredCell) return false;
    if (id === this.movementMap[this.hoveredCell].target) return false;
    return true;
  }

  isCellTarget(cell: CellMeta): boolean {
    if (!this.hoveredCell || !this.movementMap[this.hoveredCell]) return false;
    return this.cellId(cell) === this.movementMap[this.hoveredCell].target;
  }

  // --- Arrow & hover: Level 1 ---

  onSegEnter(seg: string) {
    this.hoveredSeg = seg;
    this.cdr.detectChanges();
    requestAnimationFrame(() => {
      this.recalcArrow('seg');
      this.cdr.detectChanges();
    });
  }

  onSegLeave() {
    this.hoveredSeg = null;
    this.arrowDef = null;
  }

  getSegMovementTarget(seg: string): string | null {
    return this.segMovementMap[seg]?.target ?? null;
  }

  isSegDimmed(seg: string): boolean {
    if (!this.hoveredSeg || !this.segMovementMap[this.hoveredSeg]) return false;
    if (seg === this.hoveredSeg) return false;
    if (seg === this.segMovementMap[this.hoveredSeg].target) return false;
    return true;
  }

  isSegTarget(seg: string): boolean {
    if (!this.hoveredSeg || !this.segMovementMap[this.hoveredSeg]) return false;
    return seg === this.segMovementMap[this.hoveredSeg].target;
  }

  // --- Shared arrow calc ---

  private recalcArrow(mode: 'cell' | 'seg') {
    this.arrowDef = null;
    const grid = mode === 'cell' ? this.rceGridRef?.nativeElement : this.segGridRef?.nativeElement;
    if (!grid) return;

    let hovId: string | null;
    let map: Record<string, { target: string; dir: 'right' | 'up' }>;
    let attr: string;

    if (mode === 'cell') {
      hovId = this.hoveredCell;
      map = this.movementMap;
      attr = 'data-cell';
    } else {
      hovId = this.hoveredSeg;
      map = this.segMovementMap;
      attr = 'data-seg';
    }

    if (!hovId || !map[hovId]) return;
    const m = map[hovId];

    const srcEl = grid.querySelector(`[${attr}="${hovId}"]`) as HTMLElement;
    const tgtEl = grid.querySelector(`[${attr}="${m.target}"]`) as HTMLElement;
    if (!srcEl || !tgtEl) return;

    const gRect = grid.getBoundingClientRect();
    const sRect = srcEl.getBoundingClientRect();
    const tRect = tgtEl.getBoundingClientRect();
    const ARROW_LEN = 30;

    if (m.dir === 'right') {
      const edgeX = (sRect.right + tRect.left) / 2 - gRect.left;
      const overlapTop = Math.max(sRect.top, tRect.top);
      const overlapBot = Math.min(sRect.bottom, tRect.bottom);
      const midY = (overlapTop + overlapBot) / 2 - gRect.top;
      this.arrowDef = { x1: edgeX - ARROW_LEN / 2, y1: midY, x2: edgeX + ARROW_LEN / 2, y2: midY };
    } else {
      const edgeY = (tRect.bottom + sRect.top) / 2 - gRect.top;
      const overlapLeft = Math.max(sRect.left, tRect.left);
      const overlapRight = Math.min(sRect.right, tRect.right);
      const midX = (overlapLeft + overlapRight) / 2 - gRect.left;
      this.arrowDef = { x1: midX, y1: edgeY + ARROW_LEN / 2, x2: midX, y2: edgeY - ARROW_LEN / 2 };
    }
  }
}
