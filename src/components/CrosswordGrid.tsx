import React, { useEffect, useMemo, useState } from 'react';
import { LevelData } from '../types/game';

interface CrosswordGridProps {
  level: LevelData;
  foundWords: string[];
  revealedCells: string[];
  recentWord: string | null;
  targetMode: boolean;
  onCellTap: (cellKey: string) => void;
}

export const CrosswordGrid: React.FC<CrosswordGridProps> = ({
  level,
  foundWords,
  revealedCells,
  recentWord,
  targetMode,
  onCellTap,
}) => {
  const [viewport, setViewport] = useState({
    w: typeof window !== 'undefined' ? window.innerWidth : 390,
    h: typeof window !== 'undefined' ? window.innerHeight : 844,
  });

  useEffect(() => {
    const onResize = () => setViewport({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const cellLookup = useMemo(() => {
    const map = new Map<string, { token: string; isFound: boolean; isRevealed: boolean; isRecent: boolean }>();
    const foundSet = new Set(foundWords);
    const revealedSet = new Set(revealedCells);

    for (const cell of level.cells) {
      const isFound = cell.wordIds.some((wid) => foundSet.has(level.placedWords[wid]?.word));
      const isRecent =
        recentWord !== null &&
        cell.wordIds.some((wid) => level.placedWords[wid]?.word === recentWord);
      const isRevealed = !isFound && revealedSet.has(cell.key);
      map.set(cell.key, {
        token: cell.token,
        isFound,
        isRevealed,
        isRecent,
      });
    }
    return map;
  }, [level, foundWords, revealedCells, recentWord]);

  const maxDim = Math.max(level.rows, level.cols, 4);
  const gap = maxDim >= 8 ? 3 : maxDim >= 7 ? 4 : 6;
  const maxBoardWidth = Math.min(viewport.w - 28, 520);
  const maxBoardHeight = Math.max(210, viewport.h - 400);
  const fitByWidth = Math.floor((maxBoardWidth - gap * (Math.max(level.cols, 1) - 1)) / Math.max(level.cols, 1));
  const fitByHeight = Math.floor((maxBoardHeight - gap * (Math.max(level.rows, 1) - 1)) / Math.max(level.rows, 1));
  const cellSize = Math.max(26, Math.min(54, fitByWidth, fitByHeight));
  const fontSize =
    cellSize >= 50 ? 'text-2xl' : cellSize >= 42 ? 'text-xl' : cellSize >= 36 ? 'text-lg' : cellSize >= 31 ? 'text-base' : 'text-sm';

  return (
    <div className="w-full flex items-center justify-center px-2 py-1">
      <div
        className={`grid select-none ${targetMode ? 'cursor-pointer' : ''}`}
        style={{
          gridTemplateColumns: `repeat(${level.cols}, ${cellSize}px)`,
          gridTemplateRows: `repeat(${level.rows}, ${cellSize}px)`,
          gap: `${gap}px`,
        }}
        role="grid"
        aria-label="Crossword grid"
      >
        {Array.from({ length: level.rows * level.cols }).map((_, idx) => {
          const r = Math.floor(idx / level.cols);
          const c = idx % level.cols;
          const key = `${r},${c}`;
          const info = cellLookup.get(key);

          if (!info) {
            return <div key={key} aria-hidden="true" />;
          }

          const showToken = info.isFound || info.isRevealed;
          const canTarget = targetMode && !showToken;

          return (
            <button
              key={key}
              type="button"
              disabled={!canTarget}
              onClick={() => canTarget && onCellTap(key)}
              className={[
                'relative flex items-center justify-center rounded-xl font-bold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C88A2E]',
                fontSize,
                info.isFound
                  ? 'bg-[#185C4B] dark:bg-[#23856C] text-[#F8F6F1] shadow-[0_3px_0_rgba(16,61,50,0.45)] dark:shadow-[0_3px_0_rgba(9,35,28,0.65)]'
                  : info.isRevealed
                  ? 'bg-[#FDF5E6] dark:bg-[#3A2E1A] text-[#9E6A18] dark:text-[#F0C165] border-2 border-[#C88A2E]/70 shadow-[0_2px_0_rgba(200,138,46,0.25)]'
                  : canTarget
                  ? 'bg-white dark:bg-[#1E2C28] text-transparent border-2 border-dashed border-[#C88A2E] animate-pulse shadow-sm'
                  : 'bg-white/95 dark:bg-[#1B2824] text-transparent border border-[#1B2A26]/12 dark:border-white/12 shadow-[0_2px_0_rgba(27,42,38,0.08)] dark:shadow-[0_2px_0_rgba(0,0,0,0.3)]',
                info.isRecent ? 'animate-tile-pop' : '',
                info.isRevealed ? 'animate-tile-pop' : '',
              ].join(' ')}
              aria-label={showToken ? info.token : 'Hidden letter'}
            >
              {showToken ? (
                <span className="leading-none tracking-tight">{info.token}</span>
              ) : (
                <span className="sr-only">?</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
