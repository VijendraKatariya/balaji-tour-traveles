const rawApiUrl = import.meta.env.VITE_API_URL?.trim();
const API_BASE = rawApiUrl
  ? rawApiUrl.endsWith('/api')
    ? rawApiUrl
    : `${rawApiUrl.replace(/\/$/, '')}/api`
  : '/api';

async function request(endpoint, options = {}) {
  const res = await fetch(`${API_BASE}${endpoint}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'Something went wrong');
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