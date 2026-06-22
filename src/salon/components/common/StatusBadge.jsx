import React from 'react';

export default function StatusBadge({ status }) {
  const normalized = String(status).toUpperCase();
  return (
    <span className={`status-badge status-${normalized.toLowerCase()}`}>
      {status}
    </span>
  );
}
