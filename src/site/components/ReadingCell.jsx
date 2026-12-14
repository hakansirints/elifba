import React from 'react';
import { Check } from 'lucide-react';

export default function ReadingCell({ className, column, done, speaking, children, ...props }) {
  const classes = ['reading-cell', className, done && 'is-done', speaking && 'is-speaking'];
  return (
    <button
      type="button"
      className={classes.filter(Boolean).join(' ')}
      aria-current={speaking || undefined}
      {...props}
    >
      {column && <span className="sm-col-tag" aria-hidden="true">{column}</span>}
      {done && (
        <span className="sm-check-tag" aria-hidden="true">
          <Check size={14} />
        </span>
      )}
      {children}
    </button>
  );
}
