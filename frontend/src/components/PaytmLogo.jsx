import React from 'react';

export function PaytmLogo({ compact = false }) {
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div className="flex items-center bg-white rounded-xl px-3 py-1.5 shadow-sm border border-[#E2ECF8]">
        <span className="text-[22px] font-extrabold tracking-tight leading-none text-[#002970]">
          pay
        </span>
        <span className="text-[22px] font-extrabold tracking-tight leading-none text-[#00BAF2]">
          tm
        </span>
      </div>
      {!compact && (
        <div className="flex flex-col">
          <div className="flex items-center gap-1.5">
            <span className="text-[15px] font-bold tracking-tight text-white">
              SmartMix
            </span>
            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#00BAF2] text-[#002970]">
              AI Engine
            </span>
          </div>
          <span className="text-[11px] text-[#B8D4F8] leading-tight">
            for Business • Acceptance Yield Copilot
          </span>
        </div>
      )}
    </div>
  );
}

export function PaytmUpiBadge() {
  return (
    <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded bg-[#E8F7FD] text-[#002970] border border-[#BEEAF9]">
      <span className="w-1.5 h-1.5 rounded-full bg-[#00B87C]" />
      NPCI Multi-Bank TPAP • PPSL PA
    </span>
  );
}
