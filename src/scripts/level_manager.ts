import { EN_WORDS } from '../data/dictionaries/en';
import { RU_WORDS } from '../data/dictionaries/ru';
import { tokenizeWord, UZ_WORDS } from '../data/dictionaries/uz';
import {
  DifficultyTier,
  GridCell,
  Language,
  LevelData,
  PlacedWord,
  WordDirection,
} from '../types/game';

export const TOTAL_LEVELS = 1000;

export function getTierForLevel(levelId: number): DifficultyTier {
  if (levelId <= 100) return 'beginner';
  if (levelId <= 300) return 'easy';
  if (levelId <= 600) return 'medium';
  if (levelId <= 850) return 'hard';
  return 'expert';
}

export function getTierReward(tier: DifficultyTier): number {
  switch (tier) {
    case 'beginner':
      return 30;
    case 'easy':
      return 40;
    case 'medium':
      return 50;
    case 'hard':
      return 65;
    case 'expert':
      return 80;
  }
}

interface DictEntry {
  word: string;
  tokens: string[];
  counts: Map<string, number>;
}

const dictCache: Partial<Record<Language, DictEntry[]>> = {};
const anchorPoolCache: Partial<Record<Language, Record<DifficultyTier, DictEntry[]>>> = {};
const subwordCache: Map<string, DictEntry[]> = new Map();

function buildCounts(tokens: string[]): Map<string, number> {
  const m = new Map<string, number>();
  for (const t of tokens) {
    m.set(t, (m.get(t) ?? 0) + 1);
  }
  return m;
}

function canForm(candidate: Map<string, number>, pool: Map<string, number>): boolean {
  for (const [k, v] of candidate.entries()) {
    if ((pool.get(k) ?? 0) < v) return false;
  }
  return true;
}

export function getDictionary(language: Language): DictEntry[] {
  if (dictCache[language]) return dictCache[language]!;
  const raw = language === 'en' ? EN_WORDS : language === 'uz' ? UZ_WORDS : RU_WORDS;
  const seen = new Set<string>();
  const entries: DictEntry[] = [];
  for (const w of raw) {
    const tokens = tokenizeWord(w, language);
    if (tokens.length < 3 || tokens.length > 7) continue;
    const canonical = tokens.join('');
    if (seen.has(canonical)) continue;
    seen.add(canonical);
    entries.push({
      word: canonical,
      tokens,
      counts: buildCounts(tokens),
    });
  }
  dictCache[language] = entries;
  return entries;
}

function getSubwords(language: Language, anchor: DictEntry): DictEntry[] {
  const key = `${language}:${anchor.word}`;
  const cached = subwordCache.get(key);
  if (cached) return cached;
  const dict = getDictionary(language);
  const subs = dict.filter(
    (entry) => entry.tokens.length <= anchor.tokens.length && canForm(entry.counts, anchor.counts)
  );
  subwordCache.set(key, subs);
  return subs;
}

// Hand-picked iconic starter words for first impression levels
const CURATED_STARTERS: Record<Language, string[]> = {
  en: ['PLAY', 'STAR', 'TEAM', 'WORD', 'HOME', 'LAKE', 'TIME', 'GAME', 'MOON', 'ROSE', 'FIRE', 'WIND', 'RAIN', 'LEAF', 'BIRD', 'SAND'],
  uz: ['OLMA', 'ANOR', 'BAXT', 'DARS', 'ORZU', 'OYNA', 'YURT', 'TOZA', 'SAVOL', 'SHAM', 'TOGʻ', 'BOL', 'QOR', 'CHOR', 'KUL', 'SOAT'],
  ru: ['МОРЕ', 'СВЕТ', 'СОН', 'РОЗА', 'ЛЕТО', 'МИР', 'КРАЙ', 'РУКА', 'СТОЛ', 'ЛУНА', 'ДЕНЬ', 'ПЕСНЯ', 'ВЕТЕР', 'ВЕСНА', 'ПАРУС', 'СОРТ'],
};

