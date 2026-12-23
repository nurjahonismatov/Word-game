export type Language = 'uz' | 'en' | 'ru';

export type ThemeMode = 'light' | 'dark';

export type DifficultyTier = 'beginner' | 'easy' | 'medium' | 'hard' | 'expert';

export type ScreenName =
  | 'menu'
  | 'game'
  | 'levels'
  | 'settings'
  | 'stats';

export type WordDirection = 'across' | 'down';

export interface PlacedWord {
  word: string; // canonical joined word (e.g. "APPLE" or "OʻYIN")
  tokens: string[]; // individual wheel/grid tiles (e.g. ["Oʻ", "Y", "I", "N"])
  row: number;
  col: number;
  direction: WordDirection;
}

export interface GridCell {
  row: number;
  col: number;
  token: string;
  key: string; // "row,col"
  wordIds: number[];
}

export interface LevelData {
  id: number; // 1..1000 or 9999 for daily challenge
  isDaily?: boolean;
  dailyDate?: string;
  language: Language;
  tier: DifficultyTier;
  wheelTokens: string[]; // tokens displayed around the circular wheel
  anchorWord: string;
  placedWords: PlacedWord[];
  bonusWords: string[]; // valid dictionary words not on the crossword grid
  rows: number;
  cols: number;
  cells: GridCell[];
  rewardCoins: number;
}

export interface ActiveLevelProgress {
  foundWords: string[];
  foundBonusWords: string[];
  revealedCells: string[]; // "row,col" keys revealed via hints
}

export interface LanguageProgress {
  currentLevel: number; // highest unlocked level (1..1000)
  completedLevels: number[];
  activeProgress: Record<number, ActiveLevelProgress>;
}

export interface AudioSettings {
  musicVolume: number; // 0..1
  sfxVolume: number; // 0..1
  vibration: boolean;
}

export interface PlayerStats {
  totalWordsFound: number;
  totalBonusWordsFound: number;
  totalCoinsEarned: number;
  currentStreak: number;
  bestStreak: number;
  totalPlaySeconds: number;
  hardLevelsCompleted: number;
  dailyChallengesCompleted: number;
}

export interface AchievementDef {
  id: string;
  rewardCoins: number;
  target: number;
  getCurrent: (save: SaveData) => number;
}

export interface SaveData {
  version: number;
  language: Language;
  theme: ThemeMode;
  coins: number;
  progressByLang: Record<Language, LanguageProgress>;
  dailyProgressByKey: Record<string, ActiveLevelProgress>; // "YYYY-MM-DD_lang"
  dailyCompletedDates: string[]; // "YYYY-MM-DD_lang"
  lastDailyRewardDate: string | null; // "YYYY-MM-DD"
  dailyRewardStreak: number; // 0..7
  achievementsUnlocked: string[];
  audio: AudioSettings;
  stats: PlayerStats;
}
