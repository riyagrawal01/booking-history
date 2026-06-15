// src/components/BookingTable.jsx

import React from 'react';

const STATUS_STYLES = {
  active:    { bg: '#D1FAE5', color: '#065F46', label: 'Active'    },
  completed: { bg: '#E0E7FF', color: '#3730A3', label: 'Completed' },
  cancelled: { bg: '#FEE2E2', color: '#991B1B', label: 'Cancelled' },
};

const formatDate = (dateStr) => {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
  });
};

const formatAmount = (amount) => {
  if (!amount) return '—';
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);
};

const BookingTable = ({ bookings, loading }) => {
  if (loading) {
    return (
      <div className="table-wrapper">
        <table className="booking-table">
          <thead>
            <tr>
              <th>Booking ID</th><th>Cold Storage</th><th>Booking Date</th>
              <th>Slot No.</th><th>Duration</th><th>Amount</th><th>Status</th>
            </tr>
          </thead>
          <tbody>
            {[1,2,3,4,5].map(i => (
              <tr key={i}>
                {[1,2,3,4,5,6,7].map(j => (
                  <td key={j}><div className="skeleton-line" /></td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (!bookings || bookings.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-icon">📭</div>
        <h3>No bookings found</h3>
        <p>Try changing the filter or check back later.</p>
      </div>
    );
  }

  return (
    <div className="table-wrapper">
      <table className="booking-table">
        <thead>
          <tr>
            <th>Booking ID</th>
            <th>Cold Storage</th>
            <th>Booking Date</th>
            <th>Slot No.</th>
            <th>Duration</th>
            <th>Amount</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {bookings.map((b, idx) => {
            const statusStyle = STATUS_STYLES[b.status] || STATUS_STYLES.active;
            return (
              <tr key={b.booking_id} className={idx % 2 === 0 ? 'row-even' : 'row-odd'}>
                <td>
                  <span className="booking-id">{b.booking_id}</span>
                </td>
                <td>
                  <div className="storage-name">{b.cold_storage_name}</div>
                  {b.cold_storage_location && (
                    <div className="storage-location">📍 {b.cold_storage_location}</div>
                  )}
                </td>
                <td>{formatDate(b.booking_date)}</td>
                <td>
                  <span className="slot-badge">#{b.slot_number}</span>
                </td>
                <td>
                  <div className="date-range">
                    <span>{formatDate(b.start_date)}</span>
                    <span className="date-arrow">→</span>
                    <span>{formatDate(b.end_date)}</span>
                  </div>
                </td>
                <td className="amount">{formatAmount(b.total_amount)}</td>
                <td>
                  <span
                    className="status-badge"
                    style={{ background: statusStyle.bg, color: statusStyle.color }}
                  >
                    {statusStyle.label}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default BookingTable;
