import React from 'react';

export default function TextInput(props) {
  return (
    <input
      {...props}
      className={`input-text ${props.className || ''}`}
    />
  );
}
