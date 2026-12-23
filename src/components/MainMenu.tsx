import React from 'react';
import {
  Award,
  Calendar,
  CheckCircle2,
  Gift,
  Grid3X3,
  HelpCircle,
  Play,
  Settings,
} from 'lucide-react';
import { LANGUAGE_META, Translations } from '../data/translations';
import { Language } from '../types/game';
import { getTierForLevel, TOTAL_LEVELS } from '../scripts/level_manager';
import { CoinBadge } from './CoinBadge';
import { WordMasterLogo } from './WordMasterLogo';

interface MainMenuProps {
  t: Translations;
  language: Language;
  coins: number;
  currentLevel: number;
  completedCount: number;
  dailyChallengeDone: boolean;
  canClaimDailyReward: boolean;
  onPlay: () => void;
  onOpenLevels: () => void;
  onOpenDailyChallenge: () => void;
  onOpenDailyReward: () => void;
  onOpenStats: () => void;
  onOpenSettings: () => void;
  onOpenHowToPlay: () => void;
  onChangeLanguage: (lang: Language) => void;
}

export const MainMenu: React.FC<MainMenuProps> = ({
  t,
  language,
  coins,
  currentLevel,
  completedCount,
  dailyChallengeDone,
  canClaimDailyReward,
  onPlay,
  onOpenLevels,
  onOpenDailyChallenge,
  onOpenDailyReward,
  onOpenStats,
  onOpenSettings,
  onOpenHowToPlay,
  onChangeLanguage,
}) => {
  const tier = getTierForLevel(currentLevel);

  return (
    <div className="min-h-full w-full flex flex-col">
      {/* Compact top bar */}
      <header className="w-full max-w-5xl mx-auto px-4 sm:px-6 pt-4 pb-2 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 shrink-0">
          <CoinBadge coins={coins} onClick={onOpenDailyReward} />
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenHowToPlay}
            className="w-11 h-11 rounded-xl bg-white/85 dark:bg-[#1B2824]/90 border border-[#1B2A26]/10 dark:border-white/10 flex items-center justify-center text-[#1B2A26] dark:text-[#F2EFE9] hover:bg-white dark:hover:bg-[#23322E] transition-colors"
            aria-label={t.howToPlay}
          >
            <HelpCircle className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={onOpenSettings}
            className="w-11 h-11 rounded-xl bg-white/85 dark:bg-[#1B2824]/90 border border-[#1B2A26]/10 dark:border-white/10 flex items-center justify-center text-[#1B2A26] dark:text-[#F2EFE9] hover:bg-white dark:hover:bg-[#23322E] transition-colors"
            aria-label={t.settings}
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Main content area: centered portrait on mobile, balanced 2-column showcase on desktop */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-4 sm:py-8 flex flex-col lg:grid lg:grid-cols-12 lg:gap-10 lg:items-center justify-center gap-6">
        {/* Hero Column */}
        <section className="lg:col-span-7 flex flex-col items-center lg:items-start text-center lg:text-left gap-5">
          <div className="lg:hidden">
            <WordMasterLogo />
          </div>
          <div className="hidden lg:block">
            <WordMasterLogo />
          </div>

          <p className="text-[15px] sm:text-base text-[#1B2A26]/75 dark:text-[#F2EFE9]/75 max-w-md leading-relaxed">
            {t.tagline}
          </p>

          {/* Compact progress readout (unboxed editorial typography) */}
          <div className="flex items-center gap-3 text-sm text-[#1B2A26]/70 dark:text-[#F2EFE9]/70 tabular-nums">
            <span className="font-semibold text-[#185C4B] dark:text-[#41BA9A]">
              {t.level} {currentLevel}
            </span>
            <span aria-hidden="true">·</span>
            <span>{t.tiers[tier]}</span>
            <span aria-hidden="true">·</span>
            <span>
              {completedCount}/{TOTAL_LEVELS} {t.completedCount}
            </span>
          </div>

          {/* Primary Play Action */}
          <div className="w-full max-w-sm flex flex-col gap-3 mt-1">
            <button
              type="button"
              onClick={onPlay}
              className="w-full h-14 rounded-2xl bg-[#185C4B] hover:bg-[#144E40] dark:bg-[#23856C] dark:hover:bg-[#1F7660] text-white font-bold text-lg tracking-wide shadow-[0_8px_24px_rgba(24,92,75,0.28)] dark:shadow-[0_10px_28px_rgba(0,0,0,0.45)] flex items-center justify-center gap-2.5 active:scale-[0.98] transition-all whitespace-nowrap"
            >
              <Play className="w-5 h-5 fill-current" />
              <span>
                {currentLevel > 1 ? t.continueLevel : t.play} — {t.level} {currentLevel}
              </span>
            </button>

            {/* Quick Language Segmented Control */}
            <div
              className="w-full grid grid-cols-3 gap-1 p-1 rounded-xl bg-white/75 dark:bg-[#182421]/85 border border-[#1B2A26]/10 dark:border-white/10"
              role="group"
              aria-label={t.language}
            >
              {(['uz', 'en', 'ru'] as Language[]).map((lang) => {
                const active = lang === language;
                return (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => onChangeLanguage(lang)}
                    className={`h-10 rounded-lg text-xs sm:text-sm font-semibold transition-all whitespace-nowrap ${
                      active
                        ? 'bg-[#185C4B] dark:bg-[#23856C] text-white shadow-sm'
                        : 'text-[#1B2A26]/70 dark:text-[#F2EFE9]/70 hover:text-[#1B2A26] dark:hover:text-white'
                    }`}
                  >
                    {LANGUAGE_META[lang].native}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Feature Action Panel Column */}
        <section className="lg:col-span-5 w-full max-w-sm mx-auto lg:max-w-none flex flex-col gap-3">
          {/* Daily Reward Row */}
          <button
            type="button"
            onClick={onOpenDailyReward}
            className="w-full p-4 rounded-2xl bg-white/90 dark:bg-[#182421]/95 border border-[#1B2A26]/10 dark:border-white/10 hover:border-[#C88A2E]/60 transition-all shadow-sm flex items-center justify-between gap-3 text-left active:scale-[0.99]"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <div
                className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                  canClaimDailyReward
                    ? 'bg-[#C88A2E] text-white'
                    : 'bg-[#FDF6E7] dark:bg-[#2C2416] text-[#C88A2E]'
                }`}
              >
                <Gift className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="font-bold text-[15px] text-[#1B2A26] dark:text-[#F2EFE9] truncate">
                  {t.dailyReward}
                </div>
                <div className="text-xs text-[#1B2A26]/60 dark:text-[#F2EFE9]/60 truncate">
                  {canClaimDailyReward ? t.claimReward : t.claimedToday}
                </div>
              </div>
            </div>
            {canClaimDailyReward ? (
              <span className="text-xs font-bold text-[#9E6A18] dark:text-[#F0C165] whitespace-nowrap shrink-0">
                + {t.claim}
              </span>
            ) : (
              <CheckCircle2 className="w-5 h-5 text-[#185C4B] dark:text-[#41BA9A] shrink-0" />
            )}
          </button>

          {/* Daily Challenge Row */}
          <button
            type="button"
            onClick={onOpenDailyChallenge}
            className="w-full p-4 rounded-2xl bg-white/90 dark:bg-[#182421]/95 border border-[#1B2A26]/10 dark:border-white/10 hover:border-[#185C4B]/50 transition-all shadow-sm flex items-center justify-between gap-3 text-left active:scale-[0.99]"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-11 h-11 rounded-xl bg-[#EAF3F0] dark:bg-[#16312A] text-[#185C4B] dark:text-[#41BA9A] flex items-center justify-center shrink-0">
                <Calendar className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="font-bold text-[15px] text-[#1B2A26] dark:text-[#F2EFE9] truncate">
                  {t.dailyChallenge}
                </div>
                <div className="text-xs text-[#1B2A26]/60 dark:text-[#F2EFE9]/60 truncate tabular-nums">
                  {dailyChallengeDone ? t.dailyCompleted : `+100 ${t.wordCoins}`}
                </div>
              </div>
            </div>
            {dailyChallengeDone ? (
              <CheckCircle2 className="w-5 h-5 text-[#185C4B] dark:text-[#41BA9A] shrink-0" />
            ) : (
              <span className="text-xs font-bold text-[#185C4B] dark:text-[#41BA9A] whitespace-nowrap shrink-0">
                {t.play}
              </span>
            )}
          </button>

          {/* 2-up Secondary Cards: Levels & Stats */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={onOpenLevels}
              className="p-4 rounded-2xl bg-white/90 dark:bg-[#182421]/95 border border-[#1B2A26]/10 dark:border-white/10 hover:border-[#185C4B]/50 transition-all shadow-sm flex flex-col items-start gap-2.5 text-left active:scale-[0.99]"
            >
              <div className="w-10 h-10 rounded-xl bg-[#F4F1EA] dark:bg-[#23322E] text-[#1B2A26] dark:text-[#F2EFE9] flex items-center justify-center">
                <Grid3X3 className="w-5 h-5" />
              </div>
              <div>
                <div className="font-bold text-sm text-[#1B2A26] dark:text-[#F2EFE9]">
                  {t.levels}
                </div>
                <div className="text-xs text-[#1B2A26]/60 dark:text-[#F2EFE9]/60 tabular-nums">
                  1–{TOTAL_LEVELS}
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={onOpenStats}
              className="p-4 rounded-2xl bg-white/90 dark:bg-[#182421]/95 border border-[#1B2A26]/10 dark:border-white/10 hover:border-[#185C4B]/50 transition-all shadow-sm flex flex-col items-start gap-2.5 text-left active:scale-[0.99]"
            >
              <div className="w-10 h-10 rounded-xl bg-[#F4F1EA] dark:bg-[#23322E] text-[#1B2A26] dark:text-[#F2EFE9] flex items-center justify-center">
                <Award className="w-5 h-5" />
              </div>
              <div>
                <div className="font-bold text-sm text-[#1B2A26] dark:text-[#F2EFE9]">
                  {t.stats}
                </div>
                <div className="text-xs text-[#1B2A26]/60 dark:text-[#F2EFE9]/60 truncate">
                  {t.achievements}
                </div>
              </div>
            </button>
          </div>
        </section>
      </main>
    </div>
  );
};
