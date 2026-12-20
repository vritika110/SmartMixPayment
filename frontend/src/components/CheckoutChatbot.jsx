import React, { useEffect, useRef, useState } from 'react';
import {
  Bot,
  Send,
  Sparkles,
  RotateCcw,
  ArrowRight,
  LifeBuoy,
  CheckCircle2,
  X,
} from 'lucide-react';

const QUICK_PROMPTS = [
  'Best option for me?',
  'Compare all 5 rails',
  'Low balance / EMI?',
  'Split payment?',
  'Is UPI free?',
  'Why this ranking?',
  'Static vs Rules vs AI',
  'Rewards & RuPay?',
  'Merchant profit & MDR',
  'Settlement time?',
  'MDR cap guardrail?',
  'DPDP privacy?',
];

function formatINR(val) {
  return `₹${Math.round(Number(val || 0)).toLocaleString('en-IN')}`;
}

function getRail(rails, id) {
  return rails.find((r) => r.rail_id === id);
}

function railStats(rail) {
  if (!rail) return [];
  return [
    { label: 'Conv.', value: `${rail.conversion_prob}%` },
    { label: 'Eff. MDR', value: `${rail.effective_mdr_pct}% (${formatINR(rail.mdr_cost_inr)})` },
    { label: 'Merchant Net', value: formatINR(rail.net_margin_if_converted_inr) },
    { label: 'Settlement', value: rail.settlement || 'T+1' },
  ];
}

function buildWelcomeMessage(cartValue, optimization, strategy) {
  const topRail = optimization?.rails?.[0];
  const merchantName = optimization?.merchant?.name || 'this store';
  const modeText =
    strategy === 'ai'
      ? 'SmartMix AI'
      : strategy === 'rules'
      ? 'Simple Rules (≥ ₹2.5k)'
      : 'Static UPI (AI Off)';

  return {
    id: 'welcome',
    role: 'bot',
    title: `Ready to help with ${merchantName}`,
    text: topRail
      ? `For this **${formatINR(cartValue)}** bill under **${modeText}**, **${topRail.name}** is ranked **#1**. Ask me to compare all 5 rails, explain fees, check EMI/split options, or see how profit compares across strategies.`
      : `Namaste! Ask me anything about this ${formatINR(cartValue)} checkout — EMI, UPI, split payment, rewards, settlement, or privacy.`,
    stats: topRail ? railStats(topRail) : [],
    bullets: topRail
      ? [
          `Uplift vs Standard UPI: **${topRail.uplift_pct >= 0 ? '+' : ''}${topRail.uplift_pct}%** conversion`,
          `Expected profit (conv. × net margin): **${formatINR(topRail.expected_net_profit_inr)}**`,
          `Paytm acceptance rev: **${formatINR(topRail.paytm_net_revenue_inr)}** (${topRail.paytm_take_rate_bps} bps)`,
        ]
      : [],
    actions: topRail?.eligible
      ? [
          {
            label: `Use ${topRail.short_name}`,
            type: 'select_rail',
            railId: topRail.rail_id,
          },
        ]
      : [],
  };
}

