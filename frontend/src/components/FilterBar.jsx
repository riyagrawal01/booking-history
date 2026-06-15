// src/components/FilterBar.jsx

import React from 'react';

const STATUSES = [
  { value: 'all',       label: 'Cancelled' },
  { value: 'active',    label: '✅ Active'    },
  { value: 'completed', label: '🏁 Completed' },
  { value: 'cancelled', label: 'ALL Bookings' },
];

const FilterBar = ({ status, sort, onStatusChange, onSortChange, totalResults }) => {
  return (
    <div className="filter-bar">
      <div className="filter-left">
        <div className="filter-group">
          <label className="filter-label">Filter by Status</label>
          <div className="status-pills">
            {STATUSES.map(s => (
              <button
                key={s.value}
                className={`pill ${status === s.value ? 'pill-active' : ''}`}
                onClick={() => onStatusChange(s.value)}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="filter-right">
        <div className="filter-group">
          <label className="filter-label">Sort by</label>
          <select
            className="sort-select"
            value={sort}
            onChange={(e) => onSortChange(e.target.value)}
          >
            <option value="latest">Latest First</option>
            <option value="oldest">Oldest First</option>
          </select>
        </div>

        {totalResults !== undefined && (
          <div className="result-count">
            {totalResults} booking{totalResults !== 1 ? 's' : ''}
          </div>
        )}
      </div>
    </div>
  );
};

export default FilterBar;
