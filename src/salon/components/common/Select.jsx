import React from 'react';

export default function Select(props) {
  return (
    <select
      {...props}
      className={`select-field ${props.className || ''}`}
    />
  );
}
