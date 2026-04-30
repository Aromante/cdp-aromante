import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CdpService } from '../../core/services/cdp.service';
import { OverviewStats } from '../../core/models/cdp.types';

@Component({
  selector: 'app-overview',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './overview.component.html',
  styleUrl: './overview.component.scss'
})
export class OverviewComponent implements OnInit {
  stats: OverviewStats | null = null;
  loading = true;
  error: string | null = null;

  constructor(private cdp: CdpService, private cdr: ChangeDetectorRef) {}

  ngOnInit() {
    this.cdp.getOverviewStats()
      .then(stats => {
        this.stats = stats;
        console.log('CDP stats loaded:', stats);
      })
      .catch((e: any) => {
        this.error = e.message ?? 'Error loading data';
        console.error('CDP error:', e);
      })
      .finally(() => {
        this.loading = false;
        this.cdr.detectChanges();
      });
  }

  pct(part: number, total: number): string {
    if (!total) return '0';
    return ((part / total) * 100).toFixed(1);
  }

  stageLabel(stage: string): string {
    const labels: Record<string, string> = {
      lead: 'Leads',
      first_time_buyer: 'Primera compra',
      repeat_customer: 'Recurrente',
      vip: 'VIP'
    };
    return labels[stage] ?? stage;
  }

  sourceLabel(source: string): string {
    const labels: Record<string, string> = {
      shopify: 'Shopify',
      klaviyo: 'Klaviyo',
      manychat: 'ManyChat',
      tidio: 'Tidio'
    };
    return labels[source] ?? source;
  }

  sourceIcon(source: string): string {
    const icons: Record<string, string> = {
      shopify: '🛍️',
      klaviyo: '📧',
      manychat: '💬',
      tidio: '🎧'
    };
    return icons[source] ?? '📌';
  }
}
