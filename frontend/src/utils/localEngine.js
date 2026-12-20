/**
 * Instant client-side calibration & fallback engine for Paytm SmartMix.
 * Keeps the UI responsive at 0ms while Render FastAPI warms up from cold start,
 * and seamlessly hands off to the live scikit-learn backend once connected.
 */

export const DEFAULT_MERCHANTS = [
  {
    id: 'm1',
    name: 'Shree Balaji Electronics',
    city: 'Pune',
    tier: 'Tier 1',
    category: 'Consumer Electronics & Mobiles',
    mcc: '5732',
    mcc_code: 0,
    device: 'Paytm Soundbox Pro + Smart POS',
    avg_ticket_size: 6800,
    gross_margin_pct: 16.0,
    monthly_gmv: 1480000,
    dpdp_consent: true,
    weekend_boost: true,
    baseline_mix: {
      upi_standard: 52,
      rupay_credit_upi: 14,
      credit_line_upi: 9,
      no_cost_emi: 16,
      credit_card: 9,
    },
  },
  {
    id: 'm2',
    name: 'Apollo Care Medicos',
    city: 'Jaipur',
    tier: 'Tier 2',
    category: 'Pharmacy & Diagnostics',
    mcc: '5912',
    mcc_code: 1,
    device: 'Paytm Dynamic QR + Soundbox',
    avg_ticket_size: 1450,
    gross_margin_pct: 22.0,
    monthly_gmv: 620000,
    dpdp_consent: true,
    weekend_boost: false,
    baseline_mix: {
      upi_standard: 68,
      rupay_credit_upi: 13,
      credit_line_upi: 10,
      no_cost_emi: 4,
      credit_card: 5,
    },
  },
  {
    id: 'm3',
    name: 'Trendz Lifestyle Studio',
    city: 'Indore',
    tier: 'Tier 2',
    category: 'Apparel & Footwear',
    mcc: '5651',
    mcc_code: 2,
    device: 'Paytm Smart EDC + Dynamic QR',
    avg_ticket_size: 2650,
    gross_margin_pct: 38.0,
    monthly_gmv: 890000,
    dpdp_consent: true,
    weekend_boost: true,
    baseline_mix: {
      upi_standard: 54,
      rupay_credit_upi: 16,
      credit_line_upi: 11,
      no_cost_emi: 10,
      credit_card: 9,
    },
  },
  {
    id: 'm4',
    name: 'Aarav Wellness & Salon',
    city: 'Lucknow',
    tier: 'Tier 2',
    category: 'Beauty, Salon & Packages',
    mcc: '7230',
    mcc_code: 3,
    device: 'Paytm Soundbox + Booking Checkout',
    avg_ticket_size: 1950,
    gross_margin_pct: 45.0,
    monthly_gmv: 410000,
    dpdp_consent: true,
    weekend_boost: true,
    baseline_mix: {
      upi_standard: 61,
      rupay_credit_upi: 15,
      credit_line_upi: 12,
      no_cost_emi: 6,
      credit_card: 6,
    },
  },
];

export const DEFAULT_CUSTOMER_PROFILES = [
  {
    id: 'upi_saver',
    label: 'Daily UPI Shopper',
    desc: 'High bank balance, prefers fast zero-fee UPI for small orders',
    has_rupay_credit: 0,
    has_credit_line: 0,
    upi_liquidity_score: 0.92,
  },
  {
    id: 'rupay_reward',
    label: 'RuPay Credit on UPI User',
    desc: 'Carries RuPay Credit linked to Paytm UPI, seeks rewards on ₹1,000+',
    has_rupay_credit: 1,
    has_credit_line: 1,
    upi_liquidity_score: 0.65,
  },
  {
    id: 'emi_seeker',
    label: 'High-Ticket EMI / Credit Seeker',
    desc: 'Tight immediate bank liquidity, converts only with Credit Line or No-Cost EMI',
    has_rupay_credit: 1,
    has_credit_line: 1,
    upi_liquidity_score: 0.25,
  },
  {
    id: 'card_premium',
    label: 'Premium Credit Card Holder',
    desc: 'Prefers card points or instant EMI on big-ticket purchases',
    has_rupay_credit: 1,
    has_credit_line: 0,
    upi_liquidity_score: 0.45,
  },
];

