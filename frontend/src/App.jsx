import React, { useEffect, useState } from 'react';
import { BarChart3, Smartphone, Volume2, Activity, Cpu } from 'lucide-react';
import { PaytmLogo, PaytmUpiBadge } from './components/PaytmLogo';
import { MerchantCopilotView } from './components/MerchantCopilotView';
import { PaytmCheckoutSimulator } from './components/PaytmCheckoutSimulator';
import { SoundboxAdvisorView } from './components/SoundboxAdvisorView';
import { ModelCardModal } from './components/ModelCardModal';
import { smartMixApi } from './utils/api';
import {
  DEFAULT_CUSTOMER_PROFILES,
  DEFAULT_MERCHANTS,
  DEFAULT_MODEL_CARD,
  DEFAULT_TRANSACTIONS,
  computeLocalAblation,
  computeLocalOptimize,
  computeLocalSoundboxBrief,
} from './utils/localEngine';

const TABS = [
  { id: 'copilot', label: 'Merchant Copilot', icon: BarChart3 },
  { id: 'checkout', label: 'Paytm Checkout Simulator', icon: Smartphone },
  { id: 'soundbox', label: 'Soundbox AI CFO', icon: Volume2 },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('copilot');
  const [health, setHealth] = useState(null);
  const [modelCard, setModelCard] = useState(DEFAULT_MODEL_CARD);
  const [showModelCard, setShowModelCard] = useState(false);
  const [backendStatus, setBackendStatus] = useState('warming');
  const [merchants, setMerchants] = useState(DEFAULT_MERCHANTS);
  const [customerProfiles, setCustomerProfiles] = useState(DEFAULT_CUSTOMER_PROFILES);
  const [selectedMerchantId, setSelectedMerchantId] = useState('m1');
  const [selectedProfile, setSelectedProfile] = useState('emi_seeker');
  const [cartValue, setCartValue] = useState(6800);
  const [strategy, setStrategy] = useState('ai'); // 'static' | 'rules' | 'ai'
  const [maxMdrCap, setMaxMdrCap] = useState(1.2);
  const [dpdpConsent, setDpdpConsent] = useState(true);
  const [isWeekend, setIsWeekend] = useState(true);
  const [ruleApplied, setRuleApplied] = useState(false);

  const aiEnabled = strategy === 'ai';

  const [ablation, setAblation] = useState(() => computeLocalAblation('m1', 1.2));
  const [transactions, setTransactions] = useState(() =>
    DEFAULT_TRANSACTIONS.filter((t) => t.merchant_id === 'm1')
  );
  const [optimization, setOptimization] = useState(() =>
    computeLocalOptimize({
      merchant_id: 'm1',
      cart_value: 6800,
      customer_profile_id: 'emi_seeker',
      strategy: 'ai',
      max_mdr_cap_pct: 1.2,
      dpdp_consent: true,
      is_weekend: true,
    })
  );
  const [optimizing, setOptimizing] = useState(false);
  const [language, setLanguage] = useState('hinglish');
  const [soundboxBrief, setSoundboxBrief] = useState(() =>
    computeLocalSoundboxBrief('m1', 'hinglish', 1.2)
  );

  // Connect & sync with live FastAPI ML backend (retries gracefully on Render cold starts)
  useEffect(() => {
    let cancelled = false;

    async function bootstrap() {
      for (let attempt = 0; attempt < 4; attempt += 1) {
        try {
          const [h, mData, card] = await Promise.all([
            smartMixApi.health(),
            smartMixApi.getMerchants(),
            smartMixApi.getModelCard().catch(() => null),
          ]);
          if (cancelled) return;
          setHealth(h);
          if (card) setModelCard(card);
          if (mData.merchants?.length) setMerchants(mData.merchants);
          if (mData.customer_profiles?.length) setCustomerProfiles(mData.customer_profiles);
          setBackendStatus('live');
          return;
        } catch {
          if (cancelled) return;
          if (attempt < 3) {
            await new Promise((r) => setTimeout(r, 3500));
          }
        }
      }
      if (!cancelled) {
        setBackendStatus('edge');
      }
    }

    bootstrap();
    return () => {
      cancelled = true;
    };
  }, []);

  // Load merchant ablation + transactions (instant local update + live API sync)
  useEffect(() => {
    let cancelled = false;
    setAblation(computeLocalAblation(selectedMerchantId, maxMdrCap));

    async function loadMerchantData() {
      try {
        const [abl, txns] = await Promise.all([
          smartMixApi.getAblation(selectedMerchantId, maxMdrCap),
          smartMixApi.getTransactions(selectedMerchantId),
        ]);
        if (cancelled) return;
        setAblation(abl);
        if (txns.transactions) setTransactions(txns.transactions);
      } catch {
        // Keep instant calibrated local state seamlessly
      }
    }
    loadMerchantData();
    return () => {
      cancelled = true;
    };
  }, [selectedMerchantId, maxMdrCap, backendStatus]);

  // Reset merchant ledger fallback only when merchant changes
  useEffect(() => {
    setTransactions(DEFAULT_TRANSACTIONS.filter((t) => t.merchant_id === selectedMerchantId));
    setRuleApplied(false);
  }, [selectedMerchantId]);

  // Run checkout optimization whenever scenario changes
  useEffect(() => {
    let cancelled = false;
    const params = {
      merchant_id: selectedMerchantId,
      cart_value: cartValue,
      customer_profile_id: selectedProfile,
      ai_enabled: aiEnabled,
      strategy,
      max_mdr_cap_pct: maxMdrCap,
      dpdp_consent: dpdpConsent,
      is_weekend: isWeekend,
    };

    setOptimization(computeLocalOptimize(params));

    async function runOptimize() {
      setOptimizing(true);
      try {
        const res = await smartMixApi.optimizeCheckout(params);
        if (!cancelled) setOptimization(res);
      } catch {
        // Keep local calibrated calculation seamlessly
      } finally {
        if (!cancelled) setOptimizing(false);
      }
    }
    runOptimize();
    return () => {
      cancelled = true;
    };
  }, [selectedMerchantId, cartValue, selectedProfile, strategy, aiEnabled, maxMdrCap, dpdpConsent, isWeekend, backendStatus]);

  // Load Soundbox CFO brief
  useEffect(() => {
    let cancelled = false;
    setSoundboxBrief(computeLocalSoundboxBrief(selectedMerchantId, language, maxMdrCap));

    async function loadBrief() {
      try {
        const brief = await smartMixApi.getSoundboxBrief(selectedMerchantId, language, maxMdrCap);
        if (!cancelled) setSoundboxBrief(brief);
      } catch {
        // Keep local calibrated brief seamlessly
      }
    }
    loadBrief();
    return () => {
      cancelled = true;
    };
  }, [selectedMerchantId, language, maxMdrCap, backendStatus]);

  const currentMerchant = merchants.find((m) => m.id === selectedMerchantId) || merchants[0];

  const handleCompletePayment = async (railId, rescueMeta = null) => {
    const isRescue = Boolean(rescueMeta?.is_rescue);
    const rescueLabel = rescueMeta?.rescue_label || null;
    try {
      const result = await smartMixApi.completeCheckout({
        merchant_id: selectedMerchantId,
        cart_value: cartValue,
        rail_id: railId,
        customer_profile_id: selectedProfile,
        ai_enabled: aiEnabled,
        strategy,
        max_mdr_cap_pct: maxMdrCap,
        dpdp_consent: dpdpConsent,
        language,
        is_rescue: isRescue,
        rescue_label: rescueLabel,
      });
      const txns = await smartMixApi.getTransactions(selectedMerchantId);
      if (txns.transactions) setTransactions(txns.transactions);
      return result;
    } catch {
      const chosen =
        optimization?.rails?.find((r) => r.rail_id === railId) || optimization?.rails?.[0];
      const txnId = `TXN-${9042 + transactions.length}`;
      const modeLabel = strategy === 'ai' ? 'SmartMix AI' : strategy === 'rules' ? 'Rule-Based' : 'Static';
      const record = {
        id: txnId,
        merchant_id: selectedMerchantId,
        amount: cartValue,
        rail_id: chosen.rail_id,
        rail_name: chosen.name,
        mdr_cost: chosen.mdr_cost_inr,
        net_profit: chosen.net_margin_if_converted_inr,
        paytm_rev: chosen.paytm_net_revenue_inr,
        paytm_bps: chosen.paytm_take_rate_bps,
        uplift_pct: Math.max(0, chosen.uplift_pct),
        is_rescue: isRescue,
        strategy,
        ai_reason: isRescue
          ? `RESCUED abandoned cart via ${rescueLabel || chosen.short_name} — saved ₹${Math.round(chosen.net_margin_if_converted_inr).toLocaleString('en-IN')} net profit vs ₹0 lost order.`
          : `${chosen.short_name} selected (${modeLabel}); conversion ${chosen.conversion_prob}%, net margin ₹${Math.round(chosen.net_margin_if_converted_inr).toLocaleString('en-IN')}.`,
        timestamp: 'Just now',
      };
      setTransactions((prev) => [record, ...prev]);
      return {
        status: 'SUCCESS',
        transaction: record,
        merchant_name: currentMerchant.name,
        soundbox_announcement: `Paytm par ₹${Math.round(cartValue).toLocaleString('en-IN')} prapt hue — ${chosen.short_name} se. Aapka net munafa ₹${Math.round(chosen.net_margin_if_converted_inr).toLocaleString('en-IN')}.`,
      };
    }
  };

  const handleApplySoundboxRule = () => {
    setStrategy('ai');
    setIsWeekend(true);
    setRuleApplied(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F8FD]">
      {/* Paytm Navy Top Header */}
      <header className="bg-gradient-to-r from-[#002970] via-[#003185] to-[#002970] border-b border-[#001F54] sticky top-0 z-30 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div className="flex items-center justify-between gap-4">
            <PaytmLogo />
            <div className="hidden xl:block">
              <PaytmUpiBadge />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {merchants.length > 0 && (
              <select
                value={selectedMerchantId}
                onChange={(e) => {
                  const nextId = e.target.value;
                  setSelectedMerchantId(nextId);
                  const found = merchants.find((m) => m.id === nextId);
                  if (found) setCartValue(found.avg_ticket_size);
                }}
                className="rounded-xl bg-white/10 text-white border border-white/20 px-3 py-1.5 text-xs font-semibold focus:outline-none focus:border-[#00BAF2]"
              >
                {merchants.map((m) => (
                  <option key={m.id} value={m.id} className="text-[#002970]">
                    {m.name} ({m.city})
                  </option>
                ))}
              </select>
            )}

            <nav className="flex items-center gap-1 bg-white/10 p-1 rounded-xl">
              {TABS.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                      active
                        ? 'bg-[#00BAF2] text-[#002970] shadow-sm'
                        : 'text-white/85 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">{tab.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6">
        {activeTab === 'copilot' && (
          <MerchantCopilotView
            merchant={currentMerchant}
            ablation={ablation}
            transactions={transactions}
            strategy={strategy}
            setStrategy={setStrategy}
            maxMdrCap={maxMdrCap}
            setMaxMdrCap={(val) => {
              setMaxMdrCap(val);
              setRuleApplied(false);
            }}
            dpdpConsent={dpdpConsent}
            setDpdpConsent={setDpdpConsent}
            onOpenCheckout={() => setActiveTab('checkout')}
            onOpenModelCard={() => setShowModelCard(true)}
          />
        )}

        {activeTab === 'checkout' && (
          <PaytmCheckoutSimulator
            merchants={merchants}
            selectedMerchantId={selectedMerchantId}
            onSelectMerchant={setSelectedMerchantId}
            customerProfiles={customerProfiles}
            selectedProfile={selectedProfile}
            onSelectProfile={setSelectedProfile}
            cartValue={cartValue}
            onChangeCartValue={setCartValue}
            strategy={strategy}
            onChangeStrategy={setStrategy}
            maxMdrCap={maxMdrCap}
            onChangeMaxMdrCap={(val) => {
              setMaxMdrCap(val);
              setRuleApplied(false);
            }}
            dpdpConsent={dpdpConsent}
            onToggleDpdp={setDpdpConsent}
            isWeekend={isWeekend}
            onToggleWeekend={setIsWeekend}
            optimization={optimization}
            loading={optimizing}
            onCompletePayment={handleCompletePayment}
          />
        )}

        {activeTab === 'soundbox' && (
          <SoundboxAdvisorView
            merchant={currentMerchant}
            brief={soundboxBrief}
            language={language}
            onChangeLanguage={setLanguage}
            maxMdrCap={maxMdrCap}
            onApplyRecommendation={handleApplySoundboxRule}
            ruleApplied={ruleApplied}
          />
        )}
      </main>

      {/* Footer Status Bar */}
      <footer className="bg-white border-t border-[#DCE7F7] py-3 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-[#64748B]">
          <div className="flex flex-wrap items-center gap-2">
            <Activity
              className={`w-3.5 h-3.5 ${
                backendStatus === 'live' ? 'text-[#00B87C]' : 'text-[#00BAF2]'
              }`}
            />
            <span>
              {health
                ? `${health.model} • Avg AUC ${health.avg_roc_auc ?? modelCard.avg_roc_auc} • ${health.training_samples.toLocaleString()} sessions`
                : backendStatus === 'warming'
                ? 'Edge calibration active • Waking live Render ML backend...'
                : 'Edge Uplift Calibration Engine active (3,000-session weights)'}
            </span>
            <button
              type="button"
              onClick={() => setShowModelCard(true)}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#F5F8FD] hover:bg-[#E8F7FD] border border-[#DCE7F7] text-[#002970] font-bold transition cursor-pointer"
            >
              <Cpu className="w-3 h-3 text-[#00BAF2]" />
              Model Card
            </button>
          </div>
          <div>
            Regulatory Architecture: PPSL Final PA • NPCI Multi-Bank TPAP (Axis/HDFC/SBI/YES) • DPDP Consent Ready
          </div>
        </div>
      </footer>

      <ModelCardModal
        open={showModelCard}
        onClose={() => setShowModelCard(false)}
        modelCard={modelCard}
      />
    </div>
  );
}
