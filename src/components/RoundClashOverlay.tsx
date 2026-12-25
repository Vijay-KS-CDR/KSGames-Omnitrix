import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Crown, Shield } from 'lucide-react';
import { ALIEN_MAP } from '../data/aliens';
import type { PublicPlayer, RoundRecord } from '../types/game';
import { AnimatedCounter } from './AnimatedCounter';
import { OmnitrixCore } from './OmnitrixCore';

export interface ClashSnapshot {
  round: RoundRecord;
  players: PublicPlayer[];
  prevTiePotCount: number;
}

interface RoundClashOverlayProps {
  snapshot: ClashSnapshot;
  myPlayerId: string;
  onComplete: () => void;
}

type BattleStage =
  | 'ARENA_ACTIVATION'
  | 'CARD_LAUNCH'
  | 'CARD_REVEAL'
  | 'STAT_COMPARISON'
  | 'WINNER_REVEAL'
  | 'CARD_COLLECTION'
  | 'ROUND_TRANSITION'
  | 'COMPLETE';

interface TravelVector {
  dx: number;
  dy: number;
}

function playVictoryTone() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    [440, 554.37, 659.25].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + i * 0.06);
      gain.gain.setValueAtTime(0.04, now + i * 0.06);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.06 + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.06);
      osc.stop(now + i * 0.06 + 0.36);
    });
    window.setTimeout(() => ctx.close().catch(() => {}), 600);
  } catch {
    // Ignore audio autoplay restrictions
  }
}

