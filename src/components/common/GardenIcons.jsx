import React from 'react';

export function SectionIcon({ id, className = '' }) {
  const props = {
    viewBox: '0 0 48 48',
    fill: 'none',
    'aria-hidden': 'true',
    className: `garden-custom-svg ${className}`,
  };

  switch (id) {
    case 1:
      return (
        <svg {...props}>
          <rect x="2" y="2" width="44" height="44" rx="14" fill="#DCFCE7" />
          <path d="M11 20C15 18 20 19 24 22C28 19 33 18 37 20V35C33 33 28 34 24 37C20 34 15 33 11 35V20Z" fill="#FFFFFF" stroke="#16805C" strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M24 22V36" stroke="#16805C" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M15 25H20M15 29H19M28 25H33M29 29H33" stroke="#52B788" strokeWidth="2" strokeLinecap="round" />
          <path d="M24 9L25.6 13L29.6 14.4L25.6 15.8L24 19.8L22.4 15.8L18.4 14.4L22.4 13L24 9Z" fill="#F5A623" />
        </svg>
      );
    case 2:
      return (
        <svg {...props}>
          <rect x="2" y="2" width="44" height="44" rx="14" fill="#FEF3C7" />
          <path d="M24 12C17.5 16.5 14 21 14 26H34C34 21 30.5 16.5 24 12Z" fill="#F5A623" stroke="#B4690E" strokeWidth="2.2" strokeLinejoin="round" />
          <rect x="13" y="26" width="22" height="10" rx="2.5" fill="#FFFFFF" stroke="#B4690E" strokeWidth="2.2" />
          <path d="M21 36V31C21 29.3 22.3 28 24 28C25.7 28 27 29.3 27 31V36" fill="#FEF3C7" stroke="#B4690E" strokeWidth="2" />
          <path d="M24 8V11.5" stroke="#B4690E" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="11" cy="18" r="2.2" fill="#F5A623" />
          <circle cx="37" cy="18" r="2.2" fill="#F5A623" />
        </svg>
      );
    case 3:
      return (
        <svg {...props}>
          <rect x="2" y="2" width="44" height="44" rx="14" fill="#E0F2FE" />
          <rect x="13" y="11" width="22" height="26" rx="5" fill="#FFFFFF" stroke="#0284C7" strokeWidth="2.3" />
          <path d="M18 18H30M18 23H30M18 28H25" stroke="#0284C7" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="32" cy="31" r="6" fill="#F5A623" stroke="#FFFFFF" strokeWidth="2" />
          <path d="M32 28.5L32.8 30.2L34.6 30.4L33.2 31.6L33.6 33.4L32 32.5L30.4 33.4L30.8 31.6L29.4 30.4L31.2 30.2L32 28.5Z" fill="#FFFFFF" />
        </svg>
      );
    default:
      return (
        <svg {...props}>
          <rect x="2" y="2" width="44" height="44" rx="14" fill="#F3E8FF" />
          <rect x="14" y="15" width="20" height="21" rx="3.5" fill="#3B1D5E" stroke="#7E22CE" strokeWidth="2" />
          <rect x="14" y="19" width="20" height="3.5" fill="#F5A623" />
          <rect x="21" y="26" width="6" height="10" rx="1.5" fill="#F5A623" />
          <path d="M24 8L25.2 10.8L28 11.8L25.2 12.8L24 15.6L22.8 12.8L20 11.8L22.8 10.8L24 8Z" fill="#9333EA" />
        </svg>
      );
  }
}

