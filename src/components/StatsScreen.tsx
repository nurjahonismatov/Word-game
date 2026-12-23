import React from 'react';
import { ArrowLeft, Award, CheckCircle2, Coins } from 'lucide-react';
import { Translations } from '../data/translations';
import { SaveData } from '../types/game';
import { ACHIEVEMENTS, getTotalCompletedLevels } from '../scripts/reward_manager';

interface StatsScreenProps {
  t: Translations;
  save: SaveData;
  onBack: () => void;
}

function formatPlayTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const hrs = Math.floor(mins / 60);
  if (hrs > 0) return `${hrs}h ${mins % 60}m`;
  if (mins > 0) return `${mins}m ${seconds % 60}s`;
  return `${seconds}s`;
}

export const StatsScreen: React.FC<StatsScreenProps> = ({ t, save, onBack }) => {
  const totalCompleted = getTotalCompletedLevels(save);

  const statItems = [
    { label: t.statsLabels.completedLevels, value: totalCompleted.toLocaleString() },
    { label: t.statsLabels.totalWords, value: save.stats.totalWordsFound.toLocaleString() },
    { label: t.statsLabels.totalCoins, value: save.stats.totalCoinsEarned.toLocaleString() },
    { label: t.statsLabels.bestStreak, value: save.stats.bestStreak.toLocaleString() },
    { label: t.statsLabels.playTime, value: formatPlayTime(save.stats.totalPlaySeconds) },
    { label: t.statsLabels.dailyCompleted, value: save.stats.dailyChallengesCompleted.toLocaleString() },
  ];

  return (
    <div className="min-h-full w-full flex flex-col">
      <header className="sticky top-0 z-20 backdrop-blur-md bg-[#F4F1EA]/85 dark:bg-[#101715]/85 border-b border-[#1B2A26]/8 dark:border-white/8">
        <div className="max-w-3xl mx-auto px-4 h-14 flex items-center justify-between">
          <button
            type="button"
            onClick={onBack}
            className="w-10 h-10 -ml-1 rounded-xl flex items-center justify-center text-[#1B2A26] dark:text-[#F2EFE9] hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
            aria-label={t.back}
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="font-display font-bold text-lg text-[#1B2A26] dark:text-[#F2EFE9]">
            {t.stats}
          </h1>
          <div className="w-10" aria-hidden="true" />
        </div>
      </header>

      <main className="flex-1 w-full max-w-3xl mx-auto px-4 py-6 flex flex-col gap-6 pb-12">
        {/* Metrics grid */}
        <section className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {statItems.map((item) => (
            <div
              key={item.label}
              className="p-4 rounded-2xl bg-white/92 dark:bg-[#182421] border border-[#1B2A26]/10 dark:border-white/10 shadow-sm"
            >
              <div className="text-2xl font-display font-bold text-[#185C4B] dark:text-[#41BA9A] tabular-nums">
                {item.value}
              </div>
              <div className="text-xs text-[#1B2A26]/65 dark:text-[#F2EFE9]/65 mt-1">
                {item.label}
              </div>
            </div>
          ))}
        </section>

        {/* Achievements */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-display font-bold text-lg text-[#1B2A26] dark:text-[#F2EFE9]">
              {t.achievements}
            </h2>
            <span className="text-xs font-semibold text-[#1B2A26]/60 dark:text-[#F2EFE9]/60 tabular-nums">
              {save.achievementsUnlocked.length}/{ACHIEVEMENTS.length}
            </span>
          </div>

          <div className="flex flex-col gap-3">
            {ACHIEVEMENTS.map((ach) => {
              const copy = t.achievementCopy[ach.id] ?? { title: ach.id, desc: '' };
              const unlocked = save.achievementsUnlocked.includes(ach.id);
              const current = Math.min(ach.target, ach.getCurrent(save));
              const pct = Math.round((current / ach.target) * 100);

              return (
                <div
                  key={ach.id}
                  className={`p-4 rounded-2xl border shadow-sm flex items-center gap-3.5 ${
                    unlocked
                      ? 'bg-[#EAF3F0] dark:bg-[#17322A] border-[#185C4B]/30 dark:border-[#41BA9A]/35'
                      : 'bg-white/92 dark:bg-[#182421] border-[#1B2A26]/10 dark:border-white/10'
                  }`}
                >
                  <div
                    className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                      unlocked
                        ? 'bg-[#185C4B] dark:bg-[#23856C] text-[#F0C165]'
                        : 'bg-[#F4F1EA] dark:bg-[#23322E] text-[#1B2A26]/55 dark:text-[#F2EFE9]/55'
                    }`}
                  >
                    {unlocked ? <CheckCircle2 className="w-5 h-5" /> : <Award className="w-5 h-5" />}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-sm text-[#1B2A26] dark:text-[#F2EFE9] truncate">
                        {copy.title}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-[#9E6A18] dark:text-[#F0C165] tabular-nums shrink-0">
                        <Coins className="w-3.5 h-3.5" />+{ach.rewardCoins}
                      </span>
                    </div>
                    <p className="text-xs text-[#1B2A26]/65 dark:text-[#F2EFE9]/65 mt-0.5">
                      {copy.desc}
                    </p>
                    <div className="mt-2 flex items-center gap-2">
                      <div className="flex-1 h-1.5 rounded-full bg-[#1B2A26]/10 dark:bg-white/10 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#185C4B] dark:bg-[#41BA9A] transition-all duration-300"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="text-[11px] font-semibold tabular-nums text-[#1B2A26]/60 dark:text-[#F2EFE9]/60">
                        {current}/{ach.target}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
};
