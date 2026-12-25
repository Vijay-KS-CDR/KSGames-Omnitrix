import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { OmnitrixCore } from './OmnitrixCore';

interface JoinViewProps {
  onJoin: (name: string) => Promise<void>;
  error: string | null;
  busy: boolean;
}

export const JoinView: React.FC<JoinViewProps> = ({ onJoin, error, busy }) => {
  const [name, setName] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    await onJoin(trimmed);
  };

  return (
    <div className="max-w-lg mx-auto pt-3 sm:pt-6 space-y-5">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28, ease: 'easeOut' }}
        className="relative rounded-2xl bg-[#222222] border-2 border-[#6E6E6E] p-6 sm:p-8 space-y-6 shadow-[0_18px_48px_rgba(0,0,0,0.65)] overflow-hidden"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-[5px] rounded-xl border border-[#373737]"
        />

        <div className="relative flex flex-col items-center text-center space-y-3">
          <OmnitrixCore size="lg" active />
          <div className="space-y-1">
            <div className="text-[11px] font-mono font-bold uppercase tracking-[0.22em] text-[#91FF16]">
              4-Player Wi-Fi Protocol
            </div>
            <h2 className="text-2xl font-black tracking-tight text-white uppercase">
              Activate Omnitrix
            </h2>
            <p className="text-xs text-[#AAAAAA] leading-relaxed max-w-sm">
              Enter your callsign to lock into the 4-player battle dial. Once all 4 seats lock in, 40 DNA cards are shuffled and dealt.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="relative space-y-4">
          <div>
            <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-[#AAAAAA] mb-1.5">
              Wielder Name
            </label>
            <input
              type="text"
              required
              maxLength={20}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter callsign..."
              autoFocus
              className="w-full rounded-lg bg-[#181818] border-2 border-[#373737] px-3.5 py-2.5 text-sm text-white placeholder-[#6E6E6E] font-bold focus:outline-none focus:border-[#91FF16] focus:shadow-[0_0_16px_rgba(145,255,22,0.25)] transition"
            />
          </div>

          {error && (
            <div className="p-3 rounded-lg bg-[#373737] border border-rose-500/60 text-rose-300 text-xs font-semibold">
              {error}
            </div>
          )}

          <motion.button
            type="submit"
            disabled={busy || !name.trim()}
            whileTap={{ scale: 0.985 }}
            transition={{ duration: 0.14 }}
            className="w-full py-3.5 rounded-lg bg-[#91FF16] hover:bg-[#3BFF00] disabled:opacity-45 text-[#181818] font-black text-sm uppercase tracking-[0.14em] transition-colors duration-150 cursor-pointer shadow-[0_0_24px_rgba(145,255,22,0.35)]"
          >
            {busy ? 'Locking Signal...' : 'Lock In & Join'}
          </motion.button>
        </form>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28, delay: 0.06, ease: 'easeOut' }}
        className="rounded-xl bg-[#222222] border border-[#373737] p-5 space-y-2.5 text-xs text-[#AAAAAA]"
      >
        <div className="font-mono font-bold text-[#91FF16] uppercase tracking-wider text-[11px]">
          Combat Protocol
        </div>
        <ul className="space-y-1.5 list-disc pl-4 leading-relaxed">
          <li>40 Alien DNA cards are shuffled and dealt equally (10 cards per player).</li>
          <li>You can inspect all 10 cards in your hand, but card order is locked and only your top card plays next.</li>
          <li>On your turn, choose <strong className="text-white">Power</strong>, <strong className="text-white">Speed</strong>, or <strong className="text-white">Brain</strong>.</li>
          <li>The winner collects all played cards to the back of their deck.</li>
          <li>Turns rotate in <strong className="text-white">circular order</strong> around the dial regardless of who wins.</li>
          <li>On a tie, each player&apos;s card returns to the back of their own deck.</li>
        </ul>
      </motion.div>
    </div>
  );
};
