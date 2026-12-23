import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Award } from 'lucide-react';
import { TRANSLATIONS } from './data/translations';
import {
  ActiveLevelProgress,
  AudioSettings,
  Language,
  LevelData,
  SaveData,
  ScreenName,
  ThemeMode,
} from './types/game';
import { audioManager } from './scripts/audio_manager';
import {
  getDailyChallengeLevel,
  getLevelData,
  getTodayDateString,
  TOTAL_LEVELS,
} from './scripts/level_manager';
import {
  BONUS_WORD_REWARD,
  checkNewAchievements,
  COIN_COSTS,
  DAILY_REWARD_LADDER,
} from './scripts/reward_manager';
import {
  clearSaveData,
  createEmptyLevelProgress,
  loadSaveData,
  persistSaveData,
} from './scripts/save_manager';
import { validateConnectedWord } from './scripts/word_validator';
import { GameScreen } from './components/GameScreen';
import { FeedbackState } from './components/LetterWheel';
import { LevelSelect } from './components/LevelSelect';
import { MainMenu } from './components/MainMenu';
import {
  BonusWordsModal,
  DailyRewardModal,
  HowToPlayModal,
  LevelCompleteModal,
} from './components/Modals';
import { ParticleBurst } from './components/ParticleBurst';
import { SettingsScreen } from './components/SettingsScreen';
import { StatsScreen } from './components/StatsScreen';

const LIGHT_BG = '/src/assets/images/word_master_light_bg_1798026403316.jpg';
const DARK_BG = '/src/assets/images/word_master_dark_bg_1798026403762.jpg';