export const RoundClashOverlay: React.FC<RoundClashOverlayProps> = ({
  snapshot,
  myPlayerId,
  onComplete,
}) => {
  const { round, players, prevTiePotCount } = snapshot;
  const [stage, setStage] = useState<BattleStage>('ARENA_ACTIVATION');
  const [flippedCount, setFlippedCount] = useState(0);
  const [activeTravelIdx, setActiveTravelIdx] = useState(-1);
  const [arrivedIds, setArrivedIds] = useState<Record<string, boolean>>({});
  const [collectionDone, setCollectionDone] = useState(false);
  const [potArrived, setPotArrived] = useState(false);
  const [vectors, setVectors] = useState<Record<string, TravelVector>>({});
  const [fromSeatVectors, setFromSeatVectors] = useState<Record<string, TravelVector>>({});
  const [potVector, setPotVector] = useState<TravelVector | null>(null);

  const seatRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const cardRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const tiePotRef = useRef<HTMLDivElement | null>(null);

  const orderedSeats = useMemo(
    () => [...players].sort((a, b) => a.seatOrder - b.seatOrder),
    [players]
  );

  const playedMap = useMemo(
    () => new Map(round.played_cards.map((pc) => [pc.user_id, pc])),
    [round.played_cards]
  );

  const winnerPlayer = players.find((p) => p.id === round.winner_user_id) ?? null;
  const winnerPlay = round.winner_user_id
    ? playedMap.get(round.winner_user_id) ?? null
    : null;

  const isLowerWinsStat =
    round.stat_chosen === 'transformTime' || round.stat_chosen === 'rank';
  const compareLowest = round.switch_active ? !isLowerWinsStat : isLowerWinsStat;

  const statLabel =
    round.stat_chosen === 'transformTime'
      ? 'TRANSFORM'
      : round.stat_chosen.toUpperCase();

  const formatStatVal = (val: number) =>
    round.stat_chosen === 'transformTime'
      ? `${val.toFixed(1)}s`
      : round.stat_chosen === 'rank'
      ? `#${val}`
      : String(val);

  const statBarPercent = (val: number) =>
    round.stat_chosen === 'transformTime'
      ? Math.max(12, Math.min(100, ((6 - val) / 5) * 100))
      : round.stat_chosen === 'rank'
      ? Math.max(8, Math.min(100, ((54 - val) / 53) * 100))
      : Math.min(100, val);

  const bestValue = useMemo(() => {
    if (round.played_cards.length === 0) return 0;
    const vals = round.played_cards.map((pc) => pc.effective_value);
    return compareLowest ? Math.min(...vals) : Math.max(...vals);
  }, [round.played_cards, compareLowest]);

  const travelingList = useMemo(() => {
    return orderedSeats
      .map((seat) => playedMap.get(seat.id))
      .filter((pc): pc is NonNullable<typeof pc> => Boolean(pc))
      .filter((pc) => {
        if (round.was_tie) return true;
        return pc.user_id !== round.winner_user_id;
      });
  }, [orderedSeats, playedMap, round.was_tie, round.winner_user_id]);

  const collectedFromOthersCount = useMemo(() => {
    if (round.was_tie) return 0;
    return round.played_cards.filter(
      (pc) => pc.user_id !== round.winner_user_id && pc.power_used !== 'shield'
    ).length;
  }, [round.was_tie, round.played_cards, round.winner_user_id]);

  // 7-Stage Cinematic Sequence Controller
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

    const measureFromSeats = () => {
      const nextFrom: Record<string, TravelVector> = {};
      for (const pc of round.played_cards) {
        const cardEl = cardRefs.current[pc.user_id];
        const seatEl = seatRefs.current[pc.user_id];
        if (!cardEl || !seatEl) continue;
        const cRect = cardEl.getBoundingClientRect();
        const sRect = seatEl.getBoundingClientRect();
        nextFrom[pc.user_id] = {
          dx: sRect.left + sRect.width / 2 - (cRect.left + cRect.width / 2),
          dy: sRect.top + sRect.height / 2 - (cRect.top + cRect.height / 2),
        };
      }
      setFromSeatVectors(nextFrom);
    };

    const measureCollectionVectors = () => {
      const nextVectors: Record<string, TravelVector> = {};
      const potEl = tiePotRef.current;
      const potRect = potEl?.getBoundingClientRect();

      for (const pc of round.played_cards) {
        const cardEl = cardRefs.current[pc.user_id];
        if (!cardEl) continue;
        const cardRect = cardEl.getBoundingClientRect();
        const cardCx = cardRect.left + cardRect.width / 2;
        const cardCy = cardRect.top + cardRect.height / 2;

        let targetEl: HTMLDivElement | null = null;
        if (round.was_tie) {
          targetEl = seatRefs.current[pc.user_id] ?? null;
        } else if (pc.power_used === 'shield' && pc.user_id !== round.winner_user_id) {
          targetEl = seatRefs.current[pc.user_id] ?? null;
        } else if (round.winner_user_id && pc.user_id !== round.winner_user_id) {
          targetEl = seatRefs.current[round.winner_user_id] ?? null;
        }

        if (targetEl) {
          const targetRect = targetEl.getBoundingClientRect();
          nextVectors[pc.user_id] = {
            dx: targetRect.left + targetRect.width / 2 - cardCx,
            dy: targetRect.top + targetRect.height / 2 - cardCy,
          };
        }
      }

      if (!round.was_tie && prevTiePotCount > 0 && potRect && round.winner_user_id) {
        const winnerEl = seatRefs.current[round.winner_user_id];
        if (winnerEl) {
          const wRect = winnerEl.getBoundingClientRect();
          setPotVector({
            dx: wRect.left + wRect.width / 2 - (potRect.left + potRect.width / 2),
            dy: wRect.top + wRect.height / 2 - (potRect.top + potRect.height / 2),
          });
        }
      }

      setVectors(nextVectors);
    };

    const runSequence = async () => {
      // STAGE 1: ARENA_ACTIVATION (1250ms)
      setStage('ARENA_ACTIVATION');
      await wait(120);
      if (cancelled) return;
      measureFromSeats();
      await wait(1130);
      if (cancelled) return;

      // STAGE 2: CARD_LAUNCH (950ms)
      setStage('CARD_LAUNCH');
      await wait(950);
      if (cancelled) return;

      // STAGE 3: CARD_REVEAL (staggered 520ms per card + 350ms settle)
      setStage('CARD_REVEAL');
      for (let i = 1; i <= round.played_cards.length; i++) {
        if (cancelled) return;
        setFlippedCount(i);
        await wait(520);
      }
      await wait(350);
      if (cancelled) return;

      // STAGE 4: STAT_COMPARISON (1300ms)
      setStage('STAT_COMPARISON');
      await wait(1300);
      if (cancelled) return;

      // STAGE 5: WINNER_REVEAL (1650ms)
      setStage('WINNER_REVEAL');
      if (!round.was_tie) playVictoryTone();
      await wait(1650);
      if (cancelled) return;

      // STAGE 6: CARD_COLLECTION (preserves existing physical collection logic)
      measureCollectionVectors();
      setStage('CARD_COLLECTION');
      await wait(240);
      for (let i = 0; i < travelingList.length; i++) {
        if (cancelled) return;
        const pc = travelingList[i];
        setActiveTravelIdx(i);
        await wait(560);
        if (cancelled) return;
        setArrivedIds((prev) => ({ ...prev, [pc.user_id]: true }));
        await wait(120);
      }

      if (!round.was_tie && prevTiePotCount > 0) {
        await wait(200);
        if (cancelled) return;
        setPotArrived(true);
        await wait(420);
      }

      if (cancelled) return;
      setCollectionDone(true);
      await wait(750);
      if (cancelled) return;

      // STAGE 7: ROUND_TRANSITION (850ms) -> COMPLETE
      setStage('ROUND_TRANSITION');
      await wait(850);
      if (cancelled) return;

      setStage('COMPLETE');
      onComplete();
    };

    runSequence();

    return () => {
      cancelled = true;
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [round, prevTiePotCount, travelingList, onComplete]);

  const showStats =
    stage === 'STAT_COMPARISON' ||
    stage === 'WINNER_REVEAL' ||
    stage === 'CARD_COLLECTION' ||
    stage === 'ROUND_TRANSITION';

  const showWinnerBanner =
    stage === 'WINNER_REVEAL' ||
    stage === 'CARD_COLLECTION' ||
    stage === 'ROUND_TRANSITION';

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: stage === 'ROUND_TRANSITION' || stage === 'COMPLETE' ? 0 : 1 }}
      transition={{ duration: 0.45, ease: 'easeOut' }}
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#121212]/92 p-3 sm:p-6 overflow-y-auto"
    >
      <div className="relative w-full max-w-4xl rounded-2xl border-2 border-[#6E6E6E] bg-[#222222] shadow-[0_24px_80px_rgba(0,0,0,0.9)] p-4 sm:p-6 space-y-5 my-auto overflow-hidden">
        {/* Stage 1: Mechanical Omnitrix Arena Activation Rings & Expanding Energy Wave */}
        <motion.div
          aria-hidden="true"
          initial={{ scale: 0.65, opacity: 0 }}
          animate={{
            scale: stage === 'ROUND_TRANSITION' ? 0.8 : 1,
            opacity:
              stage === 'ROUND_TRANSITION'
                ? 0
                : stage === 'ARENA_ACTIVATION'
                ? 0.95
                : 0.35,
          }}
          transition={{ duration: 0.55, ease: 'easeOut' }}
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
        >
          <div className="w-[27rem] h-[27rem] rounded-full border-2 border-[#91FF16]/45 animate-omnitrix-spin" />
          <div className="absolute w-[20rem] h-[20rem] rounded-full border border-dashed border-[#3BFF00]/45 animate-omnitrix-reverse" />
          {stage === 'ARENA_ACTIVATION' && (
            <motion.div
              initial={{ scale: 0.25, opacity: 0.85 }}
              animate={{ scale: 1.85, opacity: 0 }}
              transition={{ duration: 1.1, ease: 'easeOut' }}
              className="absolute w-52 h-52 rounded-full border-2 border-[#91FF16]"
            />
          )}
        </motion.div>

        {/* Top Row: 4 Consistent Seat Hand Destinations */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#373737]">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 flex-1 min-w-[260px]">
            {orderedSeats.map((seat) => {
              const isWinner = !round.was_tie && seat.id === round.winner_user_id;
              const arrivedHereCount = Object.entries(arrivedIds).filter(([uid, arrived]) => {
                if (!arrived) return false;
                const pc = playedMap.get(uid);
                if (!pc) return false;
                if (round.was_tie) return uid === seat.id;
                if (pc.power_used === 'shield') return uid === seat.id;
                return isWinner;
              }).length;

              const showCollectedBadge = isWinner && collectionDone;

              return (
                <div
                  key={seat.id}
                  ref={(el) => {
                    seatRefs.current[seat.id] = el;
                  }}
                  className={`relative rounded-xl px-3 py-2 border-2 transition-all duration-300 ${
                    isWinner && showWinnerBanner
                      ? 'border-[#91FF16] bg-[#373737] shadow-[0_0_20px_rgba(145,255,22,0.3)]'
                      : 'border-[#373737] bg-[#181818]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 text-[11px] font-bold">
                    <span className="truncate text-white">
                      {seat.seatOrder + 1}. {seat.name}
                      {seat.id === myPlayerId ? ' (You)' : ''}
                    </span>
                    {isWinner && showWinnerBanner && (
                      <Crown className="w-3.5 h-3.5 text-[#91FF16] shrink-0" />
                    )}
                  </div>
                  <div className="mt-1 flex items-center justify-between text-[11px] font-mono">
                    <span className="text-[#AAAAAA] font-bold">
                      <AnimatedCounter
                        value={
                          showCollectedBadge
                            ? seat.cardCount
                            : round.was_tie
                            ? Math.max(
                                0,
                                seat.cardCount -
                                  (playedMap.has(seat.id) ? 1 : 0) +
                                  arrivedHereCount
                              )
                            : Math.max(
                                0,
                                seat.cardCount -
                                  (isWinner ? round.pot_size : 0) +
                                  arrivedHereCount
                              )
                        }
                        durationMs={350}
                      />{' '}
                      cards
                    </span>
                    {showCollectedBadge && round.pot_size > 0 && (
                      <motion.span
                        initial={{ opacity: 0, y: 4, scale: 0.85 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        className="text-[10px] font-black text-[#91FF16]"
                      >
                        +{round.pot_size} CARDS
                      </motion.span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Tie Pot Ref (for legacy pot sweep if ever non-zero) */}
          <div
            ref={tiePotRef}
            className="relative rounded-xl px-3.5 py-2 border-2 border-[#6E6E6E] bg-[#181818] text-center min-w-[92px]"
          >
            <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#91FF16]">
              ROUND
            </div>
            <div className="font-mono text-base font-black text-white">
              #{round.round_number}
            </div>
            {!round.was_tie &&
              prevTiePotCount > 0 &&
              stage === 'CARD_COLLECTION' &&
              potVector &&
              !potArrived && (
                <motion.div
                  initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
                  animate={{
                    x: [0, potVector.dx * 0.5, potVector.dx],
                    y: [0, potVector.dy * 0.5 - 32, potVector.dy],
                    scale: [1, 0.85, 0.35],
                    opacity: [1, 1, 0],
                  }}
                  transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
                  className="pointer-events-none absolute inset-0 z-50 rounded-xl bg-[#91FF16] border border-[#3BFF00] flex items-center justify-center text-xs font-black text-[#181818]"
                >
                  POT ({prevTiePotCount})
                </motion.div>
              )}
          </div>
        </div>

        {/* Stage 1 Core Illumination OR Stage 5 Winner/Tie Banner */}
        <div className="relative z-10 text-center space-y-2 min-h-[78px] flex flex-col items-center justify-center">
          {stage === 'ARENA_ACTIVATION' ? (
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.4 }}
              className="flex flex-col items-center gap-2"
            >
              <OmnitrixCore size="md" active />
              <div className="text-xl sm:text-2xl font-black tracking-[0.22em] text-[#91FF16] uppercase">
                ROUND {round.round_number}
              </div>
              <div className="text-[11px] font-mono uppercase tracking-widest text-[#AAAAAA]">
                Activating Battle Arena • Stat: {statLabel}
                {compareLowest ? ' (Lowest Wins)' : ''}
              </div>
            </motion.div>
          ) : showWinnerBanner ? (
            round.was_tie ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.35 }}
                className="px-5 py-2.5 rounded-xl bg-[#373737] border-2 border-[#AAAAAA]"
              >
                <span className="text-lg sm:text-xl font-black tracking-wide text-white uppercase">
                  TIE ROUND! CARDS RETURN TO OWNERS
                </span>
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.38 }}
                className="relative px-6 py-2.5 rounded-xl bg-[#181818] border-2 border-[#91FF16] shadow-[0_0_32px_rgba(145,255,22,0.35)]"
              >
                <div className="text-lg sm:text-2xl font-black tracking-tight text-[#91FF16] uppercase">
                  {winnerPlayer?.name ?? 'Winner'} WINS THE ROUND!
                </div>
                {winnerPlay && (
                  <div className="text-xs font-mono font-bold text-[#AAAAAA] mt-0.5">
                    {winnerPlay.card_name} • {statLabel}{' '}
                    {formatStatVal(winnerPlay.effective_value)}
                    {collectedFromOthersCount > 0 &&
                      ` • Collecting ${round.pot_size} ${
                        round.pot_size === 1 ? 'card' : 'cards'
                      }`}
                  </div>
                )}
              </motion.div>
            )
          ) : (
            <div className="space-y-1">
              <div className="flex items-center justify-center gap-2 text-xs font-mono font-bold uppercase tracking-[0.2em] text-[#AAAAAA]">
                <span>Round {round.round_number}</span>
                <span>•</span>
                <span className="text-[#91FF16]">{statLabel}</span>
                {compareLowest && (
                  <span className="px-2 py-0.5 rounded bg-[#373737] border border-[#91FF16]/60 text-[#91FF16]">
                    LOWEST WINS
                  </span>
                )}
              </div>
              <div className="text-sm font-semibold text-white">
                {stage === 'CARD_LAUNCH'
                  ? 'Launching DNA cards into the arena...'
                  : stage === 'CARD_REVEAL'
                  ? 'Revealing alien cards...'
                  : `Comparing ${statLabel} stats...`}
              </div>
            </div>
          )}
        </div>

        {/* 4 Consistent Battle Positions */}
        <div className="relative z-10 grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 items-stretch pt-1">
          {orderedSeats.map((seat) => {
            const pc = playedMap.get(seat.id);
            if (!pc) {
              return (
                <div
                  key={seat.id}
                  className="rounded-xl border border-dashed border-[#373737] bg-[#181818]/60 p-3 flex flex-col items-center justify-center min-h-[230px] text-center"
                >
                  <div className="text-xs font-bold text-[#AAAAAA] mb-1">
                    {seat.name}
                  </div>
                  <div className="text-[11px] text-[#6E6E6E]">0 Cards (Out)</div>
                </div>
              );
            }

            const alien = ALIEN_MAP.get(pc.card_id);
            const playIndex = round.played_cards.findIndex(
              (x) => x.user_id === pc.user_id
            );
            const isFlipped =
              stage !== 'ARENA_ACTIVATION' &&
              stage !== 'CARD_LAUNCH' &&
              flippedCount > playIndex;

            const isWinner = !round.was_tie && pc.user_id === round.winner_user_id;
            const isTiedCard = round.was_tie && pc.effective_value === bestValue;
            const isLoser =
              (!round.was_tie && !isWinner) || (round.was_tie && !isTiedCard);
            const isShielded = pc.power_used === 'shield' && !isWinner;

            const travelIndex = travelingList.findIndex(
              (t) => t.user_id === pc.user_id
            );
            const isCurrentlyTraveling =
              stage === 'CARD_COLLECTION' &&
              travelIndex !== -1 &&
              activeTravelIdx >= travelIndex;
            const hasArrived = Boolean(arrivedIds[pc.user_id]);
            const vec = vectors[pc.user_id];
            const fromVec = fromSeatVectors[pc.user_id];

            const animateProps =
              isCurrentlyTraveling && vec
                ? {
                    x: [0, vec.dx * 0.45, vec.dx],
                    y: [0, vec.dy * 0.45 - 48, vec.dy],
                    rotate: [0, vec.dx >= 0 ? 7 : -7, vec.dx >= 0 ? -4 : 4],
                    scale: [1, 0.92, 0.36],
                    opacity: hasArrived ? 0 : [1, 1, 0.9],
                  }
                : stage === 'CARD_LAUNCH' && fromVec
                ? {
                    x: [fromVec.dx, fromVec.dx * 0.45, 0],
                    y: [fromVec.dy, fromVec.dy * 0.45 - 28, 0],
                    rotate: [fromVec.dx >= 0 ? 12 : -12, fromVec.dx >= 0 ? -4 : 4, 0],
                    scale: [0.45, 0.96, 1],
                    opacity: [0.15, 1, 1],
                  }
                : stage === 'ARENA_ACTIVATION'
                ? {
                    x: fromVec ? fromVec.dx : 0,
                    y: fromVec ? fromVec.dy : -24,
                    scale: 0.45,
                    opacity: 0,
                  }
                : stage === 'ROUND_TRANSITION'
                ? { y: 18, scale: 0.92, opacity: 0 }
                : {
                    x: 0,
                    y: 0,
                    rotate: 0,
                    scale: isWinner && showWinnerBanner ? 1.06 : 1,
                    opacity:
                      hasArrived
                        ? 0
                        : isLoser && showWinnerBanner && !isCurrentlyTraveling
                        ? 0.48
                        : 1,
                  };

            const transitionProps =
              isCurrentlyTraveling && vec
                ? { duration: 0.54, ease: [0.22, 1, 0.36, 1] as const }
                : stage === 'CARD_LAUNCH'
                ? {
                    duration: 0.72,
                    delay: playIndex * 0.09,
                    ease: [0.22, 1, 0.36, 1] as const,
                  }
                : { duration: 0.42, ease: 'easeOut' as const };

            return (
              <div key={seat.id} className="flex flex-col items-center space-y-2">
                <div className="text-xs font-bold text-white truncate max-w-full">
                  {seat.name}
                  {seat.id === myPlayerId ? ' (You)' : ''}
                </div>

                <motion.div
                  ref={(el) => {
                    cardRefs.current[pc.user_id] = el;
                  }}
                  animate={animateProps}
                  transition={transitionProps}
                  className={`relative w-full rounded-xl p-2.5 border-2 transition-colors duration-300 ${
                    isWinner && showWinnerBanner
                      ? 'z-30 border-[#91FF16] bg-[#373737] shadow-[0_0_34px_rgba(145,255,22,0.42)]'
                      : isTiedCard && showWinnerBanner
                      ? 'z-20 border-[#AAAAAA] bg-[#2D2D2D]'
                      : isShielded && showWinnerBanner
                      ? 'z-20 border-[#91FF16] bg-[#222222]'
                      : isFlipped
                      ? 'z-10 border-[#91FF16]/55 bg-[#181818]'
                      : 'z-10 border-[#6E6E6E] bg-[#181818]'
                  }`}
                >
                  {/* Stage 5: Winner Spotlight & Expanding Ring */}
                  {isWinner && showWinnerBanner && (
                    <>
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -inset-3 -z-10 rounded-2xl"
                        style={{
                          background:
                            'radial-gradient(circle, rgba(145,255,22,0.3) 0%, transparent 72%)',
                        }}
                      />
                      <motion.div
                        aria-hidden="true"
                        initial={{ scale: 0.6, opacity: 0.9 }}
                        animate={{ scale: 1.5, opacity: 0 }}
                        transition={{ duration: 0.9, ease: 'easeOut' }}
                        className="pointer-events-none absolute inset-0 rounded-xl border-2 border-[#91FF16]"
                      />
                    </>
                  )}

                  {isWinner && showWinnerBanner && (
                    <div className="mb-1.5 text-center py-0.5 rounded bg-[#91FF16] text-[#181818] font-black text-[10px] tracking-widest uppercase">
                      WINNER
                    </div>
                  )}
                  {isShielded && showWinnerBanner && (
                    <div className="mb-1.5 flex items-center justify-center gap-1 py-0.5 rounded bg-[#373737] border border-[#91FF16] text-[#91FF16] font-black text-[10px] tracking-wider uppercase">
                      <Shield className="w-3 h-3" /> SHIELDED
                    </div>
                  )}
                  {isTiedCard && showWinnerBanner && (
                    <div className="mb-1.5 text-center py-0.5 rounded bg-[#AAAAAA] text-[#181818] font-black text-[10px] tracking-widest uppercase">
                      TIED
                    </div>
                  )}

                  {/* Stage 3: 3D Flip Reveal */}
                  <div style={{ perspective: '900px' }}>
                    <motion.div
                      initial={{ rotateY: 180 }}
                      animate={{ rotateY: isFlipped ? 0 : 180 }}
                      transition={{ duration: 0.58, ease: [0.22, 1, 0.36, 1] }}
                      style={{ transformStyle: 'preserve-3d' }}
                      className="relative"
                    >
                      {!isFlipped ? (
                        <div className="h-36 sm:h-40 rounded-lg bg-[#222222] border border-[#6E6E6E] flex flex-col items-center justify-center">
                          <div className="w-10 h-10 rounded-full border-2 border-[#91FF16]/70 flex items-center justify-center font-black text-xs text-[#91FF16]">
                            KS
                          </div>
                          <span className="text-[10px] text-[#AAAAAA] mt-1.5 font-mono">
                            SEALED
                          </span>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <div className="h-28 sm:h-32 rounded-lg bg-[#141414] border border-[#373737] flex items-center justify-center p-1.5 overflow-hidden">
                            {alien && (
                              <img
                                src={encodeURI(alien.image)}
                                alt={pc.card_name}
                                loading="eager"
                                decoding="async"
                                className="w-full h-full object-contain"
                              />
                            )}
                          </div>
                          <div className="text-xs font-black text-white text-center truncate">
                            {pc.card_name}
                          </div>
                        </div>
                      )}
                    </motion.div>
                  </div>

                  {/* Stage 4: Stat Comparison Bar & Value */}
                  <div
                    className={`mt-2 pt-2 border-t border-[#373737] space-y-1.5 transition-opacity duration-300 ${
                      showStats ? 'opacity-100' : 'opacity-0'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#AAAAAA]">
                        {statLabel}
                        {pc.power_used === 'double' && (
                          <span className="ml-1 text-[#91FF16]">×2</span>
                        )}
                      </span>
                      <span
                        className={`font-mono text-base font-black ${
                          isWinner && showWinnerBanner
                            ? 'text-[#91FF16]'
                            : isTiedCard && showWinnerBanner
                            ? 'text-white'
                            : 'text-[#F0F0F0]'
                        }`}
                      >
                        {showStats ? (
                          isLowerWinsStat ? (
                            formatStatVal(pc.effective_value)
                          ) : (
                            <AnimatedCounter value={pc.effective_value} durationMs={450} />
                          )
                        ) : (
                          '--'
                        )}
                      </span>
                    </div>

                    <div className="w-full h-1.5 rounded-full bg-[#111312] overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{
                          width: showStats
                            ? `${statBarPercent(pc.effective_value)}%`
                            : '0%',
                        }}
                        transition={{ duration: 0.48, ease: 'easeOut' }}
                        className="h-full rounded-full bg-gradient-to-r from-[#3BFF00] to-[#91FF16]"
                      />
                    </div>
                  </div>
                </motion.div>
              </div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
};
