import React, { useEffect, useState } from 'react';
import { ArrowLeft, BookMarked, Lightbulb, Settings } from 'lucide-react';
import { Translations } from '../data/translations';
import { ActiveLevelProgress, LevelData } from '../types/game';
import { COIN_COSTS } from '../scripts/reward_manager';
import { CoinBadge } from './CoinBadge';
import { CrosswordGrid } from './CrosswordGrid';
import { FeedbackState, LetterWheel } from './LetterWheel';

interface GameScreenProps {
  t: Translations;
  level: LevelData;
  progress: ActiveLevelProgress;
  wheelTokens: string[];
  coins: number;
  feedback: FeedbackState;
  recentWord: string | null;
  targetMode: boolean;
  onBack: () => void;
  onOpenSettings: () => void;
  onOpenBonusWords: () => void;
  onSubmitWord: (selectedTokens: string[]) => void;
  onShuffle: () => void;
  onHintLetter: () => void;
  onHintTargetToggle: () => void;
  onHintWord: () => void;
  onCellTap: (cellKey: string) => void;
}

export const GameScreen: React.FC<GameScreenProps> = ({
  t,
  level,
  progress,
  wheelTokens,
  coins,
  feedback,
  recentWord,
  targetMode,
  onBack,
  onOpenSettings,
  onOpenBonusWords,
  onSubmitWord,
  onShuffle,
  onHintLetter,
  onHintTargetToggle,
  onHintWord,
  onCellTap,
}) => {
  const [narrowWarning, setNarrowWarning] = useState(false);

  useEffect(() => {
    const check = () => setNarrowWarning(window.innerHeight < 620);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  const totalMain = level.placedWords.length;
  const foundMain = progress.foundWords.length;

  return (
    <div className="h-[100dvh] w-full flex flex-col justify-between overflow-hidden">
      {/* Top Game HUD */}
      <header className="w-full max-w-3xl mx-auto px-3 sm:px-5 pt-3 pb-1 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onBack}
            className="w-10 h-10 rounded-xl bg-white/85 dark:bg-[#1B2824]/90 border border-[#1B2A26]/10 dark:border-white/10 flex items-center justify-center text-[#1B2A26] dark:text-[#F2EFE9] active:scale-95 transition-transform"
            aria-label={t.back}
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={onOpenSettings}
            className="w-10 h-10 rounded-xl bg-white/85 dark:bg-[#1B2824]/90 border border-[#1B2A26]/10 dark:border-white/10 flex items-center justify-center text-[#1B2A26] dark:text-[#F2EFE9] active:scale-95 transition-transform"
            aria-label={t.settings}
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>

        {/* Center Level Indicator */}
        <div className="text-center min-w-0">
          <div className="font-display font-bold text-base sm:text-lg leading-tight text-[#1B2A26] dark:text-[#F2EFE9] truncate tabular-nums">
            {level.isDaily ? t.dailyChallenge : `${t.level} ${level.id}`}
          </div>
          <div className="text-[11px] font-semibold text-[#1B2A26]/60 dark:text-[#F2EFE9]/60 tabular-nums whitespace-nowrap">
            {t.tiers[level.tier]} · {foundMain}/{totalMain}
          </div>
        </div>

        {/* Right HUD: Coins & Quick Hint */}
        <div className="flex items-center gap-1.5 shrink-0">
          <CoinBadge coins={coins} />
          <button
            type="button"
            onClick={onHintLetter}
            className={`w-10 h-10 rounded-xl border flex items-center justify-center active:scale-95 transition-transform ${
              coins >= COIN_COSTS.HINT_LETTER
                ? 'bg-[#FDF5E6]/95 dark:bg-[#2C2416] border-[#C88A2E]/40 text-[#9E6A18] dark:text-[#F0C165]'
                : 'bg-white/60 dark:bg-[#16201D] border-[#1B2A26]/10 dark:border-white/10 text-[#1B2A26]/35 dark:text-white/30'
            }`}
            aria-label={t.hintLetter}
            title={`${t.hintLetter} (${COIN_COSTS.HINT_LETTER})`}
          >
            <Lightbulb className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Center Crossword Zone */}
      <main className="flex-1 w-full max-w-3xl mx-auto flex flex-col items-center justify-center px-2 min-h-0 relative">
        {targetMode && (
          <div className="mb-2 px-3.5 py-1.5 rounded-xl bg-[#C88A2E] text-white text-xs font-semibold flex items-center gap-2 shadow-sm">
            <span>{t.hintTargetPrompt}</span>
            <button
              type="button"
              onClick={onHintTargetToggle}
              className="underline font-bold whitespace-nowrap"
            >
              {t.cancel}
            </button>
          </div>
        )}

        <CrosswordGrid
          level={level}
          foundWords={progress.foundWords}
          revealedCells={progress.revealedCells}
          recentWord={recentWord}
          targetMode={targetMode}
          onCellTap={onCellTap}
        />

        {/* Bonus Words Jar trigger tucked cleanly below the grid */}
        <div className="mt-2 flex items-center justify-center">
          <button
            type="button"
            onClick={onOpenBonusWords}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white/80 dark:bg-[#182421]/85 border border-[#1B2A26]/10 dark:border-white/10 text-xs font-semibold text-[#1B2A26]/75 dark:text-[#F2EFE9]/75 hover:border-[#C88A2E]/50 transition-colors tabular-nums"
          >
            <BookMarked className="w-3.5 h-3.5 text-[#C88A2E]" />
            <span>
              {t.bonusWords}: {progress.foundBonusWords.length}/{level.bonusWords.length}
            </span>
          </button>
        </div>
      </main>

      {/* Bottom Interactive Letter Wheel Zone */}
      <footer
        className={`w-full max-w-3xl mx-auto shrink-0 ${narrowWarning ? 'pb-1' : 'pb-4 sm:pb-6'}`}
        style={{ paddingBottom: `max(${narrowWarning ? 8 : 16}px, env(safe-area-inset-bottom))` }}
      >
        <LetterWheel
          tokens={wheelTokens}
          feedback={feedback}
          coins={coins}
          targetMode={targetMode}
          onSubmitWord={onSubmitWord}
          onShuffle={onShuffle}
          onHintLetter={onHintLetter}
          onHintTarget={onHintTargetToggle}
          onHintWord={onHintWord}
          labels={{
            shuffle: t.shuffle,
            hintLetter: t.hintLetter,
            hintTarget: t.hintTarget,
            hintWord: t.hintWord,
            cancel: t.cancel,
          }}
        />
      </footer>
    </div>
  );
};
