import React from 'react';

interface WordMasterLogoProps {
  compact?: boolean;
}

export const WordMasterLogo: React.FC<WordMasterLogoProps> = ({ compact = false }) => {
  return (
    <div className={`inline-flex items-center ${compact ? 'gap-2.5' : 'flex-col gap-3'}`}>
      <div
        className={`relative flex items-center justify-center rounded-2xl bg-[#185C4B] dark:bg-[#1E6B57] shadow-[0_8px_24px_rgba(24,92,75,0.22)] dark:shadow-[0_8px_28px_rgba(0,0,0,0.45)] border border-[#C88A2E]/40 ${
          compact ? 'w-10 h-10 rounded-xl' : 'w-20 h-20'
        }`}
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 64 64"
          className={compact ? 'w-6 h-6' : 'w-12 h-12'}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Subtle interlocking crossword grid */}
          <rect x="10" y="10" width="13" height="13" rx="3" fill="#F4F1EA" />
          <rect x="25.5" y="10" width="13" height="13" rx="3" fill="#E0A948" />
          <rect x="41" y="10" width="13" height="13" rx="3" fill="#F4F1EA" />
          <rect x="25.5" y="25.5" width="13" height="13" rx="3" fill="#F4F1EA" />
          <rect x="25.5" y="41" width="13" height="13" rx="3" fill="#F4F1EA" />
          <rect x="10" y="41" width="13" height="13" rx="3" fill="#E0A948" opacity="0.9" />
          <rect x="41" y="41" width="13" height="13" rx="3" fill="#E0A948" opacity="0.9" />
          {/* Delicate connecting arcs */}
          <path
            d="M16.5 16.5L32 32L47.5 16.5M16.5 47.5L32 32L47.5 47.5"
            stroke="#185C4B"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.35"
          />
          <circle cx="32" cy="16.5" r="2.2" fill="#185C4B" />
          <circle cx="32" cy="32" r="2.5" fill="#185C4B" />
          <circle cx="32" cy="47.5" r="2.2" fill="#185C4B" />
        </svg>
      </div>
      <div className={compact ? 'leading-none' : 'text-center'}>
        <div
          className={`font-display font-bold tracking-tight text-[#1B2A26] dark:text-[#F2EFE9] ${
            compact ? 'text-lg whitespace-nowrap' : 'text-[clamp(2.1rem,6vw,3rem)] leading-[1.05]'
          }`}
        >
          Word <span className="text-[#185C4B] dark:text-[#41BA9A]">Master</span>
        </div>
      </div>
    </div>
  );
};
