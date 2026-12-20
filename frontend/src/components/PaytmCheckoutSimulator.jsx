import React, { useState } from 'react';
import {
  QrCode,
  Sparkles,
  CheckCircle2,
  Volume2,
  SlidersHorizontal,
  ShieldCheck,
  CreditCard,
  Smartphone,
  Wallet,
  BadgePercent,
  AlertCircle,
  LifeBuoy,
  XCircle,
  Bot,
} from 'lucide-react';
import { playSoundboxChimeAndSpeak } from '../utils/soundboxAudio';
import { CheckoutChatbot } from './CheckoutChatbot';

const QUICK_TICKETS = [450, 1650, 4800, 18500, 32000];
const STRATEGY_OPTIONS = [
  { id: 'static', label: 'Static' },
  { id: 'rules', label: 'Rules' },
  { id: 'ai', label: 'SmartMix AI' },
];

function railIcon(railId) {
  switch (railId) {
    case 'upi_standard':
      return <Smartphone className="w-4 h-4 text-[#00BAF2]" />;
    case 'rupay_credit_upi':
      return <QrCode className="w-4 h-4 text-[#002970]" />;
    case 'credit_line_upi':
      return <Wallet className="w-4 h-4 text-[#2563EB]" />;
    case 'no_cost_emi':
      return <BadgePercent className="w-4 h-4 text-[#00B87C]" />;
    default:
      return <CreditCard className="w-4 h-4 text-[#6366F1]" />;
  }
}

