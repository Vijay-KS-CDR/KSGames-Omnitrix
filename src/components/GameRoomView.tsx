import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Crown,
  Zap,
  Gauge,
  Brain,
  Timer,
  Award,
  Heart,
  Sword,
  Shield,
  Sparkles,
  ShieldPlus,
  ChevronsLeft,
  ChevronsRight,
  Layers,
  LogOut,
  Copy,
  Check,
  Lock,
  Maximize2,
  Minimize2,
} from 'lucide-react';
import { ALIEN_MAP } from '../data/aliens';
import { POKEMON_MAP } from '../data/pokemon';
import { MARVEL_MAP } from '../data/marvel';
import {
  formatStatLabel,
  formatStatValue,
  getDeckCard,
  getStatBarPercent,
  isLowerWinsStat,
} from '../data/decks';
import type { GameState, StatKey } from '../types/game';
import { AlienCardView } from './AlienCardView';
import { PokemonCardView } from './PokemonCardView';
import { MarvelCardView } from './MarvelCardView';
import { AnimatedCounter } from './AnimatedCounter';
import { OmnitrixCore } from './OmnitrixCore';
import { PokeballCore } from './PokeballCore';
import { MarvelCore } from './MarvelCore';
import { RoundClashOverlay, type ClashSnapshot } from './RoundClashOverlay';
import { ShuffleAndDealOverlay } from './ShuffleAndDealOverlay';
import { WinnerCelebration } from './WinnerCelebration';
import { AvatarBadge } from './AvatarBadge';

interface GameRoomViewProps {
  gameState: GameState;
  playerId: string;
  actionBusy: boolean;
  error: string | null;
  onPickStat: (stat: StatKey) => void;
  onLeaveLobby: () => void;
  onPlayAgain: () => void;
  onStartGame: () => void;
}

const BEN10_SEAT_RING = [
  'border-[#91FF16] text-[#91FF16] bg-[#162413]',
  'border-[#AAAAAA] text-[#D0D0D0] bg-[#222526]',
  'border-[#7E9E7A] text-[#A8D69F] bg-[#1B221A]',
  'border-[#D4AF37] text-[#E5C454] bg-[#242014]',
];

const POKE_BALL_COLORS = ['#EF4444', '#38BDF8', '#A855F7', '#F59E0B'];

