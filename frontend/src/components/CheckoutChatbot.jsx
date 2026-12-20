import React, { useEffect, useRef, useState } from 'react';
import {
  Bot,
  Send,
  Sparkles,
  RotateCcw,
  ArrowRight,
  LifeBuoy,
  CheckCircle2,
} from 'lucide-react';

const QUICK_PROMPTS = [
  'Best option for me?',
  'Low balance / EMI?',
  'Split payment?',
  'Is UPI free?',
  'Why this ranking?',
  'Rewards & points?',
];

function formatINR(val) {
  return `₹${Math.round(Number(val || 0)).toLocaleString('en-IN')}`;
}

function getRail(rails, id) {
  return rails.find((r) => r.rail_id === id);
}

function buildWelcomeMessage(cartValue, optimization, strategy) {
  const topRail = optimization?.rails?.[0];
  const modeText =
    strategy === 'ai'
      ? 'SmartMix AI'
      : strategy === 'rules'
      ? 'Simple Rules'
      : 'Static UPI';

  return {
    id: 'welcome',
    role: 'bot',
    text: topRail
      ? `Namaste! For this ${formatINR(cartValue)} bill under ${modeText}, **${topRail.short_name}** is currently ranked #1 (${topRail.conversion_prob}% conv., ${topRail.effective_mdr_pct}% MDR). Ask me anything about EMI, UPI, split payment, rewards, or fees!`
      : `Namaste! Ask me anything about this ${formatINR(cartValue)} checkout — EMI, UPI, split payment, rewards, or privacy.`,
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
  const merchantName = optimization?.merchant?.name || 'this store';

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
      text: `Hi! I’m **Paytm Smart Assist** for **${merchantName}** (${formatINR(cartValue)} bill). Try asking about *EMI*, *low balance*, *split payment*, *free UPI*, *rewards*, or *why this option is #1*.`,
      actions: topRail?.eligible
        ? [{ label: `Select ${topRail.short_name}`, type: 'select_rail', railId: topRail.rail_id }]
        : [],
    };
  }

  // Split payment / Rescue
  if (has(['split', 'half', 'two', 'aadha', 'rescue', 'cancel', 'expensive', 'mehenga', 'too much'])) {
    const splitOpt = rescue?.options?.find((o) => o.id === 'rescue_split');
    const emiOpt = rescue?.options?.find((o) => o.id === 'rescue_emi');
    if (splitOpt) {
      return {
        text: `Yes! You can avoid one big bank debit with **${splitOpt.title}**. ${splitOpt.subtitle}. ${
          emiOpt ? `You can also choose **${emiOpt.title}** with ₹0 extra interest.` : ''
        }`,
        actions: [
          { label: 'Open Rescue / Split Nudge', type: 'open_rescue' },
          ...(emi?.eligible
            ? [{ label: 'Select No-Cost EMI', type: 'select_rail', railId: 'no_cost_emi' }]
            : []),
        ],
      };
    }
    return {
      text: `For a ${formatINR(cartValue)} basket, a split isn’t needed — **${
        rupay?.eligible ? 'RuPay Credit on UPI (0% MDR ≤ ₹2k + 2x points)' : 'Standard UPI (0% MDR)'
      }** is already the smartest save.`,
      actions: [
        {
          label: rupay?.eligible ? 'Select RuPay Credit UPI' : 'Select Standard UPI',
          type: 'select_rail',
          railId: rupay?.eligible ? 'rupay_credit_upi' : 'upi_standard',
        },
        { label: 'Open Rescue Nudge', type: 'open_rescue' },
      ],
    };
  }

  // EMI / Low balance / Installment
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
    ])
  ) {
    if (emi?.eligible) {
      const monthly = Math.round(cartValue / 3);
      return {
        text: `On ${formatINR(cartValue)}, **3-Mo No-Cost EMI** breaks it into **${formatINR(
          monthly
        )}/mo × 3** (₹0 extra interest, brand co-funds 1.2% MDR so eff. MDR is **${
          emi.effective_mdr_pct
        }%**). ${
          creditLine?.eligible
            ? `Prefer a single bill next month? **Credit Line on UPI** (${creditLine.conversion_prob}% conv.) is also ready.`
            : ''
        }`,
        actions: [
          { label: `Select No-Cost EMI (${formatINR(monthly)}/mo)`, type: 'select_rail', railId: 'no_cost_emi' },
          ...(creditLine?.eligible
            ? [{ label: 'Select Credit Line', type: 'select_rail', railId: 'credit_line_upi' }]
            : []),
        ],
      };
    }
    if (creditLine?.eligible) {
      return {
        text: `No-Cost EMI starts at **₹2,500**, so it’s locked for ${formatINR(
          cartValue
        )}. Instead, **Credit Line on UPI** lets you buy now and repay next month (${
          creditLine.conversion_prob
        }% conv., ${creditLine.effective_mdr_pct}% MDR).`,
        actions: [
          { label: 'Select Credit Line on UPI', type: 'select_rail', railId: 'credit_line_upi' },
          { label: 'Use Standard UPI', type: 'select_rail', railId: 'upi_standard' },
        ],
      };
    }
    return {
      text: `For ${formatINR(cartValue)}, No-Cost EMI (min ₹2,500) and Credit Line aren’t eligible for this buyer profile. **${
        rupay?.eligible ? 'RuPay Credit on UPI' : 'Standard UPI'
      }** is the best available option right now.`,
      actions: [
        {
          label: rupay?.eligible ? 'Select RuPay Credit UPI' : 'Select Standard UPI',
          type: 'select_rail',
          railId: rupay?.eligible ? 'rupay_credit_upi' : 'upi_standard',
        },
      ],
    };
  }

  // UPI / Free / Zero fee
  if (has(['upi', 'free', 'zero', '0%', 'surcharge', 'instant', 'bank'])) {
    return {
      text: `Yes! **Paytm UPI (Bank A/C)** is always **0% MDR (₹0 fee)** with **instant settlement** — we never block or surcharge standard UPI. Here its conversion chance is **${
        upi?.conversion_prob ?? 0
      }%** (expected merchant profit **${formatINR(upi?.expected_net_profit_inr)}**).${
        rupay?.eligible && rupay.effective_mdr_pct === 0
          ? ` Bonus: **RuPay Credit on UPI** is also **0% MDR** on bills ≤ ₹2,000!`
          : ''
      }`,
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
    if (rupay?.eligible) {
      return {
        text: `**RuPay Credit on UPI** earns **2x Paytm/RuPay reward points**! On ${formatINR(
          cartValue
        )}, its effective MDR is **${rupay.effective_mdr_pct}% (${formatINR(rupay.mdr_cost_inr)})**${
          rupay.effective_mdr_pct === 0 ? ' — completely exempt since bill ≤ ₹2,000!' : '.'
        } ${card?.eligible ? `Standard Credit Card is **${card.effective_mdr_pct}% MDR** (${card.conversion_prob}% conv.).` : ''}`,
        actions: [
          { label: 'Select RuPay Credit UPI', type: 'select_rail', railId: 'rupay_credit_upi' },
          ...(card?.eligible ? [{ label: 'Select Credit Card', type: 'select_rail', railId: 'credit_card' }] : []),
        ],
      };
    }
    return {
      text: `This buyer profile doesn’t have a RuPay Credit card linked on UPI right now. **Credit Card** offers bank rewards at **${
        card?.effective_mdr_pct ?? 1.85
      }% MDR (${formatINR(card?.mdr_cost_inr)})**, while **Standard UPI** is ₹0 fee.`,
      actions: [
        ...(card?.eligible ? [{ label: 'Select Credit Card', type: 'select_rail', railId: 'credit_card' }] : []),
        { label: 'Select Standard UPI', type: 'select_rail', railId: 'upi_standard' },
      ],
    };
  }

  // DPDP / Privacy / Data
  if (has(['dpdp', 'privacy', 'data', 'consent', 'permission', 'safe', 'secure'])) {
    return {
      text: `Privacy mode (**DPDP**) is currently **${dpdpConsent ? 'ON' : 'Minimal'}**. ${
        dpdpConsent
          ? 'With consent ON, SmartMix uses coarse consented signals (linked rails & liquidity band) — never raw bank balances. Toggle DPDP to Minimal anytime to drop all personal signals.'
          : 'With consent Minimal, SmartMix drops ALL personal signals and ranks strictly from basket size + shop MCC.'
      }`,
      actions: topRail?.eligible
        ? [{ label: `Use ${topRail.short_name}`, type: 'select_rail', railId: topRail.rail_id }]
        : [],
    };
  }

  // MDR / Fees / Cap
  if (has(['mdr', 'fee', 'charge', 'cost', 'cap', 'limit', 'commission'])) {
    const capRows = rails
      .filter((r) => r.eligible)
      .map((r) => `${r.short_name}: ${r.effective_mdr_pct}%`)
      .join(' • ');
    return {
      text: `The merchant’s Max MDR Cap (set in Merchant Copilot) is **≤ ${maxMdrCap.toFixed(
        1
      )}%**. Eligible rail fees here: ${capRows}. ${
        strategy === 'ai'
          ? 'SmartMix AI automatically demotes anything over that cap.'
          : 'Switch to **SmartMix AI** to enforce this cap automatically.'
      }`,
      actions:
        strategy !== 'ai'
          ? [{ label: 'Switch to SmartMix AI', type: 'switch_strategy', strategy: 'ai' }]
          : topRail?.eligible
          ? [{ label: `Select ${topRail.short_name}`, type: 'select_rail', railId: topRail.rail_id }]
          : [],
    };
  }

  // Why / Ranking / Compare strategies / Static / Rules
  if (has(['why', 'kyu', 'reason', 'rank', 'compare', 'static', 'rule', 'ml', 'ai', 'smartmix', 'explain'])) {
    const comparison = delta
      ? ` Expected merchant profit — Static UPI: **${formatINR(
          delta.ai_off_expected_profit_inr
        )}**, Rule ≥₹2.5k: **${formatINR(
          delta.rules_expected_profit_inr
        )}**, SmartMix ML: **${formatINR(delta.ai_on_expected_profit_inr)}**.`
      : '';
    return {
      text: `${optimization?.decision_summary || ''}${comparison}`,
      actions: [
        ...(strategy !== 'ai'
          ? [{ label: 'Try SmartMix AI', type: 'switch_strategy', strategy: 'ai' }]
          : []),
        ...(topRail?.eligible
          ? [{ label: `Use ${topRail.short_name}`, type: 'select_rail', railId: topRail.rail_id }]
          : []),
      ],
    };
  }

  // Best / Cheap / Kaunsa / Default recommendation
  if (has(['best', 'cheap', 'kaunsa', 'kaun', 'which', 'suggest', 'recommend', 'smart', 'top', 'profit'])) {
    const liftStr =
      delta && delta.profit_lift_inr > 0
        ? ` — beating Static UPI by **+${formatINR(delta.profit_lift_inr)}** expected profit.`
        : '.';
    return {
      text: `Right now **${topRail?.short_name}** is #1 for this ${formatINR(
        cartValue
      )} checkout (**${topRail?.conversion_prob}%** conversion, **${
        topRail?.effective_mdr_pct
      }% MDR**, **${formatINR(topRail?.expected_net_profit_inr)}** expected merchant profit)${liftStr}`,
      actions: topRail?.eligible
        ? [
            { label: `Select ${topRail.short_name}`, type: 'select_rail', railId: topRail.rail_id },
            { label: `Pay ${formatINR(cartValue)} now`, type: 'pay_rail', railId: topRail.rail_id },
          ]
        : [],
    };
  }

  // Fallback with live context
  return {
    text: `For this **${formatINR(cartValue)}** checkout, **${topRail?.short_name}** leads with **${
      topRail?.conversion_prob
    }%** conv. and **${topRail?.effective_mdr_pct}% MDR**. Ask me about **EMI**, **split payment**, **free UPI**, **RuPay rewards**, **MDR cap**, or **why it’s ranked #1**!`,
    actions: topRail?.eligible
      ? [
          { label: `Select ${topRail.short_name}`, type: 'select_rail', railId: topRail.rail_id },
          { label: 'Show Rescue / Split', type: 'open_rescue' },
        ]
      : [],
  };
}

