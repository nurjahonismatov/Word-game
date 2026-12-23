import { ActiveLevelProgress, Language, LanguageProgress, SaveData } from '../types/game';

const STORAGE_KEY = 'word_master_save_v1';

function createEmptyLangProgress(): LanguageProgress {
  return {
    currentLevel: 1,
    completedLevels: [],
    activeProgress: {},
  };
}

export function createEmptyLevelProgress(): ActiveLevelProgress {
  return {
    foundWords: [],
    foundBonusWords: [],
    revealedCells: [],
  };
}

export function createDefaultSave(): SaveData {
  return {
    version: 1,
    language: 'en',
    theme: 'light',
    coins: 150,
    progressByLang: {
      uz: createEmptyLangProgress(),
      en: createEmptyLangProgress(),
      ru: createEmptyLangProgress(),
    },
    dailyProgressByKey: {},
    dailyCompletedDates: [],
    lastDailyRewardDate: null,
    dailyRewardStreak: 0,
    achievementsUnlocked: [],
    audio: {
      musicVolume: 0.25,
      sfxVolume: 0.8,
      vibration: true,
    },
    stats: {
      totalWordsFound: 0,
      totalBonusWordsFound: 0,
      totalCoinsEarned: 150,
      currentStreak: 0,
      bestStreak: 0,
      totalPlaySeconds: 0,
      hardLevelsCompleted: 0,
      dailyChallengesCompleted: 0,
    },
  };
}

export function loadSaveData(): SaveData {
  if (typeof window === 'undefined') return createDefaultSave();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultSave();
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    const defaults = createDefaultSave();
    const mergeLang = (lang: Language): LanguageProgress => {
      const lp = parsed.progressByLang?.[lang];
      return {
        currentLevel: Math.max(1, Math.min(1000, lp?.currentLevel ?? 1)),
        completedLevels: Array.isArray(lp?.completedLevels) ? lp.completedLevels : [],
        activeProgress: lp?.activeProgress ?? {},
      };
    };

    return {
      version: 1,
      language: parsed.language === 'uz' || parsed.language === 'en' || parsed.language === 'ru' ? parsed.language : defaults.language,
      theme: parsed.theme === 'dark' ? 'dark' : 'light',
      coins: typeof parsed.coins === 'number' && parsed.coins >= 0 ? Math.floor(parsed.coins) : defaults.coins,
      progressByLang: {
        uz: mergeLang('uz'),
        en: mergeLang('en'),
        ru: mergeLang('ru'),
      },
      dailyProgressByKey: parsed.dailyProgressByKey ?? {},
      dailyCompletedDates: Array.isArray(parsed.dailyCompletedDates) ? parsed.dailyCompletedDates : [],
      lastDailyRewardDate: parsed.lastDailyRewardDate ?? null,
      dailyRewardStreak: typeof parsed.dailyRewardStreak === 'number' ? parsed.dailyRewardStreak : 0,
      achievementsUnlocked: Array.isArray(parsed.achievementsUnlocked) ? parsed.achievementsUnlocked : [],
      audio: {
        musicVolume: typeof parsed.audio?.musicVolume === 'number' ? parsed.audio.musicVolume : defaults.audio.musicVolume,
        sfxVolume: typeof parsed.audio?.sfxVolume === 'number' ? parsed.audio.sfxVolume : defaults.audio.sfxVolume,
        vibration: typeof parsed.audio?.vibration === 'boolean' ? parsed.audio.vibration : defaults.audio.vibration,
      },
      stats: {
        ...defaults.stats,
        ...(parsed.stats ?? {}),
      },
    };
  } catch {
    return createDefaultSave();
  }
}

export function persistSaveData(data: SaveData): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Handle quota errors gracefully
  }
}

export function clearSaveData(): SaveData {
  const fresh = createDefaultSave();
  persistSaveData(fresh);
  return fresh;
}
