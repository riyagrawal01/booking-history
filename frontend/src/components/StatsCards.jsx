// src/components/StatsCards.jsx

import React from 'react';

const StatsCards = ({ stats, loading }) => {
  if (loading) {
    return (
      <div className="stats-grid">
        {[1, 2, 3, 4].map(i => (
          <div key={i} className="stat-card skeleton" />
        ))}
      </div>
    );
  }

  if (!stats) return null;

  const cards = [
    { label: 'Total Bookings', value: stats.total,     color: '#3B82F6', icon: '📋' },
    { label: 'Active',         value: stats.active,    color: '#10B981', icon: '✅' },
    { label: 'Completed',      value: stats.completed, color: '#6366F1', icon: '🏁' },
    { label: 'Cancelled',      value: stats.cancelled, color: '#EF4444', icon: '❌' },
  ];

  return (
    <div className="stats-grid">
      {cards.map(card => (
        <div key={card.label} className="stat-card" style={{ borderTop: `3px solid ${card.color}` }}>
          <div className="stat-icon">{card.icon}</div>
          <div className="stat-value" style={{ color: card.color }}>{card.value}</div>
          <div className="stat-label">{card.label}</div>
        </div>
      ))}
    </div>
  );
};

export default StatsCards;