// Build curated anchor pools per difficulty tier using real dictionary entries that actually yield valid sub-words!
function getAnchorPools(language: Language): Record<DifficultyTier, DictEntry[]> {
  if (anchorPoolCache[language]) return anchorPoolCache[language]!;
  const dict = getDictionary(language);
  const starterSet = new Set(CURATED_STARTERS[language].map((w) => tokenizeWord(w, language).join('')));

  // Only keep anchors that produce at least 2 valid dictionary sub-words (so every puzzle is a real crossword!)
  const qualified: Array<{ entry: DictEntry; subCount: number }> = [];
  const dictByLen = dict.filter((e) => e.tokens.length >= 4 && e.tokens.length <= 7);

  // Fast pre-index: group 3+ char words by length
  for (const entry of dictByLen) {
    let subCount = 0;
    for (let i = 0; i < dict.length; i++) {
      const c = dict[i];
      if (c.tokens.length <= entry.tokens.length && canForm(c.counts, entry.counts)) {
        subCount++;
        if (subCount >= 4) break;
      }
    }
    if (subCount >= 2) {
      qualified.push({ entry, subCount });
    }
  }

  // Sort starters first, then by richness
  const beginner: DictEntry[] = [];
  const easy: DictEntry[] = [];
  const medium: DictEntry[] = [];
  const hard: DictEntry[] = [];
  const expert: DictEntry[] = [];

  const qualifiedSet = new Set(qualified.map((q) => q.entry.word));
  for (const starter of CURATED_STARTERS[language]) {
    const tokenKey = tokenizeWord(starter, language).join('');
    if (!qualifiedSet.has(tokenKey)) continue;
    const found = dict.find((e) => e.word === tokenKey);
    if (found) {
      beginner.push(found);
    }
  }

  for (const { entry, subCount } of qualified) {
    const len = entry.tokens.length;
    if (starterSet.has(entry.word)) continue;
    if (len === 4 && subCount >= 2) {
      beginner.push(entry);
    } else if (len === 4 || (len === 5 && subCount <= 3)) {
      easy.push(entry);
    } else if (len === 5) {
      medium.push(entry);
    } else if (len === 6) {
      hard.push(entry);
    } else if (len === 7) {
      expert.push(entry);
    }
  }

  // Ensure every tier has healthy fallback entries
  const ensureNonEmpty = (arr: DictEntry[], fallback: DictEntry[]) => (arr.length > 0 ? arr : fallback);
  const pools: Record<DifficultyTier, DictEntry[]> = {
    beginner: ensureNonEmpty(beginner, easy.length > 0 ? easy : dictByLen.slice(0, 30)),
    easy: ensureNonEmpty(easy, beginner.length > 0 ? beginner : dictByLen.slice(0, 50)),
    medium: ensureNonEmpty(medium, easy.length > 0 ? easy : dictByLen.slice(0, 60)),
    hard: ensureNonEmpty(hard, medium.length > 0 ? medium : dictByLen.slice(0, 60)),
    expert: ensureNonEmpty(expert, hard.length > 0 ? hard : dictByLen.slice(0, 60)),
  };

  anchorPoolCache[language] = pools;
  return pools;
}

