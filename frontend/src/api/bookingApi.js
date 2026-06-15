// src/api/bookingApi.js

const BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// ── Generic fetch wrapper ─────────────────────────────────────
const apiFetch = async (endpoint, options = {}) => {
  const response = await fetch(`${BASE_URL}${endpoint}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || `HTTP error ${response.status}`);
  }
  return data;
};

// ── Farmer APIs ───────────────────────────────────────────────
export const fetchFarmers = () =>
  apiFetch('/farmers');

export const fetchFarmerById = (id) =>
  apiFetch(`/farmers/${id}`);

// ── Booking APIs ──────────────────────────────────────────────
export const fetchBookings = ({ farmerId, status = 'all', sort = 'latest', page = 1, limit = 10 }) => {
  const params = new URLSearchParams({
    farmer_id: farmerId,
    sort,
    page,
    limit,
    ...(status !== 'all' ? { status } : {}),
  });
  return apiFetch(`/bookings?${params.toString()}`);
};

export const fetchBookingById = (bookingId) =>
  apiFetch(`/bookings/${bookingId}`);

export const fetchBookingStats = (farmerId) =>
  apiFetch(`/bookings/stats/${farmerId}`);
