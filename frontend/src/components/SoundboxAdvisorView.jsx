import React, { useState } from 'react';
import { Volume2, Square, Sparkles, CheckCircle2, ArrowRight, Globe2 } from 'lucide-react';
import { playSoundboxChimeAndSpeak, stopSoundboxSpeech } from '../utils/soundboxAudio';

const LANGUAGES = [
  { id: 'hinglish', label: 'Hinglish' },
  { id: 'en', label: 'English' },
  { id: 'hi', label: 'हिन्दी' },
  { id: 'mr', label: 'मराठी' },
  { id: 'ta', label: 'தமிழ்' },
];

export function SoundboxAdvisorView({
  merchant,
  brief,
  language,
  onChangeLanguage,
  maxMdrCap = 1.5,
  onApplyRecommendation,
  ruleApplied = false,
}) {
  const [speaking, setSpeaking] = useState(false);

  if (!merchant || !brief) return null;

  const handlePlay = () => {
    setSpeaking(true);
    playSoundboxChimeAndSpeak(brief.transcript, brief.speech_lang);
    setTimeout(() => setSpeaking(false), 7500);
  };

  const handleStop = () => {
    stopSoundboxSpeech();
    setSpeaking(false);
  };

  const kpis = brief.weekly_kpis || {};

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left: Physical Paytm Soundbox Pro Hardware Visual */}
      <div className="lg:col-span-5 flex justify-center">
        <div className="w-full max-w-[360px] rounded-[32px] bg-gradient-to-b from-[#FFFFFF] to-[#EDF4FC] border border-[#CFE0F5] p-6 shadow-[0_20px_50px_rgba(0,41,112,0.12)] text-center">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E8F7FD] text-[#002970] text-[11px] font-bold mb-4">
            <span className={`w-2 h-2 rounded-full ${speaking ? 'bg-[#00B87C] animate-ping' : 'bg-[#00BAF2]'}`} />
            {merchant.device}
          </div>

          {/* Soundbox Speaker Grille Motif */}
          <div className="mx-auto w-44 h-44 rounded-[28px] bg-[#002970] p-4 flex flex-col items-center justify-between shadow-inner relative overflow-hidden">
            <div className="w-full flex items-center justify-between">
              <span className="text-[11px] font-extrabold text-white">
                pay<span className="text-[#00BAF2]">tm</span>
              </span>
              <span className="text-[10px] font-semibold text-[#9BC2F7]">Soundbox AI</span>
            </div>

            {/* Equalizer Bars */}
            <div className="flex items-end justify-center gap-1.5 h-16">
              {[0.5, 0.9, 0.65, 1, 0.75, 0.95, 0.55].map((h, i) => (
                <div
                  key={i}
                  className={`w-2.5 rounded-full bg-[#00BAF2] transition-all ${
                    speaking ? 'soundwave-bar' : ''
                  }`}
                  style={{
                    height: speaking ? `${Math.round(h * 56)}px` : '14px',
                    animationDelay: `${i * 0.11}s`,
                  }}
                />
              ))}
            </div>

            <div className="text-[11px] font-semibold text-[#CBE2FF]">
              {speaking ? 'Speaking Weekly CFO Brief...' : 'Ready • Tap Play to Listen'}
            </div>
          </div>

          <div className="mt-5 flex items-center justify-center gap-3">
            {!speaking ? (
              <button
                type="button"
                onClick={handlePlay}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#00BAF2] hover:bg-[#00A8DC] text-[#002970] text-xs font-extrabold shadow-sm transition cursor-pointer"
              >
                <Volume2 className="w-4 h-4" />
                Play Soundbox CFO Brief
              </button>
            ) : (
              <button
                type="button"
                onClick={handleStop}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FFF1F2] text-[#BE123C] border border-[#FECDD3] text-xs font-extrabold transition cursor-pointer"
              >
                <Square className="w-4 h-4" />
                Stop Audio
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Right: Transcript, Language Switcher & Weekly ROI */}
      <div className="lg:col-span-7 space-y-5">
        <div className="bg-white rounded-2xl border border-[#DCE7F7] p-5 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-[#002970] flex items-center gap-2">
                <Globe2 className="w-4 h-4 text-[#00BAF2]" />
                {brief.title}
              </h3>
              <p className="text-xs text-[#475467]">
                Explains MDR vs. Net Profit Lift in the merchant’s preferred vernacular language
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {LANGUAGES.map((lang) => (
                <button
                  key={lang.id}
                  type="button"
                  onClick={() => {
                    stopSoundboxSpeech();
                    setSpeaking(false);
                    onChangeLanguage(lang.id);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                    language === lang.id
                      ? 'bg-[#002970] text-white'
                      : 'bg-[#F1F5F9] text-[#475467] hover:bg-[#E2E8F0]'
                  }`}
                >
                  {lang.label}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-[#F0FAFF] border border-[#BAE6FD] p-4 text-sm font-medium text-[#0F172A] leading-relaxed">
            “{brief.transcript}”
          </div>

          {/* Weekly Waterfall */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-3.5">
              <div className="text-[11px] font-semibold text-[#64748B]">Extra Credit / EMI GMV</div>
              <div className="text-lg font-extrabold text-[#002970] mt-1">
                +₹{Number(kpis.incremental_gmv_inr || 0).toLocaleString('en-IN')}
              </div>
            </div>
            <div className="rounded-xl bg-[#FFF7ED] border border-[#FED7AA] p-3.5">
              <div className="text-[11px] font-semibold text-[#9A3412]">Incremental MDR Paid</div>
              <div className="text-lg font-extrabold text-[#C2410C] mt-1">
                -₹{Number(kpis.incremental_mdr_inr || 0).toLocaleString('en-IN')}
              </div>
            </div>
            <div className="rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] p-3.5">
              <div className="text-[11px] font-semibold text-[#047857]">Net Take-Home Profit</div>
              <div className="text-lg font-extrabold text-[#047857] mt-1">
                +₹{Number(kpis.net_profit_lift_inr || 0).toLocaleString('en-IN')}
              </div>
            </div>
          </div>

          {/* 1-Tap AI CFO Recommendation */}
          <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-[#EFF4FA]">
            <div className="flex items-center gap-2 text-xs text-[#475467]">
              <Sparkles className="w-4 h-4 text-[#00BAF2] shrink-0" />
              <span>Active Guardrail: Blended MDR Cap &le; {maxMdrCap.toFixed(1)}%</span>
            </div>
            <button
              type="button"
              onClick={onApplyRecommendation}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-extrabold transition cursor-pointer ${
                ruleApplied
                  ? 'bg-[#ECFDF5] text-[#047857] border border-[#A7F3D0]'
                  : 'bg-[#002970] text-white hover:bg-[#001F54]'
              }`}
            >
              {ruleApplied ? (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  Cap Locked (&le; {maxMdrCap.toFixed(1)}%) &amp; Auto-EMI ON
                </>
              ) : (
                <>
                  {brief.action_label}
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
