import { Injectable } from '@angular/core';
import { SupabaseService } from './supabase.service';
import { CrmPerson, OverviewStats, SegmentSummary, CustomerMonthly, RfmCell, RfmSummary, CohortRow, CohortActives, RceSnapshot } from '../models/cdp.types';

@Injectable({ providedIn: 'root' })
export class CdpService {
  constructor(private sb: SupabaseService) {}

  async getOverviewStats(): Promise<OverviewStats> {
    const [overview] = await this.sb.select<any>('crm_overview_stats');
    const stages = await this.sb.select<{ stage: string; count: number }>('crm_stage_counts');
    return {
      totalPersons: overview.total_persons,
      customers: overview.customers,
      subscribers: overview.subscribers,
      leads: overview.leads,
      suppressed: overview.suppressed,
      withWhatsapp: overview.with_whatsapp,
      withInstagram: overview.with_instagram,
      avgQualityScore: overview.avg_quality_score,
      stages,
      sources: [
        { source: 'shopify', count: overview.src_shopify },
        { source: 'klaviyo', count: overview.src_klaviyo },
        { source: 'manychat', count: overview.src_manychat },
        { source: 'tidio', count: overview.src_tidio },
      ].sort((a, b) => b.count - a.count)
    };
  }

  async getSegmentSummary(): Promise<SegmentSummary[]> {
    return this.sb.select<SegmentSummary>('crm_segment_summary');
  }

  async getRfmGrid(): Promise<RfmCell[]> {
    return this.sb.select<RfmCell>('crm_rfm_grid');
  }

  async getRfmSummary(): Promise<RfmSummary[]> {
    return this.sb.select<RfmSummary>('crm_rfm_summary');
  }

  async getRceSnapshot(): Promise<RceSnapshot[]> {
    return this.sb.select<RceSnapshot>('crm_rce_snapshot');
  }

  async getCustomerMonthly(): Promise<CustomerMonthly[]> {
    return this.sb.select<CustomerMonthly>('shopify_customer_monthly');
  }

  async getCohortRevenue(): Promise<CohortRow[]> {
    return this.sb.selectWithFilter<CohortRow>('shopify_cohort_revenue_monthly', '*',
      q => q.order('cohort_month', { ascending: false }).order('months_since', { ascending: true }).limit(2000));
  }

  async getCohortActives(): Promise<CohortActives[]> {
    return this.sb.select<CohortActives>('shopify_cohort_actives_summary');
  }

  async getAudienceCustomers(limit = 1000): Promise<CrmPerson[]> {
    return this.sb.selectWithFilter<CrmPerson>('crm_audience_customers', '*', q => q.limit(limit));
  }

  async getAudienceAtRisk(limit = 1000): Promise<CrmPerson[]> {
    return this.sb.selectWithFilter<CrmPerson>('crm_audience_at_risk', '*', q => q.limit(limit));
  }

  async getAudienceSubscribers(limit = 1000): Promise<CrmPerson[]> {
    return this.sb.selectWithFilter<CrmPerson>('crm_audience_subscribers', '*', q => q.limit(limit));
  }

  async getAudienceWhatsapp(limit = 1000): Promise<CrmPerson[]> {
    return this.sb.selectWithFilter<CrmPerson>('crm_audience_whatsapp', '*', q => q.limit(limit));
  }
}
