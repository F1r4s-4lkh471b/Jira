import React, { useId } from 'react';

interface JiraLabLogoProps {
  size?: number;
  className?: string;
}

/**
 * Original geometric Jira Lab brand emblem:
 * Combines a clean laboratory flask silhouette with sprint/board progress bars
 * and a top-right spark node in Jira-inspired blue (#0052CC -> #2684FF).
 */
export const JiraLabLogo: React.FC<JiraLabLogoProps> = ({
  size = 30,
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const bgGradId = `jiralab-bg-${uid}`;
  const shineGradId = `jiralab-shine-${uid}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      data-testid="jira-lab-logo"
      className={`shrink-0 block ${className}`}
    >
      <defs>
        <linearGradient
          id={bgGradId}
          x1="3"
          y1="2"
          x2="29"
          y2="30"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#0052CC" />
          <stop offset="100%" stopColor="#2684FF" />
        </linearGradient>
        <linearGradient
          id={shineGradId}
          x1="8"
          y1="14"
          x2="24"
          y2="26"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.96" />
          <stop offset="100%" stopColor="#CFE4FF" stopOpacity="0.92" />
        </linearGradient>
      </defs>

      {/* Rounded square emblem container */}
      <rect width="32" height="32" rx="8" fill={`url(#${bgGradId})`} />
      <rect
        x="0.75"
        y="0.75"
        width="30.5"
        height="30.5"
        rx="7.25"
        stroke="#FFFFFF"
        strokeOpacity="0.18"
        strokeWidth="1"
      />

      {/* Geometric lab flask outline */}
      <path
        d="M12.2 6.8H19.8M13.6 6.8V12.2L8.4 21.1C7.65 22.38 8.58 24 10.06 24H21.94C23.42 24 24.35 22.38 23.6 21.1L18.4 12.2V6.8"
        stroke="#FFFFFF"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Agile sprint/board bars nested inside flask base */}
      <rect
        x="11.2"
        y="17.8"
        width="5.2"
        height="2.1"
        rx="1.05"
        fill={`url(#${shineGradId})`}
      />
      <rect
        x="17.4"
        y="17.8"
        width="3.4"
        height="2.1"
        rx="1.05"
        fill="#93C5FD"
      />
      <rect
        x="10.4"
        y="20.7"
        width="11.2"
        height="1.9"
        rx="0.95"
        fill="#FFFFFF"
        fillOpacity="0.88"
      />

      {/* Subtle experimental spark node at top-right */}
      <path
        d="M23.5 6.2L24.25 7.95L26 8.7L24.25 9.45L23.5 11.2L22.75 9.45L21 8.7L22.75 7.95L23.5 6.2Z"
        fill="#CFE4FF"
      />
    </svg>
  );
};
