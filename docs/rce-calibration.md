# RCE Segmentation — Calibration & Rationale

## What is RCE?

RCE (Recency-Click-Engagement) is the email engagement segmentation model for Aromante's CDP. It classifies every active Klaviyo profile into one of 6 segments based on three behavioral dimensions:

- **Recency**: Did the profile open an email in the last 90 days?
- **Click**: Did the profile click any email in the last 180 days?
- **Engagement**: How many emails did the profile open in the last 180 days?

These 6 segments are further split by customer status (customer vs lead), producing a 12-cell CDP grid with unique names per cell.

---

## The Three Thresholds

### 1. Engagement: 13 opens in 180 days

**What it does:** Separates "high engagement" (top row) from "low engagement" (bottom row).

**How it was calibrated:**

We pulled the distribution of email opens (180-day window) across all consented profiles from Klaviyo segments:

| Opens (180d) | Profiles | % of openers |
|---|---:|---:|
| 21+ | 19,770 | 45.7% |
| 13-20 | 2,614 | 6.0% |
| 8-12 | 5,545 | 12.8% |
| 4-7 | 5,466 | 12.6% |
| 1-3 | 9,884 | 22.8% |
| **Total openers** | **43,279** | **100%** |

**Key finding: the distribution is bimodal.** Two clear peaks at 1-3 opens (casual) and 21+ opens (super-readers), with a thin middle. The audience is "all or nothing."

The **median of openers falls between 12-13 opens**. Setting the threshold at 13 creates a near-perfect 50/50 split:

- High engagement (≥13): 22,384 profiles (51.7%)
- Low engagement (1-12): 20,895 profiles (48.3%)

**Why not 8 (the original threshold)?**

The initial threshold of 8 was based on a rough median estimate. In practice, it captured 64.5% of openers as "high engagement" — too broad. A Loyal Reader with 8 opens was in the same bucket as one with 40. Moving to 13 makes each tier more homogeneous and actionable.

**Why not 21?**

21 would isolate only the super-fans (45.7%). While appealing for a VIP tier, it punishes the 2,614 profiles with 13-20 opens who are genuinely engaged readers. They'd end up classified alongside someone who opened 2 emails — not representative.

### 2. Recency: 90 days since last open

**What it does:** Separates "active" (opened recently) from "lapsed" (haven't opened in 90+ days but did open in 180 days). Profiles with zero opens in 180 days are "ghost."

**How it was calibrated:**

The 90-day cutoff aligns with RFM recency scoring conventions (R-score boundaries). It also matches a natural business cycle — 3 months is long enough that absence is meaningful, but short enough that re-engagement is still viable.

This threshold was not changed during calibration. The recency dimension creates three horizontal bands:

| Band | Condition | Meaning |
|---|---|---|
| Active | Opened in last 90d | Currently engaged |
| Lapsed | Opened in 180d but not 90d | Was engaged, going cold |
| Ghost | Zero opens in 180d | Effectively inactive |

### 3. Clicks: binary (>0 or =0)

**What it does:** Within each engagement tier, separates profiles who clicked at least once from those who only open.

**How it was calibrated:**

Click behavior is sparse — most email recipients never click. A binary split (clicked vs didn't) is the most meaningful distinction. This is what separates:
- VIP from Loyal Reader (both high engagement, but VIP clicks)
- Curious from Observer (both low engagement, but Curious clicks)

No numeric threshold was needed because click counts are heavily zero-inflated.

---

## The 6 Klaviyo Segments

| Segment | Recency | Engagement | Clicks |
|---|---|---|---|
| **VIP & Hot Prospect** | ≤90d | ≥13 opens | ≥1 click |
| **Loyal Reader & Window Shopper** | ≤90d | ≥13 opens | 0 clicks |
| **Curious Buyer & Curious** | ≤90d | 1-12 opens | ≥1 click |
| **Silent Buyer & Observer** | ≤90d | 1-12 opens | 0 clicks |
| **Cold Loyal & Slipping Away** | 91-180d | ≥1 open | any |
| **Ghost Buyer & Ghost** | — | 0 opens in 180d | any |

Each segment is further split by customer status in the CDP, producing 12 cells.

---

## The 12 CDP Cells

| | No opens 90d | Opens 1-12, no click | Opens 1-12, clicks | Opens ≥13, no click | Opens ≥13, clicks |
|---|---|---|---|---|---|
| **Customer** | Cold Loyal | Silent Buyer | Curious Buyer | Loyal Reader | VIP |
| **Lead** | Slipping Away | Observer | Curious | Window Shopper | Hot Prospect |

Profiles with 0 opens in 180d:

| | Ghost (0 opens 180d) |
|---|---|
| **Customer** | Ghost Buyer |
| **Lead** | Ghost |

---

## Calibration Results (2026-04-27)

After moving the engagement threshold from 8 to 13:

| Segment | Before (≥8) | After (≥13) | Delta |
|---|---:|---:|---:|
| Ghost Buyer & Ghost | 34,409 | 33,383 | -1,026 |
| Cold Loyal & Slipping Away | 8,208 | 7,919 | -289 |
| Silent Buyer & Observer | 8,371 | 13,431 | +5,060 |
| Curious Buyer & Curious | 918 | 1,402 | +484 |
| Loyal Reader & Window Shopper | 21,979 | 17,670 | -4,309 |
| VIP & Hot Prospect | 4,040 | 3,531 | -509 |
| **Total** | **77,925** | **77,336** | **-589** |

The ~590 difference is natural profile movement over 5 days (profiles unsubscribing, new signups, etc.), not a gap in logic.

**Key outcome:** The high-engagement tier shrank from 26K to 21K profiles. Those ~5K profiles (8-12 opens) moved to the low-engagement tier where they belong — they open roughly once every 2-3 weeks, not the consistent weekly+ behavior that defines true engagement.

---

## Why This Matters for Actions

The whole point of segmentation is to take different actions per group. Calibration makes those actions sharper:

| Cell | Action | Why calibration helps |
|---|---|---|
| VIP / Hot Prospect | Early access, referrals, loyalty programs | Now truly your best readers (13+/180d AND clicking) |
| Loyal Reader / Window Shopper | Improve CTAs, A/B test click drivers | Genuinely engaged openers, just need the right CTA |
| Curious / Curious Buyer | Nurture sequences, personalized content | Low-frequency but clicking — interested, just not hooked |
| Observer / Silent Buyer | Subject line A/B, send time optimization | Opening occasionally, not clicking — need better hooks |
| Cold Loyal / Slipping Away | Win-back campaigns, re-engagement flows | Were engaged, going cold — time-sensitive |
| Ghost / Ghost Buyer | Sunset sequence, list hygiene | 180d of silence — clean or last-attempt re-engage |
