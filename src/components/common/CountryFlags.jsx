import React, { useId } from 'react';

export function FlagTR({ size = 24, circle = false, className = 'reader-flag-icon' }) {
  const clipId = useId();
  if (circle) {
    return (
      <svg width={size} height={size} viewBox="0 0 32 32" className={className} aria-hidden="true">
        <defs>
          <clipPath id={clipId}>
            <circle cx="16" cy="16" r="15" />
          </clipPath>
        </defs>
        <g clipPath={`url(#${clipId})`}>
          <rect width="32" height="32" fill="#E30A17" />
          <circle cx="13.2" cy="16" r="6.4" fill="#FFFFFF" />
          <circle cx="14.9" cy="16" r="5.1" fill="#E30A17" />
          <polygon
            fill="#FFFFFF"
            points="21.4,13.1 22.3,15.2 24.5,15.3 22.8,16.8 23.3,19 21.4,17.7 19.5,19 20,16.8 18.3,15.3 20.5,15.2"
          />
        </g>
        <circle cx="16" cy="16" r="14.75" fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth="1" />
      </svg>
    );
  }
  return (
    <svg width={size} height={Math.round(size * 0.68)} viewBox="0 0 1200 800" className={className} aria-hidden="true">
      <rect width="1200" height="800" fill="#E30A17" rx="80" />
      <circle cx="425" cy="400" r="200" fill="#ffffff" />
      <circle cx="475" cy="400" r="160" fill="#E30A17" />
      <polygon fill="#ffffff" points="583.3,400 706.7,440.1 630.5,335.2 630.5,464.8 706.7,359.9" />
    </svg>
  );
}

export function FlagDE({ size = 24, circle = false, className = 'reader-flag-icon' }) {
  const clipId = useId();
  if (circle) {
    return (
      <svg width={size} height={size} viewBox="0 0 32 32" className={className} aria-hidden="true">
        <defs>
          <clipPath id={clipId}>
            <circle cx="16" cy="16" r="15" />
          </clipPath>
        </defs>
        <g clipPath={`url(#${clipId})`}>
          <rect x="0" y="0" width="32" height="10.7" fill="#18181B" />
          <rect x="0" y="10.7" width="32" height="10.7" fill="#DD0000" />
          <rect x="0" y="21.4" width="32" height="10.6" fill="#FFCE00" />
        </g>
        <circle cx="16" cy="16" r="14.75" fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth="1" />
      </svg>
    );
  }
  return (
    <svg width={size} height={Math.round(size * 0.68)} viewBox="0 0 5 3" className={className} aria-hidden="true">
      <defs>
        <clipPath id={clipId}>
          <rect width="5" height="3" rx="0.35" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clipId})`}>
        <rect width="5" height="1" y="0" fill="#18181B" />
        <rect width="5" height="1" y="1" fill="#DD0000" />
        <rect width="5" height="1" y="2" fill="#FFCE00" />
      </g>
    </svg>
  );
}
