import React, { useMemo, useState } from 'react';
import { ArrowLeft, Check, ChevronLeft, ChevronRight, Lock } from 'lucide-react';
import { Translations } from '../data/translations';
import { DifficultyTier } from '../types/game';
import { getTierForLevel } from '../scripts/level_manager';

interface LevelSelectProps {
  t: Translations;
  currentLevel: number;
  completedLevels: number[];
  onSelectLevel: (levelId: number) => void;
  onBack: () => void;
}

const TIER_BOUNDS: Record<DifficultyTier, [number, number]> = {
  beginner: [1, 100],
  easy: [101, 300],
  medium: [301, 600],
  hard: [601, 850],
  expert: [851, 1000],
};

const PAGE_SIZE = 50;

export const LevelSelect: React.FC<LevelSelectProps> = ({
  t,
  currentLevel,
  completedLevels,
  onSelectLevel,
  onBack,
}) => {
  const initialTier = getTierForLevel(currentLevel);
  const [activeTier, setActiveTier] = useState<DifficultyTier>(initialTier);
  const [page, setPage] = useState(0);

  const completedSet = useMemo(() => new Set(completedLevels), [completedLevels]);

  const [startId, endId] = TIER_BOUNDS[activeTier];
  const totalInTier = endId - startId + 1;
  const totalPages = Math.ceil(totalInTier / PAGE_SIZE);
  const pageStart = startId + page * PAGE_SIZE;
  const pageEnd = Math.min(endId, pageStart + PAGE_SIZE - 1);

  const levelsOnPage = useMemo(() => {
    const arr: number[] = [];
    for (let id = pageStart; id <= pageEnd; id++) {
      arr.push(id);
    }
    return arr;
  }, [pageStart, pageEnd]);

  const handleSelectTier = (tier: DifficultyTier) => {
    setActiveTier(tier);
    setPage(0);
  };

  return (
    <div className="min-h-full w-full flex flex-col">
      {/* Sticky compact header */}
      <header className="sticky top-0 z-20 backdrop-blur-md bg-[#F4F1EA]/85 dark:bg-[#101715]/85 border-b border-[#1B2A26]/8 dark:border-white/8">
        <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBack}
            className="w-10 h-10 -ml-1 rounded-xl flex items-center justify-center text-[#1B2A26] dark:text-[#F2EFE9] hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
            aria-label={t.back}
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="font-display font-bold text-lg text-[#1B2A26] dark:text-[#F2EFE9] whitespace-nowrap">
            {t.levels}
          </h1>
          <div className="text-xs font-semibold text-[#1B2A26]/65 dark:text-[#F2EFE9]/65 tabular-nums whitespace-nowrap">
            {completedLevels.length}/1000
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-4xl mx-auto px-4 py-5 flex flex-col gap-5">
        {/* Difficulty tier tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {(['beginner', 'easy', 'medium', 'hard', 'expert'] as DifficultyTier[]).map((tier) => {
            const active = tier === activeTier;
            return (
              <button
                key={tier}
                type="button"
                onClick={() => handleSelectTier(tier)}
                className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-all ${
                  active
                    ? 'bg-[#185C4B] dark:bg-[#23856C] text-white shadow-sm'
                    : 'bg-white/80 dark:bg-[#182421] text-[#1B2A26]/75 dark:text-[#F2EFE9]/75 border border-[#1B2A26]/10 dark:border-white/10 hover:text-[#1B2A26] dark:hover:text-white'
                }`}
              >
                {t.tiers[tier]} · {t.tierRange[tier]}
              </button>
            );
          })}
        </div>

        {/* Levels grid */}
        <div className="grid grid-cols-5 sm:grid-cols-8 md:grid-cols-10 gap-2.5">
          {levelsOnPage.map((id) => {
            const isDone = completedSet.has(id);
            const isCurrent = id === currentLevel;
            const isUnlocked = id <= currentLevel || isDone || id === 1;

            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectLevel(id)}
                className={[
                  'relative h-14 rounded-xl flex flex-col items-center justify-center font-bold text-sm tabular-nums transition-all active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#185C4B]',
                  isCurrent
                    ? 'bg-[#185C4B] dark:bg-[#23856C] text-white shadow-[0_4px_12px_rgba(24,92,75,0.3)]'
                    : isDone
                    ? 'bg-[#EAF3F0] dark:bg-[#17322A] text-[#185C4B] dark:text-[#41BA9A] border border-[#185C4B]/25 dark:border-[#41BA9A]/30'
                    : isUnlocked
                    ? 'bg-white/95 dark:bg-[#182421] text-[#1B2A26] dark:text-[#F2EFE9] border border-[#1B2A26]/12 dark:border-white/12'
                    : 'bg-white/65 dark:bg-[#151F1C] text-[#1B2A26]/50 dark:text-[#F2EFE9]/45 border border-[#1B2A26]/8 dark:border-white/8 hover:border-[#185C4B]/40',
                ].join(' ')}
                aria-label={`${t.level} ${id}`}
              >
                <span>{id}</span>
                {isDone && (
                  <Check className="w-3 h-3 absolute top-1 right-1 opacity-80" />
                )}
                {!isUnlocked && !isDone && !isCurrent && (
                  <Lock className="w-2.5 h-2.5 absolute bottom-1 right-1 opacity-40" />
                )}
              </button>
            );
          })}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-4 pt-2 pb-6">
            <button
              type="button"
              disabled={page === 0}
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              className="w-10 h-10 rounded-xl bg-white/90 dark:bg-[#182421] border border-[#1B2A26]/10 dark:border-white/10 flex items-center justify-center disabled:opacity-35 text-[#1B2A26] dark:text-[#F2EFE9]"
              aria-label="Previous page"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <span className="text-sm font-semibold text-[#1B2A26]/75 dark:text-[#F2EFE9]/75 tabular-nums">
              {t.pageLabel} {page + 1} / {totalPages}
            </span>
            <button
              type="button"
              disabled={page >= totalPages - 1}
              onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
              className="w-10 h-10 rounded-xl bg-white/90 dark:bg-[#182421] border border-[#1B2A26]/10 dark:border-white/10 flex items-center justify-center disabled:opacity-35 text-[#1B2A26] dark:text-[#F2EFE9]"
              aria-label="Next page"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        )}
      </main>
    </div>
  );
};