export const DEFAULT_TRANSACTIONS = [
  {
    id: 'TXN-9041',
    merchant_id: 'm1',
    amount: 18500,
    rail_id: 'no_cost_emi',
    rail_name: '3-Mo No-Cost EMI (Co-Funded)',
    mdr_cost: 166.5,
    net_profit: 2793.5,
    uplift_pct: 34.2,
    ai_reason: 'Low UPI liquidity detected at ₹18.5k ticket; OEM-subvented EMI prevented checkout drop.',
    timestamp: '2 mins ago',
  },
  {
    id: 'TXN-9040',
    merchant_id: 'm1',
    amount: 650,
    rail_id: 'upi_standard',
    rail_name: 'Paytm UPI (Bank A/C)',
    mdr_cost: 0.0,
    net_profit: 104.0,
    uplift_pct: 1.1,
    ai_reason: 'Sub-₹1,000 basket converts cleanly on Standard UPI; avoided unnecessary MDR.',
    timestamp: '9 mins ago',
  },
  {
    id: 'TXN-9039',
    merchant_id: 'm2',
    amount: 3200,
    rail_id: 'credit_line_upi',
    rail_name: 'Credit Line on UPI',
    mdr_cost: 43.2,
    net_profit: 660.8,
    uplift_pct: 21.8,
    ai_reason: 'Diagnostics bill above ₹2.5k; Credit Line nudge boosted completion probability +22%.',
    timestamp: '16 mins ago',
  },
  {
    id: 'TXN-9038',
    merchant_id: 'm3',
    amount: 4400,
    rail_id: 'rupay_credit_upi',
    rail_name: 'RuPay Credit on UPI',
    mdr_cost: 50.6,
    net_profit: 1621.4,
    uplift_pct: 18.5,
    ai_reason: 'Reward-sensitive apparel buyer steered to RuPay Credit on UPI for higher basket.',
    timestamp: '24 mins ago',
  },
];

const RAILS = [
  {
    id: 'upi_standard',
    name: 'Paytm UPI (Bank A/C)',
    short_name: 'Standard UPI',
    badge: 'Zero MDR',
    mdr_pct: 0.0,
    brand_subvention_pct: 0.0,
    paytm_take_rate_bps: 0,
    settlement: 'Instant',
    min_ticket: 1,
    accent: '#00BAF2',
  },
  {
    id: 'rupay_credit_upi',
    name: 'RuPay Credit on UPI',
    short_name: 'RuPay Credit UPI',
    badge: '2x Rewards',
    mdr_pct: 1.15,
    small_ticket_exempt_limit: 2000,
    brand_subvention_pct: 0.0,
    paytm_take_rate_bps: 45,
    settlement: 'T+1',
    min_ticket: 200,
    accent: '#002970',
  },
  {
    id: 'credit_line_upi',
    name: 'Credit Line on UPI',
    short_name: 'UPI Credit Line',
    badge: 'Pay Next Month',
    mdr_pct: 1.35,
    brand_subvention_pct: 0.0,
    paytm_take_rate_bps: 60,
    settlement: 'T+1',
    min_ticket: 500,
    accent: '#2563EB',
  },
  {
    id: 'no_cost_emi',
    name: '3-Mo No-Cost EMI (Co-Funded)',
    short_name: 'No-Cost EMI',
    badge: 'Brand Subvented',
    mdr_pct: 2.1,
    brand_subvention_pct: 1.2,
    paytm_take_rate_bps: 85,
    settlement: 'T+1',
    min_ticket: 2500,
    accent: '#00B87C',
  },
  {
    id: 'credit_card',
    name: 'Credit Card (Tap / Online)',
    short_name: 'Credit Card',
    badge: 'Card Rewards',
    mdr_pct: 1.85,
    brand_subvention_pct: 0.0,
    paytm_take_rate_bps: 55,
    settlement: 'T+1',
    min_ticket: 500,
    accent: '#6366F1',
  },
];

const sigmoid = (x) => 1 / (1 + Math.exp(-x));

function getMerchant(merchantId) {
  return DEFAULT_MERCHANTS.find((m) => m.id === merchantId) || DEFAULT_MERCHANTS[0];
}

const RULE_THRESHOLD_INR = 2500;

