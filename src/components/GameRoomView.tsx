import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Crown, Zap, Gauge, Brain, Timer, Award, ChevronsLeft, ChevronsRight, Layers, LogOut, Copy, Check } from 'lucide-react';
import { ALIEN_MAP } from '../data/aliens';
import type { GameState, StatKey } from '../types/game';
import { AlienCardView } from './AlienCardView';
import { AnimatedCounter } from './AnimatedCounter';
import { OmnitrixCore } from './OmnitrixCore';
import { RoundClashOverlay, type ClashSnapshot } from './RoundClashOverlay';
import { ShuffleAndDealOverlay } from './ShuffleAndDealOverlay';

interface GameRoomViewProps {
  gameState: GameState;
  playerId: string;
  actionBusy: boolean;
  error: string | null;
  onArmPowerCard: (armed: boolean) => void;
  onPickStat: (stat: StatKey) => void;
  onLeaveLobby: () => void;
  onPlayAgain: () => void;
  onStartGame: () => void;
}

const SEAT_AVATAR_RING = [
  'border-[#91FF16] text-[#91FF16] bg-[#162413]',
  'border-[#AAAAAA] text-[#D0D0D0] bg-[#222526]',
  'border-[#7E9E7A] text-[#A8D69F] bg-[#1B221A]',
  'border-[#D4AF37] text-[#E5C454] bg-[#242014]',
];

const AlienAvatar: React.FC<{ seatOrder: number }> = ({ seatOrder }) => {
  const ringClass = SEAT_AVATAR_RING[seatOrder % SEAT_AVATAR_RING.length];
  return (
    <div
      className={`w-10 h-10 rounded-full border-2 flex items-center justify-center shrink-0 ${ringClass}`}
    >
      <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current">
        <path d="M12 2C7.6 2 4 5.4 4 9.7c0 3.3 2.1 6.7 4.7 8.9 1.1.9 2.2 1.4 3.3 1.4s2.2-.5 3.3-1.4C17.9 16.4 20 13 20 9.7 20 5.4 16.4 2 12 2zm-3.2 9.2c-1.1 0-2-.8-2-1.8 0-.4.2-.8.5-1 1 .2 2.2.9 2.7 1.8-.3.6-.7 1-1.2 1zm6.4 0c-.5 0-.9-.4-1.2-1 .5-.9 1.7-1.6 2.7-1.8.3.2.5.6.5 1 0 1-.9 1.8-2 1.8z" />
      </svg>
    </div>
  );
};

