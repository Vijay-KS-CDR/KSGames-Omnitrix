import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Crown, Sparkles, Trophy } from 'lucide-react';
import type { PublicPlayer } from '../types/game';
import { AnimatedCounter } from './AnimatedCounter';
import { OmnitrixCore } from './OmnitrixCore';

interface WinnerCelebrationProps {
  players: PublicPlayer[];
  winnerId: string | null;
  myPlayerId: string;
  lobbyWaitSecondsLeft: number;
  hasLobbyTimer: boolean;
  actionBusy: boolean;
  onPlayAgain: () => void;
  onLeaveLobby: () => void;
}

const PARTICLE_COLORS = ['#91FF16', '#3BFF00', '#E5C454', '#ffffff', '#86efac'];

export const WinnerCelebration: React.FC<WinnerCelebrationProps> = ({
  players,
  winnerId,
  myPlayerId,
  lobbyWaitSecondsLeft,
  hasLobbyTimer,
  actionBusy,
  onPlayAgain,
  onLeaveLobby,
}) => {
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
          color: PARTICLE_COLORS[i % PARTICLE_COLORS.length],
          isRect: i % 2 === 0,
        };
      }),
    []
  );

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.94, y: 14 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 260, damping: 22 }}
      className="omni-glow-active relative"
    >
      <div className="omni-chamfer p-[2px] bg-gradient-to-br from-[#91FF16] via-[#E5C454] to-[#3BFF00]">
        <div className="omni-chamfer relative overflow-hidden bg-[#1D201E] p-6 sm:p-8 text-center space-y-6">
          {/* Ambient radial champion spotlight */}
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: [0.3, 0.55, 0.35], scale: [0.95, 1.08, 0.95] }}
            transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
            className="pointer-events-none absolute -top-20 left-1/2 -translate-x-1/2 w-[420px] h-[260px] rounded-full bg-radial from-[#91FF16]/25 via-[#E5C454]/10 to-transparent blur-2xl"
          />

          {/* Hero Champion Header with Shockwaves & Energy Particles */}
          <div className="relative flex flex-col items-center space-y-3 pt-2">
            {/* Expanding Shockwave Rings */}
            <div className="relative flex items-center justify-center">
              <motion.div
                aria-hidden="true"
                initial={{ scale: 0.4, opacity: 0.9 }}
                animate={{ scale: 2.8, opacity: 0 }}
                transition={{ duration: 1.4, repeat: Infinity, repeatDelay: 1.4, ease: 'easeOut' }}
                className="pointer-events-none absolute w-20 h-20 rounded-full border-2 border-[#91FF16]"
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
                className="pointer-events-none absolute w-20 h-20 rounded-full border border-[#E5C454]"
              />

              {/* Radial Energy Confetti Burst */}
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

              {/* Floating Crown above Omnitrix Core */}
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
                <Crown className="w-8 h-8 text-[#E5C454] drop-shadow-[0_0_12px_rgba(229,196,84,0.9)]" />
              </motion.div>

              <motion.div
                initial={{ scale: 0.5, rotate: -90 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: 'spring', stiffness: 220, damping: 16 }}
              >
                <OmnitrixCore size="lg" active />
              </motion.div>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.18 }}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#151816] border border-[#E5C454]/50 text-[11px] font-mono font-bold uppercase tracking-[0.22em] text-[#E5C454]"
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
                  <span className="text-[#91FF16] drop-shadow-[0_0_14px_rgba(145,255,22,0.5)]">
                    {winnerPlayer.name}
                  </span>{' '}
                  Controls the Omnitrix!
                </>
              ) : (
                'Battle Finished'
              )}
            </motion.h2>
          </div>

          {/* Staggered Standings Cards */}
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
                      ? 'bg-gradient-to-br from-[#E5C454] via-[#91FF16] to-[#3BFF00] shadow-[0_0_22px_rgba(145,255,22,0.3)]'
                      : 'bg-[#4A4E4C]'
                  }`}
                >
                  <div
                    className={`omni-chamfer-sm p-3.5 h-full ${
                      isChampion ? 'bg-[#252C23]' : 'bg-[#171918]'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10px] font-mono font-bold text-[#AAAAAA] mb-1">
                      <span>RANK #{rankIdx + 1}</span>
                      {isChampion && (
                        <span className="inline-flex items-center gap-1 text-[#E5C454]">
                          <Trophy className="w-3 h-3" /> CHAMPION
                        </span>
                      )}
                    </div>
                    <div className="text-sm font-black text-white truncate">
                      {p.name} {p.id === myPlayerId ? '(You)' : ''}
                    </div>
                    <div className="font-mono text-xl font-black text-[#91FF16] mt-1">
                      <AnimatedCounter value={p.cardCount} durationMs={650} />{' '}
                      <span className="text-xs text-[#AAAAAA] font-semibold">cards</span>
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
              <p className="font-mono text-xs font-bold text-[#AAAAAA]">
                Returning to lobby in {lobbyWaitSecondsLeft}s...
              </p>
            )}
            <div className="flex items-center justify-center gap-3">
              <motion.button
                type="button"
                whileTap={{ scale: 0.98 }}
                disabled={actionBusy}
                onClick={onPlayAgain}
                className="omni-chamfer-sm px-6 py-3 bg-[#91FF16] hover:bg-[#3BFF00] text-[#141615] text-sm font-black uppercase tracking-wider cursor-pointer transition shadow-[0_0_20px_rgba(145,255,22,0.35)]"
              >
                Play Again
              </motion.button>
              <button
                type="button"
                disabled={actionBusy}
                onClick={onLeaveLobby}
                className="omni-chamfer-sm px-5 py-3 bg-[#2E312F] border border-[#6E6E6E] hover:border-white text-white text-sm font-bold cursor-pointer transition"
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
