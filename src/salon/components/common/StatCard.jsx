import React from 'react';

const TONE_STYLES = {
  teal: 'tone-teal',
  amber: 'tone-amber',
  rose: 'tone-rose',
  stone: 'tone-stone',
};

export default function StatCard({ label, value, icon: Icon, tone }) {
  return (
    <div className="stat-card">
      <div className={`stat-card-icon ${TONE_STYLES[tone || 'teal']}`}>
        <Icon size={18} />
      </div>
      <div className="stat-card-content">
        <p className="stat-card-label">{label}</p>
        <p className="stat-card-value">{value}</p>
      </div>
    </div>
  );
}
