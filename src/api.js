// All communication with the NestJS backend goes through this file.
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';
const TOKEN_KEY = 'kcartz_token';

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (token) => localStorage.setItem(TOKEN_KEY, token);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

// Sends a request, adds the JWT when logged in, and turns API errors into readable messages.
export async function request(method, path, body) {
  const headers = { 'Content-Type': 'application/json' };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  let response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new Error(
      'Cannot reach the K-cartz API. Is the backend running (npm run start:dev)?',
    );
  }

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const message = Array.isArray(data?.message)
      ? data.message.join(', ')
      : data?.message || `Request failed (${response.status})`;
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }
  return data;
}

export const api = {
  // Auth
  register: (body) => request('POST', '/auth/register', body),
  login: (body) => request('POST', '/auth/login', body),
  profile: () => request('GET', '/auth/profile'),
  changePassword: (body) => request('PATCH', '/auth/change-password', body),

  // Categories
  categories: () => request('GET', '/categories'),
  createCategory: (body) => request('POST', '/categories', body),
  updateCategory: (id, body) => request('PATCH', `/categories/${id}`, body),
  deleteCategory: (id) => request('DELETE', `/categories/${id}`),

  // Products
  products: ({ categoryId, search } = {}) => {
    const params = new URLSearchParams();
    if (categoryId) params.set('categoryId', categoryId);
    if (search) params.set('search', search);
    const query = params.toString();
    return request('GET', `/products${query ? `?${query}` : ''}`);
  },
  product: (id) => request('GET', `/products/${id}`),
  createProduct: (body) => request('POST', '/products', body),
  updateProduct: (id, body) => request('PATCH', `/products/${id}`, body),
  updateStock: (id, stock) => request('PATCH', `/products/${id}/stock`, { stock }),
  deleteProduct: (id) => request('DELETE', `/products/${id}`),

  // Orders
  placeOrder: (body) => request('POST', '/orders', body),
  myOrders: () => request('GET', '/orders/my'),
  allOrders: (status) => request('GET', `/orders${status ? `?status=${status}` : ''}`),
  cancelOrder: (id) => request('PATCH', `/orders/${id}/cancel`),
  updateOrderStatus: (id, status) => request('PATCH', `/orders/${id}/status`, { status }),
  deleteOrder: (id) => request('DELETE', `/orders/${id}`),
};

export const peso = (amount) =>
  `₱${Number(amount).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
