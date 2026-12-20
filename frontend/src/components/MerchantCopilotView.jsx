import React from 'react';
import {
  TrendingUp,
  ShieldCheck,
  Sparkles,
  ArrowUpRight,
  Store,
  AlertTriangle,
  CheckCircle2,
  IndianRupee,
  Sliders,
  Users,
  Landmark,
  Cpu,
} from 'lucide-react';

const RAIL_META = [
  { id: 'upi_standard', label: 'Standard UPI', mdr: '0.00% MDR', color: '#00BAF2' },
  { id: 'rupay_credit_upi', label: 'RuPay Credit UPI', mdr: '1.15% MDR (0% ≤ ₹2k)', color: '#002970' },
  { id: 'credit_line_upi', label: 'Credit Line on UPI', mdr: '1.35% MDR', color: '#2563EB' },
  { id: 'no_cost_emi', label: '3-Mo No-Cost EMI', mdr: '0.90% Eff. (Co-Funded)', color: '#00B87C' },
  { id: 'credit_card', label: 'Credit Card', mdr: '1.85% MDR', color: '#6366F1' },
];

const STRATEGY_OPTIONS = [
  { id: 'static', label: 'Static UPI' },
  { id: 'rules', label: 'Simple Rules' },
  { id: 'ai', label: 'SmartMix ML' },
];

function formatINR(val) {
  return `₹${Math.round(val || 0).toLocaleString('en-IN')}`;
}

function formatSignedINR(val) {
  const rounded = Math.round(val || 0);
  if (rounded > 0) return `+₹${rounded.toLocaleString('en-IN')}`;
  if (rounded < 0) return `−₹${Math.abs(rounded).toLocaleString('en-IN')}`;
  return '₹0';
}

