# Paytm SmartMix — AI Payment-Mix & Acceptance Yield Engine

Built for **Theme 1: Win the merchant's payment mix** (*With MDR chargeable, acceptance is a revenue business again*).

## Live Demo
- **Frontend (Vercel):** [https://paytm-smartmix.vercel.app/](https://paytm-smartmix.vercel.app/)
- **ML Backend API (Render):** [https://smartmixpayment.onrender.com/api/health](https://smartmixpayment.onrender.com/api/health)

## What It Does
**Paytm SmartMix** is an AI-powered checkout and payment-mix optimization engine embedded across Paytm POS, Dynamic QR, Soundbox, and PPSL Online Checkout. Instead of letting merchants disable credit/EMI acceptance out of MDR fear—or burn unnecessary MDR on low-ticket orders that convert on 0% UPI—SmartMix maximizes **merchant net profit after MDR** per transaction.

### Core Modules
1. **ML Uplift & Rail-Routing Engine (`backend/`)**
   - Uses `scikit-learn` (`StandardScaler` + `LogisticRegression` ensemble trained on 3,000 calibrated checkout sessions) to predict per-rail conversion probability, incremental uplift over Standard UPI, effective MDR after brand/OEM subvention and RuPay ≤ ₹2,000 exemptions, and **Expected Net Merchant Profit (₹)**.
   - Includes a live **AI On vs. AI Off Ablation Mode** proving the *"Remove AI → Idea Breaks"* test.
2. **Paytm-Style Frontend (`frontend/`)**
   - **Merchant Copilot**: Live 30-day profit lift, incremental high-margin GMV, payment-mix breakdown, DPDP consent toggle, and AI decision ledger.
   - **Paytm Checkout Simulator**: Authentic Paytm mobile checkout sheet that dynamically ranks payment rails (*Standard UPI, RuPay Credit on UPI, Credit Line on UPI, 3-Mo Co-Funded No-Cost EMI, Credit Card*) and plays a Paytm Soundbox confirmation chime + announcement on payment.
   - **Soundbox AI CFO**: Vernacular voice advisor (**Hinglish, English, हिन्दी, मराठी, தமிழ்**) explaining weekly incremental GMV vs. MDR vs. net take-home profit via Web Speech API + Web Audio chime.

## Tech Stack
- **Backend:** Python, FastAPI, Uvicorn, scikit-learn, NumPy, Pydantic
- **Frontend:** React 19, Vite, Tailwind CSS v4, Lucide Icons, Web Audio & Speech Synthesis APIs

## Running Locally

### 1. Start the FastAPI ML Backend
```powershell
cd backend
.\.venv\Scripts\python.exe -m uvicorn main:app --reload --port 8000
```

### 2. Start the Paytm-Style Frontend
```powershell
cd frontend
npm run dev
```
Open `http://localhost:5173`.

## Regulatory & Architecture Alignment
- **RBI PA & Acquiring:** Designed for **Paytm Payments Services Limited (PPSL)** final Payment Aggregator authorization with partner acquiring/PSP banks (**YES Bank, Axis Bank, HDFC Bank, SBI**). Zero dependency on PPBL.
- **NPCI / MDR Compliance:** Zero blocking or surcharging on standard bank-account P2M UPI; positive UX ordering and brand/lender-funded incentives on permitted chargeable rails.
- **DPDP Act:** Built-in granular consent toggle (`dpdp_consent`) falling back to anonymized ticket + MCC inference when disabled.
