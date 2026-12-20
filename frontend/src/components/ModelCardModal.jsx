import React from 'react';
import { X, Cpu, ShieldCheck, CheckCircle2, Info } from 'lucide-react';

export function ModelCardModal({ open, onClose, modelCard }) {
  if (!open || !modelCard) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/60 backdrop-blur-xs p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white border border-[#DCE7F7] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 bg-gradient-to-r from-[#002970] to-[#003E9E] text-white px-5 py-4 flex items-center justify-between rounded-t-2xl">
          <div className="flex items-center gap-2.5">
            <Cpu className="w-5 h-5 text-[#00BAF2]" />
            <div>
              <h3 className="text-sm font-extrabold">SmartMix Model Card & Pilot Transparency</h3>
              <p className="text-[11px] text-[#CBE2FF]">{modelCard.algorithm}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 transition cursor-pointer"
            aria-label="Close model card"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-5 text-xs">
          {/* Summary Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-xl bg-[#F5F8FD] border border-[#DCE7F7] p-3">
              <div className="text-[10px] font-semibold text-[#64748B] uppercase">Avg ROC-AUC</div>
              <div className="text-lg font-extrabold text-[#002970] mt-0.5">{modelCard.avg_roc_auc}</div>
            </div>
            <div className="rounded-xl bg-[#F5F8FD] border border-[#DCE7F7] p-3">
              <div className="text-[10px] font-semibold text-[#64748B] uppercase">Avg Brier</div>
              <div className="text-lg font-extrabold text-[#002970] mt-0.5">{modelCard.avg_brier_score}</div>
            </div>
            <div className="rounded-xl bg-[#F5F8FD] border border-[#DCE7F7] p-3">
              <div className="text-[10px] font-semibold text-[#64748B] uppercase">Train / Holdout</div>
              <div className="text-lg font-extrabold text-[#002970] mt-0.5">
                {modelCard.train_sessions}/{modelCard.test_sessions}
              </div>
            </div>
            <div className="rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] p-3">
              <div className="text-[10px] font-semibold text-[#047857] uppercase">Split Method</div>
              <div className="text-xs font-extrabold text-[#047857] mt-1.5">{modelCard.split}</div>
            </div>
          </div>

          {/* Per-Rail Table */}
          <div>
            <h4 className="font-bold text-[#002970] mb-2">Per-Rail Held-Out Validation Metrics</h4>
            <div className="overflow-x-auto rounded-xl border border-[#DCE7F7]">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#F5F8FD] text-[#475467] text-[11px]">
                    <th className="py-2 px-3 font-semibold">Payment Rail</th>
                    <th className="py-2 px-3 font-semibold">ROC-AUC</th>
                    <th className="py-2 px-3 font-semibold">Brier Score</th>
                    <th className="py-2 px-3 font-semibold">Accuracy</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFF4FA]">
                  {(modelCard.rail_metrics || []).map((row) => (
                    <tr key={row.rail_id} className="hover:bg-[#FAFBFD]">
                      <td className="py-2 px-3 font-semibold text-[#002970]">{row.rail_name}</td>
                      <td className="py-2 px-3 font-bold text-[#00B87C]">{row.roc_auc}</td>
                      <td className="py-2 px-3 text-[#334155]">{row.brier_score}</td>
                      <td className="py-2 px-3 text-[#334155]">{row.accuracy_pct}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Features */}
          <div>
            <h4 className="font-bold text-[#002970] mb-2">Input Features (7 total • 3 gated by DPDP consent)</h4>
            <div className="flex flex-wrap gap-1.5">
              {(modelCard.features || []).map((f) => {
                const isDpdp = f.includes('dpdp');
                return (
                  <span
                    key={f}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
                      isDpdp
                        ? 'bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]'
                        : 'bg-[#E8F7FD] text-[#002970] border-[#BDE9FA]'
                    }`}
                  >
                    {f}
                  </span>
                );
              })}
            </div>
          </div>

          {/* Honest Data Transparency */}
          <div className="rounded-xl bg-[#F0F9FF] border border-[#BAE6FD] p-3.5 flex items-start gap-2.5">
            <Info className="w-4 h-4 text-[#0284C7] shrink-0 mt-0.5" />
            <div>
              <div className="font-bold text-[#002970]">Synthetic Calibration → Real Pilot Data</div>
              <p className="text-[#334155] mt-1 leading-relaxed">{modelCard.data_transparency}</p>
            </div>
          </div>

          {/* Guardrails */}
          <div>
            <h4 className="font-bold text-[#002970] mb-2 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#00B87C]" />
              Compliance & Fairness Guardrails
            </h4>
            <ul className="space-y-1.5">
              {(modelCard.guardrails || []).map((g, i) => (
                <li key={i} className="flex items-start gap-2 text-[#334155]">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#00B87C] shrink-0 mt-0.5" />
                  <span>{g}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