function buildEcosystemEconomics(strategy, ablation, vsRules) {
  const staticStats = ablation.ai_off || {};
  const rulesStats = ablation.rule_based || staticStats;
  const mlLiftProfit = ablation.lift?.incremental_net_profit_inr || 0;
  const mlLiftPaytm = ablation.lift?.paytm_incremental_revenue_inr || 0;

  if (strategy === 'static') {
    return {
      title: '3-Sided Ecosystem Impact (Static UPI)',
      subtitle: 'Baseline economics with AI Off — credit & EMI rails suppressed',
      badge: { label: 'AI Off', className: 'bg-[#FFF1F2] text-[#BE123C] border-[#FECDD3]' },
      rows: [
        {
          id: 'merchant',
          icon: Store,
          label: 'Merchant Status',
          sublabel: `Leaves ${formatINR(Math.max(0, mlLiftProfit))}/mo vs SmartMix ML`,
          value: '₹0 lift',
          cardClass: 'bg-[#FFF1F2] border-[#FECDD3]',
          iconClass: 'text-[#BE123C]',
          textClass: 'text-[#9F1239]',
          valueClass: 'text-[#BE123C]',
        },
        {
          id: 'paytm',
          icon: Landmark,
          label: 'Paytm Status',
          sublabel: '0 bps • no credit acceptance yield',
          value: '₹0/mo',
          cardClass: 'bg-[#F8FAFC] border-[#E2E8F0]',
          iconClass: 'text-[#64748B]',
          textClass: 'text-[#334155]',
          valueClass: 'text-[#475467]',
        },
        {
          id: 'customer',
          icon: Users,
          label: 'Customer Impact',
          sublabel: 'No EMI or reward-earning rails shown',
          value: 'UPI Only',
          cardClass: 'bg-[#F8FAFC] border-[#E2E8F0]',
          iconClass: 'text-[#64748B]',
          textClass: 'text-[#334155]',
          valueClass: 'text-[#475467]',
        },
      ],
    };
  }

  if (strategy === 'rules') {
    const rulesMerchantDelta = (rulesStats.net_profit_inr || 0) - (staticStats.net_profit_inr || 0);
    const rulesPaytmDelta = (rulesStats.paytm_rev_inr || 0) - (staticStats.paytm_rev_inr || 0);
    const merchantLoses = rulesMerchantDelta < 0;
    return {
      title: '3-Sided Ecosystem Impact (Simple Rules)',
      subtitle: 'Naive ≥ ₹2,500 EMI rule vs. Static UPI baseline',
      badge: { label: 'Rules Only', className: 'bg-[#FFFBEB] text-[#92400E] border-[#FDE68A]' },
      rows: [
        {
          id: 'merchant',
          icon: Store,
          label: merchantLoses ? 'Merchant Loses' : 'Merchant Gain',
          sublabel:
            vsRules.mdr_saved_inr > 0
              ? `vs Static • burns ${formatINR(vsRules.mdr_saved_inr)} extra MDR`
              : `vs Static • trails ML by ${formatINR(Math.max(0, vsRules.incremental_net_profit_inr))}/mo`,
          value: `${formatSignedINR(rulesMerchantDelta)}/mo`,
          cardClass: merchantLoses ? 'bg-[#FFF1F2] border-[#FECDD3]' : 'bg-[#FFFBEB] border-[#FDE68A]',
          iconClass: merchantLoses ? 'text-[#BE123C]' : 'text-[#D97706]',
          textClass: merchantLoses ? 'text-[#9F1239]' : 'text-[#92400E]',
          valueClass: merchantLoses ? 'text-[#BE123C]' : 'text-[#B45309]',
        },
        {
          id: 'paytm',
          icon: Landmark,
          label: 'Paytm Yield',
          sublabel: 'Sub-optimal • forced EMI hurts conversion',
          value: `${formatSignedINR(rulesPaytmDelta)}/mo`,
          cardClass: 'bg-[#FFFBEB] border-[#FDE68A]',
          iconClass: 'text-[#D97706]',
          textClass: 'text-[#92400E]',
          valueClass: 'text-[#B45309]',
        },
        {
          id: 'customer',
          icon: Users,
          label: 'Customer Impact',
          sublabel: 'Pushes EMI without liquidity or reward fit',
          value: 'Forced EMI ≥ ₹2.5k',
          cardClass: 'bg-[#F8FAFC] border-[#E2E8F0]',
          iconClass: 'text-[#64748B]',
          textClass: 'text-[#334155]',
          valueClass: 'text-[#475467]',
        },
      ],
    };
  }

  return {
    title: '3-Sided Win-Win Economics',
    subtitle: 'Why every player in the Paytm ecosystem says yes',
    badge: { label: 'SmartMix ML', className: 'bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]' },
    rows: [
      {
        id: 'merchant',
        icon: Store,
        label: 'Merchant Wins',
        sublabel:
          vsRules.incremental_net_profit_inr > 0
            ? `vs Static • +${formatINR(vsRules.incremental_net_profit_inr)}/mo vs Rules`
            : 'vs Static UPI baseline (net of MDR)',
        value: `${formatSignedINR(mlLiftProfit)}/mo`,
        cardClass: 'bg-[#ECFDF5] border-[#A7F3D0]',
        iconClass: 'text-[#047857]',
        textClass: 'text-[#047857]',
        valueClass: 'text-[#047857]',
      },
      {
        id: 'paytm',
        icon: Landmark,
        label: 'Paytm Wins',
        sublabel: 'Healthy credit mix • capped MDR yield',
        value: `${formatSignedINR(mlLiftPaytm)}/mo`,
        cardClass: 'bg-[#E8F7FD] border-[#BDE9FA]',
        iconClass: 'text-[#00BAF2]',
        textClass: 'text-[#002970]',
        valueClass: 'text-[#002970]',
      },
      {
        id: 'customer',
        icon: Users,
        label: 'Customer Wins',
        sublabel: 'Matched to liquidity & basket size',
        value: '0% EMI & 2x RuPay Points',
        cardClass: 'bg-[#EEF2FF] border-[#C7D2FE]',
        iconClass: 'text-[#3730A3]',
        textClass: 'text-[#3730A3]',
        valueClass: 'text-[#3730A3]',
      },
    ],
  };
}