export function PaytmCheckoutSimulator({
  merchants,
  selectedMerchantId,
  onSelectMerchant,
  customerProfiles,
  selectedProfile,
  onSelectProfile,
  cartValue,
  onChangeCartValue,
  strategy,
  onChangeStrategy,
  maxMdrCap,
  dpdpConsent,
  onToggleDpdp,
  optimization,
  loading,
  onCompletePayment,
}) {
  const [selectedRailId, setSelectedRailId] = useState(null);
  const [paymentReceipt, setPaymentReceipt] = useState(null);
  const [showRescue, setShowRescue] = useState(false);
  const [paying, setPaying] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);

  const aiEnabled = strategy === 'ai';
  const rails = optimization?.rails || [];
  const activeRailId =
    selectedRailId && rails.some((r) => r.rail_id === selectedRailId && r.eligible)
      ? selectedRailId
      : rails.find((r) => r.recommended)?.rail_id || rails[0]?.rail_id;

  const activeRail = rails.find((r) => r.rail_id === activeRailId);
  const rescueOffer = optimization?.rescue_offer;
  const delta = optimization?.ablation_delta;

  const handlePay = async (railIdOverride = null, rescueMeta = null) => {
    const targetRailId = railIdOverride || activeRail?.rail_id;
    if (!targetRailId || paying) return;
    setPaying(true);
    try {
      const result = await onCompletePayment(targetRailId, rescueMeta);
      setShowRescue(false);
      setPaymentReceipt(result);
      playSoundboxChimeAndSpeak(result.soundbox_announcement, 'hi-IN');
    } finally {
      setPaying(false);
    }
  };

  const resetCheckout = () => {
    setPaymentReceipt(null);
    setShowRescue(false);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left: Scenario & ML Controls */}
      <div className="lg:col-span-5 bg-white rounded-2xl border border-[#DCE7F7] p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-[#00BAF2]" />
            <h3 className="text-sm font-bold text-[#002970]">Checkout Scenario Controls</h3>
          </div>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#E8F7FD] text-[#002970]">
            Live ML Inference
          </span>
        </div>

        {/* Merchant Select */}
        <div>
          <label className="block text-xs font-semibold text-[#475467] mb-1.5">Merchant & MCC</label>
          <select
            value={selectedMerchantId}
            onChange={(e) => {
              resetCheckout();
              setSelectedRailId(null);
              onSelectMerchant(e.target.value);
            }}
            className="w-full rounded-xl border border-[#CBD5E1] bg-[#FAFBFD] px-3 py-2.5 text-xs font-semibold text-[#002970] focus:outline-none focus:border-[#00BAF2]"
          >
            {merchants.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name} ({m.category} • Margin {m.gross_margin_pct}%)
              </option>
            ))}
          </select>
        </div>

        {/* Cart Ticket Size */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs font-semibold text-[#475467]">Basket / Bill Amount</label>
            <span className="text-sm font-extrabold text-[#002970]">
              ₹{Number(cartValue).toLocaleString('en-IN')}
            </span>
          </div>
          <input
            type="range"
            min={250}
            max={45000}
            step={50}
            value={cartValue}
            onChange={(e) => {
              resetCheckout();
              onChangeCartValue(Number(e.target.value));
            }}
            className="w-full accent-[#00BAF2] cursor-pointer"
          />
          <div className="flex flex-wrap gap-1.5 mt-2">
            {QUICK_TICKETS.map((amt) => (
              <button
                key={amt}
                type="button"
                onClick={() => {
                  resetCheckout();
                  onChangeCartValue(amt);
                }}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                  cartValue === amt
                    ? 'bg-[#002970] text-white'
                    : 'bg-[#F1F5F9] text-[#475467] hover:bg-[#E2E8F0]'
                }`}
              >
                ₹{amt.toLocaleString('en-IN')}
              </button>
            ))}
          </div>
        </div>

        {/* Customer Archetype */}
        <div>
          <label className="block text-xs font-semibold text-[#475467] mb-1.5">Buyer Liquidity & Rail Profile</label>
          <div className="grid grid-cols-1 gap-2">
            {customerProfiles.map((prof) => (
              <button
                key={prof.id}
                type="button"
                onClick={() => {
                  resetCheckout();
                  setSelectedRailId(null);
                  onSelectProfile(prof.id);
                }}
                className={`text-left rounded-xl p-2.5 border transition cursor-pointer ${
                  selectedProfile === prof.id
                    ? 'border-[#00BAF2] bg-[#F0FAFF]'
                    : 'border-[#E2E8F0] bg-white hover:bg-[#F8FAFC]'
                }`}
              >
                <div className="text-xs font-bold text-[#002970]">{prof.label}</div>
                <div className="text-[11px] text-[#64748B]">{prof.desc}</div>
              </button>
            ))}
          </div>
        </div>

        {/* 3-Way Strategy Segmented Toggle */}
        <div>
          <label className="block text-xs font-semibold text-[#475467] mb-1.5">Checkout Ranking Strategy</label>
          <div className="grid grid-cols-3 gap-1.5 bg-[#F1F5F9] p-1 rounded-xl border border-[#E2E8F0]">
            {STRATEGY_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  resetCheckout();
                  setSelectedRailId(null);
                  onChangeStrategy(opt.id);
                }}
                className={`py-2 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                  strategy === opt.id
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
            ))}
          </div>
        </div>

        {/* DPDP Consent Toggle */}
        <div className="pt-1">
          <button
            type="button"
            onClick={() => {
              resetCheckout();
              onToggleDpdp(!dpdpConsent);
            }}
            className={`w-full rounded-xl py-2 px-3 text-[11px] font-bold border transition cursor-pointer ${
              dpdpConsent
                ? 'bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]'
                : 'bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]'
            }`}
          >
            DPDP: {dpdpConsent ? 'ON' : 'Minimal'}
          </button>
        </div>

        {/* Judge 3-Way Telemetry Box */}
        {optimization && (
          <div className="rounded-xl bg-[#F5F8FD] border border-[#DCE7F7] p-3.5 text-xs space-y-2">
            <div className="font-bold text-[#002970] flex items-center justify-between">
              <span>This Checkout: ML vs Alternatives</span>
              <span className="text-[#00B87C]">
                {delta.profit_lift_inr >= 0 ? '+' : ''}₹{Math.round(delta.profit_lift_inr).toLocaleString('en-IN')} vs UPI
              </span>
            </div>
            <div className="grid grid-cols-3 gap-1.5 text-[10px]">
              <div className="rounded-lg bg-white border border-[#E2E8F0] p-2 text-center">
                <div className="text-[#64748B]">Static UPI</div>
                <div className="font-extrabold text-[#BE123C]">
                  ₹{Math.round(delta.ai_off_expected_profit_inr).toLocaleString('en-IN')}
                </div>
              </div>
              <div className="rounded-lg bg-white border border-[#E2E8F0] p-2 text-center">
                <div className="text-[#64748B]">Rule &ge;₹2.5k</div>
                <div className="font-extrabold text-[#D97706]">
                  ₹{Math.round(delta.rules_expected_profit_inr).toLocaleString('en-IN')}
                </div>
              </div>
              <div className="rounded-lg bg-[#ECFDF5] border border-[#A7F3D0] p-2 text-center">
                <div className="text-[#047857]">SmartMix ML</div>
                <div className="font-extrabold text-[#047857]">
                  ₹{Math.round(delta.ai_on_expected_profit_inr).toLocaleString('en-IN')}
                </div>
              </div>
            </div>
            <p className="text-[#475467] leading-relaxed">{optimization.decision_summary}</p>
          </div>
        )}
      </div>

      {/* Right: Authentic Paytm Mobile Checkout Sheet */}
      <div className="lg:col-span-7 flex justify-center">
        <div className="relative w-full max-w-[460px] rounded-[28px] overflow-hidden border-[6px] border-[#0F172A] bg-[#F5F8FD] shadow-[0_20px_50px_rgba(0,41,112,0.18)]">
          {/* Paytm Navy Top Bar */}
          <div className="bg-gradient-to-r from-[#002970] to-[#003E9E] px-5 pt-4 pb-5 text-white">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="bg-white rounded-lg px-2 py-0.5 text-xs font-extrabold">
                  <span className="text-[#002970]">pay</span>
                  <span className="text-[#00BAF2]">tm</span>
                </div>
                <span className="text-xs font-semibold text-[#CBE2FF]">Smart Checkout</span>
              </div>
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold bg-white/15 px-2 py-0.5 rounded-full">
                <ShieldCheck className="w-3 h-3 text-[#00BAF2]" />
                100% Secure
              </span>
            </div>

            <div className="mt-4 flex items-center justify-between">
              <div>
                <div className="text-xs text-[#B8D4F8]">Paying to</div>
                <div className="text-base font-bold flex items-center gap-1.5">
                  {optimization?.merchant?.name || 'Merchant'}
                  <CheckCircle2 className="w-4 h-4 text-[#00BAF2]" />
                </div>
                <div className="text-[11px] text-[#9BC2F7]">Dynamic QR • PPSL Verified</div>
              </div>
              <div className="text-right">
                <div className="text-xs text-[#B8D4F8]">Total Payable</div>
                <div className="text-2xl font-extrabold">
                  ₹{Number(cartValue).toLocaleString('en-IN')}
                </div>
              </div>
            </div>
          </div>

          {/* Checkout Body */}
          <div className="p-4 pb-20 space-y-3">
            {paymentReceipt ? (
              <div className="bg-white rounded-2xl border border-[#A7F3D0] p-5 text-center space-y-3">
                <div className="w-14 h-14 mx-auto rounded-full bg-[#ECFDF5] flex items-center justify-center">
                  <CheckCircle2 className="w-9 h-9 text-[#00B87C]" />
                </div>
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-[#00B87C]">
                    {paymentReceipt.transaction.is_rescue ? 'Cart Rescued • ' : ''}
                    Payment Successful • {paymentReceipt.transaction.id}
                  </div>
                  <div className="text-2xl font-extrabold text-[#002970] mt-1">
                    ₹{Number(paymentReceipt.transaction.amount).toLocaleString('en-IN')}
                  </div>
                  <div className="text-xs text-[#475467] mt-0.5">
                    via {paymentReceipt.transaction.rail_name}
                  </div>
                </div>

                {/* Soundbox Instant Announcement Box */}
                <div className="rounded-xl bg-[#E8F7FD] border border-[#BDE9FA] p-3 text-left">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#002970]">
                    <Volume2 className="w-4 h-4 text-[#00BAF2]" />
                    Paytm Soundbox Announcement
                  </div>
                  <p className="text-xs text-[#1E293B] mt-1 font-medium">
                    “{paymentReceipt.soundbox_announcement}”
                  </p>
                </div>

                {/* 3-Sided Win-Win Receipt Breakdown */}
                <div className="grid grid-cols-3 gap-2 text-xs pt-1">
                  <div className="rounded-xl bg-[#FFF1F2] p-2.5 border border-[#FECDD3]">
                    <div className="text-[10px] text-[#9F1239]">MDR Fee</div>
                    <div className="font-bold text-[#BE123C]">
                      ₹{paymentReceipt.transaction.mdr_cost}
                    </div>
                  </div>
                  <div className="rounded-xl bg-[#ECFDF5] p-2.5 border border-[#A7F3D0]">
                    <div className="text-[10px] text-[#047857]">Merchant Net</div>
                    <div className="font-bold text-[#047857]">
                      +₹{paymentReceipt.transaction.net_profit}
                    </div>
                  </div>
                  <div className="rounded-xl bg-[#E8F7FD] p-2.5 border border-[#BDE9FA]">
                    <div className="text-[10px] text-[#002970]">Paytm Rev</div>
                    <div className="font-bold text-[#002970]">
                      ₹{paymentReceipt.transaction.paytm_rev ?? 0}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={resetCheckout}
                  className="w-full py-2.5 rounded-xl bg-[#002970] text-white text-xs font-bold hover:bg-[#001F54] transition cursor-pointer"
                >
                  Run Another Checkout
                </button>
              </div>
            ) : showRescue && rescueOffer ? (
              <div className="bg-white rounded-2xl border-2 border-[#F59E0B] p-4 space-y-3 shadow-md">
                <div className="flex items-start gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-[#FEF3C7] text-[#D97706] flex items-center justify-center shrink-0">
                    <LifeBuoy className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#D97706]">
                      SmartMix Rescue Nudge
                    </div>
                    <h4 className="text-sm font-extrabold text-[#002970] leading-snug">
                      {rescueOffer.headline}
                    </h4>
                  </div>
                </div>

                <div className="space-y-2">
                  {rescueOffer.options.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={paying}
                      onClick={() =>
                        handlePay(opt.rail_id, {
                          is_rescue: true,
                          rescue_label: opt.title,
                        })
                      }
                      className="w-full text-left rounded-xl border border-[#FDE68A] bg-[#FFFBEB] hover:bg-[#FEF3C7] p-3 transition cursor-pointer"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-extrabold text-[#002970]">{opt.title}</span>
                        <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-[#00B87C] text-white shrink-0">
                          {opt.badge}
                        </span>
                      </div>
                      <div className="text-[11px] text-[#475467] mt-0.5">{opt.subtitle}</div>
                      <div className="mt-1.5 flex items-center justify-between text-[11px] font-semibold">
                        <span className="text-[#3730A3]">{opt.customer_benefit}</span>
                        <span className="text-[#047857]">
                          Saves +₹{Math.round(opt.saved_profit_inr).toLocaleString('en-IN')} profit
                        </span>
                      </div>
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setShowRescue(false)}
                  className="w-full py-2 rounded-xl bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#475467] text-xs font-bold transition cursor-pointer"
                >
                  Back to Payment Options
                </button>
              </div>
            ) : (
              <>
                {/* SmartMix AI / Rules / Static Banner */}
                <div
                  className={`rounded-xl px-3.5 py-2.5 text-xs flex items-center gap-2 border ${
                    strategy === 'ai'
                      ? 'bg-[#E8F7FD] border-[#99E0FA] text-[#002970]'
                      : strategy === 'rules'
                      ? 'bg-[#FFFBEB] border-[#FDE68A] text-[#92400E]'
                      : 'bg-[#FFF1F2] border-[#FECDD3] text-[#9F1239]'
                  }`}
                >
                  {aiEnabled ? (
                    <Sparkles className="w-4 h-4 text-[#00BAF2] shrink-0" />
                  ) : (
                    <AlertCircle className="w-4 h-4 shrink-0" />
                  )}
                  <span className="font-medium">
                    {strategy === 'ai'
                      ? `SmartMix AI ranked options for net profit (MDR cap ≤ ${maxMdrCap.toFixed(1)}%)`
                      : strategy === 'rules'
                      ? 'Simple Rule Mode: blindly pushes EMI on bills ≥ ₹2,500'
                      : 'Static Checkout (AI Off) — unoptimized ordering, high-ticket risk'}
                  </span>
                </div>

                {/* Payment Rail Options */}
                <div className="space-y-2.5">
                  {loading && rails.length === 0 ? (
                    <div className="text-center py-8 text-xs text-[#64748B]">Scoring payment rails...</div>
                  ) : (
                    rails.map((rail) => {
                      const isSelected = rail.rail_id === activeRailId;
                      return (
                        <button
                          key={rail.rail_id}
                          type="button"
                          disabled={!rail.eligible}
                          onClick={() => setSelectedRailId(rail.rail_id)}
                          className={`w-full text-left rounded-2xl p-3.5 border transition relative ${
                            !rail.eligible
                              ? 'opacity-45 bg-[#F1F5F9] border-[#E2E8F0] cursor-not-allowed'
                              : isSelected
                              ? 'bg-white border-2 border-[#00BAF2] shadow-[0_4px_16px_rgba(0,186,242,0.16)] cursor-pointer'
                              : 'bg-white border-[#E2E8F0] hover:border-[#94A3B8] cursor-pointer'
                          }`}
                        >
                          {rail.recommended && strategy !== 'static' && (
                            <span
                              className={`absolute -top-2.5 right-3 text-[10px] font-extrabold uppercase tracking-wide px-2.5 py-0.5 rounded-full text-white shadow-sm ${
                                strategy === 'ai' ? 'bg-[#00B87C]' : 'bg-[#D97706]'
                              }`}
                            >
                              {strategy === 'ai' ? 'AI Recommended' : 'Rule Pick'}
                            </span>
                          )}

                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-start gap-2.5">
                              <div
                                className={`mt-0.5 w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                                  isSelected ? 'border-[#00BAF2]' : 'border-[#CBD5E1]'
                                }`}
                              >
                                {isSelected && <div className="w-2 h-2 rounded-full bg-[#00BAF2]" />}
                              </div>
                              <div>
                                <div className="flex flex-wrap items-center gap-1.5">
                                  {railIcon(rail.rail_id)}
                                  <span className="text-xs font-bold text-[#002970]">{rail.name}</span>
                                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#E8F7FD] text-[#002970]">
                                    {rail.badge}
                                  </span>
                                </div>
                                <div className="text-[11px] text-[#475467] mt-0.5">
                                  {rail.eligible ? rail.nudge : 'Not linked / below minimum ticket size'}
                                </div>

                                {/* Explainable Reason Chips */}
                                {rail.eligible && rail.reason_chips?.length > 0 && (
                                  <div className="flex flex-wrap gap-1 mt-1.5">
                                    {rail.reason_chips.map((chip) => {
                                      const isWarn = chip.toLowerCase().includes('over');
                                      return (
                                        <span
                                          key={chip}
                                          className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-md border ${
                                            isWarn
                                              ? 'bg-[#FFF1F2] text-[#BE123C] border-[#FECDD3]'
                                              : 'bg-[#F8FAFC] text-[#475467] border-[#E2E8F0]'
                                          }`}
                                        >
                                          {chip}
                                        </span>
                                      );
                                    })}
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>

                          {/* ML Metrics Strip */}
                          {rail.eligible && (
                            <div className="mt-2.5 pt-2 border-t border-[#F1F5F9] flex flex-wrap items-center justify-between gap-2 text-[11px]">
                              <span className="text-[#475467]">
                                Conv: <strong className="text-[#002970]">{rail.conversion_prob}%</strong>
                              </span>
                              <span className="text-[#475467]">
                                MDR:{' '}
                                <strong className={rail.effective_mdr_pct === 0 ? 'text-[#00B87C]' : 'text-[#101828]'}>
                                  {rail.effective_mdr_pct}% (₹{rail.mdr_cost_inr})
                                </strong>
                              </span>
                              <span className="font-bold text-[#00B87C]">
                                Exp: ₹{Math.round(rail.expected_net_profit_inr).toLocaleString('en-IN')}
                              </span>
                            </div>
                          )}
                        </button>
                      );
                    })
                  )}
                </div>

                {/* Paytm Cyan CTA Button + Cancel/Rescue Trigger */}
                <button
                  type="button"
                  disabled={!activeRail || paying}
                  onClick={() => handlePay()}
                  className="w-full py-3.5 rounded-2xl bg-[#00BAF2] hover:bg-[#00A8DC] text-[#002970] font-extrabold text-sm shadow-md transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {paying
                    ? 'Processing via NPCI / PPSL...'
                    : `Pay ₹${Number(cartValue).toLocaleString('en-IN')} via ${activeRail?.short_name || 'Paytm'}`}
                </button>

                <button
                  type="button"
                  onClick={() => setShowRescue(true)}
                  className="w-full py-2.5 rounded-xl bg-white hover:bg-[#FFFBEB] text-[#9A3412] border border-[#FED7AA] font-bold text-xs transition flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <XCircle className="w-3.5 h-3.5" />
                  Too Expensive / Cancel (Trigger Rescue Nudge)
                </button>
              </>
            )}
          </div>

          {/* Floating In-Phone Smart Assist Logo Button */}
          {!chatOpen && (
            <button
              type="button"
              onClick={() => setChatOpen(true)}
              aria-label="Open Paytm Smart Assist chatbot"
              title="Ask Paytm Smart Assist"
              className="group absolute bottom-3.5 right-3.5 z-20 inline-flex items-center gap-1.5 rounded-full bg-gradient-to-br from-[#002970] to-[#00BAF2] p-2.5 pr-3 text-white shadow-[0_8px_24px_rgba(0,41,112,0.38)] ring-2 ring-white hover:scale-105 active:scale-95 transition cursor-pointer"
            >
              <span className="relative flex items-center justify-center">
                <Bot className="w-5 h-5" />
                <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-[#00D084] ring-2 ring-[#002970]" />
              </span>
              <span className="text-[11px] font-extrabold tracking-wide">AI Help</span>
            </button>
          )}

          {/* In-Phone Chatbot Pop-Up Sheet */}
          {chatOpen && (
            <div
              className="absolute inset-0 z-30 bg-[#0F172A]/40 backdrop-blur-[1px] flex flex-col justify-end p-2.5"
              onClick={(e) => {
                if (e.target === e.currentTarget) setChatOpen(false);
              }}
            >
              <div className="h-[88%] w-full">
                <CheckoutChatbot
                  cartValue={cartValue}
                  strategy={strategy}
                  maxMdrCap={maxMdrCap}
                  dpdpConsent={dpdpConsent}
                  optimization={optimization}
                  selectedProfile={selectedProfile}
                  onSelectRail={(railId) => {
                    resetCheckout();
                    setSelectedRailId(railId);
                    setChatOpen(false);
                  }}
                  onOpenRescue={() => {
                    setPaymentReceipt(null);
                    setShowRescue(true);
                    setChatOpen(false);
                  }}
                  onChangeStrategy={(nextStrategy) => {
                    resetCheckout();
                    setSelectedRailId(null);
                    onChangeStrategy(nextStrategy);
                  }}
                  onPayRail={(railId) => {
                    setChatOpen(false);
                    handlePay(railId);
                  }}
                  paying={paying}
                  onClose={() => setChatOpen(false)}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