export default function App() {
  const [save, setSave] = useState<SaveData>(() => loadSaveData());
  const [screen, setScreen] = useState<ScreenName>('menu');
  const [prevScreen, setPrevScreen] = useState<ScreenName>('menu');
  const [activeLevelId, setActiveLevelId] = useState<number>(() => loadSaveData().progressByLang[loadSaveData().language].currentLevel);
  const [isDailyMode, setIsDailyMode] = useState(false);

  const [wheelTokens, setWheelTokens] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<FeedbackState>({ type: 'idle' });
  const [recentWord, setRecentWord] = useState<string | null>(null);
  const [targetMode, setTargetMode] = useState(false);

  const [showDailyReward, setShowDailyReward] = useState(false);
  const [showBonusWords, setShowBonusWords] = useState(false);
  const [showHowToPlay, setShowHowToPlay] = useState(false);
  const [showLevelComplete, setShowLevelComplete] = useState(false);
  const [completedSnapshot, setCompletedSnapshot] = useState<{
    alreadyCompleted: boolean;
    baseReward: number;
    bonusCount: number;
    bonusCoins: number;
  } | null>(null);

  const [burst, setBurst] = useState<{ key: number; variant: 'emerald' | 'gold' | 'celebration' }>({
    key: 0,
    variant: 'emerald',
  });
  const [achievementToast, setAchievementToast] = useState<string | null>(null);
  const [bgFailed, setBgFailed] = useState(false);

  const feedbackTimerRef = useRef<number | null>(null);
  const completeTimerRef = useRef<number | null>(null);

  const t = TRANSLATIONS[save.language];
  const todayStr = getTodayDateString();
  const dailyKey = `${todayStr}_${save.language}`;

  const currentLangProgress = save.progressByLang[save.language];
  const canClaimDailyReward = save.lastDailyRewardDate !== todayStr;
  const dailyChallengeDone = save.dailyCompletedDates.includes(dailyKey);

  const level: LevelData = useMemo(() => {
    if (isDailyMode) return getDailyChallengeLevel(save.language, todayStr);
    return getLevelData(save.language, activeLevelId);
  }, [isDailyMode, save.language, activeLevelId, todayStr]);

  const activeProgress: ActiveLevelProgress = useMemo(() => {
    if (isDailyMode) {
      return save.dailyProgressByKey[dailyKey] ?? createEmptyLevelProgress();
    }
    return currentLangProgress.activeProgress[activeLevelId] ?? createEmptyLevelProgress();
  }, [isDailyMode, save.dailyProgressByKey, dailyKey, currentLangProgress, activeLevelId]);

  // Sync theme class on <html> (mandatory Tailwind v4 dark mode wiring)
  useEffect(() => {
    const root = document.documentElement;
    if (save.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    setBgFailed(false);
  }, [save.theme]);

  // Sync audio manager settings
  useEffect(() => {
    audioManager.updateSettings(save.audio);
  }, [save.audio]);

  // Persist save state to localStorage on changes
  useEffect(() => {
    persistSaveData(save);
  }, [save]);

  // Sync wheel tokens when active level changes
  useEffect(() => {
    setWheelTokens(level.wheelTokens);
    setTargetMode(false);
    setFeedback({ type: 'idle' });
    setRecentWord(null);
  }, [level]);

  // Track play time while actively in the game screen
  useEffect(() => {
    if (screen !== 'game' || showLevelComplete) return;
    const timer = window.setInterval(() => {
      setSave((prev) => ({
        ...prev,
        stats: {
          ...prev.stats,
          totalPlaySeconds: prev.stats.totalPlaySeconds + 1,
        },
      }));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [screen, showLevelComplete]);

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current) window.clearTimeout(feedbackTimerRef.current);
      if (completeTimerRef.current) window.clearTimeout(completeTimerRef.current);
    };
  }, []);

  const flashFeedback = useCallback((next: FeedbackState, duration = 1200) => {
    if (feedbackTimerRef.current) window.clearTimeout(feedbackTimerRef.current);
    setFeedback(next);
    feedbackTimerRef.current = window.setTimeout(() => {
      setFeedback({ type: 'idle' });
    }, duration);
  }, []);

  const triggerBurst = useCallback((variant: 'emerald' | 'gold' | 'celebration') => {
    setBurst((prev) => ({ key: prev.key + 1, variant }));
  }, []);

  const applyAchievements = useCallback((draft: SaveData): SaveData => {
    const newlyUnlocked = checkNewAchievements(draft);
    if (newlyUnlocked.length === 0) return draft;
    let bonusCoins = 0;
    const ids = [...draft.achievementsUnlocked];
    for (const ach of newlyUnlocked) {
      ids.push(ach.id);
      bonusCoins += ach.rewardCoins;
    }
    const firstTitle = TRANSLATIONS[draft.language].achievementCopy[newlyUnlocked[0].id]?.title ?? '';
    setAchievementToast(`${TRANSLATIONS[draft.language].achievementUnlockedToast} ${firstTitle} (+${bonusCoins})`);
    window.setTimeout(() => setAchievementToast(null), 3200);
    return {
      ...draft,
      coins: draft.coins + bonusCoins,
      achievementsUnlocked: ids,
      stats: {
        ...draft.stats,
        totalCoinsEarned: draft.stats.totalCoinsEarned + bonusCoins,
      },
    };
  }, []);

  const updateActiveProgress = useCallback(
    (prev: SaveData, nextLevelProg: ActiveLevelProgress): SaveData => {
      if (isDailyMode) {
        return {
          ...prev,
          dailyProgressByKey: {
            ...prev.dailyProgressByKey,
            [dailyKey]: nextLevelProg,
          },
        };
      }
      const lp = prev.progressByLang[prev.language];
      return {
        ...prev,
        progressByLang: {
          ...prev.progressByLang,
          [prev.language]: {
            ...lp,
            activeProgress: {
              ...lp.activeProgress,
              [activeLevelId]: nextLevelProg,
            },
          },
        },
      };
    },
    [isDailyMode, dailyKey, activeLevelId]
  );

  const handleCompleteLevel = useCallback(
    (lvl: LevelData, finalProg: ActiveLevelProgress) => {
      setSave((prev) => {
        const alreadyCompleted = lvl.isDaily
          ? prev.dailyCompletedDates.includes(dailyKey)
          : prev.progressByLang[prev.language].completedLevels.includes(lvl.id);

        const baseReward = alreadyCompleted ? 0 : lvl.rewardCoins;
        const bonusCount = finalProg.foundBonusWords.length;
        const bonusCoins = bonusCount * BONUS_WORD_REWARD;

        setCompletedSnapshot({
          alreadyCompleted,
          baseReward: lvl.rewardCoins,
          bonusCount,
          bonusCoins,
        });

        let next: SaveData = updateActiveProgress(prev, finalProg);

        if (lvl.isDaily) {
          next = {
            ...next,
            coins: next.coins + baseReward,
            dailyCompletedDates: alreadyCompleted
              ? next.dailyCompletedDates
              : [...next.dailyCompletedDates, dailyKey],
            stats: {
              ...next.stats,
              totalCoinsEarned: next.stats.totalCoinsEarned + baseReward,
              dailyChallengesCompleted: alreadyCompleted
                ? next.stats.dailyChallengesCompleted
                : next.stats.dailyChallengesCompleted + 1,
            },
          };
        } else {
          const lp = next.progressByLang[next.language];
          const completedLevels = alreadyCompleted
            ? lp.completedLevels
            : [...lp.completedLevels, lvl.id];
          const nextCurrent = Math.max(lp.currentLevel, Math.min(TOTAL_LEVELS, lvl.id + 1));
          const isHard = lvl.tier === 'hard' || lvl.tier === 'expert';

          next = {
            ...next,
            coins: next.coins + baseReward,
            progressByLang: {
              ...next.progressByLang,
              [next.language]: {
                ...lp,
                currentLevel: nextCurrent,
                completedLevels,
              },
            },
            stats: {
              ...next.stats,
              totalCoinsEarned: next.stats.totalCoinsEarned + baseReward,
              hardLevelsCompleted:
                !alreadyCompleted && isHard
                  ? next.stats.hardLevelsCompleted + 1
                  : next.stats.hardLevelsCompleted,
            },
          };
        }

        return applyAchievements(next);
      });

      if (completeTimerRef.current) window.clearTimeout(completeTimerRef.current);
      completeTimerRef.current = window.setTimeout(() => {
        audioManager.playLevelComplete();
        triggerBurst('celebration');
        setShowLevelComplete(true);
      }, 600);
    },
    [dailyKey, updateActiveProgress, applyAchievements, triggerBurst]
  );

  const handleSubmitWord = useCallback(
    (selectedTokens: string[]) => {
      const result = validateConnectedWord(
        selectedTokens,
        level,
        activeProgress.foundWords,
        activeProgress.foundBonusWords
      );

      if (result.status === 'too_short') {
        if (selectedTokens.length >= 2) {
          audioManager.playInvalidWord();
          flashFeedback({ type: 'too_short', text: t.tooShortToast }, 900);
        }
        return;
      }

      if (result.status === 'invalid') {
        audioManager.playInvalidWord();
        flashFeedback({ type: 'invalid', text: `${result.word} — ${t.invalidWordToast}` }, 1050);
        setSave((prev) => ({
          ...prev,
          stats: { ...prev.stats, currentStreak: 0 },
        }));
        return;
      }

      if (result.status === 'duplicate_main' || result.status === 'duplicate_bonus') {
        audioManager.playDuplicateWord();
        flashFeedback({ type: 'duplicate', text: t.alreadyFoundToast }, 950);
        return;
      }

      if (result.status === 'bonus_found') {
        audioManager.playValidWord(true);
        audioManager.playCoin();
        triggerBurst('gold');
        flashFeedback({
          type: 'bonus',
          text: `${t.bonusFoundToast} +${BONUS_WORD_REWARD}`,
        });

        const nextProg: ActiveLevelProgress = {
          ...activeProgress,
          foundBonusWords: [...activeProgress.foundBonusWords, result.word],
        };

        setSave((prev) => {
          const nextStreak = prev.stats.currentStreak + 1;
          const draft: SaveData = {
            ...updateActiveProgress(prev, nextProg),
            coins: prev.coins + BONUS_WORD_REWARD,
            stats: {
              ...prev.stats,
              totalWordsFound: prev.stats.totalWordsFound + 1,
              totalBonusWordsFound: prev.stats.totalBonusWordsFound + 1,
              totalCoinsEarned: prev.stats.totalCoinsEarned + BONUS_WORD_REWARD,
              currentStreak: nextStreak,
              bestStreak: Math.max(prev.stats.bestStreak, nextStreak),
            },
          };
          return applyAchievements(draft);
        });
        return;
      }

      // Main crossword word discovered!
      audioManager.playValidWord(false);
      triggerBurst('emerald');
      setRecentWord(result.word);
      flashFeedback({ type: 'found', text: result.word }, 900);

      const nextFound = [...activeProgress.foundWords, result.word];
      const nextProg: ActiveLevelProgress = {
        ...activeProgress,
        foundWords: nextFound,
      };

      const isNowComplete = nextFound.length >= level.placedWords.length;

      setSave((prev) => {
        const nextStreak = prev.stats.currentStreak + 1;
        const draft: SaveData = {
          ...updateActiveProgress(prev, nextProg),
          stats: {
            ...prev.stats,
            totalWordsFound: prev.stats.totalWordsFound + 1,
            currentStreak: nextStreak,
            bestStreak: Math.max(prev.stats.bestStreak, nextStreak),
          },
        };
        return applyAchievements(draft);
      });

      if (isNowComplete) {
        handleCompleteLevel(level, nextProg);
      }
    },
    [level, activeProgress, t, flashFeedback, triggerBurst, updateActiveProgress, applyAchievements, handleCompleteLevel]
  );

  const handleShuffle = useCallback(() => {
    audioManager.playShuffle();
    setWheelTokens((prev) => {
      if (prev.length <= 1) return prev;
      const arr = prev.slice();
      for (let attempt = 0; attempt < 4; attempt++) {
        for (let i = arr.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [arr[i], arr[j]] = [arr[j], arr[i]];
        }
        if (arr.join('') !== prev.join('')) break;
      }
      return arr;
    });
  }, []);

  const getUnrevealedCells = useCallback(() => {
    const foundSet = new Set(activeProgress.foundWords);
    const revealedSet = new Set(activeProgress.revealedCells);
    return level.cells.filter(
      (c) => !revealedSet.has(c.key) && !c.wordIds.some((wid) => foundSet.has(level.placedWords[wid]?.word))
    );
  }, [level, activeProgress]);

  const checkAutoCompleteWords = useCallback(
    (revealedKeys: string[]): ActiveLevelProgress => {
      const revealedSet = new Set(revealedKeys);
      const nextFound = [...activeProgress.foundWords];
      for (const pw of level.placedWords) {
        if (nextFound.includes(pw.word)) continue;
        const dr = pw.direction === 'down' ? 1 : 0;
        const dc = pw.direction === 'across' ? 1 : 0;
        const allOpen = pw.tokens.every((_, i) => {
          const key = `${pw.row + dr * i},${pw.col + dc * i}`;
          return revealedSet.has(key);
        });
        if (allOpen) {
          nextFound.push(pw.word);
        }
      }
      return {
        ...activeProgress,
        foundWords: nextFound,
        revealedCells: revealedKeys,
      };
    },
    [level, activeProgress]
  );

  const handleHintLetter = useCallback(() => {
    audioManager.unlock();
    const candidates = getUnrevealedCells();
    if (candidates.length === 0) return;
    if (save.coins < COIN_COSTS.HINT_LETTER) {
      audioManager.playInvalidWord();
      flashFeedback({ type: 'invalid', text: t.notEnoughCoins }, 1100);
      return;
    }

    const chosen = candidates[Math.floor(Math.random() * candidates.length)];
    const nextRevealed = [...activeProgress.revealedCells, chosen.key];
    const nextProg = checkAutoCompleteWords(nextRevealed);
    audioManager.playHint();
    setTargetMode(false);

    setSave((prev) => ({
      ...updateActiveProgress(prev, nextProg),
      coins: prev.coins - COIN_COSTS.HINT_LETTER,
    }));

    if (nextProg.foundWords.length >= level.placedWords.length) {
      handleCompleteLevel(level, nextProg);
    }
  }, [getUnrevealedCells, save.coins, activeProgress, checkAutoCompleteWords, level, t, flashFeedback, updateActiveProgress, handleCompleteLevel]);

  const handleHintTargetToggle = useCallback(() => {
    audioManager.unlock();
    if (targetMode) {
      setTargetMode(false);
      return;
    }
    if (save.coins < COIN_COSTS.HINT_TARGET) {
      audioManager.playInvalidWord();
      flashFeedback({ type: 'invalid', text: t.notEnoughCoins }, 1100);
      return;
    }
    audioManager.playButtonTap();
    setTargetMode(true);
  }, [targetMode, save.coins, t, flashFeedback]);

  const handleTargetCellTap = useCallback(
    (cellKey: string) => {
      if (!targetMode || save.coins < COIN_COSTS.HINT_TARGET) return;
      const nextRevealed = [...activeProgress.revealedCells, cellKey];
      const nextProg = checkAutoCompleteWords(nextRevealed);
      audioManager.playHint();
      setTargetMode(false);

      setSave((prev) => ({
        ...updateActiveProgress(prev, nextProg),
        coins: prev.coins - COIN_COSTS.HINT_TARGET,
      }));

      if (nextProg.foundWords.length >= level.placedWords.length) {
        handleCompleteLevel(level, nextProg);
      }
    },
    [targetMode, save.coins, activeProgress, checkAutoCompleteWords, level, updateActiveProgress, handleCompleteLevel]
  );

  const handleHintWord = useCallback(() => {
    audioManager.unlock();
    const unfoundWords = level.placedWords.filter((pw) => !activeProgress.foundWords.includes(pw.word));
    if (unfoundWords.length === 0) return;
    if (save.coins < COIN_COSTS.HINT_WORD) {
      audioManager.playInvalidWord();
      flashFeedback({ type: 'invalid', text: t.notEnoughCoins }, 1100);
      return;
    }

    const chosen = unfoundWords[0];
    audioManager.playHint();
    triggerBurst('emerald');
    setRecentWord(chosen.word);
    setTargetMode(false);

    const nextProg: ActiveLevelProgress = {
      ...activeProgress,
      foundWords: [...activeProgress.foundWords, chosen.word],
    };

    setSave((prev) => ({
      ...updateActiveProgress(prev, nextProg),
      coins: prev.coins - COIN_COSTS.HINT_WORD,
      stats: {
        ...prev.stats,
        totalWordsFound: prev.stats.totalWordsFound + 1,
      },
    }));

    if (nextProg.foundWords.length >= level.placedWords.length) {
      handleCompleteLevel(level, nextProg);
    }
  }, [level, activeProgress, save.coins, t, flashFeedback, triggerBurst, updateActiveProgress, handleCompleteLevel]);

  const handleClaimDailyReward = () => {
    if (!canClaimDailyReward) return;
    const rewardIdx = save.dailyRewardStreak % 7;
    const amount = DAILY_REWARD_LADDER[rewardIdx];
    audioManager.unlock();
    audioManager.playCoin();
    triggerBurst('gold');

    setSave((prev) =>
      applyAchievements({
        ...prev,
        coins: prev.coins + amount,
        lastDailyRewardDate: todayStr,
        dailyRewardStreak: prev.dailyRewardStreak + 1,
        stats: {
          ...prev.stats,
          totalCoinsEarned: prev.stats.totalCoinsEarned + amount,
        },
      })
    );
  };

  const handleChangeLanguage = (lang: Language) => {
    audioManager.playButtonTap();
    setSave((prev) => ({
      ...prev,
      language: lang,
    }));
    setActiveLevelId(save.progressByLang[lang].currentLevel);
  };

  const handleChangeTheme = (theme: ThemeMode) => {
    audioManager.playButtonTap();
    setSave((prev) => ({ ...prev, theme }));
  };

  const handleChangeAudio = (audio: AudioSettings) => {
    setSave((prev) => ({ ...prev, audio }));
  };

  const handleResetProgress = () => {
    const fresh = clearSaveData();
    setSave(fresh);
    setActiveLevelId(1);
    setIsDailyMode(false);
    setShowLevelComplete(false);
    setScreen('menu');
  };

  const handleStartLevel = (id: number) => {
    audioManager.unlock();
    audioManager.playButtonTap();
    setIsDailyMode(false);
    setActiveLevelId(id);
    setShowLevelComplete(false);
    setScreen('game');
  };

  const handleStartDaily = () => {
    audioManager.unlock();
    audioManager.playButtonTap();
    setIsDailyMode(true);
    setShowLevelComplete(false);
    setScreen('game');
  };

  const handleReplay = () => {
    setShowLevelComplete(false);
    setSave((prev) => updateActiveProgress(prev, createEmptyLevelProgress()));
  };

  const handleNextLevel = () => {
    setShowLevelComplete(false);
    if (activeLevelId < TOTAL_LEVELS) {
      setActiveLevelId((id) => id + 1);
    } else {
      setScreen('menu');
    }
  };

  return (
    <div className="relative min-h-[100dvh] w-full overflow-x-hidden bg-[#F4F1EA] dark:bg-[#101715] text-[#1B2A26] dark:text-[#F2EFE9] transition-colors duration-200">
      {/* Subtle tactile atmospheric background image with zero-broken-image fallback */}
      {!bgFailed && (
        <img
          src={save.theme === 'dark' ? DARK_BG : LIGHT_BG}
          alt=""
          referrerPolicy="no-referrer"
          onError={() => setBgFailed(true)}
          className="pointer-events-none fixed inset-0 w-full h-full object-cover opacity-55 dark:opacity-75 select-none"
          aria-hidden="true"
        />
      )}

      {/* Main app screen layer */}
      <div className="relative z-10 min-h-[100dvh] w-full">
        {screen === 'menu' && (
          <MainMenu
            t={t}
            language={save.language}
            coins={save.coins}
            currentLevel={currentLangProgress.currentLevel}
            completedCount={currentLangProgress.completedLevels.length}
            dailyChallengeDone={dailyChallengeDone}
            canClaimDailyReward={canClaimDailyReward}
            onPlay={() => handleStartLevel(currentLangProgress.currentLevel)}
            onOpenLevels={() => {
              audioManager.playButtonTap();
              setScreen('levels');
            }}
            onOpenDailyChallenge={handleStartDaily}
            onOpenDailyReward={() => {
              audioManager.playButtonTap();
              setShowDailyReward(true);
            }}
            onOpenStats={() => {
              audioManager.playButtonTap();
              setScreen('stats');
            }}
            onOpenSettings={() => {
              audioManager.playButtonTap();
              setPrevScreen('menu');
              setScreen('settings');
            }}
            onOpenHowToPlay={() => {
              audioManager.playButtonTap();
              setShowHowToPlay(true);
            }}
            onChangeLanguage={handleChangeLanguage}
          />
        )}

        {screen === 'game' && (
          <GameScreen
            t={t}
            level={level}
            progress={activeProgress}
            wheelTokens={wheelTokens}
            coins={save.coins}
            feedback={feedback}
            recentWord={recentWord}
            targetMode={targetMode}
            onBack={() => {
              audioManager.playButtonTap();
              setScreen('menu');
            }}
            onOpenSettings={() => {
              audioManager.playButtonTap();
              setPrevScreen('game');
              setScreen('settings');
            }}
            onOpenBonusWords={() => {
              audioManager.playButtonTap();
              setShowBonusWords(true);
            }}
            onSubmitWord={handleSubmitWord}
            onShuffle={handleShuffle}
            onHintLetter={handleHintLetter}
            onHintTargetToggle={handleHintTargetToggle}
            onHintWord={handleHintWord}
            onCellTap={handleTargetCellTap}
          />
        )}

        {screen === 'levels' && (
          <LevelSelect
            t={t}
            currentLevel={currentLangProgress.currentLevel}
            completedLevels={currentLangProgress.completedLevels}
            onSelectLevel={handleStartLevel}
            onBack={() => {
              audioManager.playButtonTap();
              setScreen('menu');
            }}
          />
        )}

        {screen === 'settings' && (
          <SettingsScreen
            t={t}
            language={save.language}
            theme={save.theme}
            audio={save.audio}
            onChangeLanguage={handleChangeLanguage}
            onChangeTheme={handleChangeTheme}
            onChangeAudio={handleChangeAudio}
            onResetProgress={handleResetProgress}
            onBack={() => {
              audioManager.playButtonTap();
              setScreen(prevScreen);
            }}
          />
        )}

        {screen === 'stats' && (
          <StatsScreen
            t={t}
            save={save}
            onBack={() => {
              audioManager.playButtonTap();
              setScreen('menu');
            }}
          />
        )}
      </div>

      {/* Modals */}
      {showDailyReward && (
        <DailyRewardModal
          t={t}
          streak={save.dailyRewardStreak}
          canClaim={canClaimDailyReward}
          onClaim={handleClaimDailyReward}
          onClose={() => setShowDailyReward(false)}
        />
      )}

      {showBonusWords && (
        <BonusWordsModal
          t={t}
          foundBonusWords={activeProgress.foundBonusWords}
          totalBonusAvailable={level.bonusWords.length}
          onClose={() => setShowBonusWords(false)}
        />
      )}

      {showHowToPlay && (
        <HowToPlayModal t={t} onClose={() => setShowHowToPlay(false)} />
      )}

      {showLevelComplete && completedSnapshot && (
        <LevelCompleteModal
          t={t}
          isDaily={isDailyMode}
          levelId={level.id}
          baseReward={completedSnapshot.baseReward}
          bonusCount={completedSnapshot.bonusCount}
          bonusCoins={completedSnapshot.bonusCoins}
          alreadyCompleted={completedSnapshot.alreadyCompleted}
          hasNextLevel={activeLevelId < TOTAL_LEVELS}
          onNext={handleNextLevel}
          onReplay={handleReplay}
          onMenu={() => {
            setShowLevelComplete(false);
            setScreen('menu');
          }}
        />
      )}

      {/* Achievement unlock toast */}
      {achievementToast && (
        <div
          className="fixed top-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-2xl bg-[#185C4B] text-white font-semibold text-sm shadow-xl flex items-center gap-2 whitespace-nowrap animate-float-up-fade"
          role="status"
        >
          <Award className="w-4 h-4 text-[#F0C165]" />
          <span>{achievementToast}</span>
        </div>
      )}

      {/* Compositor-only particle bursts */}
      <ParticleBurst burstKey={burst.key} variant={burst.variant} />
    </div>
  );
}
