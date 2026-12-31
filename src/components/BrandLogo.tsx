import React from 'react';

interface BrandLogoProps {
  className?: string;
}

/** Custom Wasel geometric mark: three ascending consistency bars anchored by a calm rising arc. */
export const BrandLogo: React.FC<BrandLogoProps> = ({ className = 'h-9 w-9' }) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <rect width="64" height="64" rx="16" fill="var(--accent)" />
    {/* Subtle rising arc behind the bars symbolizing rhythm & continuity */}
    <path
      d="M14 40C20 26 32 19 49 18"
      stroke="var(--accent-ink)"
      strokeOpacity="0.35"
      strokeWidth="3"
      strokeLinecap="round"
    />
    {/* Three ascending pillars representing steady daily consistency */}
    <rect x="16" y="34" width="7.5" height="14" rx="3.75" fill="var(--accent-ink)" fillOpacity="0.72" />
    <rect x="28.25" y="26" width="7.5" height="22" rx="3.75" fill="var(--accent-ink)" fillOpacity="0.88" />
    <rect x="40.5" y="17" width="7.5" height="31" rx="3.75" fill="var(--accent-ink)" />
  </svg>
);
