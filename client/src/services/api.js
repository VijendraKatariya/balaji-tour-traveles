const STORAGE_KEY = 'balaji_api_url';
const DEFAULT_PROD_API_URL = 'https://balaji-tour-traveles-1.onrender.com';

function normalizeBaseUrl(raw) {
  const clean = (raw || '').trim();
  if (!clean) return '/api';
  if (clean.endsWith('/api')) return clean;
  return `${clean.replace(/\/+$/, '')}/api`;
}

export function getConfiguredApiUrl() {
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    const qp = params.get('api');
    if (qp && qp.trim()) {
      localStorage.setItem(STORAGE_KEY, qp.trim());
    }
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && saved.trim()) return saved.trim();
  }
  if (import.meta.env.VITE_API_URL?.trim()) {
    return import.meta.env.VITE_API_URL.trim();
  }
  if (
    typeof window !== 'undefined' &&
    window.location.hostname !== 'localhost' &&
    window.location.hostname !== '127.0.0.1'
  ) {
    return DEFAULT_PROD_API_URL;
  }
  return '';
}

export function resolveImageUrl(src) {
  if (!src) return '';
  if (/^(https?:)?\/\//i.test(src) || src.startsWith('data:') || src.startsWith('blob:')) {
    return src;
  }
  const base = getConfiguredApiUrl();
  if (base && (src.startsWith('/images/upload-') || src.startsWith('/api/uploads/'))) {
    const origin = base.replace(/\/api\/?$/, '').replace(/\/+$/, '');
    return `${origin}${src}`;
  }
  return src;
}

async function request(endpoint, options = {}) {
  const base = normalizeBaseUrl(getConfiguredApiUrl());
  const url = `${base}${endpoint}`;

  let res;
  try {
    res = await fetch(url, {
      headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
      ...options,
    });
  } catch (err) {
    throw new Error('Backend server se connect nahi ho pa raha hai.');
  }

  const contentType = (res.headers.get('content-type') || '').toLowerCase();
  if (!contentType.includes('application/json')) {
    throw new Error('Backend API URL set nahi hai (HTML mila).');
  }

  const data = await res.json().catch(() => {
    throw new Error('Invalid JSON response from server');
  });

  if (!res.ok) {
    throw new Error(data?.error || 'Something went wrong');
  }
  return data;
}

export const api = {
  // Stats
  getStats: () => request('/stats'),

  // Packages
  getPackages: (params = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '' && v !== 'all') query.set(k, v);
    });
    const qs = query.toString();
    return request(`/packages${qs ? `?${qs}` : ''}`);
  },
  createPackage: (payload) => request('/packages', { method: 'POST', body: JSON.stringify(payload) }),
  updatePackage: (id, payload) => request(`/packages/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deletePackage: (id) => request(`/packages/${id}`, { method: 'DELETE' }),

  // Vehicles
  getVehicles: (type = 'all') => request(`/vehicles${type !== 'all' ? `?type=${type}` : ''}`),
  createVehicle: (payload) => request('/vehicles', { method: 'POST', body: JSON.stringify(payload) }),
  updateVehicle: (id, payload) => request(`/vehicles/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  updateVehicleAvailability: (id, payload) =>
    request(`/vehicles/${id}/availability`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteVehicle: (id) => request(`/vehicles/${id}`, { method: 'DELETE' }),
  estimateFare: (payload) => request('/fare-estimate', { method: 'POST', body: JSON.stringify(payload) }),
  uploadImage: (payload) => request('/upload-image', { method: 'POST', body: JSON.stringify(payload) }),

  // Places & All-India Route Calculation
  searchPlaces: (q) => request(`/places/autocomplete?q=${encodeURIComponent(q || '')}`),
  calculateRoute: (payload) => request('/route-calculate', { method: 'POST', body: JSON.stringify(payload) }),

  // Bookings
  getBookings: () => request('/bookings'),
  createBooking: (payload) => request('/bookings', { method: 'POST', body: JSON.stringify(payload) }),
  updateBookingStatus: (id, status) =>
    request(`/bookings/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  deleteBooking: (id) => request(`/bookings/${id}`, { method: 'DELETE' }),

  // Reviews
  getReviews: () => request('/reviews'),
  createReview: (payload) => request('/reviews', { method: 'POST', body: JSON.stringify(payload) }),
  deleteReview: (id) => request(`/reviews/${id}`, { method: 'DELETE' }),

  // Inquiries
  getInquiries: () => request('/inquiries'),
  createInquiry: (payload) => request('/inquiries', { method: 'POST', body: JSON.stringify(payload) }),
  updateInquiryStatus: (id, status) =>
    request(`/inquiries/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  deleteInquiry: (id) => request(`/inquiries/${id}`, { method: 'DELETE' }),
};
