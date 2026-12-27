import React from 'react';

export function MushafLogo({ height = 38 }) {
  return (
    <svg
      className="mushaf-logo-svg"
      height={height}
      viewBox="0 0 184 44"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="mushaf.ca"
    >
      {/* 8-pointed Rub el-Hizb geometric frame */}
      <rect
        x="6"
        y="10"
        width="24"
        height="24"
        rx="3"
        stroke="var(--accent)"
        strokeWidth="1.5"
        opacity="0.35"
      />
      <rect
        x="6"
        y="10"
        width="24"
        height="24"
        rx="3"
        transform="rotate(45 18 22)"
        stroke="var(--accent)"
        strokeWidth="1.5"
        opacity="0.78"
      />
      {/* Open Mushaf pages */}
      <path
        d="M18 16.5C15.8 15.3 12.8 15 10 15.5V27.5C12.8 27 15.8 27.3 18 28.5C20.2 27.3 23.2 27 26 27.5V15.5C23.2 15 20.2 15.3 18 16.5Z"
        fill="var(--bg)"
        stroke="var(--accent)"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M18 16.5V28.5" stroke="var(--accent)" strokeWidth="1.4" />
      <path
        d="M12.5 19.5H15.5M12.5 22.5H15.5M20.5 19.5H23.5M20.5 22.5H23.5"
        stroke="var(--accent)"
        strokeWidth="1.2"
        strokeLinecap="round"
        opacity="0.75"
      />

      {/* Architectural Caps Wordmark */}
      <line x1="44" y1="8" x2="176" y2="8" stroke="var(--accent)" strokeWidth="1" opacity="0.32" />
      <text
        x="44"
        y="27"
        fill="var(--text)"
        fontFamily="'IBM Plex Sans', system-ui, sans-serif"
        fontSize="16"
        fontWeight="700"
        letterSpacing="3.5"
      >
        MUSHAF
      </text>
      <rect
        x="140"
        y="14"
        width="34"
        height="17"
        rx="5"
        fill="var(--accent-soft)"
        stroke="var(--accent)"
        strokeWidth="1"
        strokeOpacity="0.55"
      />
      <text
        x="157"
        y="26"
        textAnchor="middle"
        fill="var(--accent)"
        fontFamily="'IBM Plex Sans', system-ui, sans-serif"
        fontSize="11.5"
        fontWeight="700"
        letterSpacing="0.5"
      >
        .CA
      </text>
      <line x1="44" y1="36" x2="176" y2="36" stroke="var(--accent)" strokeWidth="1" opacity="0.32" />
    </svg>
  );
}