function generateReply(query, ctx) {
  const q = query.trim().toLowerCase();
  const { cartValue, strategy, maxMdrCap, dpdpConsent, optimization } = ctx;
  const rails = optimization?.rails || [];
  const delta = optimization?.ablation_delta;
  const rescue = optimization?.rescue_offer;
  const merchant = optimization?.merchant;
  const merchantName = merchant?.name || 'this store';
  const grossMarginPct = merchant?.gross_margin_pct ?? 20;
  const grossMarginInr = (cartValue * grossMarginPct) / 100;

  const upi = getRail(rails, 'upi_standard');
  const rupay = getRail(rails, 'rupay_credit_upi');
  const creditLine = getRail(rails, 'credit_line_upi');
  const emi = getRail(rails, 'no_cost_emi');
  const card = getRail(rails, 'credit_card');
  const topRail = rails[0];

  const has = (words) => words.some((w) => q.includes(w));

  // Greeting
  if (has(['hi', 'hello', 'hey', 'namaste', 'hlo', 'help']) && q.split(/\s+/).length <= 4) {
    return {
      title: `Paytm Smart Assist • ${merchantName}`,
      text: `Hi! I’m reading live ML scores for this **${formatINR(cartValue)}** checkout (Store margin: **${grossMarginPct}%** = **${formatINR(grossMarginInr)}**).`,
      bullets: [
        'Ask **“Compare all 5 rails”** for a full side-by-side breakdown',
        'Ask **“Low balance / EMI?”** or **“Split payment?”** for easier payment choices',
        'Ask **“Static vs Rules vs AI”** to see exact profit differences',
        'Ask **“Settlement time?”**, **“MDR cap?”**, or **“DPDP privacy?”**',
      ],
      actions: topRail?.eligible
        ? [{ label: `Select ${topRail.short_name}`, type: 'select_rail', railId: topRail.rail_id }]
        : [],
    };
  }

  // Compare all 5 rails
  if (has(['all 5', 'all rails', 'compare all', 'options', 'list', 'every', 'saare', 'sab'])) {
    const eligibleCount = rails.filter((r) => r.eligible).length;
    return {
      title: `All 5 Payment Rails (${eligibleCount} eligible for ${formatINR(cartValue)})`,
      text: `Here is how every Paytm checkout rail scores right now (sorted by active **${strategy.toUpperCase()}** strategy):`,
      bullets: rails.map((r, i) =>
        r.eligible
          ? `**#${i + 1} ${r.short_name}** — ${r.conversion_prob}% conv. • ${r.effective_mdr_pct}% MDR (${formatINR(
              r.mdr_cost_inr
            )}) • Exp. profit **${formatINR(r.expected_net_profit_inr)}**${
              !r.within_mdr_cap ? ' *(over cap)*' : ''
            }`
          : `**${r.short_name}** — *Not eligible* (needs higher bill or linked instrument)`
      ),
      stats: topRail
        ? [
            { label: 'Top Pick', value: topRail.short_name },
            { label: 'Best Exp. Profit', value: formatINR(topRail.expected_net_profit_inr) },
            { label: 'MDR Cap', value: `≤ ${maxMdrCap.toFixed(1)}%` },
            { label: 'DPDP Consent', value: dpdpConsent ? 'ON' : 'Minimal' },
          ]
        : [],
      actions: topRail?.eligible
        ? [
            { label: `Select ${topRail.short_name}`, type: 'select_rail', railId: topRail.rail_id },
            { label: `Pay ${formatINR(cartValue)} now`, type: 'pay_rail', railId: topRail.rail_id },
          ]
        : [],
    };
  }

  // Static vs Rules vs AI comparison
  if (has(['static vs', 'rules vs', '3-way', 'three way', 'ablation', 'vs rules', 'compare strat', 'strategies'])) {
    const liftVsUpi = delta?.profit_lift_inr ?? 0;
    const liftVsRules = delta?.profit_vs_rules_inr ?? 0;
    return {
      title: 'Strategy Comparison (Same Checkout)',
      text: `Here is the exact expected merchant profit (**conversion × net margin after MDR**) for this **${formatINR(cartValue)}** bill:`,
      stats: delta
        ? [
            { label: 'Static UPI', value: formatINR(delta.ai_off_expected_profit_inr) },
            { label: 'Rules ≥ ₹2.5k', value: formatINR(delta.rules_expected_profit_inr) },
            { label: 'SmartMix ML', value: formatINR(delta.ai_on_expected_profit_inr) },
            { label: 'ML vs UPI', value: `${liftVsUpi >= 0 ? '+' : ''}${formatINR(liftVsUpi)}` },
          ]
        : [],
      bullets: [
        `**Static UPI (AI Off):** Always defaults to Standard UPI (0% MDR). Loses sales when bank liquidity is tight on high tickets.`,
        `**Simple Rules (≥ ₹2.5k):** Blindly pushes **${delta?.rule_rail_name || 'No-Cost EMI'}** without checking buyer liquidity, store margin, or MDR cap.`,
        `**SmartMix ML (Capped):** Picks **${delta?.ml_rail_name || topRail?.short_name}** inside **≤ ${maxMdrCap.toFixed(
          1
        )}%** cap — beating Rules by **${liftVsRules >= 0 ? '+' : ''}${formatINR(liftVsRules)}** here.`,
      ],
      actions: [
        ...(strategy !== 'ai' ? [{ label: 'Switch to SmartMix AI', type: 'switch_strategy', strategy: 'ai' }] : []),
        ...(strategy !== 'rules' ? [{ label: 'Try Simple Rules', type: 'switch_strategy', strategy: 'rules' }] : []),
        ...(strategy !== 'static' ? [{ label: 'Try Static UPI', type: 'switch_strategy', strategy: 'static' }] : []),
      ],
    };
  }

  // Settlement timing
  if (has(['settle', 'settlement', 't+1', 'payout', 'when will', 'kab milega', 'bank account'])) {
    return {
      title: 'Payout & Settlement Timing',
      text: `Settlement speed depends on the rail the customer uses on **${merchantName}**:`,
      bullets: rails.map(
        (r) =>
          `**${r.short_name}:** **${r.settlement || 'T+1'}**${
            r.rail_id === 'upi_standard'
              ? ' — money hits the bank instantly via NPCI P2M UPI'
              : ' — settled next business day via PPSL PA escrow'
          }`
      ),
      stats: topRail
        ? [
            { label: 'Active #1 Rail', value: topRail.short_name },
            { label: 'Settlement', value: topRail.settlement || 'T+1' },
            { label: 'Soundbox Alert', value: 'Instant' },
            { label: 'Acquirer', value: 'PPSL PA' },
          ]
        : [],
      actions: [
        { label: 'Select Instant UPI', type: 'select_rail', railId: 'upi_standard' },
        ...(topRail?.eligible && topRail.rail_id !== 'upi_standard'
          ? [{ label: `Select ${topRail.short_name}`, type: 'select_rail', railId: topRail.rail_id }]
          : []),
      ],
    };
  }

  // Merchant profit & MDR breakdown
  if (has(['profit', 'margin', 'net', 'munafa', 'kamai', 'mdr breakdown', 'earning', 'paytm rev'])) {
    return {
      title: `Profit & MDR Math (${formatINR(cartValue)} Bill)`,
      text: `At **${merchantName}** (**${grossMarginPct}%** gross margin = **${formatINR(
        grossMarginInr
      )}** gross profit before fees), here is the exact take-home math for **${topRail?.short_name}**:`,
      stats: topRail
        ? [
            { label: 'Gross Margin', value: formatINR(grossMarginInr) },
            { label: 'MDR Cost', value: `${formatINR(topRail.mdr_cost_inr)} (${topRail.effective_mdr_pct}%)` },
            { label: 'Net If Paid', value: formatINR(topRail.net_margin_if_converted_inr) },
            { label: 'Paytm Rev', value: `${formatINR(topRail.paytm_net_revenue_inr)} (${topRail.paytm_take_rate_bps} bps)` },
          ]
        : [],
      bullets: [
        `Formula: **Expected Profit = P(convert) × (Gross Margin − Effective MDR)**`,
        topRail
          ? `For **${topRail.short_name}**: ${topRail.conversion_prob}% × (${formatINR(
              grossMarginInr
            )} − ${formatINR(topRail.mdr_cost_inr)}) = **${formatINR(topRail.expected_net_profit_inr)}**`
          : '',
        `Because **Expected Profit** weights conversion, paying a small MDR on a high-ticket order can beat losing the entire sale at 0% MDR.`,
      ].filter(Boolean),
      actions: topRail?.eligible
        ? [
            { label: `Select ${topRail.short_name}`, type: 'select_rail', railId: topRail.rail_id },
            { label: 'Compare all 5 rails', type: 'ask', query: 'Compare all 5 rails' },
          ]
        : [],
    };
  }

  // Split payment / Rescue / Cancel
  if (has(['split', 'half', 'two', 'aadha', 'rescue', 'cancel', 'expensive', 'mehenga', 'too much', 'drop'])) {
    const splitOpt = rescue?.options?.find((o) => o.id === 'rescue_split');
    const emiOpt = rescue?.options?.find((o) => o.id === 'rescue_emi');
    const rewardsOpt = rescue?.options?.find((o) => o.id === 'rescue_rewards');
    return {
      title: 'Abandon-Cart Rescue & Smart Split Options',
      text:
        rescue?.headline ||
        `Instead of losing a **${formatINR(cartValue)}** checkout, SmartMix offers lower-friction ways to pay:`,
      bullets: [
        splitOpt
          ? `**Smart Split:** ${splitOpt.title} — *${splitOpt.subtitle}* (saves **+${formatINR(
              splitOpt.saved_profit_inr
            )}** net profit vs lost order).`
          : null,
        emiOpt
          ? `**No-Cost EMI:** ${emiOpt.title} — *${emiOpt.customer_benefit}*; saves **+${formatINR(
              emiOpt.saved_profit_inr
            )}** profit.`
          : null,
        rewardsOpt
          ? `**0% Save:** ${rewardsOpt.title} — *${rewardsOpt.subtitle}*.`
          : null,
        `In production, Smart Split runs as a **2-leg orchestrated PPSL order** (UPI leg + Credit leg with auto-refund if leg 2 fails).`,
      ].filter(Boolean),
      stats: [
        { label: 'Cart at Risk', value: formatINR(cartValue) },
        { label: 'Profit at Risk', value: formatINR(grossMarginInr) },
        { label: 'Rescue Paths', value: `${rescue?.options?.length || 1} ready` },
        { label: 'vs Lost Cart', value: '₹0 → Saved' },
      ],
      actions: [
        { label: 'Open Rescue / Split Nudge', type: 'open_rescue' },
        ...(emi?.eligible
          ? [{ label: 'Select No-Cost EMI', type: 'select_rail', railId: 'no_cost_emi' }]
          : []),
      ],
    };
  }

  // EMI / Low balance / Installment / Credit Line
  if (
    has([
      'emi',
      'installment',
      'monthly',
      'mahina',
      'low balance',
      'tight',
      'balance',
      'paisa',
      'cashflow',
      'afford',
      'credit line',
      'pay later',
      'next month',
      'subvention',
      'brand',
    ])
  ) {
    if (emi?.eligible) {
      const monthly = Math.round(cartValue / 3);
      return {
        title: `Easy Financing for ${formatINR(cartValue)}`,
        text: `If paying the full amount upfront feels tight, here are the best low-pressure credit options:`,
        stats: [
          { label: '3-Mo EMI', value: `${formatINR(monthly)}/mo` },
          { label: 'Gross → Eff. MDR', value: `${emi.gross_mdr_pct}% → ${emi.effective_mdr_pct}%` },
          { label: 'Brand Subvention', value: `${emi.brand_subvention_pct}% saved` },
          { label: 'EMI Conv.', value: `${emi.conversion_prob}%` },
        ],
        bullets: [
          `**3-Mo No-Cost EMI:** **${formatINR(monthly)}/mo × 3** with **₹0 extra interest**. Brand co-funds **1.2% MDR**, cutting effective merchant fee from 2.10% → **0.90% (${formatINR(
            emi.mdr_cost_inr
          )})**.`,
          creditLine?.eligible
            ? `**Credit Line on UPI:** Buy now, repay next month in 1 bill (**${creditLine.conversion_prob}%** conv., **${creditLine.effective_mdr_pct}% MDR** = ${formatINR(
                creditLine.mdr_cost_inr
              )}).`
            : `**Credit Line on UPI:** Not linked on this buyer profile.`,
          rupay?.eligible
            ? `**RuPay Credit on UPI:** Instant credit on UPI with 2x points (**${rupay.effective_mdr_pct}% MDR**).`
            : null,
          `Merchant still keeps **+${formatINR(emi.net_margin_if_converted_inr)}** net profit if paid via No-Cost EMI.`,
        ].filter(Boolean),
        actions: [
          { label: `Select No-Cost EMI (${formatINR(monthly)}/mo)`, type: 'select_rail', railId: 'no_cost_emi' },
          ...(creditLine?.eligible
            ? [{ label: 'Select Credit Line', type: 'select_rail', railId: 'credit_line_upi' }]
            : []),
          { label: 'Try Split Payment', type: 'open_rescue' },
        ],
      };
    }

    if (creditLine?.eligible) {
      return {
        title: `Credit Options for ${formatINR(cartValue)}`,
        text: `**No-Cost EMI** requires a minimum bill of **₹2,500**, so it’s locked right now. Your best buy-now-pay-later option is **Credit Line on UPI**:`,
        stats: railStats(creditLine),
        bullets: [
          `**Credit Line on UPI:** Repay next month in one tap (**+${Math.max(
            0,
            creditLine.uplift_pct
          )}%** uplift vs UPI).`,
          `**Standard UPI** remains free (**0% MDR**, instant bank settle) if balance is comfortable.`,
          `Raise the bill to **₹2,500+** to unlock **3-Mo No-Cost EMI (0.90% eff. MDR)**.`,
        ],
        actions: [
          { label: 'Select Credit Line on UPI', type: 'select_rail', railId: 'credit_line_upi' },
          { label: 'Use Standard UPI', type: 'select_rail', railId: 'upi_standard' },
        ],
      };
    }

    return {
      title: `Limited Credit Eligibility (${formatINR(cartValue)})`,
      text: `No-Cost EMI (min **₹2,500**) and Credit Line aren’t eligible for this buyer profile right now.`,
      bullets: [
        rupay?.eligible
          ? `**RuPay Credit on UPI** is available at **${rupay.effective_mdr_pct}% MDR** with 2x reward points.`
          : `No RuPay Credit card is linked on this profile.`,
        `**Standard UPI (0% MDR)** and **${card?.eligible ? 'Credit Card' : 'bank debit'}** remain ready.`,
      ],
      actions: [
        {
          label: rupay?.eligible ? 'Select RuPay Credit UPI' : 'Select Standard UPI',
          type: 'select_rail',
          railId: rupay?.eligible ? 'rupay_credit_upi' : 'upi_standard',
        },
      ],
    };
  }

  // UPI / Free / Zero fee / Exemption
  if (has(['upi', 'free', 'zero', '0%', 'surcharge', 'instant', 'bank', 'exempt'])) {
    return {
      title: 'Standard UPI & ₹0 MDR Options',
      text: `Yes — **Paytm UPI (Bank A/C)** is **always visible, always 0% MDR (₹0 fee), and never blocked or surcharged**, fully aligned with NPCI/RBI guidelines.`,
      stats: upi ? railStats(upi) : [],
      bullets: [
        `**Standard UPI:** Instant settlement via multi-bank TPAP partners (Axis, HDFC, SBI, YES Bank).`,
        `**Small-Ticket RuPay Exemption:** **RuPay Credit on UPI** is also **0% MDR on bills ≤ ₹2,000**${
          cartValue <= 2000
            ? ' — *applies to this exact bill!*'
            : ` (above ₹2,000 it is 1.15% MDR = ${formatINR(rupay?.mdr_cost_inr || 0)}).`
        }`,
        `When UPI conversion is already high (≥ 84%) on smaller bills (< ₹2,000), SmartMix automatically puts **0% UPI at #1** to protect margin.`,
      ],
      actions: [
        { label: 'Select Standard UPI (₹0 fee)', type: 'select_rail', railId: 'upi_standard' },
        ...(rupay?.eligible && rupay.effective_mdr_pct === 0
          ? [{ label: 'Select RuPay (0% + 2x pts)', type: 'select_rail', railId: 'rupay_credit_upi' }]
          : []),
      ],
    };
  }

  // Rewards / RuPay / Points / Card
  if (has(['reward', 'point', 'rupay', 'cashback', 'card', 'offer'])) {
    return {
      title: 'Rewards, RuPay Credit & Card Options',
      text: rupay?.eligible
        ? `Great choice for earning rewards! **RuPay Credit on UPI** gives **2x Paytm/RuPay reward points** on this **${formatINR(
            cartValue
          )}** order.`
        : `This buyer profile doesn’t have a linked RuPay Credit card on UPI, so **Credit Card** is the primary rewards rail.`,
      stats: rupay?.eligible ? railStats(rupay) : card ? railStats(card) : [],
      bullets: [
        rupay?.eligible
          ? `**RuPay Credit on UPI:** **${rupay.effective_mdr_pct}% MDR (${formatINR(rupay.mdr_cost_inr)})**${
              rupay.effective_mdr_pct === 0 ? ' — 0% exempt because bill ≤ ₹2,000!' : ' — instant credit on UPI.'
            }`
          : `**RuPay Credit on UPI:** Not linked on this profile (switch to *RuPay Credit on UPI User* to preview).`,
        card?.eligible
          ? `**Credit Card:** Bank reward points eligible • **${card.effective_mdr_pct}% MDR (${formatINR(
              card.mdr_cost_inr
            )})** • ${card.conversion_prob}% conv.${!card.within_mdr_cap ? ` *(over ≤${maxMdrCap.toFixed(1)}% cap)*` : ''}`
          : null,
        `Want zero fees instead? **Standard UPI** costs **₹0** with instant settlement.`,
      ].filter(Boolean),
      actions: [
        ...(rupay?.eligible
          ? [{ label: 'Select RuPay Credit UPI', type: 'select_rail', railId: 'rupay_credit_upi' }]
          : []),
        ...(card?.eligible ? [{ label: 'Select Credit Card', type: 'select_rail', railId: 'credit_card' }] : []),
        { label: 'Use Standard UPI', type: 'select_rail', railId: 'upi_standard' },
      ],
    };
  }

  // DPDP / Privacy / Data / Security
  if (has(['dpdp', 'privacy', 'data', 'consent', 'permission', 'safe', 'secure', 'soundbox'])) {
    if (has(['soundbox', 'voice', 'audio', 'speak'])) {
      return {
        title: 'Soundbox Confirmation & AI CFO',
        text: `Completing any payment here triggers an instant **Paytm Soundbox chime + voice confirmation** showing amount received, rail used, and **net profit after MDR**.`,
        bullets: [
          `Switch to the **Soundbox AI CFO** tab for weekly profit summaries in **English, Hinglish, हिन्दी, मराठी, and தமிழ்**.`,
          `In production, this uses Paytm’s existing **Soundbox 4G/5G push-audio pipeline** — zero new hardware required.`,
        ],
        actions: topRail?.eligible
          ? [{ label: `Pay ${formatINR(cartValue)} & Hear Soundbox`, type: 'pay_rail', railId: topRail.rail_id }]
          : [],
      };
    }

    return {
      title: `DPDP Act Privacy Mode: ${dpdpConsent ? 'ON' : 'Minimal'}`,
      text: dpdpConsent
        ? `SmartMix is using **consented on-platform signals** (linked rails + coarse liquidity band) — **never raw bank balances**.`
        : `Personalization is **paused**. SmartMix dropped all user-level signals and ranks using **only bill size + store MCC**.`,
      stats: [
        { label: 'DPDP Status', value: dpdpConsent ? 'Consent ON' : 'Minimal' },
        { label: 'Bank Balance', value: 'Never Read' },
        { label: 'UPI Blocking', value: 'Zero (NPCI)' },
        { label: 'PA Partner', value: 'PPSL + 4 Banks' },
      ],
      bullets: [
        `Try clicking the **DPDP: ${dpdpConsent ? 'ON' : 'Minimal'}** toggle above to watch scores change instantly.`,
        `Personal signals used only when ON: \`has_rupay_credit\`, \`has_credit_line\`, \`upi_liquidity_score\`.`,
        `Always anonymized: \`cart_value\`, \`merchant_mcc_code\`, \`gross_margin_ratio\`.`,
      ],
      actions: topRail?.eligible
        ? [{ label: `Use ${topRail.short_name}`, type: 'select_rail', railId: topRail.rail_id }]
        : [],
    };
  }

  // MDR Cap / Guardrail / Fees
  if (has(['mdr', 'fee', 'charge', 'cost', 'cap', 'limit', 'commission', 'guardrail'])) {
    const within = rails.filter((r) => r.eligible && r.within_mdr_cap);
    const blocked = rails.filter((r) => r.eligible && !r.within_mdr_cap);
    return {
      title: `Merchant Max MDR Cap: ≤ ${maxMdrCap.toFixed(1)}%`,
      text: `This guardrail (controlled from **Merchant Copilot**) caps the maximum fee Paytm may charge per transaction.`,
      stats: [
        { label: 'Active Cap', value: `≤ ${maxMdrCap.toFixed(1)}%` },
        { label: 'Allowed Rails', value: `${within.length} eligible` },
        { label: 'Demoted Rails', value: `${blocked.length} over cap` },
        { label: 'Enforced?', value: strategy === 'ai' ? 'Yes (AI)' : 'Ignored!' },
      ],
      bullets: [
        `**Within cap:** ${within.map((r) => `${r.short_name} (${r.effective_mdr_pct}%)`).join(', ') || 'Standard UPI only'}.`,
        blocked.length > 0
          ? `**Over cap (demoted by AI):** ${blocked.map((r) => `${r.short_name} (${r.effective_mdr_pct}%)`).join(', ')}.`
          : `All eligible rails are currently inside the **${maxMdrCap.toFixed(1)}%** ceiling.`,
        `Unlike **Simple Rules** (which ignore the cap and push 0.90% EMI anyway), **SmartMix ML** always obeys the merchant’s limit.`,
      ],
      actions: [
        ...(strategy !== 'ai'
          ? [{ label: 'Enforce via SmartMix AI', type: 'switch_strategy', strategy: 'ai' }]
          : []),
        { label: 'Compare all 5 rails', type: 'ask', query: 'Compare all 5 rails' },
      ],
    };
  }

  // Why / Ranking / ML explanation
  if (has(['why', 'kyu', 'reason', 'rank', 'ml', 'ai', 'smartmix', 'explain', 'model', 'accuracy', 'auc'])) {
    return {
      title: `Why ${topRail?.short_name || 'This Option'} Is Ranked #1`,
      text: optimization?.decision_summary || '',
      stats: delta
        ? [
            { label: 'Static UPI', value: formatINR(delta.ai_off_expected_profit_inr) },
            { label: 'Rules ≥ ₹2.5k', value: formatINR(delta.rules_expected_profit_inr) },
            { label: 'SmartMix ML', value: formatINR(delta.ai_on_expected_profit_inr) },
            { label: 'Model AUC', value: `${optimization?.model_info?.avg_roc_auc ?? 0.77}` },
          ]
        : [],
      bullets: [
        `Engine: **5 calibrated scikit-learn Logistic Regression models** trained on **3,000** checkout sessions (80/20 stratified split).`,
        topRail
          ? `**${topRail.short_name}** scored **${topRail.conversion_prob}%** conversion and **${formatINR(
              topRail.expected_net_profit_inr
            )}** expected profit after **${formatINR(topRail.mdr_cost_inr)}** MDR.`
          : '',
        `DPDP mode: **${dpdpConsent ? 'ON (consented signals active)' : 'Minimal (anonymized ticket + MCC only)'}**.`,
      ].filter(Boolean),
      actions: [
        ...(strategy !== 'ai'
          ? [{ label: 'Try SmartMix AI', type: 'switch_strategy', strategy: 'ai' }]
          : []),
        { label: 'Compare all 5 rails', type: 'ask', query: 'Compare all 5 rails' },
      ],
    };
  }

  // Best / Recommend / Default
  if (has(['best', 'cheap', 'kaunsa', 'kaun', 'which', 'suggest', 'recommend', 'smart', 'top'])) {
    const secondRail = rails.find((r, i) => i > 0 && r.eligible);
    return {
      title: `Best Choice: ${topRail?.short_name}`,
      text: `For this **${formatINR(cartValue)}** bill at **${merchantName}**, **${topRail?.name}** delivers the strongest balance of conversion and profit after MDR.`,
      stats: topRail ? railStats(topRail) : [],
      bullets: [
        `**Expected profit:** **${formatINR(topRail?.expected_net_profit_inr)}**${
          delta && delta.profit_lift_inr > 0
            ? ` (**+${formatINR(delta.profit_lift_inr)}** better than Static UPI)`
            : ''
        }.`,
        topRail?.nudge ? `**Checkout nudge shown:** “${topRail.nudge}”.` : '',
        secondRail
          ? `**Runner-up:** **${secondRail.short_name}** (${secondRail.conversion_prob}% conv., ${secondRail.effective_mdr_pct}% MDR, ${formatINR(
              secondRail.expected_net_profit_inr
            )} exp. profit).`
          : '',
      ].filter(Boolean),
      actions: topRail?.eligible
        ? [
            { label: `Select ${topRail.short_name}`, type: 'select_rail', railId: topRail.rail_id },
            { label: `Pay ${formatINR(cartValue)} now`, type: 'pay_rail', railId: topRail.rail_id },
          ]
        : [],
    };
  }

  // Rich fallback
  return {
    title: `Live Context: ${formatINR(cartValue)} Checkout`,
    text: `I didn’t catch that exact question — right now **${topRail?.short_name}** is #1 (**${topRail?.conversion_prob}%** conv., **${topRail?.effective_mdr_pct}% MDR**). Try tapping one of the prompts below:`,
    bullets: [
      '**“Compare all 5 rails”** — full side-by-side breakdown',
      '**“Static vs Rules vs AI”** — strategy profit proof',
      '**“Low balance / EMI?”** or **“Split payment?”** — affordability help',
      '**“Settlement time?”** • **“Merchant profit & MDR”** • **“DPDP privacy?”**',
    ],
    actions: topRail?.eligible
      ? [
          { label: `Select ${topRail.short_name}`, type: 'select_rail', railId: topRail.rail_id },
          { label: 'Compare all 5 rails', type: 'ask', query: 'Compare all 5 rails' },
        ]
      : [],
  };
}