export const DEFAULT_MODEL_CARD = {
  model_name: 'Paytm SmartMix Edge Calibration (Syncing Render ML...)',
  algorithm: 'Per-rail StandardScaler + L2 LogisticRegression (5 calibrated classifiers)',
  total_sessions: 3000,
  train_sessions: 2400,
  test_sessions: 600,
  split: '80/20 stratified holdout',
  avg_roc_auc: 0.765,
  avg_brier_score: 0.172,
  features: [
    'log10_cart_value',
    'merchant_gross_margin_ratio',
    'merchant_mcc_code',
    'has_rupay_credit_dpdp',
    'has_credit_line_dpdp',
    'upi_liquidity_score_dpdp',
    'is_weekend',
  ],
  rail_metrics: [
    { rail_id: 'upi_standard', rail_name: 'Standard UPI', roc_auc: 0.753, brier_score: 0.124, accuracy_pct: 83.2 },
    { rail_id: 'rupay_credit_upi', rail_name: 'RuPay Credit UPI', roc_auc: 0.777, brier_score: 0.171, accuracy_pct: 74.5 },
    { rail_id: 'credit_line_upi', rail_name: 'UPI Credit Line', roc_auc: 0.77, brier_score: 0.193, accuracy_pct: 69.0 },
    { rail_id: 'no_cost_emi', rail_name: 'No-Cost EMI', roc_auc: 0.865, brier_score: 0.143, accuracy_pct: 80.7 },
    { rail_id: 'credit_card', rail_name: 'Credit Card', roc_auc: 0.66, brier_score: 0.229, accuracy_pct: 62.7 },
  ],
  data_transparency:
    'MVP is trained on 3,000 calibrated synthetic Indian checkout sessions reflecting MCC ticket curves and liquidity elasticity. In the 45-day PPSL pilot, these are replaced with anonymized live TPAP/PA conversion logs, merchant MDR rate cards, and OEM subvention feeds.',
  guardrails: [
    'Zero blocking or surcharging on standard bank-account P2M UPI.',
    'DPDP fallback drops user-level rail & liquidity features when consent is disabled.',
    'Merchant-controlled Max Blended MDR Cap filters or demotes high-fee rails.',
    '3-way ablation proves SmartMix ML beats both Static UPI and naive >₹2,500 Rules.',
  ],
};

// Deterministic PRNG (Mulberry32) so local fallback simulation matches smoothly across renders
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function randNormal(rng) {
  const u1 = Math.max(1e-7, rng());
  const u2 = rng();
  return Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2);
}

function buildReasonChips(rail, effMdr, upliftPct, withinCap, maxMdrCapPct, cartValue, liquidity, dpdpConsent) {
  const chips = [];
  if (rail.id === 'upi_standard') {
    chips.push('0% MDR', 'Instant settle');
    if (liquidity >= 0.72 && dpdpConsent) chips.push('High bank liquidity');
    else if (cartValue < 2000) chips.push('Margin shielded');
  } else {
    if (upliftPct >= 5) chips.push(`+${upliftPct.toFixed(1)}% conv vs UPI`);
    else if (upliftPct <= -2) chips.push(`${upliftPct.toFixed(1)}% vs UPI`);
    if (rail.id === 'rupay_credit_upi' && effMdr === 0) chips.push('0% ≤ ₹2k exempt');
    else if ((rail.brand_subvention_pct || 0) > 0) chips.push(`Brand saves ${rail.brand_subvention_pct.toFixed(1)}% MDR`);
    else if (effMdr > 0) chips.push(`${effMdr.toFixed(2)}% eff. MDR`);
    if (liquidity <= 0.45 && dpdpConsent) chips.push('Helps tight cashflow');
    if (!withinCap) chips.push(`Over ${maxMdrCapPct.toFixed(1)}% cap`);
  }
  return chips.slice(0, 3);
}

function buildRescueOffer(cartValue, marginRatio, railResults) {
  const emiRow = railResults.find((r) => r.rail_id === 'no_cost_emi');
  const creditRow = railResults.find((r) => r.rail_id === 'credit_line_upi');
  const rupayRow = railResults.find((r) => r.rail_id === 'rupay_credit_upi');
  const options = [];

  if (emiRow && emiRow.eligible && cartValue >= 2500) {
    const monthly = Math.round(cartValue / 3);
    options.push({
      id: 'rescue_emi',
      rail_id: 'no_cost_emi',
      title: `Pay ₹${monthly.toLocaleString('en-IN')}/mo × 3 (No-Cost EMI)`,
      subtitle: 'Brand co-funds 1.2% MDR • ₹0 extra interest for buyer',
      customer_benefit: `Cuts upfront hit by ₹${Math.round(cartValue - monthly).toLocaleString('en-IN')}`,
      mdr_cost_inr: emiRow.mdr_cost_inr,
      saved_profit_inr: Math.max(0, emiRow.net_margin_if_converted_inr),
      badge: 'Best Save',
    });
  }

  if (cartValue >= 1000) {
    const upiPart = Math.min(2000, Math.round((cartValue * 0.35) / 50) * 50);
    const creditPart = Number((cartValue - upiPart).toFixed(2));
    const secondRail =
      (creditRow && creditRow.eligible && creditRow) ||
      (rupayRow && rupayRow.eligible && rupayRow) ||
      railResults.find((r) => r.rail_id === 'credit_card');
    if (secondRail) {
      const effSplitMdr = Number((creditPart * (secondRail.effective_mdr_pct / 100)).toFixed(2));
      const netSaved = Number((cartValue * marginRatio - effSplitMdr).toFixed(2));
      options.push({
        id: 'rescue_split',
        rail_id: secondRail.rail_id,
        title: `Split: ₹${Math.round(upiPart).toLocaleString('en-IN')} UPI + ₹${Math.round(creditPart).toLocaleString('en-IN')} ${secondRail.short_name}`,
        subtitle: `0% MDR on UPI slice • Blended MDR drops to ${((effSplitMdr / cartValue) * 100).toFixed(2)}%`,
        customer_benefit: 'Smaller immediate bank debit',
        mdr_cost_inr: effSplitMdr,
        saved_profit_inr: Math.max(0, netSaved),
        badge: 'Low MDR Split',
      });
    }
  }

  if (options.length === 0) {
    const rupayOk = rupayRow && rupayRow.eligible;
    const target = rupayOk ? rupayRow : railResults[0];
    options.push({
      id: 'rescue_rewards',
      rail_id: target.rail_id,
      title: rupayOk ? 'Switch to RuPay Credit on UPI (0% MDR)' : 'Complete with 1-Tap Standard UPI',
      subtitle: rupayOk ? '₹0 small-ticket exemption + 2x reward points' : 'Zero fee instant checkout • keep the order',
      customer_benefit: '2x points / zero surcharge',
      mdr_cost_inr: target.mdr_cost_inr,
      saved_profit_inr: Math.max(0, target.net_margin_if_converted_inr),
      badge: '0% MDR Save',
    });
  }

  return {
    headline: `Wait! Save this ₹${Math.round(cartValue).toLocaleString('en-IN')} order instead of losing ₹${Math.round(cartValue * marginRatio).toLocaleString('en-IN')} profit`,
    options,
  };
}

