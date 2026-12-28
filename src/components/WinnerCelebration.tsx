import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Crown, Sparkles, Trophy } from 'lucide-react';
import type { DeckType, PublicPlayer } from '../types/game';
import { AnimatedCounter } from './AnimatedCounter';
import { OmnitrixCore } from './OmnitrixCore';
import { PokeballCore } from './PokeballCore';
import { MarvelCore } from './MarvelCore';
import { TROPHIES_PER_WIN } from '../data/avatars';

interface WinnerCelebrationProps {
  players: PublicPlayer[];
  winnerId: string | null;
  myPlayerId: string;
  deckType: DeckType;
  lobbyWaitSecondsLeft: number;
  hasLobbyTimer: boolean;
  actionBusy: boolean;
  onPlayAgain: () => void;
  onLeaveLobby: () => void;
}

const BEN10_PARTICLES = ['#91FF16', '#3BFF00', '#E5C454', '#ffffff', '#86efac'];
const POKE_PARTICLES = ['#FACC15', '#EF4444', '#F8FAFC', '#38BDF8', '#FB923C'];

export const WinnerCelebration: React.FC<WinnerCelebrationProps> = ({
  players,
  winnerId,
  myPlayerId,
  deckType,
  lobbyWaitSecondsLeft,
  hasLobbyTimer,
  actionBusy,
  onPlayAgain,
  onLeaveLobby,
}) => {
  const isPoke = deckType === 'pokemon';
  const isMarvel = deckType === 'marvel';
  const particleColors = isPoke
    ? POKE_PARTICLES
    : isMarvel
      ? ['#38BDF8', '#DC2626', '#FACC15', '#E0F2FE']
      : BEN10_PARTICLES;

  const sortedPlayers = useMemo(
    () => [...players].sort((a, b) => b.cardCount - a.cardCount),
    [players]
  );
  const winnerPlayer = players.find((p) => p.id === winnerId) ?? sortedPlayers[0] ?? null;
  const isMeWinner = Boolean(winnerPlayer && winnerPlayer.id === myPlayerId);

  const particles = useMemo(
    () =>
      Array.from({ length: 28 }, (_, i) => {
        const angle = (i / 28) * Math.PI * 2 + (i % 3) * 0.14;
        const distance = 110 + (i % 5) * 38;
        return {
          id: i,
          x: Math.cos(angle) * distance,
          y: Math.sin(angle) * distance * 0.72 - 20,
          size: 5 + (i % 4) * 2,
          rotate: (i % 2 === 0 ? 1 : -1) * (120 + i * 25),
          delay: (i % 6) * 0.05,
          color: particleColors[i % particleColors.length],
          isRect: i % 2 === 0,
        };
      }),
    [particleColors]
  );

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.94, y: 14 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 260, damping: 22 }}
      className="relative"
    >
      <div
        className={`omni-chamfer p-[2px] ${
          isPoke
            ? 'bg-gradient-to-br from-[#FACC15] via-[#EF4444] to-[#CBD5E1]'
            : 'bg-gradient-to-br from-[#91FF16] via-[#E5C454] to-[#3BFF00]'
        }`}
      >
        <div
          className={`omni-chamfer relative overflow-hidden p-6 sm:p-8 text-center space-y-6 ${
            isPoke
              ? 'bg-gradient-to-b from-[#172033] via-[#11192B] to-[#0D1422]'
              : 'bg-[#1D201E]'
          }`}
        >
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: [0.3, 0.55, 0.35], scale: [0.95, 1.08, 0.95] }}
            transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
            className="pointer-events-none absolute -top-20 left-1/2 -translate-x-1/2 w-[420px] h-[260px] rounded-full blur-2xl"
            style={{
              background: isPoke
                ? 'radial-gradient(circle, rgba(250,204,21,0.22) 0%, rgba(239,68,68,0.12) 45%, transparent 72%)'
                : 'radial-gradient(circle, rgba(145,255,22,0.24) 0%, rgba(229,196,84,0.1) 45%, transparent 72%)',
            }}
          />

          <div className="relative flex flex-col items-center space-y-3 pt-2">
            <div className="relative flex items-center justify-center">
              <motion.div
                aria-hidden="true"
                initial={{ scale: 0.4, opacity: 0.9 }}
                animate={{ scale: 2.8, opacity: 0 }}
                transition={{ duration: 1.4, repeat: Infinity, repeatDelay: 1.4, ease: 'easeOut' }}
                className="pointer-events-none absolute w-20 h-20 rounded-full border-2"
                style={{ borderColor: isPoke ? '#FACC15' : '#91FF16' }}
              />
              <motion.div
                aria-hidden="true"
                initial={{ scale: 0.4, opacity: 0.75 }}
                animate={{ scale: 2.3, opacity: 0 }}
                transition={{
                  duration: 1.4,
                  delay: 0.25,
                  repeat: Infinity,
                  repeatDelay: 1.4,
                  ease: 'easeOut',
                }}
                className="pointer-events-none absolute w-20 h-20 rounded-full border"
                style={{ borderColor: isPoke ? '#EF4444' : '#E5C454' }}
              />

              <div aria-hidden="true" className="pointer-events-none absolute inset-0 flex items-center justify-center">
                {particles.map((pt) => (
                  <motion.span
                    key={pt.id}
                    initial={{ x: 0, y: 0, scale: 0, opacity: 1, rotate: 0 }}
                    animate={{
                      x: pt.x,
                      y: pt.y,
                      scale: [0, 1.25, 0.9, 0],
                      opacity: [0, 1, 1, 0],
                      rotate: pt.rotate,
                    }}
                    transition={{
                      duration: 1.65,
                      delay: pt.delay,
                      repeat: Infinity,
                      repeatDelay: 1.8,
                      ease: 'easeOut',
                    }}
                    style={{
                      width: pt.size,
                      height: pt.isRect ? pt.size * 0.55 : pt.size,
                      backgroundColor: pt.color,
                      boxShadow: `0 0 8px ${pt.color}`,
                    }}
                    className={`absolute ${pt.isRect ? 'rounded-[2px]' : 'rounded-full'}`}
                  />
                ))}
              </div>

              <motion.div
                initial={{ y: -24, scale: 0.4, opacity: 0, rotate: -18 }}
                animate={{ y: [-4, -10, -4], scale: 1, opacity: 1, rotate: 0 }}
                transition={{
                  y: { duration: 2.2, repeat: Infinity, ease: 'easeInOut' },
                  scale: { type: 'spring', stiffness: 320, damping: 16, delay: 0.1 },
                  opacity: { duration: 0.3 },
                }}
                className="absolute -top-7 z-20"
              >
                <Crown className="w-8 h-8 text-[#FACC15] drop-shadow-[0_0_12px_rgba(250,204,21,0.9)]" />
              </motion.div>

              <motion.div
                initial={{ scale: 0.5, rotate: -90 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: 'spring', stiffness: 220, damping: 16 }}
              >
                {isPoke ? (
                  <PokeballCore size="lg" active />
                ) : isMarvel ? (
                  <MarvelCore size="lg" active />
                ) : (
                  <OmnitrixCore size="lg" active />
                )}
              </motion.div>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.18 }}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/30 border border-amber-400/50 text-[11px] font-mono font-bold uppercase tracking-[0.22em] text-amber-300"
            >
              <Sparkles className="w-3.5 h-3.5" />
              {isMeWinner ? 'Victory Achieved' : 'Match Complete'}
              <Sparkles className="w-3.5 h-3.5" />
            </motion.div>

            <motion.h2
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: 'spring', stiffness: 280, damping: 20, delay: 0.25 }}
              className="text-2xl sm:text-3xl font-black text-white uppercase tracking-tight"
            >
              {winnerPlayer ? (
                <>
                  <span
                    className={
                      isPoke ? 'text-[#FACC15]' : isMarvel ? 'text-[#38BDF8]' : 'text-[#91FF16]'
                    }
                  >
                    {winnerPlayer.name}
                  </span>{' '}
                  {isPoke || isMarvel ? 'is the Arena Champion!' : 'Controls the Omnitrix!'}
                </>
              ) : (
                'Battle Finished'
              )}
            </motion.h2>

            {isMeWinner && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.85 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ type: 'spring', stiffness: 320, damping: 18, delay: 0.35 }}
                className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gradient-to-r from-[#FACC15]/20 via-[#D4AF37]/25 to-[#FACC15]/20 border border-[#FACC15]/60 text-xs font-mono font-black uppercase tracking-wider text-[#FDE68A] shadow-[0_0_20px_rgba(250,204,21,0.3)]"
              >
                <Trophy className="w-4 h-4 text-[#FACC15]" />
                +{TROPHIES_PER_WIN} Trophies Added!
              </motion.div>
            )}
          </div>

          <div className="relative z-10 grid grid-cols-2 sm:grid-cols-4 gap-3 text-left">
            {sortedPlayers.map((p, rankIdx) => {
              const isChampion = p.id === winnerId;
              return (
                <motion.div
                  key={p.id}
                  initial={{ opacity: 0, y: 18, scale: 0.94 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{
                    type: 'spring',
                    stiffness: 260,
                    damping: 20,
                    delay: 0.3 + rankIdx * 0.08,
                  }}
                  className={`omni-chamfer-sm p-[1.5px] ${
                    isChampion
                      ? isPoke
                        ? 'bg-gradient-to-br from-[#FACC15] via-[#EF4444] to-[#FACC15]'
                        : 'bg-gradient-to-br from-[#E5C454] via-[#91FF16] to-[#3BFF00]'
                      : 'bg-slate-600'
                  }`}
                >
                  <div
                    className={`omni-chamfer-sm p-3.5 h-full ${
                      isChampion
                        ? isPoke
                          ? 'bg-[#212B42]'
                          : 'bg-[#252C23]'
                        : isPoke
                        ? 'bg-[#0D1422]'
                        : 'bg-[#171918]'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10px] font-mono font-bold text-slate-400 mb-1">
                      <span>RANK #{rankIdx + 1}</span>
                      {isChampion && (
                        <span className="inline-flex items-center gap-1 text-[#FACC15]">
                          <Trophy className="w-3 h-3" /> CHAMPION
                        </span>
                      )}
                    </div>
                    <div className="text-sm font-black text-white truncate">
                      {p.name} {p.id === myPlayerId ? '(You)' : ''}
                    </div>
                    <div
                      className={`font-mono text-xl font-black mt-1 ${
                        isPoke ? 'text-[#FACC15]' : 'text-[#91FF16]'
                      }`}
                    >
                      <AnimatedCounter value={p.cardCount} durationMs={650} />{' '}
                      <span className="text-xs text-slate-400 font-semibold">cards</span>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="relative z-10 flex flex-col items-center gap-3 pt-1"
          >
            {hasLobbyTimer && (
              <p className="font-mono text-xs font-bold text-slate-400">
                Returning to lobby in {lobbyWaitSecondsLeft}s...
              </p>
            )}
            <div className="flex items-center justify-center gap-3">
              <motion.button
                type="button"
                whileTap={{ scale: 0.98 }}
                disabled={actionBusy}
                onClick={onPlayAgain}
                className={`omni-chamfer-sm px-6 py-3 text-sm font-black uppercase tracking-wider cursor-pointer transition ${
                  isPoke
                    ? 'bg-gradient-to-r from-[#DC2626] via-[#EF4444] to-[#F59E0B] text-white shadow-[0_0_22px_rgba(239,68,68,0.4)]'
                    : 'bg-[#91FF16] hover:bg-[#3BFF00] text-[#141615] shadow-[0_0_20px_rgba(145,255,22,0.35)]'
                }`}
              >
                Play Again
              </motion.button>
              <button
                type="button"
                disabled={actionBusy}
                onClick={onLeaveLobby}
                className="omni-chamfer-sm px-5 py-3 bg-slate-800 border border-slate-500 hover:border-white text-white text-sm font-bold cursor-pointer transition"
              >
                Leave Room
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
};