function renderBoldText(text) {
  const parts = String(text || '').split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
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
        <em key={idx} className="italic">
          {part.slice(1, -1)}
        </em>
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
      text: reply.text,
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
  };

  const resetChat = () => {
    setMessages([buildWelcomeMessage(cartValue, optimization, strategy)]);
    setInput('');
  };

  return (
    <div className="bg-white rounded-2xl border border-[#DCE7F7] shadow-sm overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-[#002970] to-[#003E9E] px-4 py-2.5 flex items-center justify-between text-white">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-white/15 flex items-center justify-center">
            <Bot className="w-4 h-4 text-[#00BAF2]" />
          </div>
          <div>
            <div className="text-xs font-extrabold leading-tight flex items-center gap-1.5">
              Paytm Smart Assist
              <span className="inline-flex items-center gap-1 text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-[#00B87C]/25 text-[#A7F3D0]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#34D399]" />
                Live Math
              </span>
            </div>
            <div className="text-[10px] text-[#B8D4F8]">
              Instant checkout Q&amp;A (English / Hinglish)
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={resetChat}
          title="Reset chat"
          className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white/90 transition cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Message Feed */}
      <div
        ref={scrollRef}
        className="p-3 space-y-2.5 max-h-[240px] overflow-y-auto bg-[#FAFBFD]"
      >
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[90%] rounded-2xl px-3 py-2 text-[11px] leading-relaxed ${
                msg.role === 'user'
                  ? 'bg-[#002970] text-white rounded-br-sm'
                  : 'bg-white border border-[#DCE7F7] text-[#334155] rounded-bl-sm shadow-[0_1px_4px_rgba(0,41,112,0.04)]'
              }`}
            >
              {msg.role === 'bot' ? (
                <div className="space-y-2">
                  <div className="flex items-start gap-1.5">
                    <Sparkles className="w-3 h-3 text-[#00BAF2] shrink-0 mt-0.5" />
                    <span>{renderBoldText(msg.text)}</span>
                  </div>
                  {msg.actions?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-0.5">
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

      {/* Quick Prompts */}
      <div className="px-3 py-2 bg-white border-t border-[#EFF4FA] flex flex-wrap gap-1.5">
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

      {/* Input Row */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage();
        }}
        className="px-3 pb-3 pt-1.5 bg-white flex items-center gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask: EMI kitna? Is UPI free? Split?"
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