function buildStrategyLedgerEntry(txn, strategy, merchant, maxMdrCap) {
  const amount = Number(txn.amount || 0);
  const marginRatio = Number(merchant?.gross_margin_pct || 20) / 100;
  const grossMargin = amount * marginRatio;

  if (strategy === 'static') {
    if (txn.is_rescue) {
      return {
        ...txn,
        rail_name: 'Cart Abandoned (No Rescue)',
        mdr_cost: 0,
        net_profit: 0,
        status_badge: { label: 'Dropped Off', className: 'bg-[#BE123C] text-white' },
        cardClass: 'border-[#FECDD3] bg-[#FFF1F2] hover:border-[#FB7185]',
        reason: `No rescue nudge in Static Mode — buyer abandoned ${formatINR(amount)} cart (lost ${formatINR(grossMargin)} profit vs SmartMix ML).`,
        is_warn: true,
      };
    }

    const wasCreditRail = txn.rail_id && txn.rail_id !== 'upi_standard';
    return {
      ...txn,
      rail_name: 'Paytm UPI (Bank A/C)',
      mdr_cost: 0,
      net_profit: Math.round(grossMargin),
      status_badge: wasCreditRail
        ? { label: 'At Risk', className: 'bg-[#FFE4E6] text-[#9F1239]' }
        : { label: 'UPI Default', className: 'bg-[#F1F5F9] text-[#475467]' },
      cardClass: wasCreditRail
        ? 'border-[#FECDD3] bg-[#FFF5F7] hover:border-[#FB7185]'
        : 'border-[#E6EEF9] bg-[#FAFBFD] hover:border-[#94A3B8]',
      reason: wasCreditRail
        ? `Static default forced Standard UPI (0% MDR) — missed ${txn.rail_name} nudge${txn.uplift_pct ? ` (−${Math.round(txn.uplift_pct)}% conv. probability vs SmartMix ML)` : ''}.`
        : `Static default routed to Standard UPI (0% MDR); same outcome as SmartMix ML on high-liquidity low-ticket order.`,
      is_warn: wasCreditRail,
    };
  }

  if (strategy === 'rules') {
    if (txn.is_rescue) {
      return {
        ...txn,
        rail_name: 'Cart Abandoned (No Rescue)',
        mdr_cost: 0,
        net_profit: 0,
        status_badge: { label: 'No Rescue', className: 'bg-[#D97706] text-white' },
        cardClass: 'border-[#FDE68A] bg-[#FFFBEB] hover:border-[#F59E0B]',
        reason: `Simple Rules have no abandon-cart rescue — lost ${formatINR(amount)} order (${formatINR(grossMargin)} gross profit forfeited).`,
        is_warn: true,
      };
    }

    if (amount >= 2500) {
      const effMdrPct = 0.9; // 2.10% gross - 1.20% brand subvention
      const mdrCost = Number((amount * (effMdrPct / 100)).toFixed(2));
      const netProfit = Math.max(0, Number((grossMargin - mdrCost).toFixed(2)));
      const exceedsCap = maxMdrCap < effMdrPct - 1e-6;
      const matchedMl = txn.rail_id === 'no_cost_emi';

      return {
        ...txn,
        rail_name: '3-Mo No-Cost EMI (Co-Funded)',
        mdr_cost: mdrCost,
        net_profit: netProfit,
        status_badge: exceedsCap
          ? { label: 'Cap Ignored', className: 'bg-[#BE123C] text-white' }
          : { label: 'Rule Pick', className: 'bg-[#FEF3C7] text-[#92400E]' },
        cardClass: exceedsCap
          ? 'border-[#FECDD3] bg-[#FFF5F7] hover:border-[#FB7185]'
          : 'border-[#FDE68A] bg-[#FFFBEB]/70 hover:border-[#F59E0B]',
        reason: exceedsCap
          ? `Blind ≥₹2.5k rule forced No-Cost EMI (0.90% MDR) — IGNORES ${maxMdrCap.toFixed(1)}% merchant MDR cap.`
          : matchedMl
          ? `Blind ≥₹2.5k threshold picked No-Cost EMI (0.90% eff. MDR). Matched ML here, but without liquidity or margin checks.`
          : `Blind ≥₹2.5k rule forced No-Cost EMI (0.90% eff. MDR) instead of ${txn.rail_name} — ignores buyer liquidity and hurts conversion on mid-ticket bills.`,
        is_warn: !matchedMl || exceedsCap,
      };
    }

    const missedCredit = txn.rail_id && txn.rail_id !== 'upi_standard';
    return {
      ...txn,
      rail_name: 'Paytm UPI (Bank A/C)',
      mdr_cost: 0,
      net_profit: Math.round(grossMargin),
      status_badge: { label: 'Below ₹2.5k', className: 'bg-[#F1F5F9] text-[#475467]' },
      cardClass: 'border-[#E6EEF9] bg-[#FAFBFD] hover:border-[#94A3B8]',
      reason: missedCredit
        ? `Below ₹2.5k threshold — rule defaulted to UPI and missed SmartMix ML’s ${txn.rail_name} uplift nudge.`
        : `Below ₹2.5k rule threshold; stayed on Standard UPI (0% MDR).`,
      is_warn: missedCredit,
    };
  }

  return {
    ...txn,
    status_badge: txn.is_rescue
      ? { label: 'Rescued', className: 'bg-[#F59E0B] text-white' }
      : { label: 'ML Pick', className: 'bg-[#ECFDF5] text-[#047857]' },
    cardClass: txn.is_rescue
      ? 'border-[#FDE68A] bg-[#FFFBEB] hover:border-[#F59E0B]'
      : 'border-[#E6EEF9] bg-[#FAFBFD] hover:border-[#00BAF2]',
    reason: txn.ai_reason,
    is_warn: false,
  };
}

