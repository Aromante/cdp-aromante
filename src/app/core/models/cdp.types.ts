export interface CrmPerson {
  id: number;
  canonical_email: string | null;
  canonical_phone: string | null;
  first_name: string | null;
  last_name: string | null;
  is_customer: boolean;
  is_subscriber: boolean;
  is_lead: boolean;
  is_support: boolean;
  primary_stage: string;
  lifetime_orders: number;
  lifetime_spent: number;
  klaviyo_suppressed: boolean;
  ig_username: string | null;
  tiktok_username: string | null;
  wa_phone: string | null;
  first_seen_at: string | null;
  last_activity_at: string | null;
  sources: Record<string, boolean>;
  quality_score: number;
  data_points: number;
  last_order_date: string | null;
  days_since_last_order: number | null;
  avg_order_value: number | null;
  klaviyo_historic_clv: number | null;
  klaviyo_predicted_clv: number | null;
  klaviyo_total_clv: number | null;
  klaviyo_churn_probability: number | null;
  klaviyo_avg_days_between_orders: number | null;
  klaviyo_expected_next_order: string | null;
}

export interface SegmentSummary {
  segment: string;
  customers: number;
  total_revenue: number;
  avg_spent: number;
  avg_orders: number;
  avg_days_since_last: number | null;
  avg_churn_prob: number | null;
  avg_clv: number | null;
}

export interface RfmCell {
  r: number;
  fm: number;
  segment: string;
  customers: number;
  total_revenue: number;
  avg_spent: number;
  avg_orders: number;
  avg_days_since_last: number;
}

export interface RfmSummary {
  segment: string;
  customers: number;
  pct: number;
  total_revenue: number;
  avg_spent: number;
  avg_orders: number;
  avg_days_since_last: number;
}

export interface CohortRow {
  cohort_month: string;
  activity_month: string;
  months_since: number;
  customers: number;
  orders: number;
  revenue: number;
}

export interface CohortActives {
  cohort_month: string;
  actives_count: number;
}

export interface CustomerMonthly {
  mes: string;
  new_customers: number;
  new_orders: number;
  new_revenue: number;
  returning_customers: number;
  returning_orders: number;
  returning_revenue: number;
  total_customers: number;
  total_orders: number;
  total_revenue: number;
  pct_returning_customers: number;
  pct_returning_revenue: number;
}

export interface RceSnapshot {
  date: string;
  segment: string;
  profiles: number;
  customer_count: number;
  non_customer_count: number;
  customer_pct: number;
  pct_of_total: number;
}

export interface RfmPersonRow {
  canonical_email: string | null;
  canonical_phone: string | null;
  wa_phone: string | null;
  first_name: string | null;
  last_name: string | null;
  lifetime_orders: number;
  lifetime_spent: number;
  avg_order_value: number | null;
  last_order_date: string | null;
  days_since_last_order: number | null;
  klaviyo_total_clv: number | null;
  klaviyo_churn_probability: number | null;
  rfm_r_score: number;
  rfm_fm_score: number;
  rfm_segment: string;
}

export interface OverviewStats {
  totalPersons: number;
  customers: number;
  subscribers: number;
  leads: number;
  suppressed: number;
  withWhatsapp: number;
  withInstagram: number;
  avgQualityScore: number;
  stages: { stage: string; count: number }[];
  sources: { source: string; count: number }[];
}