export function computeLocalAblation(merchantId, maxMdrCapPct = 1.5) {
  const merchant = getMerchant(merchantId);
  const rng = mulberry32(2026 + merchant.mcc_code * 101 + 7);
  const nSessions = 500;
  const ats = merchant.avg_ticket_size;
  const margin = merchant.gross_margin_pct / 100;
  const baseGmv = merchant.monthly_gmv;
  const sigma = 0.72;
  const mu = Math.log(Math.max(ats, 300)) - 0.5 * sigma * sigma;

  const sessions = [];
  let staticRawGmv = 0;

  for (let i = 0; i < nSessions; i += 1) {
    const ticket = Math.min(45000, Math.max(250, Math.exp(mu + sigma * randNormal(rng))));
    const logT = Math.log10(ticket);
    const hasRupay = rng() < 0.58 ? 1 : 0;
    const hasLine = rng() < 0.46 ? 1 : 0;
    const liq = Math.min(0.96, Math.max(0.1, 0.5 + 0.22 * randNormal(rng) - 0.12 * Math.max(0, logT - 3.3)));
    const wknd = rng() < (merchant.weekend_boost ? 0.45 : 0.28) ? 1 : 0;

    const probs = RAILS.map((rail) => {
      if (rail.id === 'upi_standard') return sigmoid(2.5 - 1.35 * (logT - 3.0) + 2.4 * (liq - 0.5) - 0.2 * wknd);
      if (rail.id === 'rupay_credit_upi') return sigmoid(-0.6 + 0.65 * (logT - 3.0) + 2.2 * hasRupay - 0.7 * (liq - 0.5) + 0.25 * wknd);
      if (rail.id === 'credit_line_upi') return sigmoid(-0.9 + 0.85 * (logT - 3.1) + 2.3 * hasLine - 1.35 * (liq - 0.5) + 0.15 * wknd);
      if (rail.id === 'no_cost_emi') return sigmoid(-3.0 + 2.4 * (ticket >= 2500 ? 1 : 0) + 1.35 * Math.max(0, logT - 3.3) - 1.6 * (liq - 0.5) + 0.45 * hasRupay + 0.25 * wknd);
      return sigmoid(-0.8 + 0.8 * (logT - 3.1) + 0.6 * hasRupay - 0.85 * (liq - 0.5) + 0.15 * wknd);
    });

    const elig = RAILS.map((rail) => {
      if (ticket < rail.min_ticket) return false;
      if (rail.id === 'rupay_credit_upi' && !hasRupay) return false;
      if (rail.id === 'credit_line_upi' && !hasLine) return false;
      return true;
    });

    const effMdr = RAILS.map((rail) => {
      if (rail.id === 'rupay_credit_upi' && ticket <= (rail.small_ticket_exempt_limit || 0)) return 0;
      return Math.max(0, rail.mdr_pct - (rail.brand_subvention_pct || 0));
    });

    staticRawGmv += probs[0] * ticket;
    sessions.push({ ticket, probs, elig, effMdr });
  }

  const volumeScale = (baseGmv * 0.92) / Math.max(staticRawGmv, 1);

  const summarize = (chooser) => {
    let rawGmv = 0;
    let rawMdr = 0;
    let rawPaytm = 0;
    let probSum = 0;
    const railGmv = [0, 0, 0, 0, 0];

    for (const s of sessions) {
      const idx = chooser(s);
      const p = s.probs[idx];
      const eg = p * s.ticket;
      rawGmv += eg;
      rawMdr += eg * (s.effMdr[idx] / 100);
      rawPaytm += eg * (RAILS[idx].paytm_take_rate_bps / 10000);
      probSum += p;
      railGmv[idx] += eg;
    }

    const gmv = Math.round(rawGmv * volumeScale);
    const mdrPaid = Math.round(rawMdr * volumeScale);
    const netProfit = Math.round(gmv * margin - mdrPaid);
    const paytmRev = Math.round(rawPaytm * volumeScale);
    const mix = {};
    let total = 0;
    RAILS.forEach((r, idx) => {
      const pct = Math.round((railGmv[idx] / Math.max(rawGmv, 1)) * 100);
      mix[r.id] = pct;
      total += pct;
    });
    mix.upi_standard = Math.max(0, mix.upi_standard + (100 - total));

    return {
      gmv_inr: gmv,
      mdr_paid_inr: mdrPaid,
      blended_mdr_pct: Number(((mdrPaid / Math.max(gmv, 1)) * 100).toFixed(2)),
      net_profit_inr: netProfit,
      checkout_conversion_pct: Number(((probSum / nSessions) * 100).toFixed(1)),
      paytm_rev_inr: paytmRev,
      rail_mix_pct: mix,
    };
  };

  const aiOff = summarize(() => 0);
  const ruleBased = summarize((s) => (s.ticket >= RULE_THRESHOLD_INR ? 3 : 0));
  const aiOn = summarize((s) => {
    if (s.probs[0] >= 0.84 && s.ticket < 2000) return 0;
    let bestIdx = 0;
    let bestScore = -1e12;
    RAILS.forEach((_, j) => {
      if (j !== 0 && (!s.elig[j] || s.effMdr[j] > maxMdrCapPct + 1e-6)) return;
      const score = s.probs[j] * (s.ticket * margin - s.ticket * (s.effMdr[j] / 100));
      if (score > bestScore) {
        bestScore = score;
        bestIdx = j;
      }
    });
    return bestIdx;
  });

  const incGmv = aiOn.gmv_inr - aiOff.gmv_inr;
  const incProfit = aiOn.net_profit_inr - aiOff.net_profit_inr;

  return {
    merchant_id: merchantId,
    simulation_meta: {
      sessions_scored: nSessions,
      model_driven: true,
      max_mdr_cap_pct: Number(maxMdrCapPct.toFixed(2)),
    },
    ai_off: aiOff,
    rule_based: ruleBased,
    ai_on: aiOn,
    lift: {
      incremental_gmv_inr: incGmv,
      incremental_gmv_pct: Number(((incGmv / Math.max(aiOff.gmv_inr, 1)) * 100).toFixed(1)),
      incremental_net_profit_inr: incProfit,
      net_profit_lift_pct: Number(((incProfit / Math.max(aiOff.net_profit_inr, 1)) * 100).toFixed(1)),
      paytm_incremental_revenue_inr: aiOn.paytm_rev_inr - aiOff.paytm_rev_inr,
    },
    vs_rules: {
      incremental_net_profit_inr: aiOn.net_profit_inr - ruleBased.net_profit_inr,
      mdr_saved_inr: ruleBased.mdr_paid_inr - aiOn.mdr_paid_inr,
      conversion_lift_pct: Number((aiOn.checkout_conversion_pct - ruleBased.checkout_conversion_pct).toFixed(1)),
    },
  };
}

