const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const error = new Error(data.message || 'Request failed');
    error.status = res.status;
    error.data = data;
    throw error;
  }
  return data;
}

function buildSearchQuery(search = '') {
  const trimmed = search.trim();
  return trimmed ? `?search=${encodeURIComponent(trimmed)}` : '';
}

export function fetchMedicines(search = '') {
  return request(`/api/medicines${buildSearchQuery(search)}`);
}

export function fetchProducts(search = '') {
  return request(`/api/products${buildSearchQuery(search)}`);
}

export function fetchMilkProducts(search = '') {
  return request(`/api/milk-products${buildSearchQuery(search)}`);
}

export function fetchCart() {
  return request('/api/cart');
}

export function addCartItem({ itemId, category, quantity = 1 }) {
  return request('/api/cart', {
    method: 'POST',
    body: JSON.stringify({ itemId, category, quantity }),
  });
}

export function updateCartItemQty(itemId, { quantity, category }) {
  return request(`/api/cart/${itemId}`, {
    method: 'PUT',
    body: JSON.stringify({ quantity, category }),
  });
}

export function removeCartItemById(itemId, category) {
  const query = category ? `?category=${encodeURIComponent(category)}` : '';
  return request(`/api/cart/${itemId}${query}`, {
    method: 'DELETE',
  });
}

export function fetchOrders() {
  return request('/api/orders');
}

export function createOrder(clientRequestId) {
  return request('/api/orders', {
    method: 'POST',
    body: JSON.stringify({ clientRequestId }),
  });
}
