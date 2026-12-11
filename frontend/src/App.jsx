import React, { useEffect, useState } from 'react';
import { BarChart3, Smartphone, Volume2, Activity } from 'lucide-react';
import { PaytmLogo, PaytmUpiBadge } from './components/PaytmLogo';
import { MerchantCopilotView } from './components/MerchantCopilotView';
import { PaytmCheckoutSimulator } from './components/PaytmCheckoutSimulator';
import { SoundboxAdvisorView } from './components/SoundboxAdvisorView';
import { smartMixApi } from './utils/api';

const TABS = [
  { id: 'copilot', label: 'Merchant Copilot', icon: BarChart3 },
  { id: 'checkout', label: 'Paytm Checkout Simulator', icon: Smartphone },
  { id: 'soundbox', label: 'Soundbox AI CFO', icon: Volume2 },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('copilot');
  const [health, setHealth] = useState(null);
  const [merchants, setMerchants] = useState([]);
  const [customerProfiles, setCustomerProfiles] = useState([]);
  const [selectedMerchantId, setSelectedMerchantId] = useState('m1');
  const [selectedProfile, setSelectedProfile] = useState('emi_seeker');
  const [cartValue, setCartValue] = useState(6800);
  const [aiEnabled, setAiEnabled] = useState(true);
  const [dpdpConsent, setDpdpConsent] = useState(true);
  const [isWeekend, setIsWeekend] = useState(true);

  const [ablation, setAblation] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [optimization, setOptimization] = useState(null);
  const [optimizing, setOptimizing] = useState(false);
  const [language, setLanguage] = useState('hinglish');
  const [soundboxBrief, setSoundboxBrief] = useState(null);
  const [error, setError] = useState(null);

  // Initial load
  useEffect(() => {
    let cancelled = false;
    async function bootstrap() {
      try {
        const [h, mData] = await Promise.all([
          smartMixApi.health(),
          smartMixApi.getMerchants(),
        ]);
        if (cancelled) return;
        setHealth(h);
        setMerchants(mData.merchants || []);
        setCustomerProfiles(mData.customer_profiles || []);
      } catch (err) {
        if (!cancelled) {
          setError('Unable to reach FastAPI ML backend on port 8000. Start backend/main.py to run live ML.');
        }
      }
    }
    bootstrap();
    return () => {
      cancelled = true;
    };
  }, []);

  // Load merchant ablation + transactions
  useEffect(() => {
    let cancelled = false;
    async function loadMerchantData() {
      try {
        const [abl, txns] = await Promise.all([
          smartMixApi.getAblation(selectedMerchantId),
          smartMixApi.getTransactions(selectedMerchantId),
        ]);
        if (cancelled) return;
        setAblation(abl);
        setTransactions(txns.transactions || []);
      } catch {
        // handled by bootstrap error
      }
    }
    loadMerchantData();
    return () => {
      cancelled = true;
    };
  }, [selectedMerchantId]);

  // Run checkout optimization whenever scenario changes
  useEffect(() => {
    let cancelled = false;
    async function runOptimize() {
      setOptimizing(true);
      try {
        const res = await smartMixApi.optimizeCheckout({
          merchant_id: selectedMerchantId,
          cart_value: cartValue,
          customer_profile_id: selectedProfile,
          ai_enabled: aiEnabled,
          dpdp_consent: dpdpConsent,
          is_weekend: isWeekend,
        });
        if (!cancelled) setOptimization(res);
      } catch {
        // handled gracefully
      } finally {
        if (!cancelled) setOptimizing(false);
      }
    }
    runOptimize();
    return () => {
      cancelled = true;
    };
  }, [selectedMerchantId, cartValue, selectedProfile, aiEnabled, dpdpConsent, isWeekend]);

  // Load Soundbox CFO brief
  useEffect(() => {
    let cancelled = false;
    async function loadBrief() {
      try {
        const brief = await smartMixApi.getSoundboxBrief(selectedMerchantId, language);
        if (!cancelled) setSoundboxBrief(brief);
      } catch {
        // handled gracefully
      }
    }
    loadBrief();
    return () => {
      cancelled = true;
    };
  }, [selectedMerchantId, language]);

  const currentMerchant = merchants.find((m) => m.id === selectedMerchantId) || merchants[0];

  const handleCompletePayment = async (railId) => {
    const result = await smartMixApi.completeCheckout({
      merchant_id: selectedMerchantId,
      cart_value: cartValue,
      rail_id: railId,
      customer_profile_id: selectedProfile,
      ai_enabled: aiEnabled,
      dpdp_consent: dpdpConsent,
      language,
    });
    const txns = await smartMixApi.getTransactions(selectedMerchantId);
    setTransactions(txns.transactions || []);
    return result;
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
            {/* Merchant Quick Switcher */}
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

            {/* Navigation Tabs */}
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
        {error && (
          <div className="mb-5 rounded-xl bg-[#FFF1F2] border border-[#FECDD3] px-4 py-3 text-xs font-semibold text-[#9F1239]">
            {error}
          </div>
        )}

        {activeTab === 'copilot' && (
          <MerchantCopilotView
            merchant={currentMerchant}
            ablation={ablation}
            transactions={transactions}
            aiEnabled={aiEnabled}
            setAiEnabled={setAiEnabled}
            dpdpConsent={dpdpConsent}
            setDpdpConsent={setDpdpConsent}
            onOpenCheckout={() => setActiveTab('checkout')}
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
            aiEnabled={aiEnabled}
            onToggleAi={setAiEnabled}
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
          />
        )}
      </main>

      {/* Footer Status Bar */}
      <footer className="bg-white border-t border-[#DCE7F7] py-3 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-[#64748B]">
          <div className="flex items-center gap-2">
            <Activity className="w-3.5 h-3.5 text-[#00B87C]" />
            <span>
              {health
                ? `${health.model} • ${health.training_samples.toLocaleString()} calibration sessions`
                : 'Connecting to ML engine...'}
            </span>
          </div>
          <div>
            Regulatory Architecture: PPSL Final PA • NPCI Multi-Bank TPAP (Axis/HDFC/SBI/YES) • DPDP Consent Ready
          </div>
        </div>
      </footer>
    </div>
  );
}
