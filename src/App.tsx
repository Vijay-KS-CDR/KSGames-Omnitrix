import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { Swords, Dna } from 'lucide-react';
import { socket } from './lib/socket';
import { ALIEN_CARDS } from './data/aliens';
import type { GameState, RoomSummary, StatKey } from './types/game';
import { CosmicBackdrop } from './components/CosmicBackdrop';
import { OmnitrixCore } from './components/OmnitrixCore';
import { JoinView } from './components/JoinView';
import { GameRoomView } from './components/GameRoomView';
import { CardDexView } from './components/CardDexView';

type Tab = 'play' | 'cards';

const STORAGE_KEY = 'ksgames_player_id';

export function App() {
  const [playerId, setPlayerId] = useState<string | null>(() =>
    localStorage.getItem(STORAGE_KEY)
  );
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [rooms, setRooms] = useState<RoomSummary[]>([]);
  const [tab, setTab] = useState<Tab>('play');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [initializing, setInitializing] = useState(() =>
    Boolean(localStorage.getItem(STORAGE_KEY))
  );

  const attemptRejoin = useCallback((storedId: string) => {
    socket.emit(
      'rejoin_game',
      { playerId: storedId },
      (res: { ok: boolean; playerId?: string }) => {
        if (!res?.ok) {
          localStorage.removeItem(STORAGE_KEY);
          setPlayerId(null);
          setGameState(null);
        } else if (res.playerId) {
          setPlayerId(res.playerId);
        }
        setInitializing(false);
      }
    );
  }, []);

  useEffect(() => {
    const preloaded: HTMLImageElement[] = ALIEN_CARDS.map((card) => {
      const img = new Image();
      img.decoding = 'async';
      img.src = encodeURI(card.image);
      return img;
    });
    return () => {
      preloaded.length = 0;
    };
  }, []);

  useEffect(() => {
    const onGameState = (state: GameState) => {
      setGameState(state);
    };

    const onRoomsList = (list: RoomSummary[]) => {
      setRooms(list);
    };

    const onConnect = () => {
      setError(null);
      const storedId = localStorage.getItem(STORAGE_KEY);
      if (storedId) {
        attemptRejoin(storedId);
      } else {
        setInitializing(false);
      }
    };

    const onConnectError = (err: Error) => {
      setBusy(false);
      setInitializing(false);
      setError(`Cannot reach game server (${err.message}). If using Render free tier, it may be waking up—wait a moment and try again.`);
    };

    socket.on('game_state', onGameState);
    socket.on('rooms_list', onRoomsList);
    socket.on('connect', onConnect);
    socket.on('connect_error', onConnectError);

    if (socket.connected) {
      onConnect();
    }

    return () => {
      socket.off('game_state', onGameState);
      socket.off('rooms_list', onRoomsList);
      socket.off('connect', onConnect);
      socket.off('connect_error', onConnectError);
    };
  }, [attemptRejoin]);

  const handleCreateRoom = async (name: string) => {
    setError(null);
    if (!socket.connected) {
      socket.connect();
      setError('Connecting to game server... Render free tier can take ~30s to wake up. Please try again in a few seconds.');
      return;
    }
    setBusy(true);
    socket.timeout(15000).emit(
      'create_room',
      { name },
      (err: Error | null, res?: { ok: boolean; playerId?: string; roomId?: string; error?: string }) => {
        setBusy(false);
        if (err) {
          setError('Server timed out responding. Please try again.');
          return;
        }
        if (!res?.ok || !res.playerId) {
          setError(res?.error ?? 'Could not create room.');
          return;
        }
        localStorage.setItem(STORAGE_KEY, res.playerId);
        setPlayerId(res.playerId);
      }
    );
  };

  const handleJoin = async (name: string, roomId: string) => {
    setError(null);
    if (!socket.connected) {
      socket.connect();
      setError('Connecting to game server... Render free tier can take ~30s to wake up. Please try again in a few seconds.');
      return;
    }
    setBusy(true);
    socket.timeout(15000).emit(
      'join_game',
      { name, roomId },
      (err: Error | null, res?: { ok: boolean; playerId?: string; error?: string }) => {
        setBusy(false);
        if (err) {
          setError('Server timed out responding. Please try again.');
          return;
        }
        if (!res?.ok || !res.playerId) {
          setError(res?.error ?? 'Could not join game.');
          return;
        }
        localStorage.setItem(STORAGE_KEY, res.playerId);
        setPlayerId(res.playerId);
      }
    );
  };

  const handleLeaveLobby = () => {
    if (!playerId) return;
    setBusy(true);
    socket.emit('leave_lobby', { playerId }, () => {
      setBusy(false);
      localStorage.removeItem(STORAGE_KEY);
      setPlayerId(null);
      setGameState(null);
      setError(null);
    });
  };

  const handleArmPowerCard = (armed: boolean) => {
    if (!playerId) return;
    setError(null);
    setBusy(true);
    socket.emit(
      'arm_power_card',
      { playerId, armed },
      (res: { ok: boolean; error?: string }) => {
        setBusy(false);
        if (!res?.ok && res?.error) setError(res.error);
      }
    );
  };

  const handlePickStat = (stat: StatKey) => {
    if (!playerId) return;
    setError(null);
    setBusy(true);
    socket.emit(
      'play_round',
      { playerId, stat },
      (res: { ok: boolean; error?: string }) => {
        setBusy(false);
        if (!res?.ok && res?.error) setError(res.error);
      }
    );
  };

  const handlePlayAgain = () => {
    setError(null);
    setBusy(true);
    socket.emit('play_again', { playerId }, (res: { ok: boolean; error?: string }) => {
      setBusy(false);
      if (!res?.ok && res?.error) setError(res.error);
    });
  };

  const handleStartGame = () => {
    if (!playerId) return;
    setError(null);
    setBusy(true);
    socket.emit('start_game', { playerId }, (res: { ok: boolean; error?: string }) => {
      setBusy(false);
      if (!res?.ok && res?.error) setError(res.error);
    });
  };

  if (initializing) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-[#181818] text-[#91FF16] text-xs font-bold tracking-[0.22em] uppercase">
        <OmnitrixCore size="md" active />
        <span>Syncing Omnitrix Core...</span>
      </div>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col relative">
        <CosmicBackdrop />

        {/* Header */}
        <header className="sticky top-0 z-20 relative bg-[#191B1A]/95 border-b border-[#373737] overflow-hidden shadow-[0_6px_24px_rgba(0,0,0,0.65)]">
          {/* Subtle moving green energy beam along header bottom */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-0 w-1/3 h-[2px] bg-gradient-to-r from-transparent via-[#91FF16] to-transparent animate-header-sweep"
          />

          <div className="max-w-7xl mx-auto px-4 h-16 sm:h-[72px] flex items-center justify-between gap-3">
            <div className="flex items-center gap-3.5">
              <OmnitrixCore size="md" active />
              <div>
                <h1 className="font-black text-xl sm:text-2xl tracking-tight leading-none">
                  <span className="text-white">KS</span>
                  <span className="text-[#91FF16]">GAMES</span>
                </h1>
                <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.22em] text-[#AAAAAA]">
                  Omnitrix Card Battle
                </span>
              </div>
            </div>

            <nav className="omni-glow-subtle">
              <div className="omni-chamfer-sm p-[1.5px] bg-[#6E6E6E]/70">
                <div className="omni-chamfer-sm flex items-center gap-1 bg-[#1A1C1B] p-1">
                  <button
                    type="button"
                    onClick={() => setTab('play')}
                    className={`omni-chamfer-sm inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 text-xs font-black uppercase tracking-wider cursor-pointer transition-all duration-150 ${
                      tab === 'play'
                        ? 'bg-[#91FF16] text-[#141615] shadow-[0_0_16px_rgba(145,255,22,0.45)]'
                        : 'text-[#AAAAAA] hover:text-white'
                    }`}
                  >
                    <Swords className="w-3.5 h-3.5" />
                    Battle Arena
                  </button>
                  <button
                    type="button"
                    onClick={() => setTab('cards')}
                    className={`omni-chamfer-sm inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 text-xs font-black uppercase tracking-wider cursor-pointer transition-all duration-150 ${
                      tab === 'cards'
                        ? 'bg-[#91FF16] text-[#141615] shadow-[0_0_16px_rgba(145,255,22,0.45)]'
                        : 'text-[#AAAAAA] hover:text-white'
                    }`}
                  >
                    <Dna className="w-3.5 h-3.5" />
                    53 DNA Cards
                  </button>
                </div>
              </div>
            </nav>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-5">
          <AnimatePresence mode="wait">
            {tab === 'cards' ? (
              <motion.div
                key="cards-tab"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2, ease: 'easeInOut' }}
              >
                <CardDexView />
              </motion.div>
            ) : playerId && gameState ? (
              <motion.div
                key="room-tab"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22, ease: 'easeInOut' }}
              >
                <GameRoomView
                  gameState={gameState}
                  playerId={playerId}
                  actionBusy={busy}
                  error={error}
                  onArmPowerCard={handleArmPowerCard}
                  onPickStat={handlePickStat}
                  onLeaveLobby={handleLeaveLobby}
                  onPlayAgain={handlePlayAgain}
                  onStartGame={handleStartGame}
                />
              </motion.div>
            ) : (
              <motion.div
                key="join-tab"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22, ease: 'easeInOut' }}
              >
                <JoinView
                  rooms={rooms}
                  onCreateRoom={handleCreateRoom}
                  onJoin={handleJoin}
                  error={error}
                  busy={busy}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        {/* Footer */}
        <footer className="border-t border-[#373737] bg-[#1C1C1C] py-4 text-center text-xs text-[#6E6E6E] tracking-wide">
          developed by <span className="text-[#91FF16] font-bold">xytrix</span>
        </footer>
      </div>
    </MotionConfig>
  );
}

export default App;
