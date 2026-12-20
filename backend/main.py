"""FastAPI server for Paytm SmartMix AI Payment-Mix & Acceptance Yield Engine."""

from __future__ import annotations

from typing import Any
from fastapi import FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from data import CUSTOMER_PROFILES, INITIAL_TRANSACTIONS, MERCHANTS, RAILS
from ml_engine import (
    ENGINE,
    generate_soundbox_brief,
    get_merchant,
    get_model_card,
    optimize_checkout,
    simulate_30_day_ablation,
)

app = FastAPI(
    title="Paytm SmartMix AI Engine",
    description="AI Payment-Mix & Acceptance Yield Copilot for Indian Merchants",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# In-memory live transaction ledger for hackathon demo persistence
TRANSACTIONS: list[dict[str, Any]] = list(INITIAL_TRANSACTIONS)


class OptimizeRequest(BaseModel):
    merchant_id: str = "m1"
    cart_value: float = Field(..., gt=0, le=500000)
    customer_profile_id: str = "emi_seeker"
    ai_enabled: bool = True
    strategy: str | None = None  # "ai" | "rules" | "static"
    max_mdr_cap_pct: float = Field(default=1.5, ge=0.0, le=3.0)
    dpdp_consent: bool = True
    is_weekend: bool = True


class CompleteCheckoutRequest(BaseModel):
    merchant_id: str
    cart_value: float = Field(..., gt=0, le=500000)
    rail_id: str
    customer_profile_id: str = "emi_seeker"
    ai_enabled: bool = True
    strategy: str | None = None
    max_mdr_cap_pct: float = Field(default=1.5, ge=0.0, le=3.0)
    dpdp_consent: bool = True
    language: str = "hinglish"
    is_rescue: bool = False
    rescue_label: str | None = None


@app.get("/api/health")
def health() -> dict[str, Any]:
    """Return engine health and model metadata."""
    card = get_model_card()
    return {
        "status": "ok",
        "model": ENGINE.model_name,
        "training_samples": ENGINE.training_samples,
        "test_samples": ENGINE.test_samples,
        "avg_roc_auc": card["avg_roc_auc"],
        "rails_count": len(RAILS),
    }


@app.get("/api/model-card")
def api_model_card() -> dict[str, Any]:
    """Return transparent model card, held-out metrics, and pilot data mapping."""
    return get_model_card()


@app.get("/api/merchants")
def list_merchants() -> dict[str, Any]:
    """Return all configured merchant profiles, customer archetypes, and rail definitions."""
    return {
        "merchants": MERCHANTS,
        "customer_profiles": list(CUSTOMER_PROFILES.values()),
        "rails": list(RAILS.values()),
    }


@app.get("/api/transactions")
def list_transactions(merchant_id: str | None = Query(default=None)) -> dict[str, Any]:
    """Return recent transactions, optionally filtered by merchant."""
    items = (
        [t for t in TRANSACTIONS if t["merchant_id"] == merchant_id]
        if merchant_id
        else TRANSACTIONS
    )
    return {"transactions": items[:20]}


@app.post("/api/optimize-checkout")
def api_optimize_checkout(payload: OptimizeRequest) -> dict[str, Any]:
    """Score and rank payment rails for the given checkout context."""
    return optimize_checkout(
        merchant_id=payload.merchant_id,
        cart_value=payload.cart_value,
        customer_profile_id=payload.customer_profile_id,
        ai_enabled=payload.ai_enabled,
        dpdp_consent=payload.dpdp_consent,
        is_weekend=payload.is_weekend,
        strategy=payload.strategy,
        max_mdr_cap_pct=payload.max_mdr_cap_pct,
    )


@app.post("/api/checkout/complete")
def api_complete_checkout(payload: CompleteCheckoutRequest) -> dict[str, Any]:
    """Record a simulated checkout completion and generate Soundbox confirmation voice."""
    analysis = optimize_checkout(
        merchant_id=payload.merchant_id,
        cart_value=payload.cart_value,
        customer_profile_id=payload.customer_profile_id,
        ai_enabled=payload.ai_enabled,
        dpdp_consent=payload.dpdp_consent,
        strategy=payload.strategy,
        max_mdr_cap_pct=payload.max_mdr_cap_pct,
    )
    chosen = next(
        (r for r in analysis["rails"] if r["rail_id"] == payload.rail_id),
        analysis["rails"][0],
    )
    merchant = get_merchant(payload.merchant_id)
    txn_id = f"TXN-{9042 + len(TRANSACTIONS)}"
    mode_label = (
        "SmartMix AI"
        if analysis["strategy"] == "ai"
        else "Rule-Based"
        if analysis["strategy"] == "rules"
        else "Static"
    )

    reason_text = (
        f"RESCUED abandoned cart via {payload.rescue_label or chosen['short_name']} — "
        f"saved ₹{chosen['net_margin_if_converted_inr']:,.0f} net profit vs ₹0 lost order."
        if payload.is_rescue
        else (
            f"{chosen['short_name']} selected ({mode_label}); "
            f"conversion {chosen['conversion_prob']}%, net margin ₹{chosen['net_margin_if_converted_inr']:,.0f}."
        )
    )

    record = {
        "id": txn_id,
        "merchant_id": payload.merchant_id,
        "amount": round(payload.cart_value, 2),
        "rail_id": chosen["rail_id"],
        "rail_name": chosen["name"],
        "mdr_cost": chosen["mdr_cost_inr"],
        "net_profit": chosen["net_margin_if_converted_inr"],
        "paytm_rev": chosen["paytm_net_revenue_inr"],
        "paytm_bps": chosen["paytm_take_rate_bps"],
        "uplift_pct": max(0.0, chosen["uplift_pct"]),
        "is_rescue": payload.is_rescue,
        "strategy": analysis["strategy"],
        "ai_reason": reason_text,
        "timestamp": "Just now",
    }
    TRANSACTIONS.insert(0, record)

    amt_int = round(payload.cart_value)
    soundbox_messages = {
        "en": f"Paytm par ₹{amt_int:,} received via {chosen['short_name']}. Net profit ₹{round(chosen['net_margin_if_converted_inr']):,}.",
        "hinglish": f"Paytm par ₹{amt_int:,} prapt hue — {chosen['short_name']} se. Aapka net munafa ₹{round(chosen['net_margin_if_converted_inr']):,}.",
        "hi": f"पेटीएम पर {amt_int:,} रुपये प्राप्त हुए। नेट मुनाफा {round(chosen['net_margin_if_converted_inr']):,} रुपये।",
        "mr": f"पेटीएमवर {amt_int:,} रुपये प्राप्त झाले. निव्वळ नफा {round(chosen['net_margin_if_converted_inr']):,} रुपये.",
        "ta": f"Paytm-இல் {amt_int:,} ரூபாய் பெறப்பட்டது. நிகர லாபம் {round(chosen['net_margin_if_converted_inr']):,} ரூபாய்.",
    }

    return {
        "status": "SUCCESS",
        "transaction": record,
        "merchant_name": merchant["name"],
        "soundbox_announcement": soundbox_messages.get(
            payload.language, soundbox_messages["hinglish"]
        ),
    }


@app.get("/api/ablation/{merchant_id}")
def api_ablation(
    merchant_id: str,
    max_mdr_cap_pct: float = Query(default=1.5, ge=0.0, le=3.0),
) -> dict[str, Any]:
    """Return model-driven 30-day Static vs Rules vs SmartMix ML business impact metrics."""
    return simulate_30_day_ablation(merchant_id, max_mdr_cap_pct=max_mdr_cap_pct)


@app.get("/api/soundbox-brief/{merchant_id}")
def api_soundbox_brief(
    merchant_id: str,
    language: str = Query(default="hinglish"),
    max_mdr_cap_pct: float = Query(default=1.5, ge=0.0, le=3.0),
) -> dict[str, Any]:
    """Return localized Soundbox AI CFO brief."""
    return generate_soundbox_brief(
        merchant_id=merchant_id,
        language=language,
        max_mdr_cap_pct=max_mdr_cap_pct,
    )
