// src/components/Pagination.jsx

import React from 'react';

const Pagination = ({ pagination, onPageChange }) => {
  if (!pagination || pagination.total_pages <= 1) return null;

  const { page, total_pages, has_prev, has_next, total } = pagination;

  const pages = [];
  const start = Math.max(1, page - 2);
  const end   = Math.min(total_pages, page + 2);

  for (let i = start; i <= end; i++) pages.push(i);

  return (
    <div className="pagination">
      <div className="pagination-info">
        Page {page} of {total_pages} &nbsp;·&nbsp; {total} results
      </div>
      <div className="pagination-controls">
        <button
          className="page-btn"
          onClick={() => onPageChange(page - 1)}
          disabled={!has_prev}
        >
          ‹ Prev
        </button>

        {start > 1 && (
          <>
            <button className="page-btn" onClick={() => onPageChange(1)}>1</button>
            {start > 2 && <span className="page-ellipsis">…</span>}
          </>
        )}

        {pages.map(p => (
          <button
            key={p}
            className={`page-btn ${p === page ? 'page-btn-active' : ''}`}
            onClick={() => onPageChange(p)}
          >
            {p}
          </button>
        ))}

        {end < total_pages && (
          <>
            {end < total_pages - 1 && <span className="page-ellipsis">…</span>}
            <button className="page-btn" onClick={() => onPageChange(total_pages)}>
              {total_pages}
            </button>
          </>
        )}

        <button
          className="page-btn"
          onClick={() => onPageChange(page + 1)}
          disabled={!has_next}
        >
          Next ›
        </button>
      </div>
    </div>
  );
};

export default Pagination;
