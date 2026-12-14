import React from 'react';

export default function ContentProgress({ label, value, total, suffix }) {
  if (!total) return null;
  return (
    <span className="content-progress" role="status" aria-atomic="true">
      <span>{label} {value}/{total} {suffix}</span>
      <progress aria-hidden="true" value={value} max={total} />
    </span>
  );
}