export function computeLocalOptimize({
  merchant_id = 'm1',
  cart_value = 6800,
  customer_profile_id = 'emi_seeker',
  ai_enabled = true,
  strategy = null,
  max_mdr_cap_pct = 1.5,
  dpdp_consent = true,
  is_weekend = true,
}) {
  const activeStrategy = ['ai', 'rules', 'static'].includes(strategy)
    ? strategy
    : ai_enabled
    ? 'ai'
    : 'static';
  const merchant = getMerchant(merchant_id);
  const profile =
    DEFAULT_CUSTOMER_PROFILES.find((p) => p.id === customer_profile_id) ||
    DEFAULT_CUSTOMER_PROFILES[2];
  const marginRatio = merchant.gross_margin_pct / 100;
  const logTicket = Math.log10(Math.max(cart_value, 100));
  const hasRupay = dpdp_consent ? profile.has_rupay_credit : 0;
  const hasCreditLine = dpdp_consent ? profile.has_credit_line : 0;
  const liquidity = dpdp_consent ? profile.upi_liquidity_score : 0.55;
  const wknd = is_weekend ? 1 : 0;

  const baselineUpiProb = sigmoid(2.5 - 1.35 * (logTicket - 3.0) + 2.4 * (liquidity - 0.5) - 0.2 * wknd);

  const railResults = RAILS.map((rail) => {
    let eligible = cart_value >= rail.min_ticket;
    if (rail.id === 'rupay_credit_upi' && dpdp_consent && profile.has_rupay_credit === 0) eligible = false;
    if (rail.id === 'credit_line_upi' && dpdp_consent && profile.has_credit_line === 0) eligible = false;

    let rawProb = 0;
    if (eligible) {
      if (rail.id === 'upi_standard') rawProb = baselineUpiProb;
      else if (rail.id === 'rupay_credit_upi')
        rawProb = sigmoid(-0.6 + 0.65 * (logTicket - 3.0) + 2.2 * hasRupay - 0.7 * (liquidity - 0.5) + 0.25 * wknd);
      else if (rail.id === 'credit_line_upi')
        rawProb = sigmoid(-0.9 + 0.85 * (logTicket - 3.1) + 2.3 * hasCreditLine - 1.35 * (liquidity - 0.5) + 0.15 * wknd);
      else if (rail.id === 'no_cost_emi')
        rawProb = sigmoid(-3.0 + 2.4 * (cart_value >= 2500 ? 1 : 0) + 1.35 * Math.max(0, logTicket - 3.3) - 1.6 * (liquidity - 0.5) + 0.45 * hasRupay + 0.25 * wknd);
      else
        rawProb = sigmoid(-0.8 + 0.8 * (logTicket - 3.1) + 0.6 * hasRupay - 0.85 * (liquidity - 0.5) + 0.15 * wknd);
    }

    const effMdr =
      rail.id === 'rupay_credit_upi' && cart_value <= (rail.small_ticket_exempt_limit || 0)
        ? 0
        : Math.max(0, rail.mdr_pct - (rail.brand_subvention_pct || 0));
    const withinCap = effMdr <= max_mdr_cap_pct + 1e-6;
    const mdrCost = Number((cart_value * (effMdr / 100)).toFixed(2));
    const netIfConv = Number((cart_value * marginRatio - mdrCost).toFixed(2));
    const uplift = rail.id !== 'upi_standard' ? rawProb - baselineUpiProb : 0;
    const expProfit = Number((rawProb * netIfConv).toFixed(2));

    let nudge = 'Fastest 1-tap bank UPI';
    if (rail.id === 'no_cost_emi' && eligible)
      nudge = `₹${Math.round(cart_value / 3).toLocaleString('en-IN')}/mo x 3 • Brand Co-Funded (Save 1.2% MDR)`;
    else if (rail.id === 'credit_line_upi' && eligible)
      nudge = 'Buy now, repay next month via Paytm UPI Credit Line';
    else if (rail.id === 'rupay_credit_upi' && eligible)
      nudge = effMdr === 0 ? '0% Small-Ticket Exemption + 2x RuPay Reward Points' : 'Earn 2x Paytm Points • Instant Credit on UPI';
    else if (rail.id === 'credit_card' && eligible)
      nudge = 'Tap or Pay via Card • Bank Reward Eligible';

    return {
      rail_id: rail.id,
      name: rail.name,
      short_name: rail.short_name,
      badge: rail.badge,
      eligible,
      within_mdr_cap: withinCap,
      conversion_prob: Number((rawProb * 100).toFixed(1)),
      uplift_pct: Number((uplift * 100).toFixed(1)),
      gross_mdr_pct: rail.mdr_pct,
      effective_mdr_pct: Number(effMdr.toFixed(2)),
      brand_subvention_pct: rail.brand_subvention_pct,
      mdr_cost_inr: mdrCost,
      net_margin_if_converted_inr: netIfConv,
      expected_net_profit_inr: expProfit,
      paytm_net_revenue_inr: Number((cart_value * (rail.paytm_take_rate_bps / 10000)).toFixed(2)),
      paytm_take_rate_bps: rail.paytm_take_rate_bps,
      settlement: rail.settlement,
      accent: rail.accent,
      nudge,
      reason_chips: buildReasonChips(rail, effMdr, uplift * 100, withinCap, max_mdr_cap_pct, cart_value, liquidity, dpdp_consent),
      recommended: false,
    };
  });

  const upiOnly = railResults.find((r) => r.rail_id === 'upi_standard');
  const emiRow = railResults.find((r) => r.rail_id === 'no_cost_emi');
  const cardRow = railResults.find((r) => r.rail_id === 'credit_card');
  const rulePick = cart_value >= RULE_THRESHOLD_INR ? (emiRow.eligible ? emiRow : cardRow) : upiOnly;

  const cappedEligible = railResults.filter((r) => r.eligible && r.within_mdr_cap);
  const mlPool = cappedEligible.length ? cappedEligible : [upiOnly];
  const mlTop =
    baselineUpiProb >= 0.84 && cart_value < 2000
      ? upiOnly
      : [...mlPool].sort((a, b) => b.expected_net_profit_inr - a.expected_net_profit_inr)[0];

  let ranked;
  let decisionSummary;
  if (activeStrategy === 'ai') {
    ranked = [...railResults].sort((a, b) => {
      if (a.rail_id === mlTop.rail_id) return -1;
      if (b.rail_id === mlTop.rail_id) return 1;
      if (a.eligible !== b.eligible) return a.eligible ? -1 : 1;
      if (a.within_mdr_cap !== b.within_mdr_cap) return a.within_mdr_cap ? -1 : 1;
      return b.expected_net_profit_inr - a.expected_net_profit_inr;
    });
    if (mlTop.rail_id === 'upi_standard') {
      decisionSummary =
        max_mdr_cap_pct < 0.9 && cart_value >= RULE_THRESHOLD_INR
          ? `MDR Cap Guardrail (${max_mdr_cap_pct.toFixed(1)}%) active: high-fee rails demoted, keeping 0% MDR Standard UPI first to protect merchant margin.`
          : `Standard UPI conversion is already ${upiOnly.conversion_prob}%. SmartMix protects merchant margin by prioritizing 0% MDR UPI first.`;
    } else {
      decisionSummary = `Promoted ${mlTop.short_name}: +${Math.max(0, mlTop.uplift_pct).toFixed(1)}% conversion lift adds ₹${Math.round(mlTop.expected_net_profit_inr).toLocaleString('en-IN')} expected net profit after ₹${Math.round(mlTop.mdr_cost_inr).toLocaleString('en-IN')} MDR (within ${max_mdr_cap_pct.toFixed(1)}% cap).`;
    }
  } else if (activeStrategy === 'rules') {
    ranked = [...railResults].sort((a, b) => {
      if (a.rail_id === rulePick.rail_id) return -1;
      if (b.rail_id === rulePick.rail_id) return 1;
      if (a.eligible !== b.eligible) return a.eligible ? -1 : 1;
      return b.expected_net_profit_inr - a.expected_net_profit_inr;
    });
    const vsMl = mlTop.expected_net_profit_inr - rulePick.expected_net_profit_inr;
    decisionSummary =
      vsMl > 5
        ? `Simple Rule (EMI if ≥ ₹2,500) blindly picked ${rulePick.short_name}. SmartMix ML beats it by +₹${Math.round(vsMl).toLocaleString('en-IN')} expected net profit here.`
        : `Simple Rule (EMI if ≥ ₹2,500) picked ${rulePick.short_name} without checking liquidity, gross margin, or merchant MDR cap.`;
  } else {
    const staticOrder = ['upi_standard', 'credit_card', 'rupay_credit_upi', 'credit_line_upi', 'no_cost_emi'];
    ranked = [...railResults].sort((a, b) => staticOrder.indexOf(a.rail_id) - staticOrder.indexOf(b.rail_id));
    decisionSummary = 'Static Mode (AI Off): Checkout defaults blindly to Standard UPI without elasticity scoring, causing high-ticket drop-offs when immediate bank liquidity is low.';
  }

  if (ranked[0]) ranked[0].recommended = true;

  return {
    merchant,
    cart_value,
    ai_enabled: activeStrategy === 'ai',
    strategy: activeStrategy,
    max_mdr_cap_pct: Number(max_mdr_cap_pct.toFixed(2)),
    dpdp_consent,
    model_info: {
      name: 'Paytm SmartMix Edge Calibration (Syncing Render ML...)',
      training_samples: 3000,
      test_samples: 600,
      avg_roc_auc: DEFAULT_MODEL_CARD.avg_roc_auc,
    },
    decision_summary: decisionSummary,
    ablation_delta: {
      ai_on_expected_profit_inr: mlTop.expected_net_profit_inr,
      rules_expected_profit_inr: rulePick.expected_net_profit_inr,
      ai_off_expected_profit_inr: upiOnly.expected_net_profit_inr,
      profit_lift_inr: Number((mlTop.expected_net_profit_inr - upiOnly.expected_net_profit_inr).toFixed(2)),
      profit_vs_rules_inr: Number((mlTop.expected_net_profit_inr - rulePick.expected_net_profit_inr).toFixed(2)),
      conversion_lift_pct: Number((mlTop.conversion_prob - upiOnly.conversion_prob).toFixed(1)),
      rule_rail_name: rulePick.short_name,
      ml_rail_name: mlTop.short_name,
    },
    rescue_offer: buildRescueOffer(cart_value, marginRatio, railResults),
    rails: ranked,
  };
}

