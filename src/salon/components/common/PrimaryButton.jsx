import React from 'react';

export default function PrimaryButton({ children, ...props }) {
  return (
    <button
      {...props}
      className={`button-primary ${props.className || ''}`}
    >
      {children}
    </button>
  );
}
