const API_BASE = '/api';
const RENDER_DIRECT_BASE = 'https://smartmixpayment.onrender.com/api';

async function fetchJson(url, options = {}, timeoutMs = 15000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
      signal: controller.signal,
      ...options,
    });
    if (!res.ok) {
      throw new Error(`API ${url} failed with ${res.status}`);
    }
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

async function request(path, options = {}) {
  try {
    return await fetchJson(`${API_BASE}${path}`, options, 12000);
  } catch (err) {
    // If Vercel edge rewrite timed out during a Render cold start, wake Render directly
    const isBrowserProd =
      typeof window !== 'undefined' &&
      !['localhost', '127.0.0.1'].includes(window.location.hostname);
    if (isBrowserProd) {
      return await fetchJson(`${RENDER_DIRECT_BASE}${path}`, options, 45000);
    }
    throw err;
  }
}

export const smartMixApi = {
  health: () => request('/health'),
  getModelCard: () => request('/model-card'),
  getMerchants: () => request('/merchants'),
  getTransactions: (merchantId) =>
    request(`/transactions${merchantId ? `?merchant_id=${encodeURIComponent(merchantId)}` : ''}`),
  optimizeCheckout: (payload) =>
    request('/optimize-checkout', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  completeCheckout: (payload) =>
    request('/checkout/complete', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getAblation: (merchantId, maxMdrCapPct = 1.5) =>
    request(
      `/ablation/${encodeURIComponent(merchantId)}?max_mdr_cap_pct=${encodeURIComponent(maxMdrCapPct)}`
    ),
  getSoundboxBrief: (merchantId, language = 'hinglish', maxMdrCapPct = 1.5) =>
    request(
      `/soundbox-brief/${encodeURIComponent(merchantId)}?language=${encodeURIComponent(language)}&max_mdr_cap_pct=${encodeURIComponent(maxMdrCapPct)}`
    ),
};
