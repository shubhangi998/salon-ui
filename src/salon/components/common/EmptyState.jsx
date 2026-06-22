import React from 'react';
import { Plus } from 'lucide-react';

export default function EmptyState({ icon: Icon, title, body, actionLabel, onAction }) {
  return (
    <div className="empty-state">
      <div className="empty-state-icon">
        <Icon size={24} />
      </div>
      <p className="empty-state-title">{title}</p>
      <p className="empty-state-text">{body}</p>
      {actionLabel && (
        <button onClick={onAction} className="button-primary">
          <Plus size={16} /> {actionLabel}
        </button>
      )}
    </div>
  );
}
