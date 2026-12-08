import React from 'react';

export default function BrandMark({ className = '' }) {
  return (
    <div className={`brand-mark ${className}`} aria-hidden="true">
      <svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="23.4" cy="8.8" r="3.9" fill="currentColor" opacity="0.95" />
        <path
          d="M23.4 2.6v1.4M23.4 13.6v1.4M17.2 8.8h1.4M28.2 8.8h1.4M19 4.4l1 1M26.8 12.2l1 1M27.8 4.4l-1 1M20 12.2l-1 1"
          stroke="currentColor"
          strokeWidth="1.35"
          strokeLinecap="round"
          opacity="0.55"
        />
        <rect x="4.6" y="10.4" width="17.4" height="12.8" rx="2.7" fill="#FFFFFF" />
        <rect x="7.3" y="13.6" width="8.6" height="1.9" rx="0.95" fill="#0C231F" />
        <rect x="7.3" y="17.1" width="11.4" height="1.5" rx="0.75" fill="#0C231F" opacity="0.55" />
        <rect x="7.3" y="19.9" width="6.4" height="1.5" rx="0.75" fill="#0C231F" opacity="0.34" />
        <rect x="4.6" y="10.4" width="17.4" height="2.6" rx="1.3" fill="#0C231F" opacity="0.12" />
      </svg>
    </div>
  );
}
