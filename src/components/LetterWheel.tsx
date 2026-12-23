import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Lightbulb, Shuffle, Sparkles, Crosshair } from 'lucide-react';
import { audioManager } from '../scripts/audio_manager';
import { COIN_COSTS } from '../scripts/reward_manager';

export type FeedbackState =
  | { type: 'idle' }
  | { type: 'found'; text: string }
  | { type: 'bonus'; text: string }
  | { type: 'duplicate'; text: string }
  | { type: 'invalid'; text: string }
  | { type: 'too_short'; text: string };

interface LetterWheelProps {
  tokens: string[];
  feedback: FeedbackState;
  coins: number;
  targetMode: boolean;
  onSubmitWord: (selectedTokens: string[]) => void;
  onShuffle: () => void;
  onHintLetter: () => void;
  onHintTarget: () => void;
  onHintWord: () => void;
  labels: {
    shuffle: string;
    hintLetter: string;
    hintTarget: string;
    hintWord: string;
    cancel: string;
  };
}

interface Point {
  x: number;
  y: number;
}

const WHEEL_SIZE = 248;
const CENTER = WHEEL_SIZE / 2;

export const LetterWheel: React.FC<LetterWheelProps> = ({
  tokens,
  feedback,
  coins,
  targetMode,
  onSubmitWord,
  onShuffle,
  onHintLetter,
  onHintTarget,
  onHintWord,
  labels,
}) => {
  const wheelRef = useRef<HTMLDivElement | null>(null);
  const activePointerIdRef = useRef<number | null>(null);
  const [selectedIndices, setSelectedIndices] = useState<number[]>([]);
  const [pointerPos, setPointerPos] = useState<Point | null>(null);
  const [shufflePulse, setShufflePulse] = useState(false);

  // Clear selection whenever wheel tokens change (e.g. next level or shuffle)
  useEffect(() => {
    setSelectedIndices([]);
    setPointerPos(null);
    activePointerIdRef.current = null;
  }, [tokens]);

  const count = tokens.length;
  const radius = count >= 7 ? 88 : count >= 6 ? 86 : 82;
  const nodeSize = count >= 7 ? 50 : count >= 6 ? 54 : 58;
  const hitRadius = nodeSize * 0.56;

  const nodePositions: Point[] = tokens.map((_, idx) => {
    const angle = (Math.PI * 2 * idx) / count - Math.PI / 2;
    return {
      x: CENTER + Math.cos(angle) * radius,
      y: CENTER + Math.sin(angle) * radius,
    };
  });

  const getLocalPoint = (clientX: number, clientY: number): Point | null => {
    const el = wheelRef.current;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    const scaleX = WHEEL_SIZE / rect.width;
    const scaleY = WHEEL_SIZE / rect.height;
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
    };
  };

  const hitTestNode = useCallback(
    (pt: Point): number => {
      for (let i = 0; i < nodePositions.length; i++) {
        const dx = pt.x - nodePositions[i].x;
        const dy = pt.y - nodePositions[i].y;
        if (Math.hypot(dx, dy) <= hitRadius) {
          return i;
        }
      }
      return -1;
    },
    [nodePositions, hitRadius]
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    // Strictly lock to single touch pointer to prevent multi-touch glitches
    if (activePointerIdRef.current !== null) return;
    audioManager.unlock();

    const pt = getLocalPoint(e.clientX, e.clientY);
    if (!pt) return;
    const idx = hitTestNode(pt);
    if (idx === -1) return;

    activePointerIdRef.current = e.pointerId;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer capture isn't available
    }

    setSelectedIndices([idx]);
    setPointerPos(pt);
    audioManager.playSelectLetter(0);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activePointerIdRef.current !== e.pointerId) return;
    const pt = getLocalPoint(e.clientX, e.clientY);
    if (!pt) return;
    setPointerPos(pt);

    const idx = hitTestNode(pt);
    if (idx === -1) return;

    setSelectedIndices((prev) => {
      if (prev.length === 0) return prev;
      // Backtracking: dragging onto the previous letter removes the tip
      if (prev.length >= 2 && prev[prev.length - 2] === idx) {
        audioManager.playDeselectLetter();
        return prev.slice(0, -1);
      }
      if (prev.includes(idx)) return prev;
      audioManager.playSelectLetter(prev.length);
      return [...prev, idx];
    });
  };

  const finishDrag = useCallback(
    (pointerId: number) => {
      if (activePointerIdRef.current !== pointerId) return;
      activePointerIdRef.current = null;
      setPointerPos(null);

      setSelectedIndices((prev) => {
        if (prev.length > 0) {
          const wordTokens = prev.map((i) => tokens[i]);
          onSubmitWord(wordTokens);
        }
        return [];
      });
    },
    [onSubmitWord, tokens]
  );

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    finishDrag(e.pointerId);
  };

  const handlePointerCancel = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activePointerIdRef.current !== e.pointerId) return;
    activePointerIdRef.current = null;
    setPointerPos(null);
    setSelectedIndices([]);
  };

  const handleShuffleClick = () => {
    audioManager.unlock();
    setShufflePulse(true);
    onShuffle();
    window.setTimeout(() => setShufflePulse(false), 260);
  };

  const previewText = selectedIndices.map((i) => tokens[i]).join('');
  const showPreview = previewText.length > 0;
  const showFeedback = !showPreview && feedback.type !== 'idle';

  const polylinePoints = selectedIndices
    .map((idx) => `${nodePositions[idx].x},${nodePositions[idx].y}`)
    .join(' ');

  const lastPos =
    selectedIndices.length > 0 ? nodePositions[selectedIndices[selectedIndices.length - 1]] : null;

  return (
    <div className="w-full flex flex-col items-center gap-2.5 pb-1">
      {/* Live connected word preview / feedback bar */}
      <div className="h-11 flex items-center justify-center w-full px-4">
        {showPreview ? (
          <div className="px-5 py-1.5 rounded-2xl bg-[#185C4B] dark:bg-[#23856C] text-[#F8F6F1] font-bold text-xl tracking-wider shadow-[0_6px_18px_rgba(24,92,75,0.28)] min-w-[76px] text-center transition-transform duration-150">
            {previewText}
          </div>
        ) : showFeedback ? (
          <div
            className={[
              'px-4 py-1.5 rounded-2xl font-semibold text-sm tracking-wide shadow-sm whitespace-nowrap',
              feedback.type === 'found'
                ? 'bg-[#185C4B] text-white animate-coin-pop'
                : feedback.type === 'bonus'
                ? 'bg-[#C88A2E] text-white animate-coin-pop'
                : feedback.type === 'duplicate'
                ? 'bg-[#EAE2D2] dark:bg-[#332B1D] text-[#7A571A] dark:text-[#F0C165]'
                : 'bg-[#9E3A32] text-white animate-shake-gentle',
            ].join(' ')}
            role="status"
          >
            {feedback.text}
          </div>
        ) : (
          <div className="h-8" aria-hidden="true" />
        )}
      </div>

      {/* Main thumb-zone row: left actions + circular letter wheel + right actions */}
      <div className="w-full max-w-[390px] flex items-center justify-between px-3 gap-1">
        {/* Left column controls */}
        <div className="flex flex-col gap-3 items-center shrink-0">
          <button
            type="button"
            onClick={handleShuffleClick}
            className="w-12 h-12 rounded-2xl bg-white/95 dark:bg-[#1B2824] border border-[#1B2A26]/12 dark:border-white/12 text-[#1B2A26] dark:text-[#F2EFE9] shadow-sm flex flex-col items-center justify-center active:scale-95 transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#185C4B]"
            title={labels.shuffle}
            aria-label={labels.shuffle}
          >
            <Shuffle className={`w-5 h-5 transition-transform duration-200 ${shufflePulse ? 'rotate-180' : ''}`} />
          </button>

          <button
            type="button"
            onClick={onHintTarget}
            className={`relative w-12 h-12 rounded-2xl border shadow-sm flex flex-col items-center justify-center active:scale-95 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C88A2E] ${
              targetMode
                ? 'bg-[#C88A2E] text-white border-[#C88A2E]'
                : coins >= COIN_COSTS.HINT_TARGET
                ? 'bg-white/95 dark:bg-[#1B2824] border-[#1B2A26]/12 dark:border-white/12 text-[#9E6A18] dark:text-[#E5B45C]'
                : 'bg-white/60 dark:bg-[#16201D] border-[#1B2A26]/8 dark:border-white/8 text-[#1B2A26]/40 dark:text-white/30'
            }`}
            title={targetMode ? labels.cancel : `${labels.hintTarget} (${COIN_COSTS.HINT_TARGET})`}
            aria-label={targetMode ? labels.cancel : labels.hintTarget}
          >
            <Crosshair className="w-5 h-5" />
            {!targetMode && (
              <span className="text-[10px] font-bold leading-none mt-0.5 tabular-nums">
                {COIN_COSTS.HINT_TARGET}
              </span>
            )}
          </button>
        </div>

        {/* Circular interactive letter wheel */}
        <div
          ref={wheelRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerCancel}
          className="touch-game relative rounded-full bg-white/80 dark:bg-[#182421]/90 backdrop-blur-sm border border-[#1B2A26]/10 dark:border-white/10 shadow-[0_12px_36px_rgba(27,42,38,0.12)] dark:shadow-[0_12px_36px_rgba(0,0,0,0.45)] shrink-0"
          style={{ width: WHEEL_SIZE, height: WHEEL_SIZE }}
          role="application"
          aria-label="Letter connection wheel"
        >
          {/* Decorative inner compass ring */}
          <div
            className="pointer-events-none absolute inset-5 rounded-full border border-[#185C4B]/10 dark:border-[#41BA9A]/12"
            aria-hidden="true"
          />

          {/* Connecting SVG line */}
          <svg
            viewBox={`0 0 ${WHEEL_SIZE} ${WHEEL_SIZE}`}
            className="pointer-events-none absolute inset-0 w-full h-full"
            aria-hidden="true"
          >
            {selectedIndices.length > 1 && (
              <polyline
                points={polylinePoints}
                fill="none"
                stroke="#185C4B"
                strokeWidth="8"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0.88"
                className="dark:stroke-[#41BA9A]"
              />
            )}
            {lastPos && pointerPos && (
              <line
                x1={lastPos.x}
                y1={lastPos.y}
                x2={pointerPos.x}
                y2={pointerPos.y}
                stroke="#185C4B"
                strokeWidth="8"
                strokeLinecap="round"
                opacity="0.55"
                className="dark:stroke-[#41BA9A]"
              />
            )}
          </svg>

          {/* Letter circle nodes */}
          {tokens.map((tok, idx) => {
            const pos = nodePositions[idx];
            const isSelected = selectedIndices.includes(idx);
            const selOrder = selectedIndices.indexOf(idx);

            return (
              <div
                key={`${idx}-${tok}`}
                className={[
                  'pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full flex items-center justify-center font-extrabold transition-all duration-150',
                  tok.length > 1 ? 'text-xl' : 'text-[26px]',
                  isSelected
                    ? 'bg-[#185C4B] dark:bg-[#2E9E81] text-white scale-110 shadow-[0_6px_16px_rgba(24,92,75,0.4)]'
                    : 'bg-[#FBF9F4] dark:bg-[#23322E] text-[#1B2A26] dark:text-[#F2EFE9] border border-[#1B2A26]/10 dark:border-white/10 shadow-[0_4px_0_rgba(27,42,38,0.12)] dark:shadow-[0_4px_0_rgba(0,0,0,0.4)]',
                  shufflePulse ? 'scale-90 opacity-80' : '',
                ].join(' ')}
                style={{
                  left: pos.x,
                  top: pos.y,
                  width: nodeSize,
                  height: nodeSize,
                }}
                data-order={selOrder >= 0 ? selOrder + 1 : undefined}
              >
                <span className="leading-none select-none">{tok}</span>
              </div>
            );
          })}
        </div>

        {/* Right column hint controls */}
        <div className="flex flex-col gap-3 items-center shrink-0">
          <button
            type="button"
            onClick={onHintLetter}
            className={`w-12 h-12 rounded-2xl border shadow-sm flex flex-col items-center justify-center active:scale-95 transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C88A2E] ${
              coins >= COIN_COSTS.HINT_LETTER
                ? 'bg-white/95 dark:bg-[#1B2824] border-[#1B2A26]/12 dark:border-white/12 text-[#9E6A18] dark:text-[#E5B45C]'
                : 'bg-white/60 dark:bg-[#16201D] border-[#1B2A26]/8 dark:border-white/8 text-[#1B2A26]/40 dark:text-white/30'
            }`}
            title={`${labels.hintLetter} (${COIN_COSTS.HINT_LETTER})`}
            aria-label={labels.hintLetter}
          >
            <Lightbulb className="w-5 h-5" />
            <span className="text-[10px] font-bold leading-none mt-0.5 tabular-nums">
              {COIN_COSTS.HINT_LETTER}
            </span>
          </button>

          <button
            type="button"
            onClick={onHintWord}
            className={`w-12 h-12 rounded-2xl border shadow-sm flex flex-col items-center justify-center active:scale-95 transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C88A2E] ${
              coins >= COIN_COSTS.HINT_WORD
                ? 'bg-white/95 dark:bg-[#1B2824] border-[#1B2A26]/12 dark:border-white/12 text-[#185C4B] dark:text-[#41BA9A]'
                : 'bg-white/60 dark:bg-[#16201D] border-[#1B2A26]/8 dark:border-white/8 text-[#1B2A26]/40 dark:text-white/30'
            }`}
            title={`${labels.hintWord} (${COIN_COSTS.HINT_WORD})`}
            aria-label={labels.hintWord}
          >
            <Sparkles className="w-5 h-5" />
            <span className="text-[10px] font-bold leading-none mt-0.5 tabular-nums">
              {COIN_COSTS.HINT_WORD}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
