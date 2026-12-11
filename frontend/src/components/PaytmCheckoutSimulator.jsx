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
} from 'lucide-react';
import { playSoundboxChimeAndSpeak } from '../utils/soundboxAudio';

const QUICK_TICKETS = [450, 1650, 4800, 18500, 32000];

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
  aiEnabled,
  onToggleAi,
  dpdpConsent,
  onToggleDpdp,
  isWeekend,
  onToggleWeekend,
  optimization,
  loading,
  onCompletePayment,
}) {
  const [selectedRailId, setSelectedRailId] = useState(null);
  const [paymentReceipt, setPaymentReceipt] = useState(null);
  const [paying, setPaying] = useState(false);

  const rails = optimization?.rails || [];
  const activeRailId =
    selectedRailId && rails.some((r) => r.rail_id === selectedRailId && r.eligible)
      ? selectedRailId
      : rails.find((r) => r.recommended)?.rail_id || rails[0]?.rail_id;

  const activeRail = rails.find((r) => r.rail_id === activeRailId);

  const handlePay = async () => {
    if (!activeRail || paying) return;
    setPaying(true);
    try {
      const result = await onCompletePayment(activeRail.rail_id);
      setPaymentReceipt(result);
      playSoundboxChimeAndSpeak(result.soundbox_announcement, 'hi-IN');
    } finally {
      setPaying(false);
    }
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
              setPaymentReceipt(null);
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
              setPaymentReceipt(null);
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
                  setPaymentReceipt(null);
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
                  setPaymentReceipt(null);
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

        {/* Toggles */}
        <div className="grid grid-cols-3 gap-2 pt-1">
          <button
            type="button"
            onClick={() => {
              setPaymentReceipt(null);
              onToggleAi(!aiEnabled);
            }}
            className={`rounded-xl py-2 px-2 text-[11px] font-bold border transition cursor-pointer ${
              aiEnabled
                ? 'bg-[#002970] text-white border-[#002970]'
                : 'bg-[#FFF1F2] text-[#BE123C] border-[#FECDD3]'
            }`}
          >
            AI: {aiEnabled ? 'ON' : 'OFF'}
          </button>

          <button
            type="button"
            onClick={() => {
              setPaymentReceipt(null);
              onToggleDpdp(!dpdpConsent);
            }}
            className={`rounded-xl py-2 px-2 text-[11px] font-bold border transition cursor-pointer ${
              dpdpConsent
                ? 'bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]'
                : 'bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]'
            }`}
          >
            DPDP: {dpdpConsent ? 'ON' : 'OFF'}
          </button>

          <button
            type="button"
            onClick={() => {
              setPaymentReceipt(null);
              onToggleWeekend(!isWeekend);
            }}
            className={`rounded-xl py-2 px-2 text-[11px] font-bold border transition cursor-pointer ${
              isWeekend
                ? 'bg-[#E8F7FD] text-[#002970] border-[#00BAF2]'
                : 'bg-[#F8FAFC] text-[#475467] border-[#E2E8F0]'
            }`}
          >
            {isWeekend ? 'Weekend' : 'Weekday'}
          </button>
        </div>

        {/* Judge Telemetry Box */}
        {optimization && (
          <div className="rounded-xl bg-[#F5F8FD] border border-[#DCE7F7] p-3.5 text-xs space-y-1.5">
            <div className="font-bold text-[#002970] flex items-center justify-between">
              <span>Ablation Impact (This Checkout)</span>
              <span className="text-[#00B87C]">
                {optimization.ablation_delta.profit_lift_inr >= 0 ? '+' : ''}₹
                {Math.round(optimization.ablation_delta.profit_lift_inr).toLocaleString('en-IN')} Profit Lift
              </span>
            </div>
            <p className="text-[#475467] leading-relaxed">{optimization.decision_summary}</p>
          </div>
        )}
      </div>

      {/* Right: Authentic Paytm Mobile Checkout Sheet */}
      <div className="lg:col-span-7 flex justify-center">
        <div className="w-full max-w-[460px] rounded-[28px] overflow-hidden border-[6px] border-[#0F172A] bg-[#F5F8FD] shadow-[0_20px_50px_rgba(0,41,112,0.18)]">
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
          <div className="p-4 space-y-3">
            {paymentReceipt ? (
              <div className="bg-white rounded-2xl border border-[#A7F3D0] p-5 text-center space-y-3">
                <div className="w-14 h-14 mx-auto rounded-full bg-[#ECFDF5] flex items-center justify-center">
                  <CheckCircle2 className="w-9 h-9 text-[#00B87C]" />
                </div>
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-[#00B87C]">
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

                <div className="grid grid-cols-2 gap-2 text-xs pt-1">
                  <div className="rounded-xl bg-[#F8FAFC] p-2.5 border border-[#E2E8F0]">
                    <div className="text-[#64748B]">Merchant MDR</div>
                    <div className="font-bold text-[#DC2626]">
                      ₹{paymentReceipt.transaction.mdr_cost}
                    </div>
                  </div>
                  <div className="rounded-xl bg-[#ECFDF5] p-2.5 border border-[#A7F3D0]">
                    <div className="text-[#047857]">Merchant Net Profit</div>
                    <div className="font-bold text-[#047857]">
                      +₹{paymentReceipt.transaction.net_profit}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setPaymentReceipt(null)}
                  className="w-full py-2.5 rounded-xl bg-[#002970] text-white text-xs font-bold hover:bg-[#001F54] transition cursor-pointer"
                >
                  Run Another Checkout
                </button>
              </div>
            ) : (
              <>
                {/* SmartMix AI / Static Banner */}
                <div
                  className={`rounded-xl px-3.5 py-2.5 text-xs flex items-center gap-2 border ${
                    aiEnabled
                      ? 'bg-[#E8F7FD] border-[#99E0FA] text-[#002970]'
                      : 'bg-[#FFF1F2] border-[#FECDD3] text-[#9F1239]'
                  }`}
                >
                  {aiEnabled ? (
                    <Sparkles className="w-4 h-4 text-[#00BAF2] shrink-0" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-[#E11D48] shrink-0" />
                  )}
                  <span className="font-medium">
                    {aiEnabled
                      ? 'SmartMix AI ranked options for highest conversion & merchant net margin'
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
                          {rail.recommended && aiEnabled && (
                            <span className="absolute -top-2.5 right-3 text-[10px] font-extrabold uppercase tracking-wide px-2.5 py-0.5 rounded-full bg-[#00B87C] text-white shadow-sm">
                              AI Recommended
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
                                Eff. MDR:{' '}
                                <strong className={rail.effective_mdr_pct === 0 ? 'text-[#00B87C]' : 'text-[#101828]'}>
                                  {rail.effective_mdr_pct}% (₹{rail.mdr_cost_inr})
                                </strong>
                              </span>
                              <span className="font-bold text-[#00B87C]">
                                Exp. Net: ₹{Math.round(rail.expected_net_profit_inr).toLocaleString('en-IN')}
                              </span>
                            </div>
                          )}
                        </button>
                      );
                    })
                  )}
                </div>

                {/* Paytm Cyan CTA Button */}
                <button
                  type="button"
                  disabled={!activeRail || paying}
                  onClick={handlePay}
                  className="w-full py-3.5 rounded-2xl bg-[#00BAF2] hover:bg-[#00A8DC] text-[#002970] font-extrabold text-sm shadow-md transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {paying
                    ? 'Processing via NPCI / PPSL...'
                    : `Pay ₹${Number(cartValue).toLocaleString('en-IN')} via ${activeRail?.short_name || 'Paytm'}`}
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
