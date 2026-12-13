const API_BASE = import.meta.env.VITE_API_URL || '';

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

export function fetchMedicines(search = '') {
  const query = search.trim() ? `?search=${encodeURIComponent(search.trim())}` : '';
  return request(`/api/medicines${query}`);
}

export function fetchProducts(search = '') {
  const query = search.trim() ? `?search=${encodeURIComponent(search.trim())}` : '';
  return request(`/api/products${query}`);
}

export function fetchMilkProducts(search = '') {
  const query = search.trim() ? `?search=${encodeURIComponent(search.trim())}` : '';
  return request(`/api/milk-products${query}`);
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