const PlayerAvatar: React.FC<{ seatOrder: number; isPoke: boolean; avatarId?: string }> = ({
  seatOrder,
  isPoke,
  avatarId,
}) => {
  if (avatarId) {
    return <AvatarBadge avatarId={avatarId} size="md" />;
  }

  if (isPoke) {
    const topColor = POKE_BALL_COLORS[seatOrder % POKE_BALL_COLORS.length];
    return (
      <div className="w-10 h-10 rounded-full border-2 border-slate-300/80 bg-[#0F172A] flex items-center justify-center shrink-0 overflow-hidden shadow-md">
        <svg viewBox="0 0 40 40" className="w-full h-full">
          <path d="M2 20 A18 18 0 0 1 38 20 Z" fill={topColor} />
          <path d="M2 20 A18 18 0 0 0 38 20 Z" fill="#F1F5F9" />
          <rect x="0" y="17.5" width="40" height="5" fill="#0F172A" />
          <circle cx="20" cy="20" r="6" fill="#0F172A" stroke="#CBD5E1" strokeWidth="1.5" />
          <circle cx="20" cy="20" r="3" fill="#F8FAFC" />
        </svg>
      </div>
    );
  }

  const ringClass = BEN10_SEAT_RING[seatOrder % BEN10_SEAT_RING.length];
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
  const isPoke = gameState.deckType === 'pokemon';
  const isMarvel = gameState.deckType === 'marvel';
  const [secondsLeft, setSecondsLeft] = useState<number>(900);
  const [turnSecondsLeft, setTurnSecondsLeft] = useState<number>(30);
  const [lobbyWaitSecondsLeft, setLobbyWaitSecondsLeft] = useState<number>(30);
  const [autoCloseSecondsLeft, setAutoCloseSecondsLeft] = useState<number>(300);
  const [copiedRoom, setCopiedRoom] = useState(false);
  const [introDoneForStart, setIntroDoneForStart] = useState<string | null>(null);
  const [showCardsMenu, setShowCardsMenu] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [clashQueue, setClashQueue] = useState<ClashSnapshot[]>([]);
  const arenaContainerRef = useRef<HTMLDivElement | null>(null);
  const lastQueuedRoundRef = useRef<number>(0);
  const prevTiePotRef = useRef<number>(0);

  useEffect(() => {
    const onFsChange = () => {
      if (!document.fullscreenElement) {
        setIsFullscreen(false);
      }
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const toggleFullscreen = useCallback(async () => {
    if (!isFullscreen) {
      setIsFullscreen(true);
      try {
        if (arenaContainerRef.current?.requestFullscreen && !document.fullscreenElement) {
          await arenaContainerRef.current.requestFullscreen();
        }
      } catch {
        // Fallback: immersive fixed full-viewport mode remains active
      }
    } else {
      setIsFullscreen(false);
      try {
        if (document.fullscreenElement) {
          await document.exitFullscreen();
        }
      } catch {
        // Ignore
      }
    }
  }, [isFullscreen]);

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
        deckType: gameState.deckType,
      };
      prevTiePotRef.current = gameState.tiePotCount;
      const t = setTimeout(() => {
        setClashQueue((prev) => [...prev, snapshot]);
      }, 0);
      return () => clearTimeout(t);
    }

    prevTiePotRef.current = gameState.tiePotCount;
  }, [gameState.status, gameState.rounds, gameState.players, gameState.tiePotCount, gameState.deckType]);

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

  useEffect(() => {
    if (gameState.status !== 'waiting' || !gameState.autoCloseAt) return;
    const updateAutoCloseTimer = () => {
      const diffMs = new Date(gameState.autoCloseAt!).getTime() - Date.now();
      setAutoCloseSecondsLeft(Math.max(0, Math.ceil(diffMs / 1000)));
    };
    updateAutoCloseTimer();
    const timer = setInterval(updateAutoCloseTimer, 1000);
    return () => clearInterval(timer);
  }, [gameState.status, gameState.autoCloseAt]);

  const handleCopyRoomId = useCallback(() => {
    if (!gameState.roomId) return;
    navigator.clipboard
      ?.writeText(gameState.roomId)
      .then(() => {
        setCopiedRoom(true);
        window.setTimeout(() => setCopiedRoom(false), 1800);
      })
      .catch(() => {});
  }, [gameState.roomId]);

  const me = gameState.me;
  const players = gameState.players;
  const hand = me?.hand ?? [];
  const topCardId = hand[0] ?? null;

  const topAlienCard = useMemo(
    () => (!isPoke && !isMarvel && topCardId !== null ? ALIEN_MAP.get(topCardId) ?? null : null),
    [isPoke, isMarvel, topCardId]
  );
  const topPokemonCard = useMemo(
    () => (isPoke && topCardId !== null ? POKEMON_MAP.get(topCardId) ?? null : null),
    [isPoke, topCardId]
  );
  const topMarvelCard = useMemo(
    () => (isMarvel && topCardId !== null ? MARVEL_MAP.get(topCardId) ?? null : null),
    [isMarvel, topCardId]
  );

  const isMyTurn =
    gameState.status === 'playing' && gameState.currentTurnPlayerId === playerId;
  const activePlayer = players.find((p) => p.id === gameState.currentTurnPlayerId);
  const lastRound = gameState.rounds[0] ?? null;
  const standings = useMemo(
    () => [...players].sort((a, b) => b.cardCount - a.cardCount || a.seatOrder - b.seatOrder),
    [players]
  );
  const maxDeckCount = Math.max(1, ...players.map((p) => p.cardCount));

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
    secondsLeft <= 60
      ? '#fb7185'
      : isPoke
      ? '#FACC15'
      : secondsLeft <= 180
      ? '#3BFF00'
      : '#91FF16';

  const statIcon = (stat: StatKey) => {
    const cls = `w-4 h-4 ${isPoke ? 'text-[#FACC15]' : 'text-[#91FF16]'}`;
    switch (stat) {
      case 'power':
        return <Zap className={cls} />;
      case 'hp':
        return <Heart className="w-4 h-4 text-[#F87171]" />;
      case 'attack':
        return <Sword className="w-4 h-4 text-slate-200" />;
      case 'defense':
        return <Shield className="w-4 h-4 text-[#93C5FD]" />;
      case 'spAttack':
        return <Sparkles className="w-4 h-4 text-[#FDE047]" />;
      case 'spDefense':
        return <ShieldPlus className="w-4 h-4 text-[#67E8F9]" />;
      case 'speed':
        return <Gauge className={cls} />;
      case 'brain':
        return <Brain className={cls} />;
      case 'transformTime':
        return <Timer className={cls} />;
      default:
        return <Award className={cls} />;
    }
  };

  const accentText = isPoke ? 'text-[#FACC15]' : 'text-[#91FF16]';
  const roleLabel = isPoke ? 'TRAINER' : 'WIELDER';
  const badgePrefix = isPoke ? 'BADGE' : 'DIAL';
  const cardLabel = isPoke ? 'Pokémon Card' : 'DNA Card';

  return (
    <div
      ref={arenaContainerRef}
      className={
        isFullscreen
          ? `fixed inset-0 z-50 overflow-y-auto p-2.5 sm:p-5 space-y-3 sm:space-y-4 ${
              isPoke
                ? 'bg-[#080E1B]'
                : isMarvel
                  ? 'bg-[#070B14]'
                  : 'bg-[#0D100E]'
            }`
          : 'space-y-3 sm:space-y-4'
      }
    >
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

      {/* MATCH INFORMATION BAR */}
      <div className="omni-glow-subtle">
        <div
          className={`omni-chamfer p-[1.5px] ${
            isPoke
              ? 'bg-gradient-to-r from-[#CBD5E1]/80 via-[#64748B] to-[#EF4444]/80'
              : 'bg-gradient-to-r from-[#6E6E6E] via-[#4A4E4C] to-[#91FF16]/60'
          }`}
        >
          <div
            className={`omni-chamfer px-2.5 sm:px-4 py-2 flex flex-wrap items-center justify-between gap-2 sm:gap-3 ${
              isPoke
                ? 'bg-gradient-to-r from-[#131C2E] via-[#1B253A] to-[#131C2E]'
                : 'bg-gradient-to-r from-[#1D201E] via-[#222523] to-[#1A1D1B]'
            }`}
          >
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2.5">
              <span
                className={`w-2.5 h-2.5 rounded-full ${
                  isPoke
                    ? 'bg-[#22C55E] shadow-[0_0_8px_#22C55E]'
                    : 'bg-[#3BFF00] shadow-[0_0_8px_#3BFF00]'
                }`}
              />
              <span className="hidden sm:inline text-[11px] font-mono font-bold uppercase tracking-wider text-slate-300">
                {roleLabel}
              </span>
              <span className="text-xs sm:text-sm font-black text-white max-w-[110px] sm:max-w-none truncate">
                {me?.name ?? 'Player'}
              </span>
              {me && (
                <span
                  className={`hidden md:inline-block px-2.5 py-0.5 rounded-full font-mono text-[11px] font-bold border ${
                    isPoke
                      ? 'bg-[#0B1222] border-slate-500/70 text-slate-200'
                      : 'bg-[#151816] border-[#91FF16]/40 text-[#91FF16]'
                  }`}
                >
                  {badgePrefix}-0{me.seatOrder + 1}
                </span>
              )}
              <button
                type="button"
                onClick={handleCopyRoomId}
                title="Copy Room ID"
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border font-mono text-[11px] font-bold text-white cursor-pointer transition ${
                  isPoke
                    ? 'bg-[#0B1222] border-slate-500/70 hover:border-amber-300'
                    : 'bg-[#151816] border-[#4A4E4C] hover:border-[#91FF16]'
                }`}
              >
                <span className="text-slate-400">ROOM:</span>
                <span className={accentText}>{gameState.roomId}</span>
                {copiedRoom ? (
                  <Check className={`w-3 h-3 ${accentText}`} />
                ) : (
                  <Copy className="w-3 h-3 text-slate-400" />
                )}
              </button>
              {gameState.hasPassword && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-950/60 border border-amber-500/50 text-[10px] font-mono font-bold uppercase text-amber-300">
                  <Lock className="w-2.5 h-2.5" />
                  Locked
                </span>
              )}
            </div>

            {gameState.status !== 'playing' && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={toggleFullscreen}
                  title={isFullscreen ? 'Exit Full Screen' : 'Full Screen'}
                  className="omni-chamfer-sm inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 bg-slate-800/90 border border-slate-500/70 hover:border-white text-xs font-bold text-white cursor-pointer transition"
                >
                  {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
                  <span className="hidden sm:inline">{isFullscreen ? 'Exit Full' : 'Full Screen'}</span>
                </button>
                {gameState.status === 'waiting' && (
                  <button
                    type="button"
                    onClick={onLeaveLobby}
                    className="omni-chamfer-sm inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 bg-slate-800 border border-slate-500 hover:border-white text-xs font-bold text-white cursor-pointer transition"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Leave Room
                  </button>
                )}
              </div>
            )}

            {gameState.status === 'playing' && (
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2.5">
                {isPoke && (
                  <div className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#0B1222] border border-slate-600/80 font-mono text-[11px] font-bold text-slate-300">
                    <span>PRIZE POT</span>
                    <span
                      aria-hidden="true"
                      className="w-3.5 h-3.5 rounded-full border border-slate-300/60 overflow-hidden flex flex-col"
                    >
                      <span className="h-1/2 bg-red-500 block" />
                      <span className="h-1/2 bg-slate-100 block" />
                    </span>
                    <span className="text-[#FACC15]">{gameState.tiePotCount}</span>
                  </div>
                )}

                <button
                  type="button"
                  onClick={toggleFullscreen}
                  title={isFullscreen ? 'Exit Full Screen' : 'Full Screen'}
                  className="omni-chamfer-sm inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 bg-slate-800/90 border border-slate-500/70 hover:border-white text-xs font-bold text-white cursor-pointer transition"
                >
                  {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
                  <span className="hidden sm:inline">{isFullscreen ? 'Exit Full' : 'Full Screen'}</span>
                </button>

                <button
                  type="button"
                  disabled={actionBusy}
                  onClick={onLeaveLobby}
                  className="omni-chamfer-sm inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 bg-[#2A1D1F] border border-rose-500/60 hover:bg-rose-500/20 hover:border-rose-400 text-xs font-bold text-rose-200 cursor-pointer transition disabled:opacity-50"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden xs:inline sm:inline">Leave</span>
                  <span className="hidden md:inline">Room</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowCardsMenu((prev) => !prev)}
                  className={`omni-chamfer-sm inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-black uppercase tracking-wider cursor-pointer transition ${
                    showCardsMenu
                      ? isPoke
                        ? 'bg-[#FACC15] text-slate-950'
                        : 'bg-[#91FF16] text-[#141615]'
                      : isPoke
                      ? 'bg-[#0B1222] text-white border border-slate-400/70 hover:border-amber-300'
                      : 'bg-[#151816] text-white border border-[#91FF16]/60 hover:bg-[#91FF16] hover:text-[#141615]'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  {showCardsMenu ? 'Hide Cards' : `Show Cards (${hand.length})`}
                </button>

                {/* Match Countdown Timer */}
                <div
                  className={`omni-chamfer-sm flex items-center gap-2 px-3 py-1 border ${
                    isPoke
                      ? 'bg-[#0B1222] border-slate-400/70'
                      : 'bg-[#121513] border-[#91FF16]/60'
                  }`}
                >
                  <svg className="w-7 h-7 -rotate-90" viewBox="0 0 36 36">
                    <circle
                      cx="18"
                      cy="18"
                      r={ringRadius}
                      fill="none"
                      stroke="#2E3646"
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
                      secondsLeft <= 60 ? 'text-rose-400' : 'text-white'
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
        <div className="p-3 rounded-lg bg-rose-950/60 border border-rose-500/60 text-rose-200 text-xs font-semibold">
          {error}
        </div>
      )}

      {/* WAITING LOBBY */}
      {gameState.status === 'waiting' && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="omni-glow-subtle"
        >
          <div
            className={`omni-chamfer p-[1.5px] ${
              isPoke
                ? 'bg-gradient-to-br from-[#CBD5E1] via-[#64748B] to-[#EF4444]'
                : 'bg-[#6E6E6E]'
            }`}
          >
            <div
              className={`omni-chamfer p-5 sm:p-6 space-y-6 ${
                isPoke
                  ? 'bg-gradient-to-b from-[#172033] via-[#121A2B] to-[#0D1422]'
                  : 'bg-[#1E201F]'
              }`}
            >
              <div
                className={`flex flex-wrap items-center justify-between gap-2 pb-3 border-b ${
                  isPoke ? 'border-slate-700' : 'border-[#373737]'
                }`}
              >
                <div>
                  <div className={`text-[11px] font-mono font-bold uppercase tracking-[0.2em] ${accentText}`}>
                    {isPoke ? 'Pokémon Arena Sync' : 'Omnitrix Dial Sync'}
                  </div>
                  <h2 className="text-lg font-black text-white uppercase">
                    Waiting for 4 {isPoke ? 'Trainers' : 'Wielders'}
                  </h2>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {gameState.autoCloseAt && (
                    <span
                      className={`inline-flex items-center gap-1.5 font-mono text-[11px] font-bold px-2.5 py-1 rounded border ${
                        autoCloseSecondsLeft <= 60
                          ? 'bg-rose-950/60 border-rose-400/70 text-rose-200 animate-pulse'
                          : 'bg-black/30 border-slate-600/80 text-slate-300'
                      }`}
                    >
                      <Timer className="w-3.5 h-3.5" />
                      Auto-close {formatTimer(autoCloseSecondsLeft)}
                    </span>
                  )}
                  <span
                    className={`font-mono text-xs font-black px-3 py-1 rounded border ${
                      isPoke
                        ? 'bg-[#0B1222] border-amber-400/60 text-[#FACC15]'
                        : 'bg-[#141615] border-[#91FF16]/50 text-[#91FF16]'
                    }`}
                  >
                    {players.length} / {gameState.maxPlayers} LOCKED
                  </span>
                </div>
              </div>

              <div className="relative py-4 flex flex-col items-center justify-center">
                <div className="hidden md:flex absolute inset-0 items-center justify-center pointer-events-none">
                  {isPoke ? (
                    <div className="relative flex items-center justify-center">
                      <div className="absolute w-52 h-52 rounded-full border-2 border-red-500/35 animate-omnitrix-spin" />
                      <div className="absolute w-40 h-40 rounded-full border border-dashed border-amber-400/45 animate-omnitrix-reverse" />
                      <div className="absolute w-28 h-28 rounded-full bg-red-600/20 blur-xl" />
                      <PokeballCore size="lg" active={players.length === gameState.maxPlayers} />
                    </div>
                  ) : isMarvel ? (
                    <div className="relative flex items-center justify-center">
                      <div className="absolute w-52 h-52 rounded-full border-2 border-sky-400/35 animate-omnitrix-spin" />
                      <div className="absolute w-40 h-40 rounded-full border border-dashed border-red-500/45 animate-omnitrix-reverse" />
                      <div className="absolute w-28 h-28 rounded-full bg-sky-500/20 blur-xl" />
                      <MarvelCore size="lg" active={players.length === gameState.maxPlayers} />
                    </div>
                  ) : (
                    <OmnitrixCore size="lg" active={players.length === gameState.maxPlayers} />
                  )}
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
                          p
                            ? isPoke
                              ? 'bg-gradient-to-r from-[#EF4444] via-[#FACC15] to-[#EF4444]'
                              : 'bg-[#91FF16]'
                            : 'bg-slate-600/70'
                        }`}
                      >
                        <div
                          className={`omni-chamfer-sm px-4 py-3 flex items-center justify-between ${
                            p
                              ? isPoke
                                ? 'bg-[#1A253B]'
                                : 'bg-[#262B26]'
                              : isPoke
                              ? 'bg-[#0D1422]'
                              : 'bg-[#171918]'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <PlayerAvatar seatOrder={idx} isPoke={isPoke} avatarId={p?.avatarId} />
                            {p ? (
                              <div>
                                <div className="text-sm font-black text-white">
                                  {idx + 1}. {p.name}{' '}
                                  {p.id === playerId && (
                                    <span className={`${accentText} text-xs`}>(You)</span>
                                  )}
                                </div>
                                <div className={`text-[10px] font-mono font-bold uppercase ${accentText}`}>
                                  {isPoke ? 'Trainer Ready' : 'DNA Locked'}
                                </div>
                              </div>
                            ) : (
                              <div>
                                <div className="text-xs font-bold text-slate-300">
                                  Open Seat 0{idx + 1}
                                </div>
                                <div className="text-[10px] font-mono text-slate-500">
                                  Waiting to join...
                                </div>
                              </div>
                            )}
                          </div>

                          {p && !p.connected && (
                            <span className="text-[10px] font-mono font-bold text-slate-400">
                              Offline
                            </span>
                          )}
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </div>

              <div
                className={`pt-2 border-t flex flex-col items-center gap-2 ${
                  isPoke ? 'border-slate-700' : 'border-[#373737]'
                }`}
              >
                {me?.seatOrder === 0 ? (
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.98 }}
                    disabled={actionBusy || players.length < gameState.maxPlayers}
                    onClick={onStartGame}
                    className={`omni-chamfer-sm px-7 py-3 text-sm font-black uppercase tracking-wider transition ${
                      players.length >= gameState.maxPlayers
                        ? isPoke
                          ? 'bg-gradient-to-r from-[#DC2626] via-[#EF4444] to-[#F59E0B] text-white cursor-pointer shadow-[0_0_22px_rgba(239,68,68,0.4)]'
                          : 'bg-[#91FF16] hover:bg-[#3BFF00] text-[#141615] cursor-pointer shadow-[0_0_22px_rgba(145,255,22,0.45)]'
                        : 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed'
                    }`}
                  >
                    {players.length >= gameState.maxPlayers
                      ? 'Start Battle'
                      : `Waiting for ${gameState.maxPlayers} Players (${players.length}/${gameState.maxPlayers})`}
                  </motion.button>
                ) : (
                  <p className="font-mono text-xs font-bold text-slate-300 text-center">
                    {players.length >= gameState.maxPlayers
                      ? `All ${gameState.maxPlayers} players ready — Waiting for ${players[0]?.name ?? 'Host'} to start...`
                      : `Waiting for ${gameState.maxPlayers} players (${players.length}/${gameState.maxPlayers})...`}
                  </p>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* MATCH COMPLETE */}
      {gameState.status === 'finished' && (
        <WinnerCelebration
          players={players}
          winnerId={gameState.winnerId}
          myPlayerId={playerId}
          deckType={gameState.deckType}
          lobbyWaitSecondsLeft={lobbyWaitSecondsLeft}
          hasLobbyTimer={Boolean(gameState.lobbyWaitEndsAt)}
          actionBusy={actionBusy}
          onPlayAgain={onPlayAgain}
          onLeaveLobby={onLeaveLobby}
        />
      )}

      {/* SHUFFLE & DEAL */}
      <AnimatePresence>
        {showShuffleAndDeal && (
          <ShuffleAndDealOverlay
            key={gameState.startedAt}
            players={players}
            myPlayerId={playerId}
            deckType={gameState.deckType}
            onComplete={handleShuffleComplete}
          />
        )}
      </AnimatePresence>

      {/* ACTIVE BATTLE ARENA */}
      {gameState.status === 'playing' && !showShuffleAndDeal && (
        <>
          {/* 4 PLAYER PANELS */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3">
            {players.map((p) => {
              const isTurn = gameState.currentTurnPlayerId === p.id;
              return (
                <div
                  key={p.id}
                  style={
                    isTurn && isPoke
                      ? { filter: 'drop-shadow(0 0 12px rgba(203, 255, 62, 0.35))' }
                      : undefined
                  }
                  className={isTurn && !isPoke ? 'omni-glow-active' : 'omni-glow-subtle'}
                >
                  <div
                    className={`omni-chamfer-sm p-[1.5px] transition-colors duration-200 ${
                      isTurn
                        ? isPoke
                          ? 'bg-gradient-to-r from-[#D9F99D] via-[#FACC15] to-[#A3E635]'
                          : 'bg-gradient-to-r from-[#91FF16] via-[#3BFF00] to-[#91FF16]'
                        : isPoke
                        ? 'bg-gradient-to-r from-slate-400/70 to-slate-600/70'
                        : 'bg-[#4A4E4C]'
                    }`}
                  >
                    <div
                      className={`omni-chamfer-sm px-2.5 sm:px-3.5 py-2 sm:py-2.5 flex items-center justify-between gap-1.5 sm:gap-2 ${
                        isTurn
                          ? isPoke
                            ? 'bg-gradient-to-r from-[#1D2D3B] via-[#1B2838] to-[#162130]'
                            : 'bg-gradient-to-r from-[#1D2819] via-[#222B1E] to-[#1A2118]'
                          : isPoke
                          ? 'bg-gradient-to-r from-[#131D2F] to-[#0F172A]'
                          : 'bg-gradient-to-r from-[#1E201F] to-[#181A19]'
                      }`}
                    >
                      <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
                        <PlayerAvatar seatOrder={p.seatOrder} isPoke={isPoke} avatarId={p.avatarId} />
                        <div className="min-w-0">
                          <div className="text-[11px] sm:text-xs font-black text-white truncate">
                            {p.seatOrder + 1}. {p.name}{' '}
                            {p.id === playerId && (
                              <span className="text-slate-400 font-semibold">(You)</span>
                            )}
                          </div>
                          <div className="font-mono text-[10px] sm:text-[11px] font-semibold text-slate-300">
                            <AnimatedCounter value={p.cardCount} /> cards
                          </div>
                        </div>
                      </div>

                      {isTurn && (
                        <span
                          className={`shrink-0 inline-flex items-center gap-1 px-1.5 sm:px-2 py-0.5 rounded font-black text-[9px] sm:text-[10px] uppercase tracking-wider ${
                            isPoke
                              ? 'bg-[#D9F99D] text-slate-950'
                              : 'bg-[#91FF16] text-[#141615]'
                          }`}
                        >
                          {p.id === playerId ? 'YOU' : 'TURN'}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* TURN STATUS BAR */}
          <div
            className={`relative py-2 px-3 flex flex-wrap items-center justify-center gap-3 border-y ${
              isPoke
                ? 'border-slate-600/50 bg-gradient-to-r from-transparent via-[#162238]/90 to-transparent'
                : 'border-[#91FF16]/35 bg-gradient-to-r from-transparent via-[#1B2418]/80 to-transparent'
            }`}
          >
            <ChevronsLeft
              className={`w-5 h-5 animate-chevron-flow shrink-0 hidden sm:block ${
                isPoke ? 'text-sky-400' : 'text-[#91FF16]'
              }`}
            />
            <div className="text-xs sm:text-sm font-black uppercase tracking-[0.14em] text-white text-center">
              {isMyTurn ? (
                <>
                  <span className={accentText}>YOUR TURN</span> — SELECT A STAT ON YOUR ACTIVE {cardLabel.toUpperCase()}
                </>
              ) : (
                <>
                  WAITING FOR{' '}
                  <span className={accentText}>{activePlayer?.name ?? 'PLAYER'}</span> TO SELECT A STAT
                </>
              )}
            </div>
            <span
              className={`font-mono text-xs font-black px-2.5 py-0.5 rounded border ${
                turnSecondsLeft <= 10
                  ? 'bg-rose-500/20 border-rose-400 text-rose-300 animate-pulse'
                  : isPoke
                  ? 'bg-[#0B1222] border-amber-400/60 text-[#FACC15]'
                  : 'bg-[#151816] border-[#91FF16]/60 text-[#91FF16]'
              }`}
            >
              {turnSecondsLeft}s
            </span>
            <ChevronsRight
              className={`w-5 h-5 animate-chevron-flow shrink-0 hidden sm:block ${
                isPoke ? 'text-sky-400' : 'text-[#91FF16]'
              }`}
            />
          </div>

          {/* TWO-COLUMN BATTLE CONTENT (Pure Stat Battle — No One-Time Items!) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* LEFT — ACTIVE CARD */}
            <div className="lg:col-span-5">
              <AnimatePresence mode="wait">
                {isPoke && topPokemonCard ? (
                  <motion.div
                    key={`pk-${topPokemonCard.id}-${hand.length}`}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.22, ease: 'easeOut' }}
                  >
                    <PokemonCardView
                      pokemon={topPokemonCard}
                      selectable={isMyTurn}
                      disabled={actionBusy}
                      deckCount={hand.length}
                      onSelectStat={onPickStat}
                    />
                  </motion.div>
                ) : isMarvel && topMarvelCard ? (
                  <motion.div
                    key={`mvl-${topMarvelCard.id}-${hand.length}`}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.22, ease: 'easeOut' }}
                  >
                    <MarvelCardView
                      hero={topMarvelCard}
                      selectable={isMyTurn}
                      disabled={actionBusy}
                      deckCount={hand.length}
                      onSelectStat={onPickStat}
                    />
                  </motion.div>
                ) : !isPoke && !isMarvel && topAlienCard ? (
                  <motion.div
                    key={`b10-${topAlienCard.id}-${hand.length}`}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.22, ease: 'easeOut' }}
                  >
                    <AlienCardView
                      alien={topAlienCard}
                      selectable={isMyTurn}
                      disabled={actionBusy}
                      deckCount={hand.length}
                      onSelectStat={onPickStat}
                    />
                  </motion.div>
                ) : (
                  <div className="omni-chamfer p-[1.5px] bg-slate-600">
                    <div className="omni-chamfer bg-[#131C2E] p-10 text-center text-slate-300 text-xs">
                      You have no cards left in your deck.
                    </div>
                  </div>
                )}
              </AnimatePresence>
            </div>

            {/* RIGHT — ROUND TELEMETRY */}
            <div className="lg:col-span-7 space-y-4">
              {isPoke && (
                <div className="flex items-end px-3 -mb-4 relative z-10">
                  <div className="omni-chamfer-sm bg-gradient-to-r from-[#DC2626] to-[#B91C1C] border-t border-x border-[#FCA5A5]/60 px-4 py-1 text-[11px] font-black uppercase tracking-[0.12em] text-white">
                    {lastRound
                      ? `ROUND #${lastRound.round_number} TELEMETRY`
                      : 'ROUND TELEMETRY'}
                  </div>
                </div>
              )}

              <div className="omni-glow-subtle">
                <div
                  className={`omni-chamfer p-[2px] ${
                    isPoke
                      ? 'bg-gradient-to-br from-[#CBD5E1] via-[#64748B] to-[#94A3B8]'
                      : 'bg-gradient-to-r from-[#6E6E6E] via-[#4A4E4C] to-[#91FF16]/50'
                  }`}
                >
                  <div
                    className={`omni-chamfer p-4 sm:p-5 space-y-3.5 ${
                      isPoke
                        ? 'bg-gradient-to-b from-[#1A253A] to-[#0F172A]'
                        : 'bg-gradient-to-b from-[#232624] to-[#171918]'
                    }`}
                  >
                    {!isPoke && (
                      <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#373737]">
                        <span className="text-xs font-black uppercase tracking-[0.14em] text-white">
                          {lastRound
                            ? `ROUND #${lastRound.round_number} TELEMETRY`
                            : 'ROUND TELEMETRY'}
                        </span>
                      </div>
                    )}

                    {!lastRound ? (
                      <p className="text-xs text-slate-400 py-8 text-center">
                        No rounds played yet. Select a stat on your active {cardLabel} to start Round 1.
                      </p>
                    ) : (
                      <div className="space-y-3 pt-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2 text-xs font-bold text-slate-300">
                            <span>Stat:</span>
                            {statIcon(lastRound.stat_chosen)}
                            <span className={`uppercase font-black text-sm ${accentText}`}>
                              {formatStatLabel(lastRound.stat_chosen)}
                            </span>
                            {isLowerWinsStat(gameState.deckType, lastRound.stat_chosen) && (
                              <span
                                className={`text-[10px] font-mono px-1.5 py-0.5 rounded border ${
                                  isPoke
                                    ? 'bg-red-950/60 border-amber-400/50 text-[#FACC15]'
                                    : 'bg-[#1D2B18] border-[#91FF16]/50 text-[#91FF16]'
                                }`}
                              >
                                LOWER WINS
                              </span>
                            )}
                          </div>
                          {lastRound.was_tie ? (
                            <span className="text-xs font-bold text-slate-300">
                              Tie — Cards returned to owners
                            </span>
                          ) : (
                            <span className={`text-xs font-bold ${accentText}`}>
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
                            const card = getDeckCard(gameState.deckType, pc.card_id);
                            return (
                              <div
                                key={pc.user_id}
                                className={`relative ${isWinner && !isPoke ? 'omni-glow-active' : ''}`}
                              >
                                {isWinner && (
                                  <Crown className="w-4 h-4 text-[#FACC15] absolute -top-2.5 left-1/2 -translate-x-1/2 z-20 drop-shadow-[0_0_6px_rgba(250,204,21,0.85)]" />
                                )}
                                <div
                                  className={`omni-chamfer-sm p-[1.5px] h-full ${
                                    isWinner
                                      ? isPoke
                                        ? 'bg-gradient-to-b from-[#FACC15] to-[#CA8A04]'
                                        : 'bg-[#91FF16]'
                                      : isPoke
                                      ? 'bg-slate-600/80'
                                      : 'bg-[#4A4E4C]'
                                  }`}
                                >
                                  <div
                                    className={`omni-chamfer-sm p-2.5 h-full flex flex-col justify-between ${
                                      isWinner
                                        ? isPoke
                                          ? 'bg-[#232D44]'
                                          : 'bg-[#1D2819]'
                                        : isPoke
                                        ? 'bg-[#101828]'
                                        : 'bg-[#161817]'
                                    }`}
                                  >
                                    <div className="flex items-start justify-between gap-1.5">
                                      <div className="min-w-0">
                                        <div className="text-[10px] font-bold text-slate-400 truncate">
                                          {pc.username}
                                        </div>
                                        <div className="text-xs font-black text-white truncate mt-0.5">
                                          {pc.card_name}
                                        </div>
                                      </div>
                                      {card && (
                                        <img
                                          src={encodeURI(card.image)}
                                          alt={pc.card_name}
                                          className="w-9 h-9 object-contain shrink-0"
                                        />
                                      )}
                                    </div>

                                    <div className="mt-2 space-y-1">
                                      <div className="flex items-center justify-between font-mono text-[11px]">
                                        <span className="uppercase text-[9px] text-slate-400">
                                          {formatStatLabel(lastRound.stat_chosen)}
                                        </span>
                                        <span
                                          className={`font-black ${
                                            isWinner ? accentText : 'text-white'
                                          }`}
                                        >
                                          {formatStatValue(lastRound.stat_chosen, pc.effective_value)}
                                        </span>
                                      </div>
                                      <div className="w-full h-1.5 rounded-full bg-[#090F1A] overflow-hidden">
                                        <div
                                          className={`h-full rounded-full ${
                                            isPoke
                                              ? 'bg-gradient-to-r from-[#22C55E] via-[#84CC16] to-[#FACC15]'
                                              : 'bg-gradient-to-r from-[#3BFF00] to-[#91FF16]'
                                          }`}
                                          style={{
                                            width: `${getStatBarPercent(
                                              gameState.deckType,
                                              lastRound.stat_chosen,
                                              pc.effective_value
                                            )}%`,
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

              {/* LIVE ARENA STANDINGS (balances layout cleanly without any one-time power box!) */}
              <div className="omni-glow-subtle">
                <div
                  className={`omni-chamfer p-[1.5px] ${
                    isPoke
                      ? 'bg-gradient-to-r from-red-500/70 via-slate-400/60 to-amber-400/70'
                      : 'bg-[#4A4E4C]'
                  }`}
                >
                  <div
                    className={`omni-chamfer p-4 space-y-3 ${
                      isPoke
                        ? 'bg-gradient-to-b from-[#151F33] to-[#0C1322]'
                        : 'bg-[#1B1E1C]'
                    }`}
                  >
                    <div
                      className={`flex items-center justify-between pb-2 border-b ${
                        isPoke ? 'border-slate-700/80' : 'border-[#373737]'
                      }`}
                    >
                      <span className="text-[11px] font-black uppercase tracking-[0.16em] text-white">
                        {isPoke ? 'Championship Standings' : 'Arena Standings'}
                      </span>
                      <span className={`font-mono text-[10px] font-bold uppercase ${accentText}`}>
                        Round {gameState.roundNumber} • 60 Cards Total
                      </span>
                    </div>

                    <div className="space-y-2.5">
                      {standings.map((pl, rankIdx) => {
                        const isLeader = rankIdx === 0 && pl.cardCount > 0;
                        const share = Math.max(4, Math.min(100, (pl.cardCount / maxDeckCount) * 100));
                        return (
                          <div key={pl.id} className="flex items-center gap-3">
                            <span
                              className={`w-6 text-center font-mono text-xs font-black ${
                                isLeader ? accentText : 'text-slate-400'
                              }`}
                            >
                              #{rankIdx + 1}
                            </span>
                            <PlayerAvatar seatOrder={pl.seatOrder} isPoke={isPoke} avatarId={pl.avatarId} />
                            <div className="flex-1 min-w-0 space-y-1">
                              <div className="flex items-center justify-between gap-2 text-xs">
                                <span className="font-black text-white truncate">
                                  {pl.name}{' '}
                                  {pl.id === playerId && (
                                    <span className="text-slate-400 font-semibold">(You)</span>
                                  )}
                                </span>
                                <span className={`font-mono font-black ${isLeader ? accentText : 'text-slate-200'}`}>
                                  <AnimatedCounter value={pl.cardCount} /> cards
                                </span>
                              </div>
                              <div className="h-1.5 rounded-full bg-black/40 overflow-hidden">
                                <motion.div
                                  initial={{ width: 0 }}
                                  animate={{ width: `${share}%` }}
                                  transition={{ duration: 0.4, ease: 'easeOut' }}
                                  className={`h-full rounded-full ${
                                    isPoke
                                      ? isLeader
                                        ? 'bg-gradient-to-r from-[#EF4444] via-[#F59E0B] to-[#FACC15]'
                                        : 'bg-gradient-to-r from-sky-500 to-cyan-300'
                                      : isLeader
                                      ? 'bg-gradient-to-r from-[#3BFF00] to-[#91FF16]'
                                      : 'bg-slate-500'
                                  }`}
                                />
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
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
                className={`space-y-3 pt-4 border-t ${
                  isPoke ? 'border-slate-700' : 'border-[#373737]'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className={`text-xs font-mono font-bold uppercase tracking-wider ${accentText}`}>
                    Your Deck ({hand.length} {hand.length === 1 ? 'Card' : 'Cards'})
                  </span>
                  <div className="flex items-center gap-3">
                    <span className="text-[11px] text-slate-400">
                      Fixed order — #1 plays next; won cards go to the back
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowCardsMenu(false)}
                      className={`text-xs font-bold hover:underline cursor-pointer ${accentText}`}
                    >
                      Close
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
                  <AnimatePresence mode="popLayout">
                    {hand.map((cardId, idx) => {
                      const card = getDeckCard(gameState.deckType, cardId);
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
                            idx === 0
                              ? isPoke
                                ? 'bg-[#FACC15]'
                                : 'bg-[#91FF16]'
                              : 'bg-slate-600/80 hover:bg-slate-400'
                          }`}
                        >
                          <div
                            className={`omni-chamfer-sm p-2.5 space-y-2 ${
                              isPoke ? 'bg-[#11192B]' : 'bg-[#1D201E]'
                            }`}
                          >
                            <div className="flex items-center justify-between text-[10px] font-mono font-bold">
                              <span className={idx === 0 ? accentText : 'text-slate-400'}>
                                {idx === 0 ? '#1 NEXT' : `#${idx + 1}`}
                              </span>
                              <span className="text-slate-500">
                                {'dex' in card
                                  ? `#${String(card.dex).padStart(3, '0')}`
                                  : String(card.id).padStart(2, '0')}
                              </span>
                            </div>

                            <div className="rounded bg-black/30 border border-slate-700/70 h-24 flex items-center justify-center overflow-hidden p-1">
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

                            {'hp' in card ? (
                              <div className="grid grid-cols-4 gap-1 text-[9px] font-mono font-bold text-center">
                                <div className="rounded bg-black/30 py-1 text-red-300">
                                  H{card.hp}
                                </div>
                                <div className="rounded bg-black/30 py-1 text-slate-200">
                                  A{card.attack}
                                </div>
                                <div className="rounded bg-black/30 py-1 text-lime-300">
                                  S{card.speed}
                                </div>
                                <div className="rounded bg-black/30 py-1 text-amber-300">
                                  #{card.rank}
                                </div>
                              </div>
                            ) : 'intelligence' in card ? (
                              <div className="grid grid-cols-4 gap-1 text-[9px] font-mono font-bold text-center">
                                <div className="rounded bg-[#0A1324] py-1 text-[#FACC15]">
                                  P{card.power}
                                </div>
                                <div className="rounded bg-[#0A1324] py-1 text-[#F97316]">
                                  ST{card.strength}
                                </div>
                                <div className="rounded bg-[#0A1324] py-1 text-[#38BDF8]">
                                  SP{card.speed}
                                </div>
                                <div className="rounded bg-[#0A1324] py-1 text-[#38BDF8]">
                                  #{card.rank}
                                </div>
                              </div>
                            ) : (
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
                            )}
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
