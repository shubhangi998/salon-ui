import React from 'react';

export default function SecondaryButton({ children, ...props }) {
  return (
    <button
      {...props}
      className={`button-secondary ${props.className || ''}`}
    >
      {children}
    </button>
  );
}
