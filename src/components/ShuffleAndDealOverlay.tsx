import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import type { PublicPlayer } from '../types/game';
import { OmnitrixCore } from './OmnitrixCore';

interface ShuffleAndDealOverlayProps {
  players: PublicPlayer[];
  myPlayerId: string;
  onComplete: () => void;
}

type ShufflePhase = 'gather' | 'split' | 'riffle1' | 'riffle2' | 'cut' | 'deal' | 'done';

interface SeatVector {
  dx: number;
  dy: number;
}

const SHUFFLE_CARDS = Array.from({ length: 12 }, (_, i) => i);
const DEAL_CARDS = Array.from({ length: 60 }, (_, i) => i);

export const ShuffleAndDealOverlay: React.FC<ShuffleAndDealOverlayProps> = ({
  players,
  myPlayerId,
  onComplete,
}) => {
  const [phase, setPhase] = useState<ShufflePhase>('gather');
  const [dealtStep, setDealtStep] = useState(0);
  const [seatVectors, setSeatVectors] = useState<Record<string, SeatVector>>({});

  const deckRef = useRef<HTMLDivElement | null>(null);
  const seatRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const orderedSeats = useMemo(
    () => [...players].sort((a, b) => a.seatOrder - b.seatOrder),
    [players]
  );

  useEffect(() => {
    let cancelled = false;
    const timers: number[] = [];

    const wait = (ms: number) =>
      new Promise<void>((resolve) => {
        const id = window.setTimeout(() => {
          if (!cancelled) resolve();
        }, ms);
        timers.push(id);
      });

    const measureSeats = () => {
      const deckEl = deckRef.current;
      if (!deckEl) return;
      const dRect = deckEl.getBoundingClientRect();
      const dCx = dRect.left + dRect.width / 2;
      const dCy = dRect.top + dRect.height / 2;

      const next: Record<string, SeatVector> = {};
      for (const seat of orderedSeats) {
        const sEl = seatRefs.current[seat.id];
        if (!sEl) continue;
        const sRect = sEl.getBoundingClientRect();
        next[seat.id] = {
          dx: sRect.left + sRect.width / 2 - dCx,
          dy: sRect.top + sRect.height / 2 - dCy,
        };
      }
      setSeatVectors(next);
    };

    const run = async () => {
      // 1. Gather cards into center stack
      setPhase('gather');
      await wait(420);
      if (cancelled) return;

      // 2. Split deck into two stacks
      setPhase('split');
      await wait(520);
      if (cancelled) return;

      // 3. Riffle Pass 1 (interleaving cards)
      setPhase('riffle1');
      await wait(850);
      if (cancelled) return;

      // 4. Split & Riffle Pass 2
      setPhase('split');
      await wait(380);
      if (cancelled) return;

      setPhase('riffle2');
      await wait(850);
      if (cancelled) return;

      // 5. Final Deck Cut & Stack
      setPhase('cut');
      await wait(780);
      if (cancelled) return;

      // 6. Deal all 60 cards individually along curved paths
      measureSeats();
      setPhase('deal');

      for (let i = 1; i <= 60; i++) {
        if (cancelled) return;
        setDealtStep(i);
        await wait(52);
      }

      await wait(420);
      if (cancelled) return;

      setPhase('done');
      await wait(240);
      if (!cancelled) onComplete();
    };

    run();

    return () => {
      cancelled = true;
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [orderedSeats, onComplete]);

  const phaseLabel =
    phase === 'gather'
      ? 'Gathering 60 DNA Cards...'
      : phase === 'split'
      ? 'Splitting Deck...'
      : phase === 'riffle1'
      ? 'Interleaving Cards — Pass 1'
      : phase === 'riffle2'
      ? 'Interleaving Cards — Pass 2'
      : phase === 'cut'
      ? 'Final Deck Cut & Stack'
      : `Dealing Cards (${dealtStep}/60)`;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: phase === 'done' ? 0 : 1 }}
      transition={{ duration: 0.28, ease: 'easeOut' }}
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#141414]/92 p-3 sm:p-6 overflow-y-auto"
    >
      <div className="w-full max-w-3xl rounded-2xl border-2 border-[#6E6E6E] bg-[#222222] p-5 sm:p-7 space-y-6 shadow-[0_24px_80px_rgba(0,0,0,0.9)] my-auto">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#373737]">
          <div className="flex items-center gap-3">
            <OmnitrixCore size="sm" active />
            <div>
              <div className="text-[10px] font-mono font-bold uppercase tracking-[0.2em] text-[#91FF16]">
                Omnitrix Deck Sequence
              </div>
              <h2 className="text-base sm:text-lg font-black text-white uppercase">
                {phaseLabel}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onComplete}
            className="px-3 py-1.5 rounded-lg bg-[#373737] border border-[#6E6E6E] hover:border-[#91FF16] text-xs font-bold text-[#AAAAAA] hover:text-white cursor-pointer transition-colors"
          >
            Skip
          </button>
        </div>

        {/* 4 Player Seat Destinations */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {orderedSeats.map((seat, seatIdx) => {
            const seatCards =
              phase === 'deal' || phase === 'done'
                ? Math.min(
                    10,
                    Math.floor((dealtStep + (3 - seatIdx)) / 4)
                  )
                : 0;
            const justReceived =
              phase === 'deal' && dealtStep > 0 && (dealtStep - 1) % 4 === seatIdx;

            return (
              <motion.div
                key={seat.id}
                ref={(el) => {
                  seatRefs.current[seat.id] = el;
                }}
                animate={justReceived ? { scale: [1, 1.04, 1] } : { scale: 1 }}
                transition={{ duration: 0.16 }}
                className={`rounded-xl px-3 py-2.5 border-2 transition-colors ${
                  justReceived
                    ? 'border-[#91FF16] bg-[#373737]'
                    : 'border-[#373737] bg-[#181818]'
                }`}
              >
                <div className="text-xs font-black text-white truncate">
                  {seat.seatOrder + 1}. {seat.name}
                  {seat.id === myPlayerId ? ' (You)' : ''}
                </div>
                <div className="mt-1 font-mono text-xs font-bold text-[#91FF16]">
                  {seatCards} / 10 cards
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Central Deck Stage */}
        <div className="relative h-56 flex items-center justify-center">
          <div ref={deckRef} className="relative w-24 h-34 flex items-center justify-center">
            {/* Base Deck Shadow */}
            <div className="absolute inset-0 rounded-xl bg-[#141414] border-2 border-[#373737]" />

            {/* Shuffle Cards (Gather -> Split -> Riffle -> Cut) */}
            {phase !== 'deal' &&
              phase !== 'done' &&
              SHUFFLE_CARDS.map((idx) => {
                const isLeft = idx % 2 === 0;
                const stackOffset = -idx * 0.6;

                let animateTarget = {
                  x: 0,
                  y: stackOffset,
                  rotate: 0,
                  scale: 1,
                };

                if (phase === 'split') {
                  animateTarget = {
                    x: isLeft ? -62 : 62,
                    y: stackOffset - (isLeft ? 2 : 0),
                    rotate: isLeft ? -6 : 6,
                    scale: 1,
                  };
                } else if (phase === 'riffle1' || phase === 'riffle2') {
                  animateTarget = {
                    x: 0,
                    y: stackOffset,
                    rotate: isLeft ? -1.5 : 1.5,
                    scale: 1,
                  };
                } else if (phase === 'cut') {
                  const isTopHalf = idx >= 6;
                  animateTarget = isTopHalf
                    ? { x: 0, y: stackOffset - 2, rotate: 0, scale: 1 }
                    : { x: 0, y: stackOffset + 2, rotate: 0, scale: 1 };
                }

                return (
                  <motion.div
                    key={idx}
                    initial={{ x: (idx - 6) * 14, y: -24, opacity: 0, rotate: (idx - 6) * 4 }}
                    animate={
                      phase === 'cut' && idx >= 6
                        ? {
                            x: [0, 56, 56, 0],
                            y: [stackOffset, -26, -26, stackOffset],
                            rotate: [0, 7, 7, 0],
                            opacity: 1,
                          }
                        : { ...animateTarget, opacity: 1 }
                    }
                    transition={{
                      duration: phase === 'cut' ? 0.72 : 0.42,
                      delay:
                        phase === 'riffle1' || phase === 'riffle2'
                          ? idx * 0.045
                          : phase === 'gather'
                          ? idx * 0.02
                          : 0,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    style={{ zIndex: idx + 1 }}
                    className="absolute inset-0 rounded-xl bg-[#222222] border-2 border-[#6E6E6E] shadow-md flex items-center justify-center"
                  >
                    <div className="w-9 h-9 rounded-full border border-[#91FF16]/60 bg-[#181818] flex items-center justify-center font-black text-[10px] text-[#91FF16]">
                      KS
                    </div>
                  </motion.div>
                );
              })}

            {/* Dealing: 60 Individual Cards Flying Along Curved Paths */}
            {(phase === 'deal' || phase === 'done') && (
              <>
                {/* Remaining Deck Stack */}
                {dealtStep < 60 && (
                  <div className="absolute inset-0 rounded-xl bg-[#222222] border-2 border-[#91FF16]/70 flex flex-col items-center justify-center shadow-lg">
                    <span className="font-mono text-sm font-black text-[#91FF16]">
                      {60 - dealtStep}
                    </span>
                    <span className="text-[9px] font-mono text-[#AAAAAA] uppercase">
                      LEFT
                    </span>
                  </div>
                )}

                {DEAL_CARDS.map((cardIdx) => {
                  if (cardIdx >= dealtStep) return null;
                  const targetSeat = orderedSeats[cardIdx % orderedSeats.length];
                  const vec = targetSeat ? seatVectors[targetSeat.id] : null;
                  if (!vec) return null;

                  // Only keep the most recent ~8 cards mounted for 60fps mobile performance
                  if (dealtStep - cardIdx > 9) return null;

                  return (
                    <motion.div
                      key={cardIdx}
                      initial={{ x: 0, y: 0, rotate: 0, scale: 1, opacity: 1 }}
                      animate={{
                        x: [0, vec.dx * 0.45, vec.dx],
                        y: [0, vec.dy * 0.45 - 32, vec.dy],
                        rotate: [0, vec.dx >= 0 ? 14 : -14, 0],
                        scale: [1, 0.88, 0.42],
                        opacity: [1, 1, 0],
                      }}
                      transition={{
                        duration: 0.42,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className="pointer-events-none absolute inset-0 z-30 rounded-xl bg-[#222222] border-2 border-[#91FF16] flex items-center justify-center shadow-lg"
                    >
                      <span className="font-black text-[10px] text-[#91FF16]">KS</span>
                    </motion.div>
                  );
                })}
              </>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
};
