# RCE Action Plan — Aromante Email Marketing

> Generated: 2026-04-27 | Based on calibrated RCE segmentation (threshold: 13 opens/180d)
> Total active profiles: ~77K | Openers: ~43K | Customers + Leads split

---

## Overview

The plan has two layers:

1. **Always-on flows** — Automated Klaviyo flows triggered by segment entry/exit. Set once, optimize monthly.
2. **Campaign calendar** — Scheduled sends segmented by RCE cell. Weekly/biweekly cadence depending on engagement tier.

---

## Tier 1: High Engagement + Recent (opens ≥13 in 180d, opened in last 90d)

### VIP (Customer, ~1,800 profiles)

**Profile:** Your best customers. They open everything, click, and have purchased. Treat them like insiders.

| Item | Detail |
|---|---|
| **Flow** | VIP Loyalty Loop |
| **Trigger** | Entry to segment |
| **Sequence** | Day 0: Welcome to VIP + exclusive discount (10-15%) · Day 7: Early access to new launches · Day 30: "Your opinion matters" — survey/review request · Day 60: Referral program invite |
| **Campaign cadence** | 3-4x/week — they open everything, maximize touchpoints |
| **Content mix** | 40% exclusive offers / early access · 30% content (behind the scenes, founder stories) · 20% new product launches · 10% referral/loyalty program |
| **KPIs** | Open rate · Click rate · Revenue per recipient · Referral conversion · Repeat purchase rate |
| **Targets** | OR: >50% · CR: >15% · RPR: >$2.50 · Repeat purchase within 90d: >35% |

### Hot Prospect (Lead, ~1,700 profiles)

**Profile:** Highly engaged leads who click but haven't purchased. They're warm — the goal is conversion.

| Item | Detail |
|---|---|
| **Flow** | Hot Prospect Conversion |
| **Trigger** | Entry to segment |
| **Sequence** | Day 0: Social proof email (reviews, testimonials) · Day 3: "Most popular picks" with CTA · Day 7: First purchase incentive (free shipping or small discount) · Day 14: Urgency/scarcity — "Still thinking about it?" · Day 21: Last chance offer (slightly better incentive) |
| **Campaign cadence** | 3x/week — high engagement, push toward conversion |
| **Content mix** | 50% product showcases with strong CTAs · 25% social proof / UGC · 15% educational (fragrance guides, how to choose) · 10% incentives |
| **KPIs** | Click rate · Add to cart rate · First purchase conversion · Time to first purchase |
| **Targets** | OR: >45% · CR: >12% · First purchase within 30d of entering segment: >8% |

### Loyal Reader (Customer, ~9,000 profiles)

**Profile:** Opens everything but never clicks. They like your brand but aren't being compelled to act. The CTA or content isn't landing.

| Item | Detail |
|---|---|
| **Flow** | Click Activation |
| **Trigger** | Entry to segment + 14 days without click |
| **Sequence** | Day 0: A/B test — image-heavy vs text CTA · Day 5: Interactive content (quiz: "Find your signature scent") · Day 10: Video content or GIF-based email · Day 15: Direct ask — "What would you like to see?" (preference center) |
| **Campaign cadence** | 3x/week — they open, keep sending but experiment with formats |
| **Content mix** | 40% interactive/engaging formats (quizzes, polls) · 30% product with varied CTA styles · 20% content/storytelling · 10% reactivation of click behavior (surveys, preference center) |
| **KPIs** | Click rate (primary) · Click-to-open rate · Conversion from Loyal Reader → VIP |
| **Targets** | OR: >45% · CTOR: >8% (currently likely ~2-3%) · Migration to VIP within 60d: >5% |

### Window Shopper (Lead, ~8,700 profiles)

**Profile:** Opens consistently, never clicks, never bought. Engaged lurkers. Need a reason to take the next step.

| Item | Detail |
|---|---|
| **Flow** | Window Shopper Activation |
| **Trigger** | Entry to segment |
| **Sequence** | Day 0: "Discover your perfect fragrance" quiz · Day 5: Bestsellers with bold, single-CTA design · Day 10: Free sample or discovery set offer · Day 15: Comparison content ("X vs Y — which suits you?") · Day 25: Last nudge — limited time first-purchase incentive |
| **Campaign cadence** | 2-3x/week |
| **Content mix** | 40% educational/discovery content · 30% product showcases (single CTA, not cluttered) · 20% incentives (samples, first purchase) · 10% social proof |
| **KPIs** | Click rate · First click conversion · Migration to Hot Prospect or Curious |
| **Targets** | OR: >40% · First click within 30d: >10% · Migration to Hot Prospect within 60d: >4% |

---

## Tier 2: Low Engagement + Recent (opens 1-12 in 180d, opened in last 90d)

### Curious Buyer (Customer, ~700 profiles)

**Profile:** Low frequency openers who do click when they open. Interested but not habitual readers. Quality over quantity.

