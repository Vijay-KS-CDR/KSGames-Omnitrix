import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, LogIn, Users } from 'lucide-react';
import { OmnitrixCore } from './OmnitrixCore';
import type { RoomSummary } from '../types/game';

interface JoinViewProps {
  rooms: RoomSummary[];
  onCreateRoom: (name: string) => Promise<void>;
  onJoin: (name: string, roomId: string) => Promise<void>;
  error: string | null;
  busy: boolean;
}

export const JoinView: React.FC<JoinViewProps> = ({
  rooms,
  onCreateRoom,
  onJoin,
  error,
  busy,
}) => {
  const [name, setName] = useState('');
  const [roomId, setRoomId] = useState('');

  const trimmedName = name.trim();
  const trimmedRoomId = roomId.trim().toUpperCase();
  const maxRoomsReached = rooms.length >= 3;

  const handleJoinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!trimmedName || !trimmedRoomId) return;
    await onJoin(trimmedName, trimmedRoomId);
  };

  const handleCreate = async () => {
    if (!trimmedName || maxRoomsReached) return;
    await onCreateRoom(trimmedName);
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
              Multi-Room Battle Protocol (3 Rooms Max)
            </div>
            <h2 className="text-2xl font-black tracking-tight text-white uppercase">
              Activate Omnitrix
            </h2>
            <p className="text-xs text-[#AAAAAA] leading-relaxed max-w-sm">
              Enter your callsign, then create a new battle room or enter a Room ID to join friends.
            </p>
          </div>
        </div>

        <form onSubmit={handleJoinSubmit} className="relative space-y-4">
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <motion.button
              type="button"
              disabled={busy || !trimmedName || maxRoomsReached}
              onClick={handleCreate}
              whileTap={{ scale: 0.985 }}
              transition={{ duration: 0.14 }}
              className="inline-flex items-center justify-center gap-2 py-3 px-4 rounded-lg bg-[#91FF16] hover:bg-[#3BFF00] disabled:opacity-45 text-[#181818] font-black text-xs uppercase tracking-[0.12em] transition-colors duration-150 cursor-pointer shadow-[0_0_20px_rgba(145,255,22,0.3)]"
            >
              <Plus className="w-4 h-4" />
              {maxRoomsReached ? '3/3 Rooms Full' : 'Create Room'}
            </motion.button>

            <div className="flex gap-2">
              <input
                type="text"
                maxLength={8}
                value={roomId}
                onChange={(e) => setRoomId(e.target.value.toUpperCase())}
                placeholder="ROOM ID"
                className="w-full min-w-0 rounded-lg bg-[#181818] border-2 border-[#373737] px-3 py-2.5 text-xs font-mono uppercase text-white placeholder-[#6E6E6E] font-black tracking-widest focus:outline-none focus:border-[#91FF16] transition"
              />
              <motion.button
                type="submit"
                disabled={busy || !trimmedName || !trimmedRoomId}
                whileTap={{ scale: 0.985 }}
                transition={{ duration: 0.14 }}
                className="shrink-0 inline-flex items-center justify-center gap-1.5 py-2.5 px-3.5 rounded-lg bg-[#2E312F] border border-[#91FF16]/60 hover:bg-[#91FF16] hover:text-[#141615] disabled:opacity-45 text-white font-black text-xs uppercase tracking-wider transition-colors duration-150 cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5" />
                Join
              </motion.button>
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-lg bg-[#373737] border border-rose-500/60 text-rose-300 text-xs font-semibold">
              {error}
            </div>
          )}
        </form>

        {/* Active Rooms List */}
        <div className="relative pt-2 border-t border-[#373737] space-y-2.5">
          <div className="flex items-center justify-between text-[11px] font-mono font-bold uppercase tracking-wider text-[#AAAAAA]">
            <span className="inline-flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-[#91FF16]" />
              Active Rooms
            </span>
            <span className="text-[#91FF16]">{rooms.length} / 3</span>
          </div>

          {rooms.length === 0 ? (
            <p className="text-xs text-[#6E6E6E] text-center py-2">
              No active rooms yet. Enter your name and click Create Room!
            </p>
          ) : (
            <div className="space-y-2">
              {rooms.map((r) => {
                const canJoin = r.status === 'waiting' && r.playerCount < r.maxPlayers;
                return (
                  <div
                    key={r.roomId}
                    className="flex items-center justify-between gap-2 rounded-lg bg-[#181818] border border-[#373737] px-3 py-2"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-black text-[#91FF16] tracking-wider">
                          {r.roomId}
                        </span>
                        <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-[#222523] text-[#AAAAAA]">
                          {r.status}
                        </span>
                      </div>
                      <div className="text-[11px] text-[#AAAAAA] truncate">
                        Host: {r.hostName} • {r.playerCount}/{r.maxPlayers} players
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={busy || !trimmedName || !canJoin}
                      onClick={() => onJoin(trimmedName, r.roomId)}
                      className="shrink-0 px-3 py-1.5 rounded bg-[#91FF16] hover:bg-[#3BFF00] disabled:opacity-40 text-[#141615] font-black text-[11px] uppercase tracking-wider cursor-pointer transition"
                    >
                      {canJoin ? 'Join' : r.playerCount >= r.maxPlayers ? 'Full' : 'In Game'}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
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
          <li>52 of 53 Alien DNA cards are fairly shuffled and dealt equally (13 cards per player).</li>
          <li>You can inspect all 13 cards in your hand, but card order is locked and only your top card plays next.</li>
          <li>On your turn, choose <strong className="text-white">Power</strong>, <strong className="text-white">Speed</strong>, or <strong className="text-white">Brain</strong>.</li>
          <li>The winner collects all played cards to the back of their deck.</li>
          <li>Turns rotate in <strong className="text-white">circular order</strong> around the dial regardless of who wins.</li>
          <li>On a tie, each player&apos;s card returns to the back of their own deck.</li>
        </ul>
      </motion.div>
    </div>
  );
};