export function SurahIcon({ id, className = '' }) {
  const props = {
    viewBox: '0 0 36 36',
    fill: 'none',
    'aria-hidden': 'true',
    className: `garden-custom-svg ${className}`,
  };

  switch (id) {
    case 'fatiha':
      return (
        <svg {...props}>
          <rect x="2" y="2" width="32" height="32" rx="10" fill="#E6F7F1" />
          <path d="M10 27V17C10 12.6 13.6 9 18 9C22.4 9 26 12.6 26 17V27H10Z" fill="#FFFFFF" stroke="#16805C" strokeWidth="2.2" />
          <path d="M18 13V17M14.5 16L16.5 18M21.5 16L19.5 18" stroke="#F5A623" strokeWidth="2" strokeLinecap="round" />
          <circle cx="18" cy="21" r="2.2" fill="#16805C" />
        </svg>
      );
    case 'fil':
      return (
        <svg {...props}>
          <rect x="2" y="2" width="32" height="32" rx="10" fill="#E0F2FE" />
          <path d="M10 23H26C27.7 23 29 21.7 29 20C29 18.4 27.8 17.1 26.2 17C25.6 14.2 23.1 12 20 12C17.4 12 15.1 13.6 14.2 16C11.8 16.2 10 18.2 10 20.5C10 21.9 10 23 10 23Z" fill="#FFFFFF" stroke="#0284C7" strokeWidth="2" />
          <path d="M11 12C12.5 10.5 14 10.5 15 12C16 10.5 17.5 10.5 19 12" stroke="#F5A623" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'kureys':
      return (
        <svg {...props}>
          <rect x="2" y="2" width="32" height="32" rx="10" fill="#FEF3C7" />
          <circle cx="18" cy="17" r="5" fill="#F5A623" />
          <path d="M18 8V10M18 24V26M9 17H11M25 17H27M11.6 10.6L13 12M23 22L24.4 23.4M24.4 10.6L23 12M13 22L11.6 23.4" stroke="#C27808" strokeWidth="1.9" strokeLinecap="round" />
        </svg>
      );
    case 'maun':
      return (
        <svg {...props}>
          <rect x="2" y="2" width="32" height="32" rx="10" fill="#FFE4E1" />
          <path d="M18 26C18 26 10 21 10 15.2C10 12.6 12 10.8 14.4 10.8C16 10.8 17.3 11.7 18 13C18.7 11.7 20 10.8 21.6 10.8C24 10.8 26 12.6 26 15.2C26 21 18 26 18 26Z" fill="#F26457" stroke="#C23D31" strokeWidth="1.8" strokeLinejoin="round" />
        </svg>
      );
    case 'kevser':
      return (
        <svg {...props}>
          <rect x="2" y="2" width="32" height="32" rx="10" fill="#CCFBF1" />
          <path d="M9 16C11.5 13.5 14.5 13.5 17 16C19.5 18.5 22.5 18.5 25 16" stroke="#0D9488" strokeWidth="2.3" strokeLinecap="round" />
          <path d="M9 22C11.5 19.5 14.5 19.5 17 22C19.5 24.5 22.5 24.5 25 22" stroke="#16805C" strokeWidth="2.3" strokeLinecap="round" />
          <circle cx="26" cy="11" r="2.2" fill="#F5A623" />
        </svg>
      );
    case 'kafirun':
      return (
        <svg {...props}>
          <rect x="2" y="2" width="32" height="32" rx="10" fill="#E6F7F1" />
          <path d="M18 8L26 11.5V18C26 22.8 22.6 26.2 18 28C13.4 26.2 10 22.8 10 18V11.5L18 8Z" fill="#FFFFFF" stroke="#16805C" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M15 18L17.2 20.2L21.5 15.8" stroke="#F5A623" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'nasr':
      return (
        <svg {...props}>
          <rect x="2" y="2" width="32" height="32" rx="10" fill="#DCFCE7" />
          <path d="M18 27V12" stroke="#16805C" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M18 19C14 19 11 16 11 12C15 12 18 15 18 19Z" fill="#22A87B" />
          <path d="M18 17C22 17 25 14 25 10C21 10 18 13 18 17Z" fill="#F5A623" />
        </svg>
      );
    case 'tebbet':
      return (
        <svg {...props}>
          <rect x="2" y="2" width="32" height="32" rx="10" fill="#FEF3C7" />
          <rect x="13" y="13" width="10" height="13" rx="5" fill="#FFFFFF" stroke="#C27808" strokeWidth="2.1" />
          <path d="M15 10H21M15 26H21M18 7V10" stroke="#C27808" strokeWidth="2" strokeLinecap="round" />
          <circle cx="18" cy="19.5" r="2.5" fill="#F5A623" />
        </svg>
      );
    case 'ihlas':
      return (
        <svg {...props}>
          <rect x="2" y="2" width="32" height="32" rx="10" fill="#E6F7F1" />
          <path d="M18 8L20.8 14.2L27.5 14.8L22.4 19.3L23.9 26L18 22.5L12.1 26L13.6 19.3L8.5 14.8L15.2 14.2L18 8Z" fill="#F5A623" stroke="#16805C" strokeWidth="1.8" strokeLinejoin="round" />
        </svg>
      );
    case 'felak':
      return (
        <svg {...props}>
          <rect x="2" y="2" width="32" height="32" rx="10" fill="#FFF4D6" />
          <path d="M9 23H27" stroke="#16805C" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M12 23C12 19.7 14.7 17 18 17C21.3 17 24 19.7 24 23" fill="#F5A623" />
          <path d="M18 10V13M11.5 13.5L13.5 15.5M24.5 13.5L22.5 15.5" stroke="#C27808" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'nas':
      return (
        <svg {...props}>
          <rect x="2" y="2" width="32" height="32" rx="10" fill="#E0F2FE" />
          <path d="M22.5 11.5A7.5 7.5 0 1 0 24.5 23.5A6.2 6.2 0 0 1 22.5 11.5Z" fill="#0284C7" />
          <circle cx="24" cy="13" r="1.8" fill="#F5A623" />
          <circle cx="26.5" cy="17.5" r="1.3" fill="#F5A623" />
        </svg>
      );
    default:
      return (
        <svg {...props}>
          <rect x="2" y="2" width="32" height="32" rx="10" fill="#F3E8FF" />
          <rect x="11" y="11" width="14" height="14" rx="2.5" transform="rotate(45 18 18)" fill="#9333EA" opacity="0.22" />
          <rect x="11" y="11" width="14" height="14" rx="2.5" stroke="#7E22CE" strokeWidth="2" fill="#FFFFFF" />
          <circle cx="18" cy="18" r="3.2" fill="#F5A623" />
        </svg>
      );
  }
}

export function ActivityIcon({ id, className = '' }) {
  const props = {
    viewBox: '0 0 36 36',
    fill: 'none',
    'aria-hidden': 'true',
    className: `garden-custom-svg ${className}`,
  };

  switch (id) {
    case 'squirrel':
      return (
        <svg {...props}>
          <rect x="2" y="2" width="32" height="32" rx="10" fill="#EA732D" />
          <ellipse cx="12.5" cy="11" rx="2.8" ry="3.8" transform="rotate(-12 12.5 11)" fill="#FFFFFF" />
          <ellipse cx="23.5" cy="11" rx="2.8" ry="3.8" transform="rotate(12 23.5 11)" fill="#FFFFFF" />
          <ellipse cx="18" cy="19.5" rx="9" ry="7.6" fill="#FFFFFF" />
          <circle cx="14.8" cy="18.2" r="1.4" fill="#92400E" />
          <circle cx="21.2" cy="18.2" r="1.4" fill="#92400E" />
          <ellipse cx="18" cy="21" rx="1.6" ry="1.1" fill="#92400E" />
        </svg>
      );
    case 'makhraj':
      return (
        <svg {...props}>
          <rect x="2" y="2" width="32" height="32" rx="10" fill="#0284C7" />
          <path d="M10 15V21H14.5L20 25V11L14.5 15H10Z" fill="#FFFFFF" />
          <path d="M23.5 14.5C25.2 16.2 25.2 19.8 23.5 21.5M26.5 12C29.5 15 29.5 21 26.5 24" stroke="#FEF08A" strokeWidth="2.1" strokeLinecap="round" />
        </svg>
      );
    case 'quiz':
      return (
        <svg {...props}>
          <rect x="2" y="2" width="32" height="32" rx="10" fill="#D9820B" />
          <path d="M12 10H24V16C24 19.3 21.3 22 18 22C14.7 22 12 19.3 12 16V10Z" fill="#FFFFFF" />
          <path d="M18 22V26M14 26H22" stroke="#FEF08A" strokeWidth="2.3" strokeLinecap="round" />
        </svg>
      );
    case 'pairs':
      return (
        <svg {...props}>
          <rect x="2" y="2" width="32" height="32" rx="10" fill="#D9820B" />
          <rect x="9" y="10" width="11" height="14" rx="3" fill="#FEF3C7" stroke="#FFFFFF" strokeWidth="1.5" />
          <rect x="16" y="13" width="11" height="14" rx="3" fill="#FFFFFF" />
          <circle cx="21.5" cy="20" r="2.2" fill="#D9820B" />
        </svg>
      );
    case 'train':
      return (
        <svg {...props}>
          <rect x="2" y="2" width="32" height="32" rx="10" fill="#0284C7" />
          <rect x="9" y="12" width="18" height="11" rx="3" fill="#FFFFFF" />
          <rect x="12" y="15" width="5" height="4" rx="1" fill="#38BDF8" />
          <rect x="19" y="15" width="5" height="4" rx="1" fill="#38BDF8" />
          <circle cx="13.5" cy="25.5" r="2.3" fill="#FEF08A" />
          <circle cx="22.5" cy="25.5" r="2.3" fill="#FEF08A" />
        </svg>
      );
    case 'puzzle':
      return (
        <svg {...props}>
          <rect x="2" y="2" width="32" height="32" rx="10" fill="#16805C" />
          <path d="M12 12H17C17 10.6 18.1 9.5 19.5 9.5C20.9 9.5 22 10.6 22 12H25V17C26.4 17 27.5 18.1 27.5 19.5C27.5 20.9 26.4 22 25 22V25H12V12Z" fill="#FFFFFF" />
        </svg>
      );
    case 'similar':
    case 'detective':
    case 'grid':
      return (
        <svg {...props}>
          <rect x="2" y="2" width="32" height="32" rx="10" fill="#F26457" />
          <circle cx="16.5" cy="16.5" r="6" fill="#FFFFFF" />
          <circle cx="16.5" cy="16.5" r="3" fill="#F26457" />
          <path d="M21 21L26 26" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" />
        </svg>
      );
    case 'recognize':
    case 'chameleon':
      return (
        <svg {...props}>
          <rect x="2" y="2" width="32" height="32" rx="10" fill="#D9820B" />
          <path d="M18 9L20.5 15L27 15.8L22 20L23.5 26.5L18 23L12.5 26.5L14 20L9 15.8L15.5 15L18 9Z" fill="#FFFFFF" />
        </svg>
      );
    default:
      return (
        <svg {...props}>
          <rect x="2" y="2" width="32" height="32" rx="10" fill="#16805C" />
          <path d="M11 19V17C11 13.1 14.1 10 18 10C21.9 10 25 13.1 25 17V19" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
          <rect x="9.5" y="18" width="4" height="7" rx="2" fill="#FEF08A" />
          <rect x="22.5" y="18" width="4" height="7" rx="2" fill="#FEF08A" />
        </svg>
      );
  }
}
