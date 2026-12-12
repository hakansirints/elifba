import React from 'react';

export const TOPIC_WATERMARKS = {
  14: 'ا ب ت',
  18: 'ـَ ـِ ـُ',
  24: 'ا ى و',
  28: 'ـْ',
  30: 'ـّ',
  32: 'ـً ـٍ ـٌ',
  34: 'ة',
  35: 'ـٰ ـٖ',
  36: 'مُوسٰى',
  37: 'ء',
  38: 'ـهٗ',
  40: 'ـٓ',
  41: 'اَللّٰهُ',
  42: 'الٓمٓ',
  43: 'اَلْ',
};

export function TopicVectorIcon({ page, sectionId = 1, size = 18 }) {
  const props = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true,
  };

  if (page === 14) {
    return (
      <svg {...props}>
        <rect x="3" y="4" width="18" height="16" rx="3" />
        <path d="M8 9h8M8 13h5M15 15l2 2" />
      </svg>
    );
  }
  if (page === 18) {
    return (
      <svg {...props}>
        <path d="M7 6l5-2M7 18l5 2M15 9a3 3 0 1 1 0 6h-3" />
      </svg>
    );
  }
  if (page === 24 || page === 36 || page === 40) {
    return (
      <svg {...props}>
        <path d="M3 12c3-4 6 4 9 0s6 4 9 0" />
        <path d="M5 17h14" />
      </svg>
    );
  }
  if (page === 28) {
    return (
      <svg {...props}>
        <circle cx="12" cy="9" r="3.5" />
        <path d="M5 18h14" />
      </svg>
    );
  }
  if (page === 30) {
    return (
      <svg {...props}>
        <path d="M6 10c0 3 2 4 3 4s3-1 3-4c0 3 2 4 3 4s3-1 3-4" />
        <path d="M5 18h14" />
      </svg>
    );
  }
  if (page === 32) {
    return (
      <svg {...props}>
        <path d="M7 7l10-3M7 11l10-3M6 18h12" />
      </svg>
    );
  }
  if (page === 34) {
    return (
      <svg {...props}>
        <circle cx="12" cy="14" r="5" />
        <circle cx="9.5" cy="5.5" r="1.2" fill="currentColor" stroke="none" />
        <circle cx="14.5" cy="5.5" r="1.2" fill="currentColor" stroke="none" />
      </svg>
    );
  }
  if (page === 35) {
    return (
      <svg {...props}>
        <path d="M12 4v6M12 14v6M5 12h14" />
      </svg>
    );
  }
  if (page === 37) {
    return (
      <svg {...props}>
        <path d="M14 7c-3 0-5 1.8-5 4s2 3.5 5 3.5H7" />
        <path d="M7 18h10" />
      </svg>
    );
  }
  if (page === 38) {
    return (
      <svg {...props}>
        <path d="M4 12h11" />
        <path d="M12 8l4 4-4 4" />
        <circle cx="19" cy="12" r="2" />
      </svg>
    );
  }
  if (page === 41) {
    return (
      <svg {...props}>
        <polygon points="12 2 14.8 8.5 22 9.3 16.5 14 18.2 21 12 17.3 5.8 21 7.5 14 2 9.3 9.2 8.5" />
      </svg>
    );
  }
  if (page === 42) {
    return (
      <svg {...props}>
        <rect x="4" y="5" width="6" height="6" rx="1.5" />
        <rect x="14" y="5" width="6" height="6" rx="1.5" />
        <rect x="9" y="13" width="6" height="6" rx="1.5" />
      </svg>
    );
  }
  if (page === 43) {
    return (
      <svg {...props}>
        <circle cx="8" cy="12" r="3" />
        <path d="M8 5v2M8 17v2M3 12h2M17 7a5 5 0 1 0 0 10 3.8 3.8 0 0 1 0-10z" />
      </svg>
    );
  }

  // Fallback section icons (Sections 2, 3, 4)
  if (sectionId === 2) {
    return (
      <svg {...props}>
        <path d="M12 3c-4 3-7 6-7 10v7h14v-7c0-4-3-7-7-10z" />
        <path d="M10 20v-4a2 2 0 0 1 4 0v4" />
      </svg>
    );
  }
  if (sectionId === 3) {
    return (
      <svg {...props}>
        <path d="M16.5 4.5A7.5 7.5 0 1 0 19.5 16 6 6 0 0 1 16.5 4.5z" />
        <circle cx="17" cy="7" r="1.2" fill="currentColor" stroke="none" />
      </svg>
    );
  }
  if (sectionId === 4) {
    return (
      <svg {...props}>
        <circle cx="12" cy="12" r="9" />
        <polygon points="15.5 8.5 13.5 13.5 8.5 15.5 10.5 10.5" />
      </svg>
    );
  }

  return (
    <svg {...props}>
      <path d="M2 5.5A2.5 2.5 0 0 1 4.5 3H10a2 2 0 0 1 2 2v14a1.5 1.5 0 0 0-1.5-1.5H4.5A2.5 2.5 0 0 0 2 20V5.5z" />
      <path d="M22 5.5A2.5 2.5 0 0 0 19.5 3H14a2 2 0 0 0-2 2v14a1.5 1.5 0 0 1 1.5-1.5h6A2.5 2.5 0 0 1 22 20V5.5z" />
    </svg>
  );
}
