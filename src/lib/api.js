export const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:4000';

async function parseResponse(res) {
  const text = await res.text();
  let data = {};
  try { data = text ? JSON.parse(text) : {}; } catch { data = { raw: text }; }
  if (!res.ok) throw new Error(data.message || data.error || text || `HTTP ${res.status}`);
  return data;
}

export async function request(path, options = {}) {
  const headers = options.body instanceof FormData
    ? { ...(options.headers || {}) }
    : { 'Content-Type': 'application/json', ...(options.headers || {}) };
  const res = await fetch(`${API_URL}${path}`, { ...options, headers });
  return parseResponse(res);
}

export const api = {
  health: () => request('/api/health'),
  visionHealth: () => request('/api/vision/health'),
  register: (body) => request('/api/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  login: (body) => request('/api/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  forgotPassword: (body) => request('/api/auth/forgot-password', { method: 'POST', body: JSON.stringify(body) }),
  getCustomer: (userId) => request(`/api/customers/${encodeURIComponent(userId)}`),
  saveCustomer: (body) => request('/api/customers', { method: 'POST', body: JSON.stringify(body) }),
  saveUserSettings: (userId, settings) => request(`/api/users/${encodeURIComponent(userId)}/settings`, { method: 'POST', body: JSON.stringify(settings) }),
  getTryOnUsage: (userId) => request(`/api/users/${encodeURIComponent(userId)}/try-on-usage`),
  upgradeVip: (userId, paymentMethod = 'demo-vip', paymentIntentId = '') => request('/api/vip/upgrade', { method: 'POST', body: JSON.stringify({ userId, paymentMethod, paymentIntentId }) }),
  getStripeConfig: () => request('/api/stripe/config'),
  createStripePaymentSheet: (body) => request('/api/stripe/payment-sheet', { method: 'POST', body: JSON.stringify(body) }),
  confirmVipPayment: (body) => request('/api/stripe/confirm-vip', { method: 'POST', body: JSON.stringify(body) }),
  confirmStripeOrderPayment: (body) => request('/api/stripe/confirm-order', { method: 'POST', body: JSON.stringify(body) }),
  getCart: (userId) => request(`/api/cart/${encodeURIComponent(userId)}`),
  saveCart: (userId, items) => request(`/api/cart/${encodeURIComponent(userId)}`, { method: 'POST', body: JSON.stringify({ items }) }),
  getWishlist: (userId) => request(`/api/wishlist/${encodeURIComponent(userId)}`),
  saveWishlist: (userId, items) => request(`/api/wishlist/${encodeURIComponent(userId)}`, { method: 'POST', body: JSON.stringify({ items }) }),
  getOrders: (userId) => request(`/api/orders/${encodeURIComponent(userId)}`),
  createOrder: (body) => request('/api/orders', { method: 'POST', body: JSON.stringify(body) }),
  addSearch: (body) => request('/api/search-history', { method: 'POST', body: JSON.stringify(body) }),
  getSearch: (userId) => request(`/api/search-history/${encodeURIComponent(userId)}`),
  getGeneratedImages: (userId) => request(`/api/generated-images/${encodeURIComponent(userId)}`),
  getStyleSuggestions: (productId, userId = 'guest') => request(`/api/products/${encodeURIComponent(productId)}/style-suggestions?userId=${encodeURIComponent(userId)}`),
  searchSuggest: (body) => request('/api/search/suggest', { method: 'POST', body: JSON.stringify(body) }),
  getHomeRecommendations: (userId = 'guest', occasionKey = '') => request(`/api/recommendations/home?userId=${encodeURIComponent(userId)}&occasionKey=${encodeURIComponent(occasionKey)}`),
  checkoutQuote: (body) => request('/api/checkout/quote', { method: 'POST', body: JSON.stringify(body) }),
  checkoutIntent: (body) => request('/api/checkout/intent', { method: 'POST', body: JSON.stringify(body) }),
  trackOrder: (orderId) => request(`/api/orders/${encodeURIComponent(orderId)}/track`),
  saveGeneratedImage: (body) => request('/api/generated-images', { method: 'POST', body: JSON.stringify(body) }),
  seedProducts: (items) => request('/api/products/bulk', { method: 'POST', body: JSON.stringify({ items }) }),
  sendChatMessage: (body) => request('/api/chat', { method: 'POST', body: JSON.stringify(body) }),
  createChatImage: (body) => request('/api/chat/create-image', { method: 'POST', body: JSON.stringify(body) }),
  saveGameHistory: (body) => request('/api/game-history', { method: 'POST', body: JSON.stringify(body) }),
  getGameHistory: (userId) => request(`/api/game-history/${encodeURIComponent(userId)}`),
  getStylistProfile: (userId) => request(`/api/stylist-profile/${encodeURIComponent(userId)}`),
  saveStylistProfile: (userId, body) => request(`/api/stylist-profile/${encodeURIComponent(userId)}`, { method: 'POST', body: JSON.stringify(body) }),
  getBodyProfile: (userId) => request(`/api/body-profile/${encodeURIComponent(userId)}`),
  saveBodyProfile: (userId, body) => request(`/api/body-profile/${encodeURIComponent(userId)}`, { method: 'POST', body: JSON.stringify(body) }),
  getDailyStylistQuiz: (userId, dateKey = '') => request(`/api/stylist-daily-quiz/${encodeURIComponent(userId)}${dateKey ? `?dateKey=${encodeURIComponent(dateKey)}` : ''}`),
  saveDailyStylistQuiz: (userId, body) => request(`/api/stylist-daily-quiz/${encodeURIComponent(userId)}`, { method: 'POST', body: JSON.stringify(body) }),
  getAiStylistSuggestions: (body) => request('/api/ai-stylist/suggest', { method: 'POST', body: JSON.stringify(body) }),
  getTryOnHistory: (userId) => request(`/api/tryon-history/${encodeURIComponent(userId)}`),
  getOutfitCollections: (userId) => request(`/api/outfit-collections/${encodeURIComponent(userId)}`),
  saveOutfitCollection: (userId, body) => request(`/api/outfit-collections/${encodeURIComponent(userId)}`, { method: 'POST', body: JSON.stringify(body) }),
  deleteOutfitCollection: (userId, id) => request(`/api/outfit-collections/${encodeURIComponent(userId)}/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  getSizeAdvice: (productId, userId = 'guest') => request(`/api/products/${encodeURIComponent(productId)}/size-advice?userId=${encodeURIComponent(userId)}`),
  getGames: () => request('/api/games'),
};

export async function uploadChatFile(file, userId = 'guest') {
  const form = new FormData();
  form.append('userId', userId);
  form.append('file', file);
  const data = await request('/api/chat/upload', { method: 'POST', body: form });
  if (data.url && data.url.startsWith('/')) data.url = `${API_URL}${data.url}`;
  return data;
}

export async function analyzeOutfitMedia(file, userId = 'guest', productId = '') {
  const form = new FormData();
  form.append('userId', userId);
  if (productId) form.append('productId', productId);
  form.append('mediaKind', file.type?.startsWith('video/') ? 'video' : 'image');
  form.append('file', file);
  const data = await request('/api/vision/style-from-media', { method: 'POST', body: form });
  if (data.imageUrl && data.imageUrl.startsWith('/')) data.imageUrl = `${API_URL}${data.imageUrl}`;
  if (data.fileUrl && data.fileUrl.startsWith('/')) data.fileUrl = `${API_URL}${data.fileUrl}`;
  return data;
}

export async function generateTryOnImage(file, payload = {}) {
  const form = new FormData();
  Object.entries(payload).forEach(([key, value]) => form.append(key, typeof value === 'string' ? value : JSON.stringify(value)));
  form.append('file', file);
  return request('/api/try-on/generate', { method: 'POST', body: form });
}
