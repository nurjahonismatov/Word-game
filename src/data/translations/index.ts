import { DifficultyTier, Language } from '../../types/game';

export interface Translations {
  appName: string;
  tagline: string;
  play: string;
  continueLevel: string;
  level: string;
  levels: string;
  dailyChallenge: string;
  dailyCompleted: string;
  dailyReward: string;
  claimReward: string;
  claimedToday: string;
  day: string;
  stats: string;
  achievements: string;
  settings: string;
  language: string;
  back: string;
  coins: string;
  wordCoins: string;
  shuffle: string;
  hintLetter: string;
  hintWord: string;
  hintTarget: string;
  hintTargetPrompt: string;
  cancel: string;
  bonusWords: string;
  bonusWordsEmpty: string;
  bonusFoundToast: string;
  alreadyFoundToast: string;
  invalidWordToast: string;
  tooShortToast: string;
  notEnoughCoins: string;
  levelCompleteTitle: string;
  dailyCompleteTitle: string;
  rewardLabel: string;
  bonusLabel: string;
  totalEarned: string;
  nextLevel: string;
  replayLevel: string;
  menu: string;
  tiers: Record<DifficultyTier, string>;
  statsLabels: {
    completedLevels: string;
    totalWords: string;
    totalCoins: string;
    bestStreak: string;
    playTime: string;
    dailyCompleted: string;
  };
  achievementCopy: Record<string, { title: string; desc: string }>;
  settingsLabels: {
    musicVolume: string;
    sfxVolume: string;
    vibration: string;
    appearance: string;
    lightMode: string;
    darkMode: string;
    resetProgress: string;
    resetConfirmTitle: string;
    resetConfirmBody: string;
    resetConfirmBtn: string;
    about: string;
    aboutBody: string;
    privacy: string;
    privacyBody: string;
  };
  instructionsTitle: string;
  instructionsBody: string;
  achievementUnlockedToast: string;
  tierRange: Record<DifficultyTier, string>;
  completedCount: string;
  unlocked: string;
  claim: string;
  close: string;
  pageLabel: string;
  howToPlay: string;
}

export const LANGUAGE_META: Record<Language, { label: string; native: string; code: string }> = {
  uz: { label: 'Uzbek', native: 'Oʻzbekcha', code: 'UZ' },
  en: { label: 'English', native: 'English', code: 'EN' },
  ru: { label: 'Russian', native: 'Русский', code: 'RU' },
};

