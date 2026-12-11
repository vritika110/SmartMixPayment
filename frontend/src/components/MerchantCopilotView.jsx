import React from 'react';
import {
  TrendingUp,
  ShieldCheck,
  Sparkles,
  ArrowUpRight,
  Store,
  Cpu,
  AlertTriangle,
  CheckCircle2,
  IndianRupee,
} from 'lucide-react';

const RAIL_META = [
  { id: 'upi_standard', label: 'Standard UPI', mdr: '0.00% MDR', color: '#00BAF2' },
  { id: 'rupay_credit_upi', label: 'RuPay Credit UPI', mdr: '1.15% MDR (0% ≤ ₹2k)', color: '#002970' },
  { id: 'credit_line_upi', label: 'Credit Line on UPI', mdr: '1.35% MDR', color: '#2563EB' },
  { id: 'no_cost_emi', label: '3-Mo No-Cost EMI', mdr: '0.90% Eff. (Co-Funded)', color: '#00B87C' },
  { id: 'credit_card', label: 'Credit Card', mdr: '1.85% MDR', color: '#6366F1' },
];

function formatINR(val) {
  return `₹${Math.round(val).toLocaleString('en-IN')}`;
}

export function MerchantCopilotView({
  merchant,
  ablation,
  transactions,
  aiEnabled,
  setAiEnabled,
  dpdpConsent,
  setDpdpConsent,
  onOpenCheckout,
}) {
  if (!merchant || !ablation) return null;

  const activeStats = aiEnabled ? ablation.ai_on : ablation.ai_off;
  const mix = merchant.baseline_mix || {};

  return (
    <div className="space-y-5">
      {/* Merchant Context & AI Ablation Header */}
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

          {/* Ablation & DPDP Toggles */}
          <div className="flex flex-wrap items-center gap-3">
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
              DPDP Consent: {dpdpConsent ? 'Granted' : 'Minimal'}
            </button>

            <button
              type="button"
              onClick={() => setAiEnabled(!aiEnabled)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition shadow-sm cursor-pointer ${
                aiEnabled
                  ? 'bg-[#002970] text-white hover:bg-[#001F54]'
                  : 'bg-[#FFF1F2] text-[#BE123C] border border-[#FECDD3] hover:bg-[#FFE4E6]'
              }`}
            >
              <Cpu className="w-4 h-4 text-[#00BAF2]" />
              {aiEnabled ? 'SmartMix AI: ON' : 'SmartMix AI: OFF (Static)'}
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

        {/* Remove AI Test Banner */}
        <div
          className={`mt-4 rounded-xl px-4 py-2.5 text-xs flex items-center justify-between gap-3 border ${
            aiEnabled
              ? 'bg-[#F0F9FF] border-[#BAE6FD] text-[#002970]'
              : 'bg-[#FFF7ED] border-[#FED7AA] text-[#9A3412]'
          }`}
        >
          <div className="flex items-center gap-2">
            {aiEnabled ? (
              <Sparkles className="w-4 h-4 text-[#00BAF2] shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-[#EA580C] shrink-0" />
            )}
            <span>
              {aiEnabled ? (
                <>
                  <strong>AI Uplift Active:</strong> Dynamically promoting No-Cost EMI & Credit Line on UPI on high-ticket
                  carts while keeping low-ticket checkouts on 0% MDR UPI.
                </>
              ) : (
                <>
                  <strong>AI Removed (Static Mode):</strong> Without elasticity scoring, high-ticket buyers drop off on
                  Standard UPI limits (-14.4% conversion) and net profit falls by{' '}
                  <strong>{formatINR(ablation.lift.incremental_net_profit_inr)}/mo</strong>.
                </>
              )}
            </span>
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
            {aiEnabled
              ? `+${formatINR(ablation.lift.incremental_net_profit_inr)} (+${ablation.lift.net_profit_lift_pct}%) vs AI Off`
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
            {aiEnabled
              ? `+${formatINR(ablation.lift.incremental_gmv_inr)} incremental credit/EMI GMV`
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
            MDR Paid: <span className="font-semibold text-[#101828]">{formatINR(activeStats.mdr_paid_inr)}</span>
          </div>
        </div>

        <div className="bg-gradient-to-br from-[#002970] to-[#0041A8] rounded-2xl p-4 text-white shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#B8D4F8]">Paytm Net Acceptance Rev</span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#00BAF2] text-[#002970]">
              MDR Engine
            </span>
          </div>
          <div className="mt-2 text-2xl font-extrabold">
            {aiEnabled ? `+${formatINR(ablation.lift.paytm_incremental_revenue_inr)}` : '₹0'}
          </div>
          <div className="mt-1 text-xs text-[#CFE4FF]">
            {aiEnabled
              ? 'Incremental net take-rate/mo on this merchant'
              : 'Turn AI ON to unlock chargeable acceptance mix'}
          </div>
        </div>
      </div>

      {/* Payment Mix & Live Transaction Ledger */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Payment Mix Breakdown */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-[#DCE7F7] p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-[#002970]">Optimized Payment Mix</h3>
              <p className="text-xs text-[#475467]">Share of GMV by acceptance rail & MDR tier</p>
            </div>
            <span className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-[#F5F8FD] text-[#002970]">
              5 Rails
            </span>
          </div>

          <div className="space-y-3.5">
            {RAIL_META.map((rail) => {
              const baseShare = mix[rail.id] || 10;
              const adjustedShare = aiEnabled
                ? rail.id === 'upi_standard'
                  ? Math.max(30, baseShare - 11)
                  : baseShare + (rail.id === 'no_cost_emi' ? 5 : 2)
                : rail.id === 'upi_standard'
                ? Math.min(82, baseShare + 16)
                : Math.max(2, baseShare - 4);

              return (
                <div key={rail.id}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-semibold text-[#101828]">{rail.label}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] text-[#64748B]">{rail.mdr}</span>
                      <span className="font-bold text-[#002970] w-9 text-right">{adjustedShare}%</span>
                    </div>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-[#EFF4FA] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${adjustedShare}%`, backgroundColor: rail.color }}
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

        {/* Live Transactions & AI Rationale */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-[#DCE7F7] p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-[#002970]">Live AI Decision Ledger</h3>
              <p className="text-xs text-[#475467]">Per-transaction rail steering & net profit after MDR</p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#00B87C] bg-[#ECFDF5] px-2.5 py-1 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-[#00B87C] animate-pulse" />
              Real-Time Feed
            </span>
          </div>

          <div className="space-y-2.5 max-h-[340px] overflow-y-auto pr-1">
            {transactions.map((txn) => (
              <div
                key={txn.id}
                className="rounded-xl border border-[#E6EEF9] bg-[#FAFBFD] p-3.5 hover:border-[#00BAF2] transition"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-[#002970]">{txn.id}</span>
                    <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-[#E8F7FD] text-[#002970]">
                      {txn.rail_name}
                    </span>
                    <span className="text-[11px] text-[#64748B]">{txn.timestamp}</span>
                  </div>
                  <div className="flex items-center gap-3 text-xs">
                    <span className="font-bold text-[#101828]">{formatINR(txn.amount)}</span>
                    <span className="text-[#DC2626]">MDR {formatINR(txn.mdr_cost)}</span>
                    <span className="font-bold text-[#00B87C]">Net +{formatINR(txn.net_profit)}</span>
                  </div>
                </div>
                <p className="text-xs text-[#475467] mt-1.5 flex items-start gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#00BAF2] shrink-0 mt-0.5" />
                  <span>{txn.ai_reason}</span>
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