export function MerchantCopilotView({
  merchant,
  ablation,
  transactions,
  strategy,
  setStrategy,
  maxMdrCap,
  setMaxMdrCap,
  dpdpConsent,
  setDpdpConsent,
  onOpenCheckout,
  onOpenModelCard,
}) {
  if (!merchant || !ablation) return null;

  const activeStats =
    strategy === 'ai'
      ? ablation.ai_on
      : strategy === 'rules'
      ? ablation.rule_based || ablation.ai_off
      : ablation.ai_off;

  const activeMix = activeStats.rail_mix_pct || merchant.baseline_mix || {};
  const vsRules = ablation.vs_rules || { incremental_net_profit_inr: 0, mdr_saved_inr: 0, conversion_lift_pct: 0 };
  const simMeta = ablation.simulation_meta || { sessions_scored: 500 };

  const paytmBps = Math.round(
    ((activeStats.paytm_rev_inr || 0) / Math.max(activeStats.gmv_inr || 1, 1)) * 10000
  );

  const ecosystem = buildEcosystemEconomics(strategy, ablation, vsRules);
  const ledgerItems = transactions.map((txn) =>
    buildStrategyLedgerEntry(txn, strategy, merchant, maxMdrCap)
  );
  const ledgerHeader =
    strategy === 'static'
      ? {
          title: 'Static Checkout Ledger (AI Off)',
          subtitle: 'Every order defaults blindly to 0% UPI — no credit steering or rescue',
          badge: 'AI Off • Baseline',
          badgeClass: 'text-[#BE123C] bg-[#FFF1F2]',
          dotClass: 'bg-[#BE123C]',
        }
      : strategy === 'rules'
      ? {
          title: 'Simple Rules Decision Ledger (≥ ₹2.5k)',
          subtitle: 'Blind threshold pushes EMI ≥ ₹2,500 without liquidity or cap checks',
          badge: 'Rule-Based Feed',
          badgeClass: 'text-[#92400E] bg-[#FFFBEB]',
          dotClass: 'bg-[#D97706]',
        }
      : {
          title: 'Live AI Decision Ledger',
          subtitle: 'Per-transaction ML rail steering & net profit after MDR',
          badge: 'Real-Time ML Feed',
          badgeClass: 'text-[#00B87C] bg-[#ECFDF5]',
          dotClass: 'bg-[#00B87C] animate-pulse',
        };

  return (
    <div className="space-y-5">
      {/* Merchant Context & 3-Way Strategy Header */}
      <div className="bg-white rounded-2xl border border-[#DCE7F7] p-5 shadow-[0_4px_20px_rgba(0,41,112,0.05)]">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-[#E8F7FD] border border-[#BDE9FA] flex items-center justify-center shrink-0">
              <Store className="w-6 h-6 text-[#002970]" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-bold text-[#002970]">{merchant.name}</h2>
                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#E8F7FD] text-[#002970]">
                  {merchant.city} • {merchant.tier}
                </span>
                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#ECFDF5] text-[#047857] border border-[#A7F3D0]">
                  MCC {merchant.mcc}
                </span>
              </div>
              <p className="text-xs text-[#475467] mt-1">
                {merchant.category} • <span className="font-medium text-[#002970]">{merchant.device}</span> • Avg Ticket{' '}
                <span className="font-semibold text-[#101828]">{formatINR(merchant.avg_ticket_size)}</span> • Gross Margin{' '}
                <span className="font-semibold text-[#101828]">{merchant.gross_margin_pct}%</span>
              </p>
            </div>
          </div>

          {/* 3-Way Strategy Switcher & Controls */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex items-center bg-[#F1F5F9] p-1 rounded-xl border border-[#E2E8F0]">
              {STRATEGY_OPTIONS.map((opt) => {
                const active = strategy === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setStrategy(opt.id)}
                    className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                      active
                        ? opt.id === 'ai'
                          ? 'bg-[#002970] text-white shadow-sm'
                          : opt.id === 'rules'
                          ? 'bg-[#D97706] text-white shadow-sm'
                          : 'bg-[#BE123C] text-white shadow-sm'
                        : 'text-[#475467] hover:text-[#002970]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setDpdpConsent(!dpdpConsent)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                dpdpConsent
                  ? 'bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]'
                  : 'bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]'
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
              DPDP: {dpdpConsent ? 'ON' : 'Minimal'}
            </button>

            <button
              type="button"
              onClick={onOpenCheckout}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-[#00BAF2] text-[#002970] hover:bg-[#00A8DC] transition shadow-sm cursor-pointer"
            >
              Simulate Checkout
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Max MDR Cap Guardrail Slider + Model-Driven Ablation Banner */}
        <div className="mt-4 grid grid-cols-1 lg:grid-cols-12 gap-3 items-stretch">
          <div
            className={`lg:col-span-8 rounded-xl px-4 py-3 text-xs flex items-center gap-2.5 border ${
              strategy === 'ai'
                ? 'bg-[#F0F9FF] border-[#BAE6FD] text-[#002970]'
                : strategy === 'rules'
                ? 'bg-[#FFFBEB] border-[#FDE68A] text-[#92400E]'
                : 'bg-[#FFF1F2] border-[#FECDD3] text-[#9F1239]'
            }`}
          >
            {strategy === 'ai' ? (
              <Sparkles className="w-4 h-4 text-[#00BAF2] shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 shrink-0" />
            )}
            <span className="leading-relaxed">
              {strategy === 'ai' ? (
                <>
                  <strong>SmartMix ML Active ({simMeta.sessions_scored}-session model sim):</strong> Beats{' '}
                  <strong>Static UPI</strong> by <strong>+{formatINR(ablation.lift.incremental_net_profit_inr)}/mo</strong> and
                  beats naive <strong>Simple Rules (&ge; ₹2,500 EMI)</strong> by{' '}
                  <strong>{vsRules.incremental_net_profit_inr >= 0 ? '+' : ''}{formatINR(vsRules.incremental_net_profit_inr)}/mo</strong>
                  {vsRules.mdr_saved_inr > 0 && ` while saving ${formatINR(vsRules.mdr_saved_inr)} MDR`}.
                </>
              ) : strategy === 'rules' ? (
                <>
                  <strong>Simple Rule Mode (&ldquo;EMI if &ge; ₹2,500&rdquo;):</strong> Blindly pushes EMI without checking
                  buyer liquidity or margin — leaves{' '}
                  <strong>{formatINR(Math.max(0, vsRules.incremental_net_profit_inr))}/mo</strong> on the table vs. SmartMix ML
                  {vsRules.mdr_saved_inr > 0 && ` and burns ${formatINR(vsRules.mdr_saved_inr)} extra MDR`}.
                </>
              ) : (
                <>
                  <strong>AI Removed (Static UPI):</strong> High-ticket buyers drop off when bank balance is tight — net
                  profit falls by <strong>{formatINR(ablation.lift.incremental_net_profit_inr)}/mo</strong> vs. SmartMix ML.
                </>
              )}
            </span>
          </div>

          {/* Merchant Trust Control: Max MDR Cap Guardrail */}
          <div className="lg:col-span-4 rounded-xl bg-[#FAFBFD] border border-[#DCE7F7] px-4 py-2.5 flex flex-col justify-center">
            <div className="flex items-center justify-between text-[11px] mb-1">
              <span className="font-bold text-[#002970] flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-[#00BAF2]" />
                Merchant Max MDR Cap
              </span>
              <span className="font-extrabold px-2 py-0.5 rounded-full bg-[#E8F7FD] text-[#002970]">
                &le; {maxMdrCap.toFixed(1)}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={2}
              step={0.1}
              value={maxMdrCap}
              onChange={(e) => setMaxMdrCap(Number(e.target.value))}
              className="w-full accent-[#002970] cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-[#64748B] mt-0.5">
              <span>0% (UPI only)</span>
              <span>Blended: {activeStats.blended_mdr_pct ?? 0}%</span>
              <span>2.0% (All)</span>
            </div>
          </div>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-[#DCE7F7] p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#475467]">30-Day Net Merchant Profit</span>
            <span className="p-1.5 rounded-lg bg-[#ECFDF5] text-[#00B87C]">
              <IndianRupee className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-2 text-2xl font-extrabold text-[#002970]">
            {formatINR(activeStats.net_profit_inr)}
          </div>
          <div className="mt-1 text-xs font-semibold text-[#00B87C]">
            {strategy === 'ai'
              ? `+${formatINR(ablation.lift.incremental_net_profit_inr)} (+${ablation.lift.net_profit_lift_pct}%) vs Static`
              : strategy === 'rules'
              ? `vs SmartMix: ${vsRules.incremental_net_profit_inr >= 0 ? '-' : '+'}${formatINR(Math.abs(vsRules.incremental_net_profit_inr))}`
              : 'Baseline static margin (credit suppressed)'}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#DCE7F7] p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#475467]">Monthly GMV Captured</span>
            <span className="p-1.5 rounded-lg bg-[#E8F7FD] text-[#00BAF2]">
              <TrendingUp className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-2 text-2xl font-extrabold text-[#002970]">
            {formatINR(activeStats.gmv_inr)}
          </div>
          <div className="mt-1 text-xs font-semibold text-[#0284C7]">
            {strategy === 'ai'
              ? `+${formatINR(ablation.lift.incremental_gmv_inr)} (+${ablation.lift.incremental_gmv_pct}%) vs Static`
              : strategy === 'rules'
              ? 'Static threshold misses low-ticket & margin logic'
              : 'Losing high-ticket sales to cart drop-off'}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#DCE7F7] p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#475467]">Checkout Conversion</span>
            <span className="p-1.5 rounded-lg bg-[#EEF2FF] text-[#4F46E5]">
              <CheckCircle2 className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-2 text-2xl font-extrabold text-[#002970]">
            {activeStats.checkout_conversion_pct}%
          </div>
          <div className="mt-1 text-xs text-[#475467]">
            MDR Paid: <span className="font-semibold text-[#101828]">{formatINR(activeStats.mdr_paid_inr)}</span>{' '}
            <span className="text-[#64748B]">({activeStats.blended_mdr_pct ?? 0}%)</span>
          </div>
        </div>

        <div className="bg-gradient-to-br from-[#002970] to-[#0041A8] rounded-2xl p-4 text-white shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#B8D4F8]">Paytm Net Acceptance Rev</span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#00BAF2] text-[#002970]">
              {paytmBps} bps
            </span>
          </div>
          <div className="mt-2 text-2xl font-extrabold">
            {formatINR(activeStats.paytm_rev_inr ?? 0)}
          </div>
          <div className="mt-1 text-xs text-[#CFE4FF]">
            {strategy === 'ai'
              ? `+${formatINR(ablation.lift.paytm_incremental_revenue_inr)}/mo vs Static UPI`
              : 'Acceptance revenue under active strategy'}
          </div>
        </div>
      </div>

      {/* 3-Way Comparison Strip + 3-Sided Win-Win Economics */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bg-white rounded-2xl border border-[#DCE7F7] p-4 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-sm font-bold text-[#002970]">3-Way Ablation Proof (Same 500 Checkouts)</h3>
              <p className="text-[11px] text-[#64748B]">Proves ML beats both Static UPI and naive &ge; ₹2,500 Rules</p>
            </div>
            <button
              type="button"
              onClick={onOpenModelCard}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#F5F8FD] hover:bg-[#E8F7FD] border border-[#DCE7F7] text-[11px] font-bold text-[#002970] transition cursor-pointer"
            >
              <Cpu className="w-3.5 h-3.5 text-[#00BAF2]" />
              Model Card
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-[#EFF4FA] text-[11px] text-[#64748B]">
                  <th className="py-1.5 pr-2 font-semibold">Strategy</th>
                  <th className="py-1.5 px-2 font-semibold">Conv.</th>
                  <th className="py-1.5 px-2 font-semibold">Blended MDR</th>
                  <th className="py-1.5 px-2 font-semibold">Merchant Profit</th>
                  <th className="py-1.5 pl-2 font-semibold text-right">Paytm Rev</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                {[
                  { id: 'static', name: 'Static UPI (AI Off)', data: ablation.ai_off },
                  { id: 'rules', name: 'Simple Rules (≥ ₹2.5k)', data: ablation.rule_based },
                  { id: 'ai', name: 'SmartMix ML (Capped)', data: ablation.ai_on },
                ].map((row) => {
                  if (!row.data) return null;
                  const isCurrent = strategy === row.id;
                  return (
                    <tr
                      key={row.id}
                      onClick={() => setStrategy(row.id)}
                      className={`cursor-pointer transition ${
                        isCurrent ? 'bg-[#F0F9FF]' : 'hover:bg-[#FAFBFD]'
                      }`}
                    >
                      <td className="py-2 pr-2 font-bold text-[#002970] flex items-center gap-1.5">
                        <span
                          className={`w-2 h-2 rounded-full ${
                            row.id === 'ai'
                              ? 'bg-[#00B87C]'
                              : row.id === 'rules'
                              ? 'bg-[#D97706]'
                              : 'bg-[#BE123C]'
                          }`}
                        />
                        {row.name}
                      </td>
                      <td className="py-2 px-2 font-semibold text-[#334155]">
                        {row.data.checkout_conversion_pct}%
                      </td>
                      <td className="py-2 px-2 text-[#475467]">
                        {row.data.blended_mdr_pct ?? 0}% ({formatINR(row.data.mdr_paid_inr)})
                      </td>
                      <td className="py-2 px-2 font-bold text-[#047857]">
                        {formatINR(row.data.net_profit_inr)}
                      </td>
                      <td className="py-2 pl-2 font-bold text-[#002970] text-right">
                        {formatINR(row.data.paytm_rev_inr)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* 3-Sided Win-Win / Strategy-Aware Ecosystem Card */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-[#DCE7F7] p-4 shadow-sm flex flex-col justify-between">
          <div className="flex items-start justify-between gap-2 mb-3">
            <div>
              <h3 className="text-sm font-bold text-[#002970]">{ecosystem.title}</h3>
              <p className="text-[11px] text-[#64748B]">{ecosystem.subtitle}</p>
            </div>
            <span
              className={`text-[10px] font-bold px-2 py-0.5 rounded-full border shrink-0 ${ecosystem.badge.className}`}
            >
              {ecosystem.badge.label}
            </span>
          </div>
          <div className="space-y-2.5 text-xs">
            {ecosystem.rows.map((row) => {
              const Icon = row.icon;
              return (
                <div
                  key={row.id}
                  className={`rounded-xl border p-2.5 flex items-center justify-between gap-2 transition ${row.cardClass}`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <Icon className={`w-4 h-4 shrink-0 ${row.iconClass}`} />
                    <div className="min-w-0">
                      <div className={`font-bold leading-tight ${row.textClass}`}>{row.label}</div>
                      <div className="text-[10px] text-[#64748B] truncate">{row.sublabel}</div>
                    </div>
                  </div>
                  <span className={`font-extrabold text-right shrink-0 ${row.valueClass}`}>
                    {row.value}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Payment Mix & Live Transaction Ledger */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Payment Mix Breakdown */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-[#DCE7F7] p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-[#002970]">Model-Driven Payment Mix</h3>
              <p className="text-xs text-[#475467]">
                Simulated GMV share under <strong>{STRATEGY_OPTIONS.find((s) => s.id === strategy)?.label}</strong>
              </p>
            </div>
            <span className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-[#F5F8FD] text-[#002970]">
              Cap &le; {maxMdrCap.toFixed(1)}%
            </span>
          </div>

          <div className="space-y-3.5">
            {RAIL_META.map((rail) => {
              const share = activeMix[rail.id] ?? 0;
              return (
                <div key={rail.id}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-semibold text-[#101828]">{rail.label}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] text-[#64748B]">{rail.mdr}</span>
                      <span className="font-bold text-[#002970] w-9 text-right">{share}%</span>
                    </div>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-[#EFF4FA] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${share}%`, backgroundColor: rail.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-5 pt-4 border-t border-[#EFF4FA] flex items-center justify-between text-xs text-[#475467]">
            <span>PPSL Payment Aggregator • YES/Axis/HDFC/SBI</span>
            <span className="font-semibold text-[#00B87C]">Zero UPI Blocking</span>
          </div>
        </div>

        {/* Live Transactions & Strategy-Specific Decision Rationale */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-[#DCE7F7] p-5 shadow-sm">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h3 className="text-sm font-bold text-[#002970]">{ledgerHeader.title}</h3>
              <p className="text-xs text-[#475467]">{ledgerHeader.subtitle}</p>
            </div>
            <span
              className={`inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-full shrink-0 ${ledgerHeader.badgeClass}`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${ledgerHeader.dotClass}`} />
              {ledgerHeader.badge}
            </span>
          </div>

          <div className="space-y-2.5 max-h-[340px] overflow-y-auto pr-1">
            {ledgerItems.map((txn) => (
              <div
                key={`${strategy}-${txn.id}`}
                className={`rounded-xl border p-3.5 transition ${txn.cardClass}`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold text-[#002970]">{txn.id}</span>
                    {txn.status_badge && (
                      <span
                        className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full ${txn.status_badge.className}`}
                      >
                        {txn.status_badge.label}
                      </span>
                    )}
                    <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-[#E8F7FD] text-[#002970]">
                      {txn.rail_name}
                    </span>
                    <span className="text-[11px] text-[#64748B]">{txn.timestamp}</span>
                  </div>
                  <div className="flex items-center gap-3 text-xs">
                    <span className="font-bold text-[#101828]">{formatINR(txn.amount)}</span>
                    <span className="text-[#DC2626]">MDR {formatINR(txn.mdr_cost)}</span>
                    <span
                      className={`font-bold ${
                        txn.net_profit <= 0 ? 'text-[#BE123C]' : 'text-[#00B87C]'
                      }`}
                    >
                      Net {txn.net_profit > 0 ? '+' : ''}
                      {formatINR(txn.net_profit)}
                    </span>
                  </div>
                </div>
                <p className="text-xs text-[#475467] mt-1.5 flex items-start gap-1.5">
                  {txn.is_warn ? (
                    <AlertTriangle
                      className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${
                        strategy === 'static' ? 'text-[#BE123C]' : 'text-[#D97706]'
                      }`}
                    />
                  ) : (
                    <Sparkles className="w-3.5 h-3.5 text-[#00BAF2] shrink-0 mt-0.5" />
                  )}
                  <span>{txn.reason}</span>
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
