import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { getDeckCards } from '../data/decks';
import type { DeckType, PublicPlayer } from '../types/game';
import { OmnitrixCore } from './OmnitrixCore';
import { PokeballCore } from './PokeballCore';
import { MarvelCore } from './MarvelCore';
import { KsCardBack } from './KsCardBack';

interface ShuffleAndDealOverlayProps {
  players: PublicPlayer[];
  myPlayerId: string;
  deckType: DeckType;
  onComplete: () => void;
}

type ShufflePhase = 'gather' | 'split' | 'riffle1' | 'riffle2' | 'cut' | 'deal' | 'done';

interface SeatVector {
  dx: number;
  dy: number;
}

const TOTAL_CARDS = 60;
const SHUFFLE_CARDS = Array.from({ length: 12 }, (_, i) => i);
const DEAL_CARDS = Array.from({ length: TOTAL_CARDS }, (_, i) => i);

export const ShuffleAndDealOverlay: React.FC<ShuffleAndDealOverlayProps> = ({
  players,
  myPlayerId,
  deckType,
  onComplete,
}) => {
  const isPoke = deckType === 'pokemon';
  const isMarvel = deckType === 'marvel';
  const totalDealCards = Math.floor(getDeckCards(deckType).length / 4) * 4;
  const [phase, setPhase] = useState<ShufflePhase>('gather');
  const [dealtStep, setDealtStep] = useState(0);
  const [seatVectors, setSeatVectors] = useState<Record<string, SeatVector>>({});

  const deckRef = useRef<HTMLDivElement | null>(null);
  const seatRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const orderedSeats = useMemo(
    () => [...players].sort((a, b) => a.seatOrder - b.seatOrder),
    [players]
  );

  const cardsPerPlayer = orderedSeats.length > 0 ? Math.floor(TOTAL_CARDS / orderedSeats.length) : 15;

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
      setPhase('gather');
      await wait(420);
      if (cancelled) return;

      setPhase('split');
      await wait(520);
      if (cancelled) return;

      setPhase('riffle1');
      await wait(850);
      if (cancelled) return;

      setPhase('split');
      await wait(380);
      if (cancelled) return;

      setPhase('riffle2');
      await wait(850);
      if (cancelled) return;

      setPhase('cut');
      await wait(780);
      if (cancelled) return;

      measureSeats();
      setPhase('deal');

      for (let i = 1; i <= TOTAL_CARDS; i++) {
        if (cancelled) return;
        setDealtStep(i);
        await wait(46);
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

  const deckLabel = isPoke ? 'Pokémon' : isMarvel ? 'Marvel' : 'DNA';
  const phaseLabel =
    phase === 'gather'
      ? `Gathering ${totalDealCards} ${deckLabel} Cards...`
      : phase === 'split'
      ? 'Splitting Deck...'
      : phase === 'riffle1'
      ? 'Interleaving Cards — Pass 1'
      : phase === 'riffle2'
      ? 'Interleaving Cards — Pass 2'
      : phase === 'cut'
      ? 'Final Deck Cut & Stack'
      : `Dealing Cards (${dealtStep}/${TOTAL_CARDS})`;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: phase === 'done' ? 0 : 1 }}
      transition={{ duration: 0.28, ease: 'easeOut' }}
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#090D16]/94 p-3 sm:p-6 overflow-y-auto"
    >
      <div
        className={`w-full max-w-3xl rounded-2xl border-2 p-5 sm:p-7 space-y-6 shadow-[0_24px_80px_rgba(0,0,0,0.9)] my-auto ${
          isPoke
            ? 'border-slate-400/70 bg-gradient-to-b from-[#172033] to-[#0D1422]'
            : 'border-[#6E6E6E] bg-[#222222]'
        }`}
      >
        <div
          className={`flex items-center justify-between gap-3 pb-3 border-b ${
            isPoke ? 'border-slate-700' : 'border-[#373737]'
          }`}
        >
          <div className="flex items-center gap-3">
            {isPoke ? (
              <PokeballCore size="sm" active />
            ) : isMarvel ? (
              <MarvelCore size="sm" active />
            ) : (
              <OmnitrixCore size="sm" active />
            )}
            <div>
              <div
                className={`text-[10px] font-mono font-bold uppercase tracking-[0.2em] ${
                  isPoke ? 'text-amber-300' : isMarvel ? 'text-[#38BDF8]' : 'text-[#91FF16]'
                }`}
              >
                {isPoke
                  ? 'Pokémon Deck Sequence'
                  : isMarvel
                    ? 'Stark Deck Sequence'
                    : 'Omnitrix Deck Sequence'}
              </div>
              <h2 className="text-base sm:text-lg font-black text-white uppercase">
                {phaseLabel}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onComplete}
            className="px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-500 hover:border-white text-xs font-bold text-slate-200 hover:text-white cursor-pointer transition-colors"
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
                    cardsPerPlayer,
                    Math.floor((dealtStep + (orderedSeats.length - 1 - seatIdx)) / orderedSeats.length)
                  )
                : 0;
            const justReceived =
              phase === 'deal' &&
              dealtStep > 0 &&
              (dealtStep - 1) % orderedSeats.length === seatIdx;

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
                    ? isPoke
                      ? 'border-amber-400 bg-[#252D40]'
                      : 'border-[#91FF16] bg-[#373737]'
                    : isPoke
                    ? 'border-slate-700 bg-[#0D1422]'
                    : 'border-[#373737] bg-[#181818]'
                }`}
              >
                <div className="text-xs font-black text-white truncate">
                  {seat.seatOrder + 1}. {seat.name}
                  {seat.id === myPlayerId ? ' (You)' : ''}
                </div>
                <div
                  className={`mt-1 font-mono text-xs font-bold ${
                    isPoke ? 'text-amber-300' : 'text-[#91FF16]'
                  }`}
                >
                  {seatCards} / {cardsPerPlayer} cards
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Central Deck Stage */}
        <div className="relative h-56 flex items-center justify-center">
          <div ref={deckRef} className="relative w-24 h-34 flex items-center justify-center">
            <div className="absolute inset-0 rounded-xl bg-black/40 border-2 border-slate-700" />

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
                    className="absolute inset-0 rounded-xl shadow-lg"
                  >
                    <KsCardBack deckType={deckType} size="md" />
                  </motion.div>
                );
              })}

            {(phase === 'deal' || phase === 'done') && (
              <>
                {dealtStep < TOTAL_CARDS && (
                  <div
                    className={`absolute inset-0 rounded-xl border-2 flex flex-col items-center justify-center shadow-lg ${
                      isPoke
                        ? 'bg-[#161F30] border-amber-400/70'
                        : 'bg-[#222222] border-[#91FF16]/70'
                    }`}
                  >
                    <span
                      className={`font-mono text-sm font-black ${
                        isPoke ? 'text-amber-300' : 'text-[#91FF16]'
                      }`}
                    >
                      {TOTAL_CARDS - dealtStep}
                    </span>
                    <span className="text-[9px] font-mono text-slate-400 uppercase">LEFT</span>
                  </div>
                )}

                {DEAL_CARDS.map((cardIdx) => {
                  if (cardIdx >= dealtStep) return null;
                  const targetSeat = orderedSeats[cardIdx % orderedSeats.length];
                  const vec = targetSeat ? seatVectors[targetSeat.id] : null;
                  if (!vec) return null;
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
                      className="pointer-events-none absolute inset-0 z-30 rounded-xl shadow-lg"
                    >
                      <KsCardBack deckType={deckType} size="md" />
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
