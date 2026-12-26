import React, { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Plus,
  LogIn,
  Users,
  Lock,
  Unlock,
  Eye,
  EyeOff,
  CheckCircle2,
  ShieldCheck,
  Search,
  User,
  KeyRound,
  Layers,
  Clock,
  Sparkles,
  Swords,
} from 'lucide-react';
import { DECK_REGISTRY, getDeckMeta } from '../data/decks';
import type { DeckType, RoomSummary } from '../types/game';
import { BrandEmblem } from './BrandEmblem';

interface JoinViewProps {
  rooms: RoomSummary[];
  onCreateRoom: (name: string, deckType: DeckType, password: string) => Promise<void>;
  onJoin: (name: string, roomId: string, password: string) => Promise<void>;
  error: string | null;
  busy: boolean;
}

type LobbyTab = 'create' | 'join';

export const JoinView: React.FC<JoinViewProps> = ({
  rooms,
  onCreateRoom,
  onJoin,
  error,
  busy,
}) => {
  const [mode, setMode] = useState<LobbyTab>('create');
  const [name, setName] = useState('');
  const [deckType, setDeckType] = useState<DeckType>(DECK_REGISTRY[0].id);
  const [deckQuery, setDeckQuery] = useState('');
  const [isPrivate, setIsPrivate] = useState(false);
  const [createPassword, setCreatePassword] = useState('');
  const [showCreatePassword, setShowCreatePassword] = useState(false);

  const [roomId, setRoomId] = useState('');
  const [joinPassword, setJoinPassword] = useState('');
  const [showJoinPassword, setShowJoinPassword] = useState(false);
  const [selectedLockedRoom, setSelectedLockedRoom] = useState<string | null>(null);
  const joinPasswordRef = useRef<HTMLInputElement | null>(null);

  const trimmedName = name.trim();
  const trimmedRoomId = roomId.trim().toUpperCase();
  const maxRoomsReached = rooms.length >= 3;
  const selectedDeck = getDeckMeta(deckType);

  const visibleDecks = useMemo(() => {
    const q = deckQuery.trim().toLowerCase();
    if (!q) return DECK_REGISTRY;
    return DECK_REGISTRY.filter(
      (d) =>
        d.name.toLowerCase().includes(q) ||
        d.subtitle.toLowerCase().includes(q) ||
        d.statsSummary.toLowerCase().includes(q)
    );
  }, [deckQuery]);

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!trimmedName || maxRoomsReached) return;
    await onCreateRoom(trimmedName, deckType, isPrivate ? createPassword.trim() : '');
  };

  const handleJoinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!trimmedName || !trimmedRoomId) return;
    await onJoin(trimmedName, trimmedRoomId, joinPassword.trim());
  };

  const handleQuickJoinRoom = async (room: RoomSummary) => {
    if (!trimmedName) {
      setMode('join');
      setRoomId(room.roomId);
      setSelectedLockedRoom(room.hasPassword ? room.roomId : null);
      return;
    }
    if (room.hasPassword && !(trimmedRoomId === room.roomId && joinPassword.trim())) {
      setMode('join');
      setRoomId(room.roomId);
      setSelectedLockedRoom(room.roomId);
      window.setTimeout(() => joinPasswordRef.current?.focus(), 60);
      return;
    }
    await onJoin(
      trimmedName,
      room.roomId,
      trimmedRoomId === room.roomId ? joinPassword.trim() : ''
    );
  };

  const isSelectedRoomLocked = Boolean(
    rooms.find((r) => r.roomId === trimmedRoomId)?.hasPassword ||
    selectedLockedRoom === trimmedRoomId
  );

  return (
    <div className="max-w-6xl mx-auto pt-2 sm:pt-4 space-y-6">
      {/* Compact Hero Title Strip */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28, ease: 'easeOut' }}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-1"
      >
        <div className="flex items-center gap-4">
          <BrandEmblem size="lg" />
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-[0.22em] text-[#E5C158]">
              <Sparkles className="w-3.5 h-3.5" />
              KSGames Battle Hub
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-[#FAF6E9] uppercase leading-tight">
              Launch a Match
            </h2>
            <p className="text-xs text-[#A39E8E] mt-0.5">
              Host a custom room with any card deck, or jump into a friend&apos;s room with a code.
            </p>
          </div>
        </div>

        {/* Quick Feature Pills */}
        <div className="flex flex-wrap gap-2">
          {[
            { icon: Users, label: '4 Players' },
            { icon: Layers, label: `${DECK_REGISTRY.length} Decks` },
            { icon: ShieldCheck, label: 'Pure Stats' },
            { icon: Clock, label: '5m Idle Close' },
          ].map(({ icon: Icon, label }) => (
            <span
              key={label}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#12100C] border border-[#D4AF37]/30 text-[11px] font-mono font-bold uppercase text-[#E5DEC9]"
            >
              <Icon className="w-3.5 h-3.5 text-[#D4AF37]" />
              {label}
            </span>
          ))}
        </div>
      </motion.div>

      {/* Main 2-Column Esports Hub Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT COLUMN — CREATE / JOIN CONSOLE */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
          className="lg:col-span-7 omni-chamfer p-[1.5px] bg-gradient-to-br from-[#F0D175]/65 via-[#6E5619]/45 to-[#D4AF37]/50 shadow-[0_24px_60px_rgba(0,0,0,0.75)]"
        >
          <div className="omni-chamfer relative bg-gradient-to-b from-[#14120E] via-[#100F0C] to-[#0B0A08] p-5 sm:p-6 space-y-5 overflow-hidden">
            {/* Animated Sliding Segmented Tabs */}
            <div className="relative grid grid-cols-2 rounded-xl bg-[#070605] border border-[#D4AF37]/25 p-1">
              {(['create', 'join'] as LobbyTab[]).map((tabKey) => {
                const active = mode === tabKey;
                return (
                  <button
                    key={tabKey}
                    type="button"
                    onClick={() => setMode(tabKey)}
                    className={`relative z-10 flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-xs font-black uppercase tracking-[0.14em] transition-colors cursor-pointer ${
                      active ? 'text-[#0B0A08]' : 'text-[#9E9785] hover:text-[#FAF6E9]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="lobby-mode-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 -z-10 rounded-lg bg-gradient-to-r from-[#F0D175] via-[#D4AF37] to-[#C29422] shadow-[0_2px_14px_rgba(212,175,55,0.28)]"
                      />
                    )}
                    {tabKey === 'create' ? (
                      <>
                        <Plus className="w-4 h-4" /> Create Room
                      </>
                    ) : (
                      <>
                        <LogIn className="w-4 h-4" /> Join Room
                      </>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Player Name Input */}
            <div>
              <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-[#D4C7A1] mb-1.5">
                Player Callsign
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-[#D4AF37] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  maxLength={20}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your display name..."
                  autoFocus
                  className="w-full rounded-xl bg-[#070605] border border-[#3D3522] pl-10 pr-4 py-3 text-sm text-[#FAF6E9] placeholder-[#6B6454] font-bold focus:outline-none focus:border-[#D4AF37] focus:shadow-[0_0_16px_rgba(212,175,55,0.16)] transition"
                />
              </div>
            </div>

            <AnimatePresence mode="wait">
              {mode === 'create' ? (
                <motion.form
                  key="create-form"
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 8 }}
                  transition={{ duration: 0.18 }}
                  onSubmit={handleCreateSubmit}
                  className="space-y-5"
                >
                  {/* Visual Collector-Tile Deck Selector */}
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono font-bold uppercase tracking-wider text-[#D4C7A1]">
                      <span>Choose Card Deck</span>
                      <span className="text-[#D4AF37]">
                        {selectedDeck.cardCount} Cards • 15 Each
                      </span>
                    </div>

                    {DECK_REGISTRY.length > 4 && (
                      <div className="relative">
                        <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={deckQuery}
                          onChange={(e) => setDeckQuery(e.target.value)}
                          placeholder="Search decks..."
                          className="w-full rounded-lg bg-[#070B14] border border-slate-700 pl-8 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-300 transition"
                        />
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-80 overflow-y-auto pr-0.5">
                      {visibleDecks.map((deck) => {
                        const isSelected = deck.id === deckType;
                        return (
                          <motion.button
                            key={deck.id}
                            type="button"
                            whileHover={{ y: -2 }}
                            whileTap={{ scale: 0.985 }}
                            onClick={() => setDeckType(deck.id)}
                            className={`group relative rounded-xl p-3 border-2 text-left transition-all cursor-pointer overflow-hidden ${
                              isSelected
                                ? deck.selectedCardClass
                                : 'border-[#2D281D] bg-[#0B0A08] hover:border-[#8C7029]'
                            }`}
                          >
                            {/* Decorative corner glow */}
                            <div
                              aria-hidden="true"
                              className="pointer-events-none absolute -right-6 -top-6 w-24 h-24 rounded-full blur-2xl opacity-35 transition-opacity group-hover:opacity-60"
                              style={{ backgroundColor: deck.accentHex }}
                            />
                            <div className="relative flex items-center gap-3">
                              <div className="w-16 h-16 rounded-xl bg-black/50 border border-white/10 flex items-center justify-center p-1.5 shrink-0 shadow-inner">
                                <img
                                  src={deck.previewImage}
                                  alt={`${deck.name} deck preview`}
                                  className="w-full h-full object-contain drop-shadow-[0_6px_12px_rgba(0,0,0,0.65)] transition-transform duration-200 group-hover:scale-110"
                                />
                              </div>
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center justify-between gap-1">
                                  <span className="text-sm font-black uppercase text-white truncate">
                                    {deck.name}
                                  </span>
                                  {isSelected && (
                                    <CheckCircle2
                                      className={`w-4 h-4 shrink-0 ${deck.selectedTextClass}`}
                                    />
                                  )}
                                </div>
                                <div
                                  className={`text-[11px] font-mono font-bold mt-0.5 ${isSelected ? deck.selectedTextClass : 'text-slate-300'
                                    }`}
                                >
                                  {deck.subtitle}
                                </div>
                                <div className="text-[10px] text-slate-400 mt-1 truncate">
                                  {deck.statsSummary}
                                </div>
                              </div>
                            </div>
                          </motion.button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Sleek Open vs Private Room Toggle */}
                  <div className="rounded-xl bg-[#070605] border border-[#3D3522] p-3 space-y-3">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        {isPrivate ? (
                          <Lock className="w-4 h-4 text-[#D4AF37] shrink-0" />
                        ) : (
                          <Unlock className="w-4 h-4 text-[#A39E8E] shrink-0" />
                        )}
                        <div>
                          <div className="text-xs font-black uppercase tracking-wider text-[#FAF6E9]">
                            {isPrivate ? 'Private Room' : 'Open Room'}
                          </div>
                          <div className="text-[11px] text-[#8F8978]">
                            {isPrivate
                              ? 'Password required to join'
                              : 'Anyone with the Room ID can join'}
                          </div>
                        </div>
                      </div>

                      <div className="inline-flex rounded-lg bg-[#12100C] border border-[#3D3522] p-0.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setIsPrivate(false);
                            setCreatePassword('');
                          }}
                          className={`px-2.5 py-1 rounded-md text-[10px] font-black uppercase tracking-wider cursor-pointer transition ${
                            !isPrivate
                              ? 'bg-[#D4AF37] text-[#0B0A08]'
                              : 'text-[#8F8978] hover:text-[#FAF6E9]'
                          }`}
                        >
                          Open
                        </button>
                        <button
                          type="button"
                          onClick={() => setIsPrivate(true)}
                          className={`px-2.5 py-1 rounded-md text-[10px] font-black uppercase tracking-wider cursor-pointer transition ${
                            isPrivate
                              ? 'bg-[#D4AF37] text-[#0B0A08]'
                              : 'text-[#8F8978] hover:text-[#FAF6E9]'
                          }`}
                        >
                          Lock
                        </button>
                      </div>
                    </div>

                    <AnimatePresence>
                      {isPrivate && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.18 }}
                          className="overflow-hidden"
                        >
                          <div className="relative pt-1">
                            <KeyRound className="w-4 h-4 text-amber-300 absolute left-3 top-1/2 -translate-y-1/2 mt-0.5" />
                            <input
                              type={showCreatePassword ? 'text' : 'password'}
                              maxLength={32}
                              value={createPassword}
                              onChange={(e) => setCreatePassword(e.target.value)}
                              placeholder="Enter room password..."
                              className="w-full rounded-lg bg-[#0D1320] border border-amber-400/50 pl-9 pr-10 py-2.5 text-sm text-white placeholder-slate-500 font-semibold focus:outline-none focus:border-amber-300 transition"
                            />
                            <button
                              type="button"
                              onClick={() => setShowCreatePassword((v) => !v)}
                              aria-label={showCreatePassword ? 'Hide password' : 'Show password'}
                              className="absolute right-2.5 top-1/2 -translate-y-1/2 mt-0.5 text-slate-400 hover:text-white cursor-pointer"
                            >
                              {showCreatePassword ? (
                                <EyeOff className="w-4 h-4" />
                              ) : (
                                <Eye className="w-4 h-4" />
                              )}
                            </button>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Primary Launch Button */}
                  <motion.button
                    type="submit"
                    disabled={busy || !trimmedName || maxRoomsReached || (isPrivate && !createPassword.trim())}
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.98 }}
                    className="relative w-full overflow-hidden inline-flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl bg-gradient-to-r from-[#F2D16B] via-[#D4AF37] to-[#B5891C] hover:brightness-105 text-[#0B0A08] font-black text-xs sm:text-sm uppercase tracking-[0.16em] transition-all cursor-pointer shadow-[0_6px_24px_rgba(212,175,55,0.28)] disabled:opacity-45 disabled:cursor-not-allowed"
                  >
                    <Swords className="w-4 h-4" />
                    {maxRoomsReached
                      ? '3 / 3 Rooms Active'
                      : `Launch ${selectedDeck.name} Room`}
                  </motion.button>
                </motion.form>
              ) : (
                <motion.form
                  key="join-form"
                  initial={{ opacity: 0, x: 8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -8 }}
                  transition={{ duration: 0.18 }}
                  onSubmit={handleJoinSubmit}
                  className="space-y-4"
                >
                  <div>
                    <label className="block text-[11px] font-mono font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                      Room Code
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={8}
                      value={roomId}
                      onChange={(e) => {
                        setRoomId(e.target.value.toUpperCase());
                        setSelectedLockedRoom(null);
                      }}
                      placeholder="ABC123"
                      className="w-full rounded-xl bg-[#070B14] border border-slate-700 px-4 py-3.5 text-center text-lg font-mono uppercase text-white placeholder-slate-600 font-black tracking-[0.35em] focus:outline-none focus:border-cyan-300 focus:shadow-[0_0_20px_rgba(56,189,248,0.18)] transition"
                    />
                    <p className="mt-1.5 text-[11px] text-slate-400 text-center">
                      No need to choose a deck — theme & cards load automatically from the room.
                    </p>
                  </div>

                  <div>
                    <label className="flex items-center justify-between text-[11px] font-mono font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                      <span className="inline-flex items-center gap-1.5">
                        {isSelectedRoomLocked ? (
                          <Lock className="w-3.5 h-3.5 text-amber-300" />
                        ) : (
                          <Unlock className="w-3.5 h-3.5 text-slate-400" />
                        )}
                        Room Password
                      </span>
                      <span
                        className={`text-[10px] ${isSelectedRoomLocked
                          ? 'text-amber-300 font-bold'
                          : 'text-slate-400 font-normal'
                          }`}
                      >
                        {isSelectedRoomLocked ? 'Required' : 'Only if locked'}
                      </span>
                    </label>
                    <div className="relative">
                      <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        ref={joinPasswordRef}
                        type={showJoinPassword ? 'text' : 'password'}
                        maxLength={32}
                        value={joinPassword}
                        onChange={(e) => setJoinPassword(e.target.value)}
                        placeholder={
                          isSelectedRoomLocked
                            ? 'Enter room password...'
                            : 'Leave blank if room is open'
                        }
                        className={`w-full rounded-xl bg-[#070B14] border pl-10 pr-10 py-3 text-sm text-white placeholder-slate-500 font-semibold focus:outline-none transition ${isSelectedRoomLocked
                          ? 'border-amber-400/80 focus:border-amber-300'
                          : 'border-slate-700 focus:border-cyan-300'
                          }`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowJoinPassword((v) => !v)}
                        aria-label={showJoinPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
                      >
                        {showJoinPassword ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  <motion.button
                    type="submit"
                    disabled={busy || !trimmedName || !trimmedRoomId}
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.98 }}
                    className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl bg-gradient-to-r from-[#F2D16B] via-[#D4AF37] to-[#B5891C] hover:brightness-105 disabled:opacity-45 disabled:cursor-not-allowed text-[#0B0A08] font-black text-xs sm:text-sm uppercase tracking-[0.16em] transition-all cursor-pointer shadow-[0_6px_24px_rgba(212,175,55,0.28)]"
                  >
                    <LogIn className="w-4 h-4" />
                    Enter Room
                  </motion.button>
                </motion.form>
              )}
            </AnimatePresence>

            {error && (
              <div className="p-3 rounded-xl bg-rose-950/70 border border-rose-500/60 text-rose-200 text-xs font-semibold">
                {error}
              </div>
            )}
          </div>
        </motion.div>

        {/* RIGHT COLUMN — DECK SPOTLIGHT & LIVE ROOMS */}
        <div className="lg:col-span-5 space-y-5">
          {/* Live Selected Deck Spotlight Card */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.32, delay: 0.05, ease: 'easeOut' }}
            className="omni-chamfer p-[1.5px] bg-gradient-to-br from-[#F0D175]/55 via-[#5E4A16]/45 to-[#D4AF37]/40 shadow-[0_20px_50px_rgba(0,0,0,0.68)]"
          >
            <div className="omni-chamfer relative overflow-hidden bg-gradient-to-br from-[#14120E] via-[#0F0E0B] to-[#090806] p-5 min-h-[210px] flex items-center justify-between gap-4">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-12 -bottom-12 w-44 h-44 rounded-full blur-3xl opacity-20"
                style={{ backgroundColor: selectedDeck.accentHex }}
              />

              <div className="relative z-10 space-y-2 max-w-[55%]">
                <span
                  className={`inline-flex items-center gap-1 text-[10px] font-mono font-black uppercase px-2 py-0.5 rounded border ${selectedDeck.badgeClass}`}
                >
                  Selected Deck
                </span>
                <h3 className="text-2xl font-black uppercase tracking-tight text-white">
                  {selectedDeck.name}
                </h3>
                <p className="text-xs font-mono font-bold text-slate-300">
                  {selectedDeck.subtitle}
                </p>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  {selectedDeck.statsSummary}
                </p>
              </div>

              {/* Tilted KS Card Stack + Featured Artwork */}
              <div className="relative w-32 h-36 shrink-0 flex items-center justify-center">
                <div className="absolute w-24 h-32 rounded-xl border border-amber-300/50 bg-gradient-to-br from-[#1B2235] to-[#090D18] -rotate-12 -translate-x-4 shadow-xl flex items-center justify-center">
                  <span className="font-black italic text-3xl bg-gradient-to-b from-yellow-200 to-amber-500 bg-clip-text text-transparent">
                    KS
                  </span>
                </div>
                <AnimatePresence mode="wait">
                  <motion.div
                    key={selectedDeck.id}
                    initial={{ opacity: 0, rotate: 6, scale: 0.88 }}
                    animate={{ opacity: 1, rotate: 6, scale: 1 }}
                    exit={{ opacity: 0, rotate: 14, scale: 0.85 }}
                    transition={{ duration: 0.25, ease: 'easeOut' }}
                    className="relative z-10 w-24 h-32 rounded-xl border-2 border-white/40 bg-[#0A101D] p-1.5 shadow-[0_14px_30px_rgba(0,0,0,0.75)] flex items-center justify-center translate-x-3"
                  >
                    <img
                      src={selectedDeck.previewImage}
                      alt={selectedDeck.name}
                      className="w-full h-full object-contain drop-shadow-[0_6px_12px_rgba(0,0,0,0.65)]"
                    />
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </motion.div>

          {/* Live Active Rooms Panel */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.34, delay: 0.08, ease: 'easeOut' }}
            className="omni-chamfer p-[1.5px] bg-gradient-to-br from-[#F0D175]/45 via-[#5E4A16]/40 to-[#D4AF37]/35 shadow-[0_20px_50px_rgba(0,0,0,0.68)]"
          >
            <div className="omni-chamfer bg-gradient-to-b from-[#14120E] to-[#0B0A08] p-5 space-y-3.5">
              <div className="flex items-center justify-between pb-2.5 border-b border-[#2D281D]">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#D4AF37] shadow-[0_0_8px_#D4AF37]" />
                  <span className="text-xs font-black uppercase tracking-[0.14em] text-[#FAF6E9]">
                    Live Rooms
                  </span>
                </div>
                <span className="font-mono text-xs font-black px-2 py-0.5 rounded bg-[#070605] border border-[#D4AF37]/40 text-[#E5C158]">
                  {rooms.length} / 3
                </span>
              </div>

              {rooms.length === 0 ? (
                <div className="py-8 px-4 rounded-xl bg-[#070605]/80 border border-dashed border-[#3D3522] text-center space-y-1.5">
                  <Swords className="w-6 h-6 text-[#6B5A2E] mx-auto" />
                  <div className="text-xs font-bold text-[#9E9785]">No rooms open right now</div>
                  <div className="text-[11px] text-[#6B6454]">
                    Launch a room on the left and share its Room Code!
                  </div>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {rooms.map((r) => {
                    const canJoin = r.status === 'waiting' && r.playerCount < r.maxPlayers;
                    const meta = getDeckMeta(r.deckType);
                    return (
                      <div
                        key={r.roomId}
                        className="flex items-center justify-between gap-2.5 rounded-xl bg-[#070B14] border border-slate-700/80 hover:border-slate-500 transition px-3.5 py-2.5"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-mono text-xs font-black text-white tracking-wider">
                              {r.roomId}
                            </span>
                            <span
                              className={`text-[9px] font-black uppercase px-1.5 py-0.5 rounded border ${meta.badgeClass}`}
                            >
                              {meta.shortLabel}
                            </span>
                            {r.hasPassword ? (
                              <span className="inline-flex items-center gap-0.5 text-[9px] font-mono uppercase px-1.5 py-0.5 rounded bg-amber-950/60 border border-amber-500/50 text-amber-300">
                                <Lock className="w-2.5 h-2.5" />
                                Locked
                              </span>
                            ) : (
                              <span className="text-[9px] font-mono uppercase px-1.5 py-0.5 rounded bg-emerald-950/50 border border-emerald-500/40 text-emerald-300">
                                Open
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-slate-400 truncate mt-1">
                            Host <span className="text-slate-200 font-semibold">{r.hostName}</span> •{' '}
                            {r.playerCount}/{r.maxPlayers} seats • {r.status}
                          </div>
                        </div>
                        <button
                          type="button"
                          disabled={busy || !canJoin}
                          onClick={() => handleQuickJoinRoom(r)}
                          className={`shrink-0 px-3 py-1.5 rounded-lg font-black text-[10px] uppercase tracking-wider cursor-pointer transition disabled:opacity-40 disabled:cursor-not-allowed ${meta.joinButtonClass}`}
                        >
                          {!canJoin
                            ? r.playerCount >= r.maxPlayers
                              ? 'Full'
                              : 'Live'
                            : r.hasPassword
                              ? 'Unlock'
                              : 'Join'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="pt-2 border-t border-slate-800/80 text-[10px] font-mono text-slate-500 flex items-center justify-between">
                <span>Fair play • No power items</span>
                <span>Idle rooms close in 5m</span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};
