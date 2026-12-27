import React from 'react';

export function MushafLogo({ size = 30 }) {
  return (
    <svg
      className="mushaf-logo-svg"
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* 8-pointed Rub el-Hizb geometric frame */}
      <rect
        x="7.5"
        y="7.5"
        width="25"
        height="25"
        rx="3"
        stroke="currentColor"
        strokeWidth="1.6"
        opacity="0.35"
      />
      <rect
        x="7.5"
        y="7.5"
        width="25"
        height="25"
        rx="3"
        transform="rotate(45 20 20)"
        stroke="currentColor"
        strokeWidth="1.6"
        opacity="0.7"
      />
      {/* Open Mushaf pages */}
      <path
        d="M20 14.5C17.8 13.3 14.8 13 12 13.5V25.5C14.8 25 17.8 25.3 20 26.5C22.2 25.3 25.2 25 28 25.5V13.5C25.2 13 22.2 13.3 20 14.5Z"
        fill="var(--surface)"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path d="M20 14.5V26.5" stroke="currentColor" strokeWidth="1.5" />
      {/* Subtle text lines inside pages */}
      <path
        d="M14.5 17.5H17.5M14.5 20.5H17.5M22.5 17.5H25.5M22.5 20.5H25.5"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
        opacity="0.7"
      />
    </svg>
  );
}