export function computeLocalSoundboxBrief(merchantId, language = 'hinglish', maxMdrCapPct = 1.5) {
  const merchant = getMerchant(merchantId);
  const sim = computeLocalAblation(merchantId, maxMdrCapPct);
  const extraGmvK = Math.round(sim.lift.incremental_gmv_inr / 4000);
  const extraProfitK = Math.round(sim.lift.incremental_net_profit_inr / 4000);
  const extraMdr = Math.round((sim.ai_on.mdr_paid_inr - sim.ai_off.mdr_paid_inr) / 4);
  const ats = merchant.avg_ticket_size;

  const scripts = {
    en: {
      speech_lang: 'en-IN',
      title: 'Weekly SmartMix AI CFO Brief (English)',
      transcript: `Namaste ${merchant.name}. This week Paytm SmartMix unlocked ₹${extraGmvK},000 in extra Credit and No-Cost EMI sales above ₹${ats.toLocaleString('en-IN')}. Even after ₹${extraMdr.toLocaleString('en-IN')} net MDR (capped at ${maxMdrCapPct.toFixed(1)}%), your store kept ₹${extraProfitK},000 more take-home profit. Recommend keeping Weekend Auto-EMI ON.`,
      action_label: 'Lock MDR Cap & Keep Auto-EMI ON',
    },
    hinglish: {
      speech_lang: 'hi-IN',
      title: 'Weekly SmartMix AI CFO Brief (Hinglish)',
      transcript: `Namaste ${merchant.name}. Iss hafte SmartMix AI ne ₹${ats.toLocaleString('en-IN')} se upar wale orders par RuPay Credit aur No-Cost EMI se ₹${extraGmvK},000 ki extra sale dilayi. Sirf ₹${extraMdr.toLocaleString('en-IN')} MDR katne ke baad bhi aapka net munafa ₹${extraProfitK},000 badha hai. MDR cap ${maxMdrCapPct.toFixed(1)}% par safe hai — Weekend Auto-EMI ON rakhein?`,
      action_label: 'MDR Cap Lock & Auto-EMI ON Karein',
    },
    hi: {
      speech_lang: 'hi-IN',
      title: 'साप्ताहिक स्मार्टमिक्स AI CFO रिपोर्ट (हिन्दी)',
      transcript: `नमस्ते ${merchant.name}। इस सप्ताह पेटीएम स्मार्टमिक्स ने ₹${ats.toLocaleString('en-IN')} से अधिक के बिलों पर क्रेडिट और नो-कॉस्ट ईएमआई से ₹${extraGmvK},000 की अतिरिक्त बिक्री कराई। ₹${extraMdr.toLocaleString('en-IN')} एमडीआर के बाद भी आपका शुद्ध मुनाफा ₹${extraProfitK},000 बढ़ा है।`,
      action_label: 'वीकेंड ऑटो-ईएमआई चालू रखें',
    },
    mr: {
      speech_lang: 'mr-IN',
      title: 'साप्ताहिक स्मार्टमिक्स AI CFO अहवाल (मराठी)',
      transcript: `नमस्कार ${merchant.name}. या आठवड्यात पेटीएम स्मार्टमिक्सने क्रेडिट आणि नो-कॉस्ट ईएमआयद्वारे ₹${extraGmvK},000 ची अतिरिक्त विक्री मिळवून दिली. ₹${extraMdr.toLocaleString('en-IN')} एमडीआर वजा करूनही तुमचा निव्वळ नफा ₹${extraProfitK},000 ने वाढला आहे.`,
      action_label: 'वीकेंड ऑटो-ईएमआई सुरू ठेवा',
    },
    ta: {
      speech_lang: 'ta-IN',
      title: 'வாராந்திர SmartMix AI CFO அறிக்கை (தமிழ்)',
      transcript: `வணக்கம் ${merchant.name}. இந்த வாரம் Paytm SmartMix மூலம் ₹${extraGmvK},000 கூடுதல் விற்பனை கிடைத்துள்ளது. ₹${extraMdr.toLocaleString('en-IN')} MDR கட்டணத்திற்குப் பிறகும் உங்கள் நிகர லாபம் ₹${extraProfitK},000 உயர்ந்துள்ளது.`,
      action_label: 'வார இறுதி Auto-EMI இயக்கவும்',
    },
  };

  return {
    merchant_id: merchantId,
    language,
    max_mdr_cap_pct: Number(maxMdrCapPct.toFixed(2)),
    ...(scripts[language] || scripts.hinglish),
    weekly_kpis: {
      incremental_gmv_inr: extraGmvK * 1000,
      incremental_mdr_inr: extraMdr,
      net_profit_lift_inr: extraProfitK * 1000,
    },
  };
}
