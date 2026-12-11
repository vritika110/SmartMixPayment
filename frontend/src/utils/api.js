const API_BASE = '/api';

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  if (!res.ok) {
    throw new Error(`API ${path} failed with ${res.status}`);
  }
  return res.json();
}

export const smartMixApi = {
  health: () => request('/health'),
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
  getAblation: (merchantId) => request(`/ablation/${encodeURIComponent(merchantId)}`),
  getSoundboxBrief: (merchantId, language = 'hinglish') =>
    request(`/soundbox-brief/${encodeURIComponent(merchantId)}?language=${encodeURIComponent(language)}`),
};
