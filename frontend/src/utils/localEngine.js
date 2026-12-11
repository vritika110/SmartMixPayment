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

export function computeLocalAblation(merchantId) {
  const merchant = getMerchant(merchantId);
  const baseGmv = merchant.monthly_gmv;
  const margin = merchant.gross_margin_pct / 100;

  const aiOffGmv = Math.round(baseGmv * 0.91);
  const aiOffMdr = Math.round(aiOffGmv * 0.0052);
  const aiOffNet = Math.round(aiOffGmv * margin - aiOffMdr);

  const aiOnGmv = Math.round(baseGmv * 1.14);
  const aiOnMdr = Math.round(aiOnGmv * 0.0068);
  const aiOnNet = Math.round(aiOnGmv * margin - aiOnMdr);

  const incGmv = aiOnGmv - aiOffGmv;
  const incProfit = aiOnNet - aiOffNet;

  return {
    merchant_id: merchantId,
    ai_off: {
      gmv_inr: aiOffGmv,
      mdr_paid_inr: aiOffMdr,
      net_profit_inr: aiOffNet,
      checkout_conversion_pct: 74.2,
    },
    ai_on: {
      gmv_inr: aiOnGmv,
      mdr_paid_inr: aiOnMdr,
      net_profit_inr: aiOnNet,
      checkout_conversion_pct: 88.6,
    },
    lift: {
      incremental_gmv_inr: incGmv,
      incremental_gmv_pct: Number(((incGmv / aiOffGmv) * 100).toFixed(1)),
      incremental_net_profit_inr: incProfit,
      net_profit_lift_pct: Number(((incProfit / aiOffNet) * 100).toFixed(1)),
      paytm_incremental_revenue_inr: Math.round(incGmv * 0.0082),
    },
  };
}

export function computeLocalOptimize({
  merchant_id = 'm1',
  cart_value = 6800,
  customer_profile_id = 'emi_seeker',
  ai_enabled = true,
  dpdp_consent = true,
  is_weekend = true,
}) {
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
      conversion_prob: Number((rawProb * 100).toFixed(1)),
      uplift_pct: Number((uplift * 100).toFixed(1)),
      gross_mdr_pct: rail.mdr_pct,
      effective_mdr_pct: Number(effMdr.toFixed(2)),
      brand_subvention_pct: rail.brand_subvention_pct,
      mdr_cost_inr: mdrCost,
      net_margin_if_converted_inr: netIfConv,
      expected_net_profit_inr: expProfit,
      paytm_net_revenue_inr: Number((cart_value * (rail.paytm_take_rate_bps / 10000)).toFixed(2)),
      settlement: rail.settlement,
      accent: rail.accent,
      nudge,
      recommended: false,
    };
  });

  let ranked;
  let decisionSummary;
  if (ai_enabled) {
    const upiRow = railResults.find((r) => r.rail_id === 'upi_standard');
    if (baselineUpiProb >= 0.84 && cart_value < 2000) {
      ranked = [...railResults].sort((a, b) =>
        a.rail_id === 'upi_standard' ? -1 : b.rail_id === 'upi_standard' ? 1 : b.expected_net_profit_inr - a.expected_net_profit_inr
      );
      decisionSummary = `Standard UPI conversion is already ${upiRow.conversion_prob}%. SmartMix protects merchant margin by prioritizing 0% MDR UPI first.`;
    } else {
      ranked = [...railResults].sort((a, b) =>
        a.eligible !== b.eligible ? (a.eligible ? -1 : 1) : b.expected_net_profit_inr - a.expected_net_profit_inr
      );
      const top = ranked[0];
      decisionSummary = `Promoted ${top.short_name}: +${Math.max(0, top.uplift_pct).toFixed(1)}% conversion lift adds ₹${Math.round(top.expected_net_profit_inr).toLocaleString('en-IN')} expected net profit after ₹${Math.round(top.mdr_cost_inr).toLocaleString('en-IN')} MDR.`;
    }
  } else {
    const staticOrder = ['upi_standard', 'credit_card', 'rupay_credit_upi', 'credit_line_upi', 'no_cost_emi'];
    ranked = [...railResults].sort((a, b) => staticOrder.indexOf(a.rail_id) - staticOrder.indexOf(b.rail_id));
    decisionSummary = 'AI Off (Static Mode): Checkout defaults blindly to Standard UPI without elasticity scoring, causing high-ticket drop-offs when immediate bank liquidity is low.';
  }

  if (ranked[0]) ranked[0].recommended = true;
  const topAiOn = railResults.filter((r) => r.eligible).sort((a, b) => b.expected_net_profit_inr - a.expected_net_profit_inr)[0];
  const upiOnly = railResults.find((r) => r.rail_id === 'upi_standard');

  return {
    merchant,
    cart_value,
    ai_enabled,
    dpdp_consent,
    model_info: {
      name: 'Paytm SmartMix Edge Calibration (Syncing Render ML...)',
      training_samples: 3000,
    },
    decision_summary: decisionSummary,
    ablation_delta: {
      ai_on_expected_profit_inr: topAiOn.expected_net_profit_inr,
      ai_off_expected_profit_inr: upiOnly.expected_net_profit_inr,
      profit_lift_inr: Number((topAiOn.expected_net_profit_inr - upiOnly.expected_net_profit_inr).toFixed(2)),
      conversion_lift_pct: Number((topAiOn.conversion_prob - upiOnly.conversion_prob).toFixed(1)),
    },
    rails: ranked,
  };
}

export function computeLocalSoundboxBrief(merchantId, language = 'hinglish') {
  const merchant = getMerchant(merchantId);
  const sim = computeLocalAblation(merchantId);
  const extraGmvK = Math.round(sim.lift.incremental_gmv_inr / 4000);
  const extraProfitK = Math.round(sim.lift.incremental_net_profit_inr / 4000);
  const extraMdr = Math.round((sim.ai_on.mdr_paid_inr - sim.ai_off.mdr_paid_inr) / 4);
  const ats = merchant.avg_ticket_size;

  const scripts = {
    en: {
      speech_lang: 'en-IN',
      title: 'Weekly SmartMix AI CFO Brief (English)',
      transcript: `Namaste ${merchant.name}. This week Paytm SmartMix unlocked ₹${extraGmvK},000 in extra Credit and No-Cost EMI sales above ₹${ats.toLocaleString('en-IN')}. Even after ₹${extraMdr.toLocaleString('en-IN')} net MDR, your store kept ₹${extraProfitK},000 more take-home profit. Recommend keeping Weekend Auto-EMI ON.`,
      action_label: 'Enable Weekend Auto-EMI Nudge (₹2,500+)',
    },
    hinglish: {
      speech_lang: 'hi-IN',
      title: 'Weekly SmartMix AI CFO Brief (Hinglish)',
      transcript: `Namaste ${merchant.name}. Iss hafte SmartMix AI ne ₹${ats.toLocaleString('en-IN')} se upar wale orders par RuPay Credit aur No-Cost EMI se ₹${extraGmvK},000 ki extra sale dilayi. Sirf ₹${extraMdr.toLocaleString('en-IN')} MDR katne ke baad bhi aapka net munafa ₹${extraProfitK},000 badha hai. Weekend rush ke liye Auto-EMI toggle ON rakhein?`,
      action_label: 'Weekend Auto-EMI Nudge ON Karein',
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
    ...(scripts[language] || scripts.hinglish),
    weekly_kpis: {
      incremental_gmv_inr: extraGmvK * 1000,
      incremental_mdr_inr: extraMdr,
      net_profit_lift_inr: extraProfitK * 1000,
    },
  };
}