function renderFormattedText(text) {
  const parts = String(text || '').split(/(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className="font-bold text-[#002970]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('*') && part.endsWith('*')) {
      return (
        <em key={idx} className="italic text-[#475467]">
          {part.slice(1, -1)}
        </em>
      );
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code
          key={idx}
          className="px-1 py-0.5 rounded bg-[#F1F5F9] text-[#002970] text-[10px] font-mono"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export function CheckoutChatbot({
  cartValue,
  strategy,
  maxMdrCap,
  dpdpConsent,
  optimization,
  selectedProfile,
  onSelectRail,
  onOpenRescue,
  onChangeStrategy,
  onPayRail,
  paying,
  onClose,
}) {
  const [messages, setMessages] = useState(() => [
    buildWelcomeMessage(cartValue, optimization, strategy),
  ]);
  const [input, setInput] = useState('');
  const scrollRef = useRef(null);

  // Refresh greeting when scenario changes and user hasn't started chatting yet
  useEffect(() => {
    setMessages((prev) => {
      if (prev.length === 1 && prev[0].id === 'welcome') {
        return [buildWelcomeMessage(cartValue, optimization, strategy)];
      }
      return prev;
    });
  }, [cartValue, strategy, selectedProfile, maxMdrCap, dpdpConsent, optimization]);

  // Auto-scroll to latest message inside the chat window
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const sendMessage = (rawText) => {
    const text = (rawText ?? input).trim();
    if (!text) return;

    const userMsg = { id: `u-${Date.now()}`, role: 'user', text };
    const reply = generateReply(text, {
      cartValue,
      strategy,
      maxMdrCap,
      dpdpConsent,
      optimization,
    });
    const botMsg = {
      id: `b-${Date.now() + 1}`,
      role: 'bot',
      title: reply.title,
      text: reply.text,
      stats: reply.stats || [],
      bullets: reply.bullets || [],
      actions: reply.actions || [],
    };

    setMessages((prev) => [...prev, userMsg, botMsg]);
    setInput('');
  };

  const handleAction = (action) => {
    if (action.type === 'select_rail') onSelectRail(action.railId);
    else if (action.type === 'open_rescue') onOpenRescue();
    else if (action.type === 'switch_strategy') onChangeStrategy(action.strategy);
    else if (action.type === 'pay_rail') onPayRail(action.railId);
    else if (action.type === 'ask') sendMessage(action.query);
  };

  const resetChat = () => {
    setMessages([buildWelcomeMessage(cartValue, optimization, strategy)]);
    setInput('');
  };

  return (
    <div
      className={`bg-white border border-[#DCE7F7] shadow-sm overflow-hidden flex flex-col ${
        onClose ? 'rounded-2xl h-full shadow-2xl' : 'rounded-2xl'
      }`}
    >
      {/* Header */}
      <div className="bg-gradient-to-r from-[#002970] to-[#003E9E] px-3.5 py-2.5 flex items-center justify-between text-white shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-7 h-7 rounded-lg bg-white/15 flex items-center justify-center shrink-0">
            <Bot className="w-4 h-4 text-[#00BAF2]" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-extrabold leading-tight flex items-center gap-1.5">
              Paytm Smart Assist
              <span className="inline-flex items-center gap-1 text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-[#00B87C]/25 text-[#A7F3D0]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#34D399]" />
                Live Math
              </span>
            </div>
            <div className="text-[10px] text-[#B8D4F8] truncate">
              Rich checkout Q&amp;A (English / Hinglish) • {QUICK_PROMPTS.length} topics
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={resetChat}
            title="Reset chat"
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white/90 transition cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              title="Close assistant"
              aria-label="Close assistant"
              className="p-1.5 rounded-lg bg-white/10 hover:bg-white/25 text-white transition cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Message Feed */}
      <div
        ref={scrollRef}
        className={`p-3 space-y-2.5 overflow-y-auto bg-[#FAFBFD] ${
          onClose ? 'flex-1 min-h-0' : 'max-h-[320px]'
        }`}
      >
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`rounded-2xl px-3 py-2.5 text-[11px] leading-relaxed ${
                msg.role === 'user'
                  ? 'max-w-[85%] bg-[#002970] text-white rounded-br-sm'
                  : 'w-full bg-white border border-[#DCE7F7] text-[#334155] rounded-bl-sm shadow-[0_1px_4px_rgba(0,41,112,0.04)]'
              }`}
            >
              {msg.role === 'bot' ? (
                <div className="space-y-2">
                  {/* Title */}
                  {msg.title && (
                    <div className="flex items-center gap-1.5 text-[11px] font-extrabold text-[#002970] border-b border-[#EFF4FA] pb-1">
                      <Sparkles className="w-3 h-3 text-[#00BAF2] shrink-0" />
                      <span>{msg.title}</span>
                    </div>
                  )}

                  {/* Summary */}
                  {msg.text && <div>{renderFormattedText(msg.text)}</div>}

                  {/* Structured Stat Grid */}
                  {msg.stats?.length > 0 && (
                    <div className="grid grid-cols-2 gap-1.5">
                      {msg.stats.map((st) => (
                        <div
                          key={st.label}
                          className="rounded-lg bg-[#F5F8FD] border border-[#E2ECF9] px-2 py-1"
                        >
                          <div className="text-[9px] font-semibold uppercase tracking-wide text-[#64748B]">
                            {st.label}
                          </div>
                          <div className="text-[11px] font-extrabold text-[#002970] leading-tight">
                            {st.value}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Detailed Bullets */}
                  {msg.bullets?.length > 0 && (
                    <ul className="space-y-1 pl-1">
                      {msg.bullets.map((line, i) => (
                        <li key={i} className="flex items-start gap-1.5 text-[10.5px] leading-snug">
                          <span className="w-1 h-1 rounded-full bg-[#00BAF2] shrink-0 mt-1.5" />
                          <span>{renderFormattedText(line)}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {/* Action Pills */}
                  {msg.actions?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1 border-t border-[#F1F5F9]">
                      {msg.actions.map((act) => (
                        <button
                          key={act.label}
                          type="button"
                          disabled={act.type === 'pay_rail' && paying}
                          onClick={() => handleAction(act)}
                          className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-bold transition cursor-pointer disabled:opacity-50 ${
                            act.type === 'pay_rail'
                              ? 'bg-[#00BAF2] hover:bg-[#00A8DC] text-[#002970]'
                              : act.type === 'open_rescue'
                              ? 'bg-[#FFFBEB] hover:bg-[#FEF3C7] text-[#B45309] border border-[#FDE68A]'
                              : 'bg-[#E8F7FD] hover:bg-[#D0F0FC] text-[#002970] border border-[#BDE9FA]'
                          }`}
                        >
                          {act.type === 'open_rescue' ? (
                            <LifeBuoy className="w-2.5 h-2.5" />
                          ) : act.type === 'pay_rail' ? (
                            <CheckCircle2 className="w-2.5 h-2.5" />
                          ) : (
                            <ArrowRight className="w-2.5 h-2.5" />
                          )}
                          {act.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <span>{msg.text}</span>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Quick Prompts (12 questions, cleanly wrapped) */}
      <div className="px-3 py-2 bg-white border-t border-[#EFF4FA] shrink-0">
        <div className="text-[9px] font-bold uppercase tracking-wider text-[#64748B] mb-1.5">
          Quick Questions
        </div>
        <div className="flex flex-wrap gap-1.5 max-h-[82px] overflow-y-auto pr-0.5">
          {QUICK_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => sendMessage(prompt)}
              className="text-[10px] font-semibold px-2 py-1 rounded-full bg-[#F1F5F9] hover:bg-[#E8F7FD] text-[#334155] hover:text-[#002970] border border-[#E2E8F0] hover:border-[#BDE9FA] transition cursor-pointer"
            >
              {prompt}
            </button>
          ))}
        </div>
      </div>

      {/* Input Row */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage();
        }}
        className="px-3 pb-3 pt-1.5 bg-white flex items-center gap-2 shrink-0"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask: Compare all 5 rails, EMI kitna, T+1, DPDP..."
          className="flex-1 rounded-xl border border-[#CBD5E1] bg-[#FAFBFD] px-3 py-2 text-[11px] text-[#002970] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#00BAF2]"
        />
        <button
          type="submit"
          disabled={!input.trim()}
          className="p-2 rounded-xl bg-[#00BAF2] hover:bg-[#00A8DC] text-[#002970] transition cursor-pointer disabled:opacity-40"
          aria-label="Send message"
        >
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>
    </div>
  );
}
