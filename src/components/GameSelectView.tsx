import React from 'react';
import { motion } from 'framer-motion';
import { Gamepad2, Layers, Play, Sparkles, Users, Swords, Trophy, Flag, Gauge, Zap } from 'lucide-react';
import { AvatarBadge } from './AvatarBadge';
import { OmnitrixCore } from './OmnitrixCore';
import { PokeballCore } from './PokeballCore';
import { MarvelCore } from './MarvelCore';

interface GameSelectViewProps {
  userName: string;
  avatarId: string;
  trophies: number;
  activeRoomsCount: number;
  activeRaceRoomsCount: number;
  onSelectGame: (gameId: 'kscards' | 'ksrace') => void;
}

export const GameSelectView: React.FC<GameSelectViewProps> = ({
  userName,
  avatarId,
  trophies,
  activeRoomsCount,
  activeRaceRoomsCount,
  onSelectGame,
}) => {
  return (
    <div className="max-w-5xl mx-auto pt-4 sm:pt-8 pb-8 space-y-7">
      {/* Header Banner */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28, ease: 'easeOut' }}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-1"
      >
        <div className="flex items-center gap-4">
          <AvatarBadge avatarId={avatarId} size="lg" />
          <div>
            <div className="inline-flex items-center gap-2 text-[11px] font-mono font-bold uppercase tracking-[0.22em] text-[#E5C158]">
              <span className="inline-flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                Welcome, {userName}
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#14120E] border border-[#D4AF37]/35 text-[#FACC15]">
                <Trophy className="w-3 h-3" />
                {trophies}
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-[#FAF6E9] uppercase leading-tight">
              Select a Game
            </h2>
            <p className="text-xs text-[#A39E8E] mt-0.5">
              Choose a title from the KSGames library to enter its live arena.
            </p>
          </div>
        </div>

        <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#12100C] border border-[#D4AF37]/30 text-[11px] font-mono font-bold uppercase text-[#E5DEC9] self-start sm:self-auto">
          <Gamepad2 className="w-4 h-4 text-[#D4AF37]" />
          2 Games Available
        </div>
      </motion.div>

      {/* Games Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {/* KSCards Game Card */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
          whileHover={{ y: -4 }}
          className="omni-chamfer p-[1.5px] bg-gradient-to-br from-[#F0D175]/80 via-[#9B7820]/55 to-[#D4AF37]/65 shadow-[0_20px_50px_rgba(0,0,0,0.75)]"
        >
          <div className="omni-chamfer h-full bg-gradient-to-b from-[#17140F] via-[#110F0B] to-[#0A0907] p-5 flex flex-col justify-between gap-5">
            <div className="space-y-4">
              {/* Top status strip */}
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-300">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Live · {activeRoomsCount} / 5 Rooms
                </span>
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#D4AF37]">
                  Multiplayer
                </span>
              </div>

              {/* Deck showcase banner */}
              <div className="relative rounded-xl bg-[#070605] border border-[#D4AF37]/25 p-5 flex items-center justify-center gap-4 overflow-hidden">
                <div
                  aria-hidden="true"
                  className="absolute inset-0 opacity-30"
                  style={{
                    background:
                      'radial-gradient(circle at 50% 50%, rgba(212,175,55,0.28), transparent 70%)',
                  }}
                />
                <OmnitrixCore size="md" active />
                <PokeballCore size="md" active />
                <MarvelCore size="md" active />
              </div>

              {/* Title & Description */}
              <div>
                <h3 className="text-xl font-black tracking-tight text-[#FAF6E9] uppercase">
                  KSCards
                </h3>
                <p className="text-xs text-[#A39E8E] mt-1 leading-relaxed">
                  Tactical stat-clash card battle across Ben 10, Pokémon, and Marvel decks. Host or join up to 5 live rooms.
                </p>
              </div>

              {/* Feature tags */}
              <div className="flex flex-wrap gap-1.5">
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#070605] border border-[#2D281D] text-[10px] font-mono font-bold uppercase text-[#E5DEC9]">
                  <Users className="w-3 h-3 text-[#D4AF37]" />
                  2–4 Players
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#070605] border border-[#2D281D] text-[10px] font-mono font-bold uppercase text-[#E5DEC9]">
                  <Layers className="w-3 h-3 text-[#D4AF37]" />
                  3 Card Decks
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#070605] border border-[#2D281D] text-[10px] font-mono font-bold uppercase text-[#E5DEC9]">
                  <Swords className="w-3 h-3 text-[#D4AF37]" />
                  184 Cards
                </span>
              </div>
            </div>

            <motion.button
              type="button"
              onClick={() => onSelectGame('kscards')}
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-gradient-to-r from-[#F2D16B] via-[#D4AF37] to-[#B5891C] hover:brightness-105 text-[#0B0A08] font-black text-xs uppercase tracking-[0.16em] transition-all cursor-pointer shadow-[0_6px_24px_rgba(212,175,55,0.28)]"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              Play KSCards
            </motion.button>
          </div>
        </motion.div>

        {/* KSRace 3D Game Card */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.32, delay: 0.04, ease: 'easeOut' }}
          whileHover={{ y: -4 }}
          className="omni-chamfer p-[1.5px] bg-gradient-to-br from-[#38BDF8]/80 via-[#D4AF37]/55 to-[#06B6D4]/65 shadow-[0_20px_50px_rgba(0,0,0,0.75)]"
        >
          <div className="omni-chamfer h-full bg-gradient-to-b from-[#0E1624] via-[#0B101A] to-[#080A10] p-5 flex flex-col justify-between gap-5">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/35 text-[10px] font-mono font-bold uppercase tracking-wider text-cyan-300">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
                  Live · {activeRaceRoomsCount} / 5 Rooms
                </span>
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-amber-400">
                  3D Racing
                </span>
              </div>

              <div className="relative rounded-xl bg-[#060911] border border-cyan-400/25 p-5 flex items-center justify-center gap-4 overflow-hidden">
                <div
                  aria-hidden="true"
                  className="absolute inset-0 opacity-35"
                  style={{
                    background:
                      'radial-gradient(circle at 50% 50%, rgba(56,189,248,0.28), transparent 70%)',
                  }}
                />
                <div className="relative w-12 h-12 rounded-xl bg-[#0E182A] border border-amber-400/40 flex items-center justify-center text-amber-400">
                  <Flag className="w-6 h-6" />
                </div>
                <div className="relative w-12 h-12 rounded-xl bg-[#0E182A] border border-cyan-400/50 flex items-center justify-center text-cyan-300">
                  <Gauge className="w-6 h-6" />
                </div>
                <div className="relative w-12 h-12 rounded-xl bg-[#0E182A] border border-purple-400/40 flex items-center justify-center text-purple-300">
                  <Zap className="w-6 h-6" />
                </div>
              </div>

              <div>
                <h3 className="text-xl font-black tracking-tight text-[#FAF6E9] uppercase">
                  KSRace
                </h3>
                <p className="text-xs text-[#A39E8E] mt-1 leading-relaxed">
                  Real-time 3D neon circuit racing with 4 hypercars, nitro boosts, boost pads, and 2 circuits.
                </p>
              </div>

              <div className="flex flex-wrap gap-1.5">
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#070B14] border border-slate-800 text-[10px] font-mono font-bold uppercase text-[#E5DEC9]">
                  <Users className="w-3 h-3 text-cyan-400" />
                  2–4 Players
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#070B14] border border-slate-800 text-[10px] font-mono font-bold uppercase text-[#E5DEC9]">
                  <Flag className="w-3 h-3 text-cyan-400" />
                  2 Circuits
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#070B14] border border-slate-800 text-[10px] font-mono font-bold uppercase text-[#E5DEC9]">
                  <Zap className="w-3 h-3 text-amber-400" />
                  3D Nitro
                </span>
              </div>
            </div>

            <motion.button
              type="button"
              onClick={() => onSelectGame('ksrace')}
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-gradient-to-r from-cyan-400 via-[#38BDF8] to-amber-400 hover:brightness-105 text-[#060911] font-black text-xs uppercase tracking-[0.16em] transition-all cursor-pointer shadow-[0_6px_24px_rgba(56,189,248,0.28)]"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              Play KSRace
            </motion.button>
          </div>
        </motion.div>

        {/* Future Slots Indicator */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.34, delay: 0.05, ease: 'easeOut' }}
          className="rounded-2xl border border-dashed border-[#3D3522] bg-[#0B0A08]/60 p-6 flex flex-col items-center justify-center text-center gap-2.5 min-h-[280px]"
        >
          <div className="w-11 h-11 rounded-xl bg-[#14120E] border border-[#D4AF37]/25 flex items-center justify-center text-[#8B7635]">
            <Gamepad2 className="w-5 h-5" />
          </div>
          <div className="text-xs font-black uppercase tracking-[0.14em] text-[#9E9785]">
            More Games Coming Soon
          </div>
          <p className="text-[11px] text-[#6B6454] max-w-[220px]">
            New KSGames titles will appear here as they are added to the arcade.
          </p>
        </motion.div>
      </div>
    </div>
  );
};