| Item | Detail |
|---|---|
| **Flow** | Curiosity Nurture (Customer) |
| **Trigger** | Entry to segment |
| **Sequence** | Day 0: "We noticed you like [product category]" — personalized reco · Day 10: Exclusive customer-only content · Day 20: Cross-sell based on purchase history · Day 30: Replenishment reminder (if applicable) |
| **Campaign cadence** | 1-2x/week — don't overwhelm, they're selective openers |
| **Content mix** | 50% personalized product recommendations · 30% cross-sell / replenishment · 20% loyalty perks |
| **KPIs** | Open rate trend · Click rate · Revenue per email · Repeat purchase rate |
| **Targets** | OR: >25% · CR: >10% · Repeat purchase within 90d: >20% · Migration to VIP within 90d: >3% |

### Curious (Lead, ~700 profiles)

**Profile:** Casual openers who click — the "I'll buy when I'm ready" crowd. Low volume but intentional engagement.

| Item | Detail |
|---|---|
| **Flow** | Curious Lead Nurture |
| **Trigger** | Entry to segment |
| **Sequence** | Day 0: Welcome/value prop email · Day 7: "Top 5 [category]" content piece · Day 14: Social proof + soft CTA · Day 21: Incentive (first purchase discount) · Day 30: "Still curious?" — direct product reco |
| **Campaign cadence** | 1-2x/week |
| **Content mix** | 40% educational content · 30% social proof · 20% product recommendations · 10% incentives |
| **KPIs** | Open rate trend · First purchase conversion · Time to purchase |
| **Targets** | OR: >20% · CR: >8% · First purchase within 60d: >5% |

### Silent Buyer (Customer, ~7,000 profiles)

**Profile:** Customers who open occasionally but never click. They bought through another channel (probably DM, social, or in-person) and email isn't their engagement channel.

| Item | Detail |
|---|---|
| **Flow** | Silent Buyer Re-engagement |
| **Trigger** | Entry to segment |
| **Sequence** | Day 0: Subject line A/B test (curiosity gap vs direct offer) · Day 7: Different send time test (morning vs evening) · Day 14: "Reply to this email" — conversational format · Day 21: SMS/WhatsApp cross-channel nudge (if consent exists) |
| **Campaign cadence** | 1x/week — less is more, optimize what you send |
| **Content mix** | 40% replenishment / reorder reminders · 30% subject line experiments · 20% cross-channel bridges (email → WhatsApp/SMS) · 10% loyalty updates |
| **KPIs** | Open rate trend · Click rate · Subject line winner rate · Cross-channel migration |
| **Targets** | OR: >18% · First click within 60d: >5% · Migration to Curious Buyer within 90d: >3% |

### Observer (Lead, ~6,400 profiles)

**Profile:** Opens rarely, never clicks. They're on the list, occasionally glance at an email, but aren't hooked.

| Item | Detail |
|---|---|
| **Flow** | Observer Hook |
| **Trigger** | Entry to segment |
| **Sequence** | Day 0: High-impact subject line + single bold CTA · Day 10: Completely different format (plain text, personal tone) · Day 20: "What are you interested in?" — preference center · Day 30: Best-performing email from VIP segment (proven content) |
| **Campaign cadence** | 1x/week — any more risks unsubscribes |
| **Content mix** | 50% subject line / format experiments · 30% educational (low-commitment content) · 20% preference center / engagement hooks |
| **KPIs** | Open rate trend · Click rate · Unsubscribe rate · Migration to Curious or Silent Buyer |
| **Targets** | OR: >12% · Unsub rate: <0.5% per send · Migration up within 90d: >5% |

---

## Tier 3: Lapsed (opened in 180d, not in last 90d)

### Cold Loyal (Customer, ~4,000 profiles)

**Profile:** Were active customers who stopped opening. High value recovery targets — they already know and bought from the brand.

