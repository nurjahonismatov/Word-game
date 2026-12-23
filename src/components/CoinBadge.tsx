import React from 'react';
import { Coins } from 'lucide-react';

interface CoinBadgeProps {
  coins: number;
  onClick?: () => void;
}

export const CoinBadge: React.FC<CoinBadgeProps> = ({ coins, onClick }) => {
  const classes =
    'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FDF6E7]/95 dark:bg-[#2C2416]/90 border border-[#C88A2E]/35 text-[#8A5A12] dark:text-[#F0C165] font-bold text-sm tabular-nums shadow-sm whitespace-nowrap shrink-0';

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={`${classes} hover:bg-[#FAF0D7] dark:hover:bg-[#382E1C] transition-colors active:scale-95`}
        aria-label={`Word Coins: ${coins}`}
      >
        <Coins className="w-4 h-4 text-[#C88A2E] dark:text-[#E5B45C]" />
        <span>{coins.toLocaleString()}</span>
      </button>
    );
  }

  return (
    <div className={classes} aria-label={`Word Coins: ${coins}`}>
      <Coins className="w-4 h-4 text-[#C88A2E] dark:text-[#E5B45C]" />
      <span>{coins.toLocaleString()}</span>
    </div>
  );
};