export const TRANSLATIONS: Record<Language, Translations> = {
  uz: {
    appName: 'WORD MASTER',
    tagline: 'Harflarni bogʻlang, yashirin soʻzlarni kashf eting',
    play: 'Oʻynash',
    continueLevel: 'Davom etish',
    level: 'Bosqich',
    levels: 'Bosqichlar',
    dailyChallenge: 'Kunlik sinov',
    dailyCompleted: 'Bugun bajarildi',
    dailyReward: 'Kunlik sovgʻa',
    claimReward: 'Sovgʻani olish',
    claimedToday: 'Bugungi sovgʻa olingan',
    day: 'Kun',
    stats: 'Statistika',
    achievements: 'Yutuqlar',
    settings: 'Sozlamalar',
    language: 'Til',
    back: 'Orqaga',
    coins: 'Tanga',
    wordCoins: 'Word Coin',
    shuffle: 'Aralashtirish',
    hintLetter: 'Harf',
    hintWord: 'Soʻz',
    hintTarget: 'Tanlab ochish',
    hintTargetPrompt: 'Ochish uchun krossvorddagi bitta katakni bosing',
    cancel: 'Bekor qilish',
    bonusWords: 'Qoʻshimcha soʻzlar',
    bonusWordsEmpty: 'Qoʻshimcha soʻzlar hali topilmagan. Har bir yangi soʻz sizga tanga beradi.',
    bonusFoundToast: 'Qoʻshimcha soʻz!',
    alreadyFoundToast: 'Bu soʻz allaqachon topilgan',
    invalidWordToast: 'Bunday soʻz roʻyxatda yoʻq',
    tooShortToast: 'Kamida 3 ta harfni ulang',
    notEnoughCoins: 'Tangalar yetarli emas',
    levelCompleteTitle: 'Bosqich bajarildi!',
    dailyCompleteTitle: 'Kunlik sinov bajarildi!',
    rewardLabel: 'Bosqich mukofoti',
    bonusLabel: 'Qoʻshimcha soʻzlar',
    totalEarned: 'Jami olindi',
    nextLevel: 'Keyingi bosqich',
    replayLevel: 'Qayta oʻynash',
    menu: 'Bosh menyu',
    tiers: {
      beginner: 'Boshlangʻich',
      easy: 'Oson',
      medium: 'Oʻrtacha',
      hard: 'Qiyin',
      expert: 'Ekspert',
    },
    tierRange: {
      beginner: '1–100',
      easy: '101–300',
      medium: '301–600',
      hard: '601–850',
      expert: '851–1000',
    },
    statsLabels: {
      completedLevels: 'Bajarilgan bosqichlar',
      totalWords: 'Topilgan soʻzlar',
      totalCoins: 'Jami yigʻilgan tanga',
      bestStreak: 'Eng yaxshi seriya',
      playTime: 'Oʻynalgan vaqt',
      dailyCompleted: 'Kunlik sinovlar',
    },
    achievementCopy: {
      levels_10: { title: 'Birinchi qadam', desc: '10 ta bosqichni yakunlang' },
      levels_100: { title: 'Soʻz ustasi', desc: '100 ta bosqichni yakunlang' },
      levels_500: { title: 'Grandmaster', desc: '500 ta bosqichni yakunlang' },
      words_100: { title: 'Soʻz ovchisi', desc: '100 ta soʻz toping' },
      words_1000: { title: 'Lugʻat boyligi', desc: '1000 ta soʻz toping' },
      bonus_25: { title: 'Zukko izlovchi', desc: '25 ta qoʻshimcha soʻz toping' },
      hard_5: { title: 'Mashaqqat yenguvchi', desc: '5 ta qiyin yoki ekspert bosqichni yeching' },
      daily_5: { title: 'Kunlik odat', desc: '5 ta kunlik sinovni yakunlang' },
    },
    settingsLabels: {
      musicVolume: 'Musiqa ovozi',
      sfxVolume: 'Effektlar ovozi',
      vibration: 'Tebranish',
      appearance: 'Koʻrinish',
      lightMode: 'Yorugʻ rejim',
      darkMode: 'Tungi rejim',
      resetProgress: 'Natijalarni tozalash',
      resetConfirmTitle: 'Natijalarni tozalaysizmi?',
      resetConfirmBody: 'Barcha bosqichlar, tangalar, yutuqlar va statistika qurilmangizdan oʻchiriladi.',
      resetConfirmBtn: 'Ha, tozalash',
      about: 'Oʻyin haqida',
      aboutBody: 'WORD MASTER — diqqat, xotira va soʻz boyligini rivojlantiruvchi sokin va zamonaviy krossvord oʻyini. Oʻzbek, ingliz va rus tillarida 1000 ta tekshirilgan bosqich.',
      privacy: 'Maxfiylik siyosati',
      privacyBody: 'Barcha oʻyin natijalaringiz, sozlamalaringiz va tangalaringiz faqat qurilmangizning mahalliy xotirasida saqlanadi. Hech qanday shaxsiy maʼlumot tashqi serverlarga yuborilmaydi.',
    },
    instructionsTitle: 'Qanday oʻynaladi?',
    instructionsBody: 'Pastdagi doira ichidagi harflarni barmogʻingiz bilan ulab, yashirin soʻzlarni toping. Qoʻshimcha soʻzlar bonus tangalar keltiradi.',
    achievementUnlockedToast: 'Yutuq ochildi!',
    completedCount: 'bajarilgan',
    unlocked: 'Ochildi',
    claim: 'Olish',
    close: 'Yopish',
    pageLabel: 'Sahifa',
    howToPlay: 'Qoʻllanma',
  },
  en: {
    appName: 'WORD MASTER',
    tagline: 'Connect letters, discover hidden words',
    play: 'Play',
    continueLevel: 'Continue',
    level: 'Level',
    levels: 'Levels',
    dailyChallenge: 'Daily Challenge',
    dailyCompleted: 'Completed today',
    dailyReward: 'Daily Reward',
    claimReward: 'Claim Reward',
    claimedToday: 'Claimed today',
    day: 'Day',
    stats: 'Statistics',
    achievements: 'Achievements',
    settings: 'Settings',
    language: 'Language',
    back: 'Back',
    coins: 'Coins',
    wordCoins: 'Word Coins',
    shuffle: 'Shuffle',
    hintLetter: 'Letter',
    hintWord: 'Word',
    hintTarget: 'Pick Cell',
    hintTargetPrompt: 'Tap any empty crossword tile to reveal its letter',
    cancel: 'Cancel',
    bonusWords: 'Bonus Words',
    bonusWordsEmpty: 'No bonus words found yet. Extra valid words earn bonus coins.',
    bonusFoundToast: 'Bonus word!',
    alreadyFoundToast: 'Already found',
    invalidWordToast: 'Not in word list',
    tooShortToast: 'Connect at least 3 letters',
    notEnoughCoins: 'Not enough coins',
    levelCompleteTitle: 'Level Complete!',
    dailyCompleteTitle: 'Daily Challenge Done!',
    rewardLabel: 'Level reward',
    bonusLabel: 'Bonus words',
    totalEarned: 'Total earned',
    nextLevel: 'Next Level',
    replayLevel: 'Play Again',
    menu: 'Main Menu',
    tiers: {
      beginner: 'Beginner',
      easy: 'Easy',
      medium: 'Medium',
      hard: 'Hard',
      expert: 'Expert',
    },
    tierRange: {
      beginner: '1–100',
      easy: '101–300',
      medium: '301–600',
      hard: '601–850',
      expert: '851–1000',
    },
    statsLabels: {
      completedLevels: 'Completed Levels',
      totalWords: 'Words Discovered',
      totalCoins: 'Total Coins Earned',
      bestStreak: 'Best Streak',
      playTime: 'Playing Time',
      dailyCompleted: 'Daily Challenges',
    },
    achievementCopy: {
      levels_10: { title: 'First Steps', desc: 'Complete 10 levels' },
      levels_100: { title: 'Word Scholar', desc: 'Complete 100 levels' },
      levels_500: { title: 'Grandmaster', desc: 'Complete 500 levels' },
      words_100: { title: 'Word Finder', desc: 'Discover 100 words' },
      words_1000: { title: 'Lexicon Legend', desc: 'Discover 1000 words' },
      bonus_25: { title: 'Keen Eye', desc: 'Find 25 bonus words' },
      hard_5: { title: 'Tough Solver', desc: 'Complete 5 Hard or Expert levels' },
      daily_5: { title: 'Daily Ritual', desc: 'Complete 5 Daily Challenges' },
    },
    settingsLabels: {
      musicVolume: 'Music Volume',
      sfxVolume: 'Sound Effects',
      vibration: 'Vibration',
      appearance: 'Appearance',
      lightMode: 'Light Mode',
      darkMode: 'Dark Mode',
      resetProgress: 'Reset Game Progress',
      resetConfirmTitle: 'Reset all progress?',
      resetConfirmBody: 'All completed levels, coins, achievements, and statistics stored on this device will be cleared.',
      resetConfirmBtn: 'Reset Progress',
      about: 'About WORD MASTER',
      aboutBody: 'WORD MASTER is a calm, tactile word connect puzzle crafted for memory and vocabulary training, with 1000 validated levels across Uzbek, English, and Russian.',
      privacy: 'Privacy Policy',
      privacyBody: 'All progress, settings, and coins are stored exclusively in local storage on your device. No personal data is collected or transmitted.',
    },
    instructionsTitle: 'How to Play',
    instructionsBody: 'Swipe across the letter circles to form words that fill the crossword slots. Extra valid words award bonus coins.',
    achievementUnlockedToast: 'Achievement unlocked!',
    completedCount: 'completed',
    unlocked: 'Unlocked',
    claim: 'Claim',
    close: 'Close',
    pageLabel: 'Page',
    howToPlay: 'Guide',
  },
  ru: {
    appName: 'WORD MASTER',
    tagline: 'Соединяйте буквы и находите скрытые слова',
    play: 'Играть',
    continueLevel: 'Продолжить',
    level: 'Уровень',
    levels: 'Уровни',
    dailyChallenge: 'Ежедневное задание',
    dailyCompleted: 'Пройдено сегодня',
    dailyReward: 'Награда дня',
    claimReward: 'Забрать',
    claimedToday: 'Уже получено',
    day: 'День',
    stats: 'Статистика',
    achievements: 'Достижения',
    settings: 'Настройки',
    language: 'Язык',
    back: 'Назад',
    coins: 'Монеты',
    wordCoins: 'Word Coins',
    shuffle: 'Перемешать',
    hintLetter: 'Буква',
    hintWord: 'Слово',
    hintTarget: 'Выбрать клетку',
    hintTargetPrompt: 'Нажмите на любую пустую клетку кроссворда, чтобы открыть букву',
    cancel: 'Отмена',
    bonusWords: 'Бонусные слова',
    bonusWordsEmpty: 'Бонусные слова пока не найдены. Дополнительные слова приносят монеты.',
    bonusFoundToast: 'Бонусное слово!',
    alreadyFoundToast: 'Слово уже найдено',
    invalidWordToast: 'Нет в словаре уровня',
    tooShortToast: 'Соедините минимум 3 буквы',
    notEnoughCoins: 'Недостаточно монет',
    levelCompleteTitle: 'Уровень пройден!',
    dailyCompleteTitle: 'Задание выполнено!',
    rewardLabel: 'Награда за уровень',
    bonusLabel: 'Бонусные слова',
    totalEarned: 'Всего получено',
    nextLevel: 'Следующий уровень',
    replayLevel: 'Играть снова',
    menu: 'Главное меню',
    tiers: {
      beginner: 'Новичок',
      easy: 'Легкий',
      medium: 'Средний',
      hard: 'Сложный',
      expert: 'Эксперт',
    },
    tierRange: {
      beginner: '1–100',
      easy: '101–300',
      medium: '301–600',
      hard: '601–850',
      expert: '851–1000',
    },
    statsLabels: {
      completedLevels: 'Пройдено уровней',
      totalWords: 'Найдено слов',
      totalCoins: 'Всего монет',
      bestStreak: 'Лучшая серия',
      playTime: 'Время в игре',
      dailyCompleted: 'Ежедневные задания',
    },
    achievementCopy: {
      levels_10: { title: 'Первые шаги', desc: 'Пройдите 10 уровней' },
      levels_100: { title: 'Знаток слов', desc: 'Пройдите 100 уровней' },
      levels_500: { title: 'Гроссмейстер', desc: 'Пройдите 500 уровней' },
      words_100: { title: 'Искатель слов', desc: 'Найдите 100 слов' },
      words_1000: { title: 'Мастер словаря', desc: 'Найдите 1000 слов' },
      bonus_25: { title: 'Зоркий взгляд', desc: 'Найдите 25 бонусных слов' },
      hard_5: { title: 'Покоритель сложных', desc: 'Пройдите 5 сложных или экспертных уровней' },
      daily_5: { title: 'Ежедневный ритм', desc: 'Выполните 5 ежедневных заданий' },
    },
    settingsLabels: {
      musicVolume: 'Громкость музыки',
      sfxVolume: 'Звуковые эффекты',
      vibration: 'Вибрация',
      appearance: 'Оформление',
      lightMode: 'Светлая тема',
      darkMode: 'Тёмная тема',
      resetProgress: 'Сбросить прогресс',
      resetConfirmTitle: 'Сбросить весь прогресс?',
      resetConfirmBody: 'Все пройденные уровни, монеты, достижения и статистика на этом устройстве будут удалены.',
      resetConfirmBtn: 'Сбросить',
      about: 'Об игре',
      aboutBody: 'WORD MASTER — спокойная и элегантная словесная головоломка для тренировки памяти и словарного запаса: 1000 проверенных уровней на узбекском, английском и русском языках.',
      privacy: 'Политика конфиденциальности',
      privacyBody: 'Весь прогресс, настройки и монеты хранятся исключительно в локальной памяти вашего устройства. Личные данные не собираются и не передаются.',
    },
    instructionsTitle: 'Как играть',
    instructionsBody: 'Проводите пальцем по буквам в круге, чтобы составить слова и заполнить кроссворд. Дополнительные слова дают бонусные монеты.',
    achievementUnlockedToast: 'Достижение открыто!',
    completedCount: 'пройдено',
    unlocked: 'Открыто',
    claim: 'Забрать',
    close: 'Закрыть',
    pageLabel: 'Страница',
    howToPlay: 'Правила',
  },
};