| Item | Detail |
|---|---|
| **Flow** | Win-Back (Customer) |
| **Trigger** | Entry to segment (hasn't opened in 90d) |
| **Sequence** | Day 0: "We miss you" + strong incentive (15-20% off) · Day 7: "What's new since you've been gone" — product updates · Day 14: Replenishment angle — "Time to restock?" · Day 21: Final offer — best incentive · Day 30: Move to sunset if no open |
| **Campaign cadence** | Flow only — no campaigns. Don't pollute inbox if they're not opening. |
| **Content mix** | 100% win-back flow content |
| **KPIs** | Reactivation rate (opened at least 1 email) · Reconversion rate · Revenue recovered |
| **Targets** | Reactivation within 30d: >12% · Reconversion within 60d: >5% · If no reactivation in 30d → move to sunset |

### Slipping Away (Lead, ~3,900 profiles)

**Profile:** Leads who were opening but stopped. Lower priority than Cold Loyal since they never purchased.

| Item | Detail |
|---|---|
| **Flow** | Win-Back (Lead) |
| **Trigger** | Entry to segment |
| **Sequence** | Day 0: "Still interested?" + value reminder · Day 7: Best-performing content piece (proven to convert) · Day 14: Incentive — first purchase offer · Day 21: "Last email unless you want to stay" — explicit opt-in ask · Day 28: Suppress if no engagement |
| **Campaign cadence** | Flow only |
| **Content mix** | 100% win-back flow content |
| **KPIs** | Reactivation rate · First purchase conversion · Opt-out vs re-engagement rate |
| **Targets** | Reactivation within 21d: >8% · First purchase: >2% · Suppress non-responders after 28d |

---

## Tier 4: Ghost (0 opens in 180d)

### Ghost Buyer (Customer, ~15,000 profiles est.)

**Profile:** Customers who haven't opened in 6 months. They bought but email isn't reaching them (spam, disinterest, changed habits).

| Item | Detail |
|---|---|
| **Flow** | Sunset Sequence (Customer) |
| **Trigger** | Entry to segment |
| **Sequence** | Day 0: "Are you still there?" — plain text, personal tone, from founder · Day 7: "Your favorites are back in stock" (if applicable) · Day 14: Cross-channel — SMS/WhatsApp if consent exists · Day 21: "We'll stop emailing unless you click here" — explicit keep/remove · Day 28: Suppress from email, keep in SMS/WhatsApp if applicable |
| **Campaign cadence** | Flow only — absolutely no campaigns |
| **Content mix** | 100% sunset flow |
| **KPIs** | Reactivation rate · Cross-channel migration · List size after cleanup |
| **Targets** | Reactivation: >3% · Cross-channel save: >5% · Suppress remaining after 28d |

### Ghost (Lead, ~18,000 profiles est.)

**Profile:** Leads who never purchased and stopped opening. Lowest priority. List hygiene candidates.

| Item | Detail |
|---|---|
| **Flow** | Sunset Sequence (Lead) |
| **Trigger** | Entry to segment |
| **Sequence** | Day 0: "Still want to hear from us?" — single CTA to confirm · Day 10: One last high-value piece (best-performing email ever) · Day 20: Final — "Click to stay, otherwise goodbye" · Day 21: Suppress |
| **Campaign cadence** | Flow only — shorter sequence than customers |
| **Content mix** | 100% sunset/hygiene flow |
| **KPIs** | Reactivation rate · Unsubscribe rate · List reduction |
| **Targets** | Reactivation: >1.5% · Suppress remaining after 21d — improves overall deliverability |

---

## Campaign Calendar Template (Weekly)

Based on cadence recommendations above:

| Day | VIP | Hot Prospect | Loyal Reader | Window Shopper | Curious Buyer | Curious | Silent Buyer | Observer |
|---|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| **Mon** | Campaign | Campaign | Campaign | Campaign | Campaign | Campaign | Campaign | Campaign |
| **Tue** | Campaign | — | Campaign | — | — | — | — | — |
| **Wed** | Campaign | Campaign | Campaign | Campaign | — | — | — | — |
| **Thu** | — | — | — | — | Campaign | Campaign | — | — |
| **Fri** | Campaign | Campaign | — | Campaign | — | — | — | — |
| **Sat** | — | — | — | — | — | — | — | — |
| **Sun** | — | — | — | — | — | — | — | — |

- **Cold Loyal, Slipping Away, Ghost Buyer, Ghost**: flow only, no scheduled campaigns.
- Campaigns = different content per segment, sent at optimized times (test in first 2 weeks).
- Each "Campaign" slot = 1 email, not duplicates.

---

## Sending volume estimate (weekly)

| Segment | Profiles | Sends/week | Emails/week |
|---|---:|---:|---:|
| VIP | 1,800 | 4 | 7,200 |
| Hot Prospect | 1,700 | 3 | 5,100 |
| Loyal Reader | 9,000 | 3 | 27,000 |
| Window Shopper | 8,700 | 3 | 26,100 |
| Curious Buyer | 700 | 2 | 1,400 |
| Curious | 700 | 2 | 1,400 |
| Silent Buyer | 7,000 | 1 | 7,000 |
| Observer | 6,400 | 1 | 6,400 |
| **Campaign total** | **36,000** | — | **~81,600** |
| Flows (win-back + sunset) | ~41,000 | varies | ~5,000-8,000 |
| **Grand total** | **77,000** | — | **~87,000-90,000/week** |

---

## Implementation Priority

| Phase | What | When | Effort |
|---|---|---|---|
| **Phase 1** | Sunset flows (Ghost + Ghost Buyer) | Week 1 | Low — clean the list first |
| **Phase 2** | Win-back flows (Cold Loyal + Slipping Away) | Week 1-2 | Low — 4-email sequences |
| **Phase 3** | VIP Loyalty Loop + Hot Prospect Conversion flows | Week 2-3 | Medium — needs incentive strategy |
| **Phase 4** | Campaign calendar for Tier 1 (4 segments) | Week 3 | Medium — content creation |
| **Phase 5** | Click Activation flows (Loyal Reader + Window Shopper) | Week 3-4 | Medium — needs interactive content |
| **Phase 6** | Campaign calendar for Tier 2 (4 segments) | Week 4 | Medium — content creation |
| **Phase 7** | Measure, optimize, iterate | Week 5+ | Ongoing |

---

## Monthly Review Checklist

1. Check segment migration rates (are profiles moving up?)
2. Review flow performance vs targets
3. A/B test winners → roll into default templates
4. Adjust send frequency based on unsubscribe rates
5. Update sunset suppression list
6. Compare revenue per segment vs previous month