// Deterministic mulberry32 PRNG
function mulberry32(seed: number): () => number {
  let a = seed | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function shuffleWithRng<T>(items: T[], rng: () => number): T[] {
  const arr = items.slice();
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// Validated 2D crossword layout engine
function buildCrossword(
  selectedWords: DictEntry[]
): { placedWords: PlacedWord[]; rows: number; cols: number; cells: GridCell[] } {
  const sorted = selectedWords.slice().sort((a, b) => b.tokens.length - a.tokens.length);
  const grid = new Map<string, string>(); // "r,c" -> token
  const placed: PlacedWord[] = [];

  const getCell = (r: number, c: number) => grid.get(`${r},${c}`);
  const setCell = (r: number, c: number, tok: string) => grid.set(`${r},${c}`, tok);

  const canPlace = (tokens: string[], row: number, col: number, dir: WordDirection): number => {
    const dr = dir === 'down' ? 1 : 0;
    const dc = dir === 'across' ? 1 : 0;
    const pr = dir === 'across' ? 1 : 0;
    const pc = dir === 'down' ? 1 : 0;

    // Must not have letter immediately before start or immediately after end
    if (getCell(row - dr, col - dc) !== undefined) return -1;
    if (getCell(row + dr * tokens.length, col + dc * tokens.length) !== undefined) return -1;

    let intersections = 0;
    for (let i = 0; i < tokens.length; i++) {
      const r = row + dr * i;
      const c = col + dc * i;
      const existing = getCell(r, c);
      if (existing !== undefined) {
        if (existing !== tokens[i]) return -1;
        intersections++;
      } else {
        // Ensure no illegal parallel side-by-side contact
        if (getCell(r + pr, c + pc) !== undefined) return -1;
        if (getCell(r - pr, c - pc) !== undefined) return -1;
      }
    }
    return intersections;
  };

  const placeWord = (entry: DictEntry, row: number, col: number, dir: WordDirection) => {
    const dr = dir === 'down' ? 1 : 0;
    const dc = dir === 'across' ? 1 : 0;
    for (let i = 0; i < entry.tokens.length; i++) {
      setCell(row + dr * i, col + dc * i, entry.tokens[i]);
    }
    placed.push({
      word: entry.word,
      tokens: entry.tokens,
      row,
      col,
      direction: dir,
    });
  };

  if (sorted.length > 0) {
    placeWord(sorted[0], 0, 0, 'across');
  }

  for (let wIdx = 1; wIdx < sorted.length; wIdx++) {
    const entry = sorted[wIdx];
    let best: { row: number; col: number; dir: WordDirection; score: number } | null = null;

    for (const p of placed) {
      const candidateDir: WordDirection = p.direction === 'across' ? 'down' : 'across';
      const pdr = p.direction === 'down' ? 1 : 0;
      const pdc = p.direction === 'across' ? 1 : 0;
      const cdr = candidateDir === 'down' ? 1 : 0;
      const cdc = candidateDir === 'across' ? 1 : 0;

      for (let i = 0; i < p.tokens.length; i++) {
        const pr = p.row + pdr * i;
        const pc = p.col + pdc * i;
        for (let j = 0; j < entry.tokens.length; j++) {
          if (p.tokens[i] !== entry.tokens[j]) continue;
          const r = pr - cdr * j;
          const c = pc - cdc * j;
          const hits = canPlace(entry.tokens, r, c, candidateDir);
          if (hits > 0) {
            // Prefer compact bounding box and multiple intersections
            let minR = r;
            let maxR = r + cdr * (entry.tokens.length - 1);
            let minC = c;
            let maxC = c + cdc * (entry.tokens.length - 1);
            for (const key of grid.keys()) {
              const [gr, gc] = key.split(',').map(Number);
              if (gr < minR) minR = gr;
              if (gr > maxR) maxR = gr;
              if (gc < minC) minC = gc;
              if (gc > maxC) maxC = gc;
            }
            const area = (maxR - minR + 1) * (maxC - minC + 1);
            const score = hits * 40 - area;
            if (!best || score > best.score) {
              best = { row: r, col: c, dir: candidateDir, score };
            }
          }
        }
      }
    }

    if (best) {
      placeWord(entry, best.row, best.col, best.dir);
    }
  }

  // Normalize coordinates so top-left starts at (0, 0)
  let minR = Infinity;
  let maxR = -Infinity;
  let minC = Infinity;
  let maxC = -Infinity;
  for (const p of placed) {
    const endR = p.row + (p.direction === 'down' ? p.tokens.length - 1 : 0);
    const endC = p.col + (p.direction === 'across' ? p.tokens.length - 1 : 0);
    if (p.row < minR) minR = p.row;
    if (endR > maxR) maxR = endR;
    if (p.col < minC) minC = p.col;
    if (endC > maxC) maxC = endC;
  }

  const normalizedWords: PlacedWord[] = placed.map((p) => ({
    ...p,
    row: p.row - minR,
    col: p.col - minC,
  }));

  const rows = placed.length > 0 ? maxR - minR + 1 : 0;
  const cols = placed.length > 0 ? maxC - minC + 1 : 0;

  const cellMap = new Map<string, GridCell>();
  normalizedWords.forEach((pw, wordId) => {
    const dr = pw.direction === 'down' ? 1 : 0;
    const dc = pw.direction === 'across' ? 1 : 0;
    pw.tokens.forEach((token, idx) => {
      const r = pw.row + dr * idx;
      const c = pw.col + dc * idx;
      const key = `${r},${c}`;
      const existing = cellMap.get(key);
      if (existing) {
        if (!existing.wordIds.includes(wordId)) existing.wordIds.push(wordId);
      } else {
        cellMap.set(key, { row: r, col: c, token, key, wordIds: [wordId] });
      }
    });
  });

  return {
    placedWords: normalizedWords,
    rows,
    cols,
    cells: Array.from(cellMap.values()),
  };
}

function getTargetWordCount(tier: DifficultyTier, available: number, rng: () => number): number {
  const ranges: Record<DifficultyTier, [number, number]> = {
    beginner: [2, 4],
    easy: [3, 5],
    medium: [4, 6],
    hard: [5, 7],
    expert: [5, 8],
  };
  const [minW, maxW] = ranges[tier];
  const desired = minW + Math.floor(rng() * (maxW - minW + 1));
  return Math.max(1, Math.min(desired, available));
}

const levelMemo = new Map<string, LevelData>();

export function getLevelData(language: Language, levelId: number): LevelData {
  const clampedId = Math.max(1, Math.min(TOTAL_LEVELS, Math.floor(levelId)));
  const memoKey = `${language}:${clampedId}`;
  const cached = levelMemo.get(memoKey);
  if (cached) return cached;

  const tier = getTierForLevel(clampedId);
  const pools = getAnchorPools(language);
  const pool = pools[tier];

  // Deterministic seed unique per language + level
  const rng = mulberry32(hashString(`WORD_MASTER_${language}_LVL_${clampedId}`));

  // Pick anchor word (first levels follow curated starter sequence strictly!)
  const poolIndex =
    tier === 'beginner' && clampedId <= pool.length
      ? clampedId - 1
      : (clampedId * 37 + Math.floor(rng() * 17)) % pool.length;
  const anchor = pool[poolIndex];

  const allSubs = getSubwords(language, anchor);
  // Always include the anchor word itself in the crossword main words
  const otherSubs = shuffleWithRng(
    allSubs.filter((s) => s.word !== anchor.word),
    rng
  );

  // Prefer longer words mixed with 3-letter connectors so puzzles feel clever and varied
  otherSubs.sort((a, b) => {
    const scoreA = a.tokens.length + (rng() - 0.5) * 1.4;
    const scoreB = b.tokens.length + (rng() - 0.5) * 1.4;
    return scoreB - scoreA;
  });

  const targetCount = getTargetWordCount(tier, allSubs.length, rng);
  const candidateMain: DictEntry[] = [anchor, ...otherSubs.slice(0, Math.max(targetCount + 4, 10))];

  const layout = buildCrossword(candidateMain);
  const cappedWords = layout.placedWords.slice(0, Math.max(targetCount, 2));

  // If trimming happened, re-build cleanly so grid bounding box is strictly tight and validated
  const finalEntries = cappedWords.map((pw) => ({
    word: pw.word,
    tokens: pw.tokens,
    counts: buildCounts(pw.tokens),
  }));
  const finalLayout =
    cappedWords.length < layout.placedWords.length ? buildCrossword(finalEntries) : layout;

  const mainWordSet = new Set(finalLayout.placedWords.map((pw) => pw.word));
  const bonusWords = allSubs
    .map((s) => s.word)
    .filter((w) => !mainWordSet.has(w))
    .sort((a, b) => a.length - b.length || a.localeCompare(b));

  const wheelTokens = shuffleWithRng(anchor.tokens, rng);

  const level: LevelData = {
    id: clampedId,
    language,
    tier,
    wheelTokens,
    anchorWord: anchor.word,
    placedWords: finalLayout.placedWords,
    bonusWords,
    rows: finalLayout.rows,
    cols: finalLayout.cols,
    cells: finalLayout.cells,
    rewardCoins: getTierReward(tier),
  };

  levelMemo.set(memoKey, level);
  return level;
}

export function getTodayDateString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getDailyChallengeLevel(language: Language, dateStr?: string): LevelData {
  const today = dateStr ?? getTodayDateString();
  const memoKey = `daily:${language}:${today}`;
  const cached = levelMemo.get(memoKey);
  if (cached) return cached;

  const rng = mulberry32(hashString(`WORD_MASTER_DAILY_${language}_${today}`));
  const pools = getAnchorPools(language);
  const dailyPool = [...pools.medium, ...pools.hard, ...pools.expert];
  const anchor = dailyPool[Math.floor(rng() * dailyPool.length)];
  const allSubs = getSubwords(language, anchor);
  const others = shuffleWithRng(
    allSubs.filter((s) => s.word !== anchor.word),
    rng
  );

  const layout = buildCrossword([anchor, ...others.slice(0, 12)]);
  const finalWords = layout.placedWords.slice(0, 7);
  const finalLayout =
    finalWords.length < layout.placedWords.length
      ? buildCrossword(
          finalWords.map((pw) => ({
            word: pw.word,
            tokens: pw.tokens,
            counts: buildCounts(pw.tokens),
          }))
        )
      : layout;

  const mainSet = new Set(finalLayout.placedWords.map((p) => p.word));
  const bonusWords = allSubs
    .map((s) => s.word)
    .filter((w) => !mainSet.has(w))
    .sort((a, b) => a.length - b.length);

  const daily: LevelData = {
    id: 9999,
    isDaily: true,
    dailyDate: today,
    language,
    tier: 'hard',
    wheelTokens: shuffleWithRng(anchor.tokens, rng),
    anchorWord: anchor.word,
    placedWords: finalLayout.placedWords,
    bonusWords,
    rows: finalLayout.rows,
    cols: finalLayout.cols,
    cells: finalLayout.cells,
    rewardCoins: 100,
  };

  levelMemo.set(memoKey, daily);
  return daily;
}
