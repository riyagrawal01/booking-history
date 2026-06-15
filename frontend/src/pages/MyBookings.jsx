// src/pages/MyBookings.jsx

import React, { useState, useEffect, useCallback } from 'react';
import { fetchBookings, fetchBookingStats, fetchFarmerById } from '../api/bookingApi';
import StatsCards  from '../components/StatsCards';
import FilterBar   from '../components/FilterBar';
import BookingTable from '../components/BookingTable';
import Pagination  from '../components/Pagination';

// For this demo we hardcode farmerId=1 (Raghav). 
// In a real app this would come from auth context / session.
const FARMER_ID = 1;

const MyBookings = () => {
  const [farmer,     setFarmer]     = useState(null);
  const [stats,      setStats]      = useState(null);
  const [bookings,   setBookings]   = useState([]);
  const [pagination, setPagination] = useState(null);

  const [status,  setStatus]  = useState('all');
  const [sort,    setSort]    = useState('latest');
  const [page,    setPage]    = useState(1);

  const [loadingStats,    setLoadingStats]    = useState(true);
  const [loadingBookings, setLoadingBookings] = useState(true);
  const [error,           setError]           = useState(null);

  // ── Load farmer info ──────────────────────────────────────
  useEffect(() => {
    fetchFarmerById(FARMER_ID)
      .then(res => setFarmer(res.data))
      .catch(() => {/* non-critical */});
  }, []);

  // ── Load stats ────────────────────────────────────────────
  useEffect(() => {
    setLoadingStats(true);
    fetchBookingStats(FARMER_ID)
      .then(res => { setStats(res.data); setLoadingStats(false); })
      .catch(() => { setLoadingStats(false); });
  }, []);

  // ── Load bookings (re-runs on filter/sort/page change) ────
  const loadBookings = useCallback(async () => {
    setLoadingBookings(true);
    setError(null);
    try {
      const res = await fetchBookings({ farmerId: FARMER_ID, status, sort, page, limit: 8 });
      setBookings(res.data.bookings);
      setPagination(res.data.pagination);
    } catch (err) {
      setError(err.message || 'Failed to load bookings');
      setBookings([]);
    } finally {
      setLoadingBookings(false);
    }
  }, [status, sort, page]);

  useEffect(() => { loadBookings(); }, [loadBookings]);

  // Reset to page 1 when filters change
  const handleStatusChange = (val) => { setStatus(val); setPage(1); };
  const handleSortChange   = (val) => { setSort(val);   setPage(1); };

  return (
    <div className="page">
      {/* ── Header ───────────────────────────────── */}
      <header className="page-header">
        <div className="header-left">
          <div className="logo">🌾 FrostFarm</div>
          <div className="header-divider" />
          <div>
            <h1 className="page-title">My Bookings</h1>
            {farmer && <p className="page-subtitle">Welcome back, {farmer.name} 👋</p>}
          </div>
        </div>
        <div className="header-right">
          {farmer && (
            <div className="farmer-badge">
              <div className="farmer-avatar">{farmer.name[0]}</div>
              <div>
                <div className="farmer-name">{farmer.name}</div>
                <div className="farmer-email">{farmer.email}</div>
              </div>
            </div>
          )}
        </div>
      </header>

      <main className="page-main">
        {/* ── Stats ────────────────────────────────── */}
        <section className="section">
          <h2 className="section-title">Overview</h2>
          <StatsCards stats={stats} loading={loadingStats} />
        </section>

        {/* ── Bookings table ────────────────────────── */}
        <section className="section">
          <FilterBar
            status={status}
            sort={sort}
            onStatusChange={handleStatusChange}
            onSortChange={handleSortChange}
            totalResults={pagination?.total}
          />

          {error && (
            <div className="error-banner">
              ⚠️ {error}
              <button className="retry-btn" onClick={loadBookings}>Retry</button>
            </div>
          )}

          <BookingTable bookings={bookings} loading={loadingBookings} />

          <Pagination pagination={pagination} onPageChange={setPage} />
        </section>
      </main>
    </div>
  );
};

export default MyBookings;