export const GameRoomView: React.FC<GameRoomViewProps> = ({
  gameState,
  playerId,
  actionBusy,
  error,
  onPickStat,
  onLeaveLobby,
  onPlayAgain,
  onStartGame,
}) => {
  const [secondsLeft, setSecondsLeft] = useState<number>(900);
  const [turnSecondsLeft, setTurnSecondsLeft] = useState<number>(30);
  const [lobbyWaitSecondsLeft, setLobbyWaitSecondsLeft] = useState<number>(30);
  const [copiedRoom, setCopiedRoom] = useState(false);
  const [introDoneForStart, setIntroDoneForStart] = useState<string | null>(null);
  const [showCardsMenu, setShowCardsMenu] = useState(false);
  const [clashQueue, setClashQueue] = useState<ClashSnapshot[]>([]);
  const lastQueuedRoundRef = useRef<number>(0);
  const prevTiePotRef = useRef<number>(0);

  const showShuffleAndDeal = Boolean(
    gameState.status === 'playing' &&
      gameState.startedAt &&
      gameState.roundNumber === 0 &&
      introDoneForStart !== gameState.startedAt
  );

  const handleShuffleComplete = useCallback(() => {
    if (gameState.startedAt) {
      setIntroDoneForStart(gameState.startedAt);
    }
  }, [gameState.startedAt]);

  useEffect(() => {
    if (gameState.status === 'waiting') {
      lastQueuedRoundRef.current = 0;
      prevTiePotRef.current = 0;
      const t = setTimeout(() => setClashQueue([]), 0);
      return () => clearTimeout(t);
    }

    const latestRound = gameState.rounds[0];
    if (latestRound && latestRound.round_number > lastQueuedRoundRef.current) {
      lastQueuedRoundRef.current = latestRound.round_number;
      const snapshot: ClashSnapshot = {
        round: latestRound,
        players: gameState.players,
        prevTiePotCount: prevTiePotRef.current,
      };
      prevTiePotRef.current = gameState.tiePotCount;
      const t = setTimeout(() => {
        setClashQueue((prev) => [...prev, snapshot]);
      }, 0);
      return () => clearTimeout(t);
    }

    prevTiePotRef.current = gameState.tiePotCount;
  }, [gameState.status, gameState.rounds, gameState.players, gameState.tiePotCount]);

  const activeClash = clashQueue[0] ?? null;

  const handleClashComplete = useCallback(() => {
    setClashQueue((prev) => prev.slice(1));
  }, []);

  useEffect(() => {
    if (gameState.status !== 'playing' || !gameState.endsAt) return;

    const updateTimer = () => {
      const diffMs = new Date(gameState.endsAt!).getTime() - Date.now();
      setSecondsLeft(Math.max(0, Math.floor(diffMs / 1000)));
    };

    updateTimer();
    const timer = setInterval(updateTimer, 1000);
    return () => clearInterval(timer);
  }, [gameState.status, gameState.endsAt]);

  useEffect(() => {
    if (gameState.status !== 'playing' || !gameState.turnEndsAt) return;

    const updateTurnTimer = () => {
      const diffMs = new Date(gameState.turnEndsAt!).getTime() - Date.now();
      setTurnSecondsLeft(Math.max(0, Math.ceil(diffMs / 1000)));
    };

    updateTurnTimer();
    const timer = setInterval(updateTurnTimer, 250);
    return () => clearInterval(timer);
  }, [gameState.status, gameState.turnEndsAt]);

  useEffect(() => {
    if (gameState.status !== 'finished' || !gameState.lobbyWaitEndsAt) return;

    const updateLobbyTimer = () => {
      const diffMs = new Date(gameState.lobbyWaitEndsAt!).getTime() - Date.now();
      setLobbyWaitSecondsLeft(Math.max(0, Math.ceil(diffMs / 1000)));
    };

    updateLobbyTimer();
    const timer = setInterval(updateLobbyTimer, 250);
    return () => clearInterval(timer);
  }, [gameState.status, gameState.lobbyWaitEndsAt]);

  const handleCopyRoomId = useCallback(() => {
    if (!gameState.roomId) return;
    navigator.clipboard?.writeText(gameState.roomId).then(() => {
      setCopiedRoom(true);
      window.setTimeout(() => setCopiedRoom(false), 1800);
    }).catch(() => {});
  }, [gameState.roomId]);

  const me = gameState.me;
  const players = gameState.players;
  const hand = me?.hand ?? [];
  const topCardId = hand[0] ?? null;
  const topCard = useMemo(
    () => (topCardId !== null ? ALIEN_MAP.get(topCardId) ?? null : null),
    [topCardId]
  );
  const isMyTurn =
    gameState.status === 'playing' && gameState.currentTurnPlayerId === playerId;
  const activePlayer = players.find((p) => p.id === gameState.currentTurnPlayerId);
  const lastRound = gameState.rounds[0] ?? null;
  const winnerPlayer = players.find((p) => p.id === gameState.winnerId);

  const formatTimer = (totalSecs: number) => {
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const timerProgress = Math.max(0, Math.min(1, secondsLeft / 900));
  const ringRadius = 15;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringStrokeDashoffset = ringCircumference * (1 - timerProgress);
  const timerColor =
    secondsLeft <= 60 ? '#fb7185' : secondsLeft <= 180 ? '#3BFF00' : '#91FF16';

  const statIcon = (stat: StatKey) =>
    stat === 'power' ? (
      <Zap className="w-4 h-4 text-[#91FF16]" />
    ) : stat === 'speed' ? (
      <Gauge className="w-4 h-4 text-[#91FF16]" />
    ) : stat === 'brain' ? (
      <Brain className="w-4 h-4 text-[#91FF16]" />
    ) : stat === 'transformTime' ? (
      <Timer className="w-4 h-4 text-[#91FF16]" />
    ) : (
      <Award className="w-4 h-4 text-[#91FF16]" />
    );

  const formatStatLabel = (stat: StatKey) =>
    stat === 'transformTime' ? 'TRANSFORM' : stat.toUpperCase();

  const formatStatVal = (stat: StatKey, val: number) =>
    stat === 'transformTime' ? `${val.toFixed(1)}s` : stat === 'rank' ? `#${val}` : String(val);

  return (
    <div className="space-y-4">
      <AnimatePresence>
        {activeClash && (
          <RoundClashOverlay
            key={activeClash.round.round_number}
            snapshot={activeClash}
            myPlayerId={playerId}
            onComplete={handleClashComplete}
          />
        )}
      </AnimatePresence>

      {/* 3. MATCH INFORMATION BAR */}
      <div className="omni-glow-subtle">
        <div className="omni-chamfer p-[1.5px] bg-gradient-to-r from-[#6E6E6E] via-[#4A4E4C] to-[#91FF16]/60">
          <div className="omni-chamfer bg-gradient-to-r from-[#1D201E] via-[#222523] to-[#1A1D1B] px-4 py-2 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#3BFF00] shadow-[0_0_8px_#3BFF00]" />
              <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#AAAAAA]">
                WIELDER
              </span>
              <span className="text-sm font-black text-white">{me?.name ?? 'Player'}</span>
              {me && (
                <span className="px-2.5 py-0.5 rounded-full bg-[#151816] border border-[#91FF16]/40 font-mono text-[11px] font-bold text-[#91FF16]">
                  DIAL-0{me.seatOrder + 1}
                </span>
              )}
              <button
                type="button"
                onClick={handleCopyRoomId}
                title="Copy Room ID"
                className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#151816] border border-[#4A4E4C] hover:border-[#91FF16] font-mono text-[11px] font-bold text-white cursor-pointer transition"
              >
                <span className="text-[#AAAAAA]">ROOM:</span>
                <span className="text-[#91FF16]">{gameState.roomId}</span>
                {copiedRoom ? (
                  <Check className="w-3 h-3 text-[#91FF16]" />
                ) : (
                  <Copy className="w-3 h-3 text-[#AAAAAA]" />
                )}
              </button>
            </div>

            {gameState.status === 'waiting' && (
              <button
                type="button"
                onClick={onLeaveLobby}
                className="omni-chamfer-sm inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#2E312F] border border-[#6E6E6E] hover:border-[#91FF16] text-xs font-bold text-white cursor-pointer transition"
              >
                <LogOut className="w-3.5 h-3.5" />
                Leave Room
              </button>
            )}

            {gameState.status === 'playing' && (
              <div className="flex items-center gap-2.5 sm:gap-3">
                <button
                  type="button"
                  disabled={actionBusy}
                  onClick={onLeaveLobby}
                  className="omni-chamfer-sm inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#2A1D1F] border border-rose-500/60 hover:bg-rose-500/20 hover:border-rose-400 text-xs font-bold text-rose-200 cursor-pointer transition disabled:opacity-50"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Leave Room
                </button>
                <button
                  type="button"
                  onClick={() => setShowCardsMenu((prev) => !prev)}
                  className={`omni-chamfer-sm inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-black uppercase tracking-wider cursor-pointer transition ${
                    showCardsMenu
                      ? 'bg-[#91FF16] text-[#141615] shadow-[0_0_14px_rgba(145,255,22,0.4)]'
                      : 'bg-[#151816] text-white border border-[#91FF16]/60 hover:bg-[#91FF16] hover:text-[#141615]'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  {showCardsMenu ? 'Hide Cards' : `Show Cards (${hand.length})`}
                </button>

                {/* Large Circular Countdown Timer */}
                <div className="omni-chamfer-sm flex items-center gap-2.5 px-3 py-1 bg-[#121513] border border-[#91FF16]/60 shadow-[0_0_14px_rgba(145,255,22,0.2)]">
                  <svg className="w-8 h-8 -rotate-90" viewBox="0 0 36 36">
                    <circle
                      cx="18"
                      cy="18"
                      r={ringRadius}
                      fill="none"
                      stroke="#2E312F"
                      strokeWidth="3"
                    />
                    <circle
                      cx="18"
                      cy="18"
                      r={ringRadius}
                      fill="none"
                      stroke={timerColor}
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeDasharray={ringCircumference}
                      strokeDashoffset={ringStrokeDashoffset}
                      style={{ transition: 'stroke-dashoffset 0.6s linear, stroke 0.3s ease' }}
                    />
                  </svg>
                  <span
                    className={`font-mono font-black text-sm tracking-wider ${
                      secondsLeft <= 60 ? 'text-rose-400' : 'text-[#91FF16]'
                    }`}
                  >
                    {formatTimer(secondsLeft)}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-[#2A2222] border border-rose-500/60 text-rose-300 text-xs font-semibold">
          {error}
        </div>
      )}

      {/* OMNITRIX CIRCULAR DIAL WAITING LOBBY */}
      {gameState.status === 'waiting' && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="omni-glow-subtle"
        >
          <div className="omni-chamfer p-[1.5px] bg-[#6E6E6E]">
            <div className="omni-chamfer bg-[#1E201F] p-5 sm:p-6 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#373737]">
                <div>
                  <div className="text-[11px] font-mono font-bold uppercase tracking-[0.2em] text-[#91FF16]">
                    Omnitrix Dial Sync
                  </div>
                  <h2 className="text-lg font-black text-white uppercase">
                    Waiting for 4 Wielders
                  </h2>
                </div>
                <span className="font-mono text-xs font-black px-3 py-1 rounded bg-[#141615] border border-[#91FF16]/50 text-[#91FF16]">
                  {players.length} / {gameState.maxPlayers} LOCKED
                </span>
              </div>

              <div className="relative py-4 flex flex-col items-center justify-center">
                <div className="hidden md:flex absolute inset-0 items-center justify-center pointer-events-none">
                  <OmnitrixCore size="lg" active={players.length === gameState.maxPlayers} />
                </div>

                <div className="relative z-10 w-full max-w-2xl grid grid-cols-1 sm:grid-cols-2 gap-3.5 md:gap-x-36 md:gap-y-14">
                  {Array.from({ length: gameState.maxPlayers }).map((_, idx) => {
                    const p = players.find((pl) => pl.seatOrder === idx);
                    return (
                      <motion.div
                        key={idx}
                        layout
                        initial={{ opacity: 0, scale: 0.96 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.22 }}
                        className={`omni-chamfer-sm p-[1.5px] ${
                          p ? 'bg-[#91FF16]' : 'bg-[#4A4E4C]'
                        }`}
                      >
                        <div
                          className={`omni-chamfer-sm px-4 py-3 flex items-center justify-between ${
                            p ? 'bg-[#262B26]' : 'bg-[#171918]'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <AlienAvatar seatOrder={idx} />
                            {p ? (
                              <div>
                                <div className="text-sm font-black text-white">
                                  {idx + 1}. {p.name}{' '}
                                  {p.id === playerId && (
                                    <span className="text-[#91FF16] text-xs">(You)</span>
                                  )}
                                </div>
                                <div className="text-[10px] font-mono font-bold uppercase text-[#91FF16]">
                                  DNA Locked
                                </div>
                              </div>
                            ) : (
                              <div>
                                <div className="text-xs font-bold text-[#AAAAAA]">
                                  Open Node 0{idx + 1}
                                </div>
                                <div className="text-[10px] font-mono text-[#6E6E6E]">
                                  Scanning signal...
                                </div>
                              </div>
                            )}
                          </div>

                          {p && !p.connected && (
                            <span className="text-[10px] font-mono font-bold text-[#AAAAAA]">
                              Offline
                            </span>
                          )}
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </div>

              <div className="pt-2 border-t border-[#373737] flex flex-col items-center gap-2">
                {me?.seatOrder === 0 ? (
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.98 }}
                    disabled={actionBusy || players.length < gameState.maxPlayers}
                    onClick={onStartGame}
                    className={`omni-chamfer-sm px-7 py-3 text-sm font-black uppercase tracking-wider transition ${
                      players.length >= gameState.maxPlayers
                        ? 'bg-[#91FF16] hover:bg-[#3BFF00] text-[#141615] cursor-pointer shadow-[0_0_22px_rgba(145,255,22,0.45)]'
                        : 'bg-[#262927] text-[#6E6E6E] border border-[#3E4240] cursor-not-allowed'
                    }`}
                  >
                    {players.length >= gameState.maxPlayers
                      ? 'Start Battle'
                      : `Waiting for ${gameState.maxPlayers} Players (${players.length}/${gameState.maxPlayers})`}
                  </motion.button>
                ) : (
                  <p className="font-mono text-xs font-bold text-[#AAAAAA] text-center">
                    {players.length >= gameState.maxPlayers
                      ? `All ${gameState.maxPlayers} Wielders Locked — Waiting for ${players[0]?.name ?? 'Host'} to start...`
                      : `Waiting for ${gameState.maxPlayers} Wielders (${players.length}/${gameState.maxPlayers})...`}
                  </p>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* MATCH COMPLETE SCREEN */}
      {gameState.status === 'finished' && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="omni-glow-active"
        >
          <div className="omni-chamfer p-[2px] bg-[#91FF16]">
            <div className="omni-chamfer bg-[#1D201E] p-6 sm:p-8 text-center space-y-6">
              <div className="flex flex-col items-center space-y-2.5">
                <OmnitrixCore size="lg" active />
                <div className="flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-[0.22em] text-[#91FF16] pt-1">
                  <Crown className="w-4 h-4 text-[#E5C454]" /> Match Complete
                </div>
                <h2 className="text-2xl sm:text-3xl font-black text-white uppercase">
                  {winnerPlayer ? `${winnerPlayer.name} Controls the Omnitrix!` : 'Battle Finished'}
                </h2>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-left">
                {[...players]
                  .sort((a, b) => b.cardCount - a.cardCount)
                  .map((p, rankIdx) => (
                    <div
                      key={p.id}
                      className={`omni-chamfer-sm p-[1.5px] ${
                        p.id === gameState.winnerId ? 'bg-[#91FF16]' : 'bg-[#4A4E4C]'
                      }`}
                    >
                      <div
                        className={`omni-chamfer-sm p-3.5 ${
                          p.id === gameState.winnerId ? 'bg-[#262C25]' : 'bg-[#171918]'
                        }`}
                      >
                        <div className="flex items-center justify-between text-[10px] font-mono font-bold text-[#AAAAAA] mb-1">
                          <span>RANK #{rankIdx + 1}</span>
                          {p.id === gameState.winnerId && (
                            <span className="text-[#91FF16]">CHAMPION</span>
                          )}
                        </div>
                        <div className="text-sm font-black text-white truncate">
                          {p.name} {p.id === playerId ? '(You)' : ''}
                        </div>
                        <div className="font-mono text-xl font-black text-[#91FF16] mt-1">
                          <AnimatedCounter value={p.cardCount} durationMs={550} />{' '}
                          <span className="text-xs text-[#AAAAAA] font-semibold">cards</span>
                        </div>
                      </div>
                    </div>
                  ))}
              </div>

              <div className="flex flex-col items-center gap-3 pt-1">
                {gameState.lobbyWaitEndsAt && (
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
                    className="omni-chamfer-sm inline-flex items-center gap-1.5 px-5 py-3 bg-[#2E312F] border border-[#6E6E6E] hover:border-white text-white text-sm font-bold cursor-pointer transition"
                  >
                    <LogOut className="w-4 h-4" />
                    Leave Room
                  </button>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* SHUFFLING & DEALING SEQUENCE */}
      <AnimatePresence>
        {showShuffleAndDeal && (
          <ShuffleAndDealOverlay
            key={gameState.startedAt}
            players={players}
            myPlayerId={playerId}
            onComplete={handleShuffleComplete}
          />
        )}
      </AnimatePresence>

      {/* ACTIVE BATTLE ARENA */}
      {gameState.status === 'playing' && !showShuffleAndDeal && (
        <>
          {/* 4. FOUR PLAYER PANELS */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {players.map((p) => {
              const isTurn = gameState.currentTurnPlayerId === p.id;
              return (
                <div
                  key={p.id}
                  className={isTurn ? 'omni-glow-active' : 'omni-glow-subtle'}
                >
                  <div
                    className={`omni-chamfer-sm p-[1.5px] transition-colors duration-200 ${
                      isTurn
                        ? 'bg-gradient-to-r from-[#91FF16] via-[#3BFF00] to-[#91FF16]'
                        : 'bg-[#4A4E4C]'
                    }`}
                  >
                    <div
                      className={`omni-chamfer-sm px-3.5 py-2.5 flex items-center justify-between gap-2 ${
                        isTurn
                          ? 'bg-gradient-to-r from-[#1D2819] via-[#222B1E] to-[#1A2118]'
                          : 'bg-gradient-to-r from-[#1E201F] to-[#181A19]'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <AlienAvatar seatOrder={p.seatOrder} />
                        <div className="min-w-0">
                          <div className="text-xs font-black text-white truncate">
                            {p.seatOrder + 1}. {p.name}{' '}
                            {p.id === playerId && (
                              <span className="text-[#AAAAAA] font-semibold">(You)</span>
                            )}
                          </div>
                          <div className="font-mono text-[11px] font-semibold text-[#AAAAAA]">
                            <AnimatedCounter value={p.cardCount} /> cards
                          </div>
                        </div>
                      </div>

                      <div className="shrink-0 flex items-center gap-1.5">
                        {isTurn && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#91FF16] text-[#141615] font-black text-[10px] uppercase tracking-wider">
                            {p.id === playerId ? 'YOUR TURN' : 'TURN'}
                            <span className="text-[10px]">⧗</span>
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* 5. TURN STATUS BAR WITH 30s TURN COUNTDOWN */}
          <div className="relative py-2 px-3 flex flex-wrap items-center justify-center gap-3 border-y border-[#91FF16]/35 bg-gradient-to-r from-transparent via-[#1B2418]/80 to-transparent">
            <ChevronsLeft className="w-5 h-5 text-[#91FF16] animate-chevron-flow shrink-0 hidden sm:block" />
            <div className="text-xs sm:text-sm font-black uppercase tracking-[0.14em] text-white text-center">
              {isMyTurn ? (
                <>
                  <span className="text-[#91FF16]">YOUR TURN</span> — SELECT A STAT ON YOUR ACTIVE DNA CARD
                </>
              ) : (
                <>
                  WAITING FOR{' '}
                  <span className="text-[#91FF16]">
                    {activePlayer?.name ?? 'PLAYER'}
                  </span>{' '}
                  TO SELECT A STAT
                </>
              )}
            </div>
            <span
              className={`font-mono text-xs font-black px-2.5 py-0.5 rounded border ${
                turnSecondsLeft <= 10
                  ? 'bg-rose-500/20 border-rose-400 text-rose-300 animate-pulse'
                  : 'bg-[#151816] border-[#91FF16]/60 text-[#91FF16]'
              }`}
            >
              {turnSecondsLeft}s
            </span>
            <ChevronsRight className="w-5 h-5 text-[#91FF16] animate-chevron-flow shrink-0 hidden sm:block" />
          </div>

          {/* 6. TWO-COLUMN MAIN CONTENT */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* LEFT SIDE — ACTIVE DNA CARD */}
            <div className="lg:col-span-5">
              <AnimatePresence mode="wait">
                {topCard ? (
                  <motion.div
                    key={`${topCard.id}-${hand.length}`}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.22, ease: 'easeOut' }}
                  >
                    <AlienCardView
                      alien={topCard}
                      selectable={isMyTurn}
                      disabled={actionBusy}
                      deckCount={hand.length}
                      onSelectStat={onPickStat}
                    />
                  </motion.div>
                ) : (
                  <div className="omni-chamfer p-[1.5px] bg-[#4A4E4C]">
                    <div className="omni-chamfer bg-[#1D201E] p-10 text-center text-[#AAAAAA] text-xs">
                      You have no DNA cards left in your deck.
                    </div>
                  </div>
                )}
              </AnimatePresence>
            </div>

            {/* RIGHT SIDE — ROUND TELEMETRY */}
            <div className="lg:col-span-7 space-y-4">
              {/* ROUND TELEMETRY */}
              <div className="omni-glow-subtle">
                <div className="omni-chamfer p-[1.5px] bg-gradient-to-r from-[#6E6E6E] via-[#4A4E4C] to-[#91FF16]/50">
                  <div className="omni-chamfer bg-gradient-to-b from-[#232624] to-[#171918] p-4 sm:p-5 space-y-3.5">
                    <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#373737]">
                      <span className="text-xs font-black uppercase tracking-[0.14em] text-white">
                        {lastRound
                          ? `ROUND #${lastRound.round_number} TELEMETRY`
                          : 'ROUND TELEMETRY'}
                      </span>
                      {lastRound?.switch_active && (
                        <span className="px-2 py-0.5 rounded bg-[#1D2B18] border border-[#91FF16]/60 text-[#91FF16] text-[10px] font-mono font-bold">
                          SWITCH ACTIVE
                        </span>
                      )}
                    </div>

                    {!lastRound ? (
                      <p className="text-xs text-[#6E6E6E] py-6 text-center">
                        No rounds played yet. Select a stat on your Active DNA Card to start Round 1.
                      </p>
                    ) : (
                      <div className="space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2 text-xs font-bold text-[#AAAAAA]">
                            <span>Stat:</span>
                            {statIcon(lastRound.stat_chosen)}
                            <span className="uppercase font-black text-sm text-[#91FF16]">
                              {formatStatLabel(lastRound.stat_chosen)}
                            </span>
                            {(lastRound.stat_chosen === 'transformTime' ||
                              lastRound.stat_chosen === 'rank') && (
                              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#1D2B18] border border-[#91FF16]/50 text-[#91FF16]">
                                LOWER WINS
                              </span>
                            )}
                          </div>
                          {lastRound.was_tie ? (
                            <span className="text-xs font-bold text-[#AAAAAA]">
                              Tie — Cards returned to owners
                            </span>
                          ) : (
                            <span className="text-xs font-bold text-[#91FF16]">
                              {players.find((p) => p.id === lastRound.winner_user_id)?.name ??
                                'Winner'}{' '}
                              collected {lastRound.pot_size} cards
                            </span>
                          )}
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
                          {lastRound.played_cards.map((pc) => {
                            const isWinner =
                              !lastRound.was_tie && pc.user_id === lastRound.winner_user_id;
                            return (
                              <div
                                key={pc.user_id}
                                className={`relative ${isWinner ? 'omni-glow-active' : ''}`}
                              >
                                {isWinner && (
                                  <Crown className="w-4 h-4 text-[#E5C454] absolute -top-2.5 left-1/2 -translate-x-1/2 z-20 drop-shadow-[0_0_6px_rgba(229,196,84,0.7)]" />
                                )}
                                <div
                                  className={`omni-chamfer-sm p-[1.5px] h-full ${
                                    isWinner ? 'bg-[#91FF16]' : 'bg-[#4A4E4C]'
                                  }`}
                                >
                                  <div
                                    className={`omni-chamfer-sm p-2.5 h-full flex flex-col justify-between ${
                                      isWinner ? 'bg-[#1D2819]' : 'bg-[#161817]'
                                    }`}
                                  >
                                    <div>
                                      <div className="text-[10px] font-bold text-[#AAAAAA] truncate">
                                        {pc.username}
                                      </div>
                                      <div className="text-xs font-black text-white truncate mt-0.5">
                                        {pc.card_name}
                                      </div>
                                    </div>

                                    <div className="mt-2 space-y-1">
                                      <div className="flex items-center justify-between font-mono text-[11px]">
                                        <span className="uppercase text-[10px] text-[#AAAAAA]">
                                          {formatStatLabel(lastRound.stat_chosen)}
                                        </span>
                                        <span
                                          className={`font-black ${
                                            isWinner ? 'text-[#91FF16]' : 'text-white'
                                          }`}
                                        >
                                          {formatStatVal(lastRound.stat_chosen, pc.effective_value)}
                                        </span>
                                      </div>
                                      <div className="w-full h-1.5 rounded-full bg-[#0F1110] overflow-hidden">
                                        <div
                                          className="h-full rounded-full bg-gradient-to-r from-[#3BFF00] to-[#91FF16]"
                                          style={{
                                            width: `${Math.min(100, pc.effective_value)}%`,
                                          }}
                                        />
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* COLLAPSIBLE SHOW CARDS MENU */}
          <AnimatePresence>
            {showCardsMenu && hand.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2, ease: 'easeOut' }}
                className="space-y-3 pt-4 border-t border-[#373737]"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#91FF16]">
                    Your DNA Deck ({hand.length} {hand.length === 1 ? 'Card' : 'Cards'})
                  </span>
                  <div className="flex items-center gap-3">
                    <span className="text-[11px] text-[#AAAAAA]">
                      Fixed order — #1 plays next; won cards go to the back
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowCardsMenu(false)}
                      className="text-xs font-bold text-[#91FF16] hover:underline cursor-pointer"
                    >
                      Close
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
                  <AnimatePresence mode="popLayout">
                    {hand.map((cardId, idx) => {
                      const card = ALIEN_MAP.get(cardId);
                      if (!card) return null;
                      return (
                        <motion.div
                          key={cardId}
                          layout
                          initial={{ opacity: 0, scale: 0.9, y: 12 }}
                          animate={{
                            opacity: 1,
                            scale: idx === 0 ? 1.02 : 1,
                            y: idx === 0 ? -4 : 0,
                          }}
                          exit={{ opacity: 0, scale: 0.85, y: -14 }}
                          whileHover={{ y: idx === 0 ? -7 : -4 }}
                          transition={{
                            layout: { type: 'spring', stiffness: 320, damping: 28 },
                            duration: 0.22,
                          }}
                          className={`omni-chamfer-sm p-[1.5px] ${
                            idx === 0 ? 'bg-[#91FF16]' : 'bg-[#4A4E4C] hover:bg-[#6E6E6E]'
                          }`}
                        >
                          <div className="omni-chamfer-sm p-2.5 bg-[#1D201E] space-y-2">
                            <div className="flex items-center justify-between text-[10px] font-mono font-bold">
                              <span className={idx === 0 ? 'text-[#91FF16]' : 'text-[#AAAAAA]'}>
                                {idx === 0 ? '#1 NEXT' : `#${idx + 1}`}
                              </span>
                              <span className="text-[#6E6E6E]">
                                {String(card.id).padStart(2, '0')}
                              </span>
                            </div>

                            <div className="rounded bg-[#131614] border border-[#373737] h-24 flex items-center justify-center overflow-hidden p-1">
                              <img
                                src={encodeURI(card.image)}
                                alt={card.name}
                                loading="lazy"
                                decoding="async"
                                className="w-full h-full object-contain"
                                onError={(e) => {
                                  (e.currentTarget as HTMLImageElement).style.display = 'none';
                                }}
                              />
                            </div>

                            <div className="text-xs font-black text-white truncate">
                              {card.name}
                            </div>

                            <div className="grid grid-cols-5 gap-1 text-[9px] font-mono font-bold text-center">
                              <div className="rounded bg-[#131614] py-1 text-[#91FF16]">
                                P{card.power}
                              </div>
                              <div className="rounded bg-[#131614] py-1 text-[#AAAAAA]">
                                S{card.speed}
                              </div>
                              <div className="rounded bg-[#131614] py-1 text-[#AAAAAA]">
                                B{card.brain}
                              </div>
                              <div className="rounded bg-[#131614] py-1 text-[#91FF16]">
                                {card.transformTime}s
                              </div>
                              <div className="rounded bg-[#131614] py-1 text-[#91FF16]">
                                #{card.rank}
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </>
      )}
    </div>
  );
};
