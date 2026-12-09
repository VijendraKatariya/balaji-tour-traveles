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

export function setConfiguredApiUrl(url) {
  if (typeof window === 'undefined') return;
  const clean = (url || '').trim().replace(/\/+$/, '');
  if (clean) {
    localStorage.setItem(STORAGE_KEY, clean);
  } else {
    localStorage.removeItem(STORAGE_KEY);
  }
}

export function resolveImageUrl(src) {
  if (!src) return '/images/fleet-swift.jpg';
  if (src.startsWith('http://') || src.startsWith('https://') || src.startsWith('data:')) {
    return src;
  }
  const configured = getConfiguredApiUrl();
  if (!configured) return src;
  const origin = configured.replace(/\/api\/?$/, '').replace(/\/+$/, '');
  return `${origin}${src.startsWith('/') ? '' : '/'}${src}`;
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
    throw new Error(
      `Backend server (${base}) se connect nahi ho pa raha. Check karein ki backend live hai ya Render URL sahi hai.`
    );
  }

  const contentType = (res.headers.get('content-type') || '').toLowerCase();
  if (!contentType.includes('application/json')) {
    throw new Error(
      `API endpoint (${url}) ne JSON ke bajay HTML bheja. Netlify par apna Render Backend URL (VITE_API_URL) set karein ya upar Backend URL paste karein.`
    );
  }

  const data = await res.json().catch(() => {
    throw new Error('Backend server se invalid JSON response mila.');
  });

  if (!res.ok) {
    throw new Error(data?.error || `Server error (${res.status})`);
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

  // Vehicles & Drivers
  getVehicles: (type = 'all') => request(`/vehicles${type !== 'all' ? `?type=${type}` : ''}`),
  createVehicle: (payload) => request('/vehicles', { method: 'POST', body: JSON.stringify(payload) }),
  updateVehicle: (id, payload) => request(`/vehicles/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  updateVehicleAvailability: (id, payload) =>
    request(`/vehicles/${id}/availability`, { method: 'PATCH', body: JSON.stringify(payload) }),
  deleteVehicle: (id) => request(`/vehicles/${id}`, { method: 'DELETE' }),
  estimateFare: (payload) => request('/fare-estimate', { method: 'POST', body: JSON.stringify(payload) }),
  uploadImage: (payload) => request('/upload-image', { method: 'POST', body: JSON.stringify(payload) }),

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