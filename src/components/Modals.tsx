import React from 'react';
import {
  ArrowRight,
  Check,
  Coins,
  Gift,
  HelpCircle,
  Home,
  RotateCcw,
  Trophy,
  X,
} from 'lucide-react';
import { Translations } from '../data/translations';
import { DAILY_REWARD_LADDER } from '../scripts/reward_manager';

interface ModalShellProps {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}

const ModalShell: React.FC<ModalShellProps> = ({ title, onClose, children }) => (
  <div
    className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-[#101715]/55 backdrop-blur-sm"
    role="dialog"
    aria-modal="true"
  >
    <div className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-[#FBF9F4] dark:bg-[#16211E] border border-[#1B2A26]/10 dark:border-white/10 shadow-2xl p-6 max-h-[90vh] overflow-y-auto">
      <div className="flex items-center justify-between gap-4 mb-5">
        <h2 className="font-display font-bold text-xl text-[#1B2A26] dark:text-[#F2EFE9]">
          {title}
        </h2>
        <button
          type="button"
          onClick={onClose}
          className="w-9 h-9 rounded-xl flex items-center justify-center text-[#1B2A26]/65 dark:text-[#F2EFE9]/65 hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>
      </div>
      {children}
    </div>
  </div>
);

interface DailyRewardModalProps {
  t: Translations;
  streak: number; // 0..7 completed days
  canClaim: boolean;
  onClaim: () => void;
  onClose: () => void;
}

export const DailyRewardModal: React.FC<DailyRewardModalProps> = ({
  t,
  streak,
  canClaim,
  onClaim,
  onClose,
}) => {
  const nextDayIndex = canClaim ? streak % 7 : Math.max(0, (streak - 1) % 7);

  return (
    <ModalShell title={t.dailyReward} onClose={onClose}>
      <div className="grid grid-cols-4 gap-2.5 mb-6">
        {DAILY_REWARD_LADDER.map((amount, idx) => {
          const isClaimed = idx < (canClaim ? streak % 7 : ((streak - 1) % 7) + 1);
          const isToday = canClaim && idx === nextDayIndex;
          const isDay7 = idx === 6;

          return (
            <div
              key={idx}
              className={[
                'rounded-2xl p-3 flex flex-col items-center justify-center gap-1 border text-center',
                isDay7 ? 'col-span-2 flex-row gap-3' : '',
                isToday
                  ? 'bg-[#FDF5E6] dark:bg-[#3A2E1A] border-[#C88A2E] text-[#9E6A18] dark:text-[#F0C165] shadow-sm'
                  : isClaimed
                  ? 'bg-[#EAF3F0] dark:bg-[#17322A] border-[#185C4B]/30 text-[#185C4B] dark:text-[#41BA9A]'
                  : 'bg-white dark:bg-[#1E2C28] border-[#1B2A26]/10 dark:border-white/10 text-[#1B2A26]/70 dark:text-[#F2EFE9]/70',
              ].join(' ')}
            >
              <div className="text-[11px] font-semibold">
                {t.day} {idx + 1}
              </div>
              <div className="flex items-center gap-1 font-bold text-sm tabular-nums">
                {isClaimed ? (
                  <Check className="w-4 h-4" />
                ) : (
                  <Gift className="w-4 h-4 text-[#C88A2E]" />
                )}
                <span>+{amount}</span>
              </div>
            </div>
          );
        })}
      </div>

      <button
        type="button"
        disabled={!canClaim}
        onClick={onClaim}
        className="w-full h-12 rounded-2xl bg-[#C88A2E] hover:bg-[#B27924] disabled:bg-[#1B2A26]/15 dark:disabled:bg-white/10 disabled:text-[#1B2A26]/45 dark:disabled:text-white/40 text-white font-bold text-sm shadow-sm transition-all active:scale-[0.98]"
      >
        {canClaim ? `${t.claimReward} (+${DAILY_REWARD_LADDER[nextDayIndex]})` : t.claimedToday}
      </button>
    </ModalShell>
  );
};

interface LevelCompleteModalProps {
  t: Translations;
  isDaily: boolean;
  levelId: number;
  baseReward: number;
  bonusCount: number;
  bonusCoins: number;
  alreadyCompleted: boolean;
  hasNextLevel: boolean;
  onNext: () => void;
  onReplay: () => void;
  onMenu: () => void;
}

export const LevelCompleteModal: React.FC<LevelCompleteModalProps> = ({
  t,
  isDaily,
  levelId,
  baseReward,
  bonusCount,
  bonusCoins,
  alreadyCompleted,
  hasNextLevel,
  onNext,
  onReplay,
  onMenu,
}) => {
  const earnedBase = alreadyCompleted ? 0 : baseReward;
  const totalEarned = earnedBase + bonusCoins;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#101715]/60 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-sm rounded-3xl bg-[#FBF9F4] dark:bg-[#16211E] border border-[#C88A2E]/35 shadow-2xl p-6 text-center animate-coin-pop">
        <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-[#185C4B] dark:bg-[#23856C] text-[#F0C165] flex items-center justify-center shadow-[0_8px_20px_rgba(24,92,75,0.3)]">
          <Trophy className="w-8 h-8" />
        </div>

        <h2 className="font-display font-bold text-2xl text-[#1B2A26] dark:text-[#F2EFE9]">
          {isDaily ? t.dailyCompleteTitle : t.levelCompleteTitle}
        </h2>
        <p className="text-sm text-[#1B2A26]/65 dark:text-[#F2EFE9]/65 mt-1 tabular-nums">
          {isDaily ? t.dailyChallenge : `${t.level} ${levelId}`}
        </p>

        {/* Reward breakdown */}
        <div className="my-5 p-4 rounded-2xl bg-white dark:bg-[#1E2C28] border border-[#1B2A26]/8 dark:border-white/10 flex flex-col gap-2.5 text-sm">
          <div className="flex items-center justify-between text-[#1B2A26]/80 dark:text-[#F2EFE9]/80">
            <span>{t.rewardLabel}</span>
            <span className="font-bold tabular-nums">+{earnedBase}</span>
          </div>
          <div className="flex items-center justify-between text-[#1B2A26]/80 dark:text-[#F2EFE9]/80">
            <span>
              {t.bonusLabel} ({bonusCount})
            </span>
            <span className="font-bold tabular-nums">+{bonusCoins}</span>
          </div>
          <div className="pt-2.5 border-t border-[#1B2A26]/10 dark:border-white/10 flex items-center justify-between font-bold text-base text-[#9E6A18] dark:text-[#F0C165]">
            <span>{t.totalEarned}</span>
            <span className="inline-flex items-center gap-1 tabular-nums">
              <Coins className="w-4 h-4" />+{totalEarned}
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-2.5">
          {hasNextLevel && !isDaily && (
            <button
              type="button"
              onClick={onNext}
              className="w-full h-12 rounded-2xl bg-[#185C4B] hover:bg-[#144E40] dark:bg-[#23856C] dark:hover:bg-[#1F7660] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-sm active:scale-[0.98] transition-all"
            >
              <span>{t.nextLevel}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={onReplay}
              className="h-11 rounded-xl bg-white dark:bg-[#1E2C28] border border-[#1B2A26]/12 dark:border-white/12 text-[#1B2A26] dark:text-[#F2EFE9] font-semibold text-sm flex items-center justify-center gap-1.5"
            >
              <RotateCcw className="w-4 h-4" />
              <span>{t.replayLevel}</span>
            </button>
            <button
              type="button"
              onClick={onMenu}
              className="h-11 rounded-xl bg-white dark:bg-[#1E2C28] border border-[#1B2A26]/12 dark:border-white/12 text-[#1B2A26] dark:text-[#F2EFE9] font-semibold text-sm flex items-center justify-center gap-1.5"
            >
              <Home className="w-4 h-4" />
              <span>{t.menu}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

interface BonusWordsModalProps {
  t: Translations;
  foundBonusWords: string[];
  totalBonusAvailable: number;
  onClose: () => void;
}

export const BonusWordsModal: React.FC<BonusWordsModalProps> = ({
  t,
  foundBonusWords,
  totalBonusAvailable,
  onClose,
}) => (
  <ModalShell
    title={`${t.bonusWords} (${foundBonusWords.length}/${totalBonusAvailable})`}
    onClose={onClose}
  >
    {foundBonusWords.length === 0 ? (
      <p className="text-sm text-[#1B2A26]/70 dark:text-[#F2EFE9]/70 leading-relaxed py-4">
        {t.bonusWordsEmpty}
      </p>
    ) : (
      <div className="flex flex-wrap gap-2 py-2">
        {foundBonusWords.map((w) => (
          <span
            key={w}
            className="px-3 py-1.5 rounded-xl bg-[#FDF5E6] dark:bg-[#3A2E1A] text-[#9E6A18] dark:text-[#F0C165] border border-[#C88A2E]/30 font-bold text-sm"
          >
            {w}
          </span>
        ))}
      </div>
    )}
    <button
      type="button"
      onClick={onClose}
      className="mt-5 w-full h-11 rounded-xl bg-[#185C4B] dark:bg-[#23856C] text-white font-semibold text-sm"
    >
      {t.close}
    </button>
  </ModalShell>
);

interface HowToPlayModalProps {
  t: Translations;
  onClose: () => void;
}

export const HowToPlayModal: React.FC<HowToPlayModalProps> = ({ t, onClose }) => (
  <ModalShell title={t.instructionsTitle} onClose={onClose}>
    <div className="flex flex-col gap-4">
      <div className="flex items-start gap-3">
        <div className="w-9 h-9 rounded-xl bg-[#EAF3F0] dark:bg-[#17322A] text-[#185C4B] dark:text-[#41BA9A] flex items-center justify-center shrink-0">
          <HelpCircle className="w-5 h-5" />
        </div>
        <p className="text-sm text-[#1B2A26]/80 dark:text-[#F2EFE9]/80 leading-relaxed">
          {t.instructionsBody}
        </p>
      </div>
      <div className="p-3.5 rounded-2xl bg-white dark:bg-[#1E2C28] border border-[#1B2A26]/8 dark:border-white/10 text-xs text-[#1B2A26]/70 dark:text-[#F2EFE9]/70 flex items-center justify-between gap-2">
        <span>{t.hintLetter}</span>
        <span className="font-bold text-[#9E6A18] dark:text-[#F0C165] tabular-nums">25</span>
        <span aria-hidden="true">·</span>
        <span>{t.hintTarget}</span>
        <span className="font-bold text-[#9E6A18] dark:text-[#F0C165] tabular-nums">40</span>
        <span aria-hidden="true">·</span>
        <span>{t.hintWord}</span>
        <span className="font-bold text-[#185C4B] dark:text-[#41BA9A] tabular-nums">65</span>
      </div>
      <button
        type="button"
        onClick={onClose}
        className="w-full h-11 rounded-xl bg-[#185C4B] dark:bg-[#23856C] text-white font-semibold text-sm"
      >
        {t.close}
      </button>
    </div>
  </ModalShell>
);

interface ResetConfirmModalProps {
  t: Translations;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ResetConfirmModal: React.FC<ResetConfirmModalProps> = ({
  t,
  onConfirm,
  onCancel,
}) => (
  <ModalShell title={t.settingsLabels.resetConfirmTitle} onClose={onCancel}>
    <p className="text-sm text-[#1B2A26]/75 dark:text-[#F2EFE9]/75 leading-relaxed mb-6">
      {t.settingsLabels.resetConfirmBody}
    </p>
    <div className="grid grid-cols-2 gap-3">
      <button
        type="button"
        onClick={onCancel}
        className="h-11 rounded-xl bg-white dark:bg-[#1E2C28] border border-[#1B2A26]/12 dark:border-white/12 text-[#1B2A26] dark:text-[#F2EFE9] font-semibold text-sm"
      >
        {t.cancel}
      </button>
      <button
        type="button"
        onClick={onConfirm}
        className="h-11 rounded-xl bg-[#9E3A32] hover:bg-[#893029] text-white font-semibold text-sm"
      >
        {t.settingsLabels.resetConfirmBtn}
      </button>
    </div>
  </ModalShell>
);
