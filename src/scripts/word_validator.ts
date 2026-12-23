import { normalizeUzbekText, tokenizeWord } from '../data/dictionaries/uz';
import { LevelData } from '../types/game';

export type WordValidationResult =
  | { status: 'too_short'; word: string }
  | { status: 'main_found'; word: string }
  | { status: 'bonus_found'; word: string }
  | { status: 'duplicate_main'; word: string }
  | { status: 'duplicate_bonus'; word: string }
  | { status: 'invalid'; word: string };

export function validateConnectedWord(
  selectedTokens: string[],
  level: LevelData,
  foundMainWords: string[],
  foundBonusWords: string[]
): WordValidationResult {
  const joinedRaw = selectedTokens.join('');
  const word =
    level.language === 'uz'
      ? tokenizeWord(normalizeUzbekText(joinedRaw), 'uz').join('')
      : joinedRaw.toUpperCase();

  if (selectedTokens.length < 3) {
    return { status: 'too_short', word };
  }

  const isMain = level.placedWords.some((pw) => pw.word === word);
  if (isMain) {
    if (foundMainWords.includes(word)) {
      return { status: 'duplicate_main', word };
    }
    return { status: 'main_found', word };
  }

  const isBonus = level.bonusWords.includes(word);
  if (isBonus) {
    if (foundBonusWords.includes(word)) {
      return { status: 'duplicate_bonus', word };
    }
    return { status: 'bonus_found', word };
  }

  return { status: 'invalid', word };
}
