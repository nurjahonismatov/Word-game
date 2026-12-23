import { AchievementDef, SaveData } from '../types/game';

export const COIN_COSTS = {
  HINT_LETTER: 25,
  HINT_TARGET: 40,
  HINT_WORD: 65,
} as const;

export const BONUS_WORD_REWARD = 10;

export const DAILY_REWARD_LADDER = [25, 35, 50, 65, 80, 100, 150];

export function getTotalCompletedLevels(save: SaveData): number {
  return (
    save.progressByLang.uz.completedLevels.length +
    save.progressByLang.en.completedLevels.length +
    save.progressByLang.ru.completedLevels.length
  );
}

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'levels_10',
    rewardCoins: 60,
    target: 10,
    getCurrent: (s) => getTotalCompletedLevels(s),
  },
  {
    id: 'levels_100',
    rewardCoins: 250,
    target: 100,
    getCurrent: (s) => getTotalCompletedLevels(s),
  },
  {
    id: 'levels_500',
    rewardCoins: 600,
    target: 500,
    getCurrent: (s) => getTotalCompletedLevels(s),
  },
  {
    id: 'words_100',
    rewardCoins: 75,
    target: 100,
    getCurrent: (s) => s.stats.totalWordsFound,
  },
  {
    id: 'words_1000',
    rewardCoins: 350,
    target: 1000,
    getCurrent: (s) => s.stats.totalWordsFound,
  },
  {
    id: 'bonus_25',
    rewardCoins: 100,
    target: 25,
    getCurrent: (s) => s.stats.totalBonusWordsFound,
  },
  {
    id: 'hard_5',
    rewardCoins: 150,
    target: 5,
    getCurrent: (s) => s.stats.hardLevelsCompleted,
  },
  {
    id: 'daily_5',
    rewardCoins: 175,
    target: 5,
    getCurrent: (s) => s.stats.dailyChallengesCompleted,
  },
];

export function checkNewAchievements(save: SaveData): AchievementDef[] {
  return ACHIEVEMENTS.filter(
    (ach) => !save.achievementsUnlocked.includes(ach.id) && ach.getCurrent(save) >= ach.target
  );
}
