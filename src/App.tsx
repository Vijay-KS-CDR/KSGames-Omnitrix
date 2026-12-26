import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { Swords, Layers } from 'lucide-react';
import { socket } from './lib/socket';
import { ALIEN_CARDS } from './data/aliens';
import { POKEMON_CARDS } from './data/pokemon';
import { MARVEL_CARDS } from './data/marvel';
import type { DeckType, GameState, RoomSummary, StatKey } from './types/game';
import { CosmicBackdrop, type ArenaTheme } from './components/CosmicBackdrop';
import { OmnitrixCore } from './components/OmnitrixCore';
import { PokeballCore } from './components/PokeballCore';
import { MarvelCore } from './components/MarvelCore';
import { BrandEmblem } from './components/BrandEmblem';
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
  const [dexDeck, setDexDeck] = useState<DeckType>('pokemon');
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
    const preloaded: HTMLImageElement[] = [...ALIEN_CARDS, ...POKEMON_CARDS, ...MARVEL_CARDS].map((card) => {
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
      setDexDeck(state.deckType);
    };

    const onRoomsList = (list: RoomSummary[]) => {
      setRooms(list);
    };

    const onRoomClosed = (payload: { roomId?: string; reason?: string }) => {
      localStorage.removeItem(STORAGE_KEY);
      setPlayerId(null);
      setGameState(null);
      setBusy(false);
      setError(
        payload?.reason ?? 'This room was automatically closed after 5 minutes of waiting.'
      );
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

    const isRemoteServer = Boolean(import.meta.env.VITE_SERVER_URL?.trim());
    const offlineErrorMessage = (detail?: string) =>
      isRemoteServer
        ? `Cannot reach game server${detail ? ` (${detail})` : ''}. Wait a moment and try again.`
        : `Cannot reach local game server on port 3000${detail ? ` (${detail})` : ''}. Start it with \`npm run server\` and try again.`;

    const onConnectError = (err: Error) => {
      setBusy(false);
      setInitializing(false);
      setError(offlineErrorMessage(err.message));
    };

    socket.on('game_state', onGameState);
    socket.on('rooms_list', onRoomsList);
    socket.on('room_closed', onRoomClosed);
    socket.on('connect', onConnect);
    socket.on('connect_error', onConnectError);

    if (socket.connected) {
      onConnect();
    }

    return () => {
      socket.off('game_state', onGameState);
      socket.off('rooms_list', onRoomsList);
      socket.off('room_closed', onRoomClosed);
      socket.off('connect', onConnect);
      socket.off('connect_error', onConnectError);
    };
  }, [attemptRejoin]);

  const handleCreateRoom = async (name: string, deckType: DeckType, password: string) => {
    setError(null);
    if (!socket.connected) {
      socket.connect();
      setError(
        import.meta.env.VITE_SERVER_URL?.trim()
          ? 'Connecting to game server... Please try again in a few seconds.'
          : 'Cannot reach local game server on port 3000. Run `npm run server` and try again.'
      );
      return;
    }
    setBusy(true);
    socket.timeout(15000).emit(
      'create_room',
      { name, deckType, password },
      (
        err: Error | null,
        res?: { ok: boolean; playerId?: string; roomId?: string; error?: string }
      ) => {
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

  const handleJoin = async (name: string, roomId: string, password: string) => {
    setError(null);
    if (!socket.connected) {
      socket.connect();
      setError(
        import.meta.env.VITE_SERVER_URL?.trim()
          ? 'Connecting to game server... Please try again in a few seconds.'
          : 'Cannot reach local game server on port 3000. Run `npm run server` and try again.'
      );
      return;
    }
    setBusy(true);
    socket.timeout(15000).emit(
      'join_game',
      { name, roomId, password },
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

  const inRoom = Boolean(playerId && gameState);
  const activeTheme: ArenaTheme =
    tab === 'cards' ? dexDeck : inRoom ? gameState!.deckType : 'lobby';
  const isPoke = activeTheme === 'pokemon';
  const isBen10 = activeTheme === 'ben10';
  const isMarvel = activeTheme === 'marvel';

  if (initializing) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-[#0C1018] text-slate-200 text-xs font-bold tracking-[0.22em] uppercase">
        <BrandEmblem size="lg" />
        <span>Syncing KSGames Arena...</span>
      </div>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col relative">
        <CosmicBackdrop theme={activeTheme} />

        {/* Dynamic Themed Header */}
        <header
          className={`sticky top-0 z-20 relative border-b overflow-hidden shadow-[0_6px_24px_rgba(0,0,0,0.75)] ${isPoke
            ? 'bg-[#0B111E]/95 border-[#263248]'
            : isMarvel
              ? 'bg-[#080D18]/95 border-[#1E293B]'
              : isBen10
                ? 'bg-[#191B1A]/95 border-[#373737]'
                : 'bg-[#0C0B09]/95 border-[#D4AF37]/30'
            }`}
        >
          {/* Subtle moving beam along header bottom */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute bottom-0 left-0 w-1/3 h-[2px] animate-header-sweep bg-gradient-to-r from-transparent to-transparent ${isPoke
              ? 'via-[#EF4444]'
              : isMarvel
                ? 'via-[#38BDF8]'
                : isBen10
                  ? 'via-[#91FF16]'
                  : 'via-[#D4AF37]/80'
              }`}
          />

          <div className="max-w-7xl mx-auto px-4 h-16 sm:h-[72px] flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              {isPoke ? (
                <PokeballCore size="md" active />
              ) : isMarvel ? (
                <MarvelCore size="md" active />
              ) : isBen10 ? (
                <OmnitrixCore size="md" active />
              ) : (
                <BrandEmblem size="md" />
              )}

              <div>
                <h1 className="font-black text-xl sm:text-2xl tracking-tight leading-none">
                  {isPoke ? (
                    <>
                      <span className="text-white">KS</span>
                      <span className="text-[#EF4444] drop-shadow-[0_0_12px_rgba(239,68,68,0.45)]">
                        GAMES
                      </span>
                    </>
                  ) : isMarvel ? (
                    <>
                      <span className="text-white">KS</span>
                      <span className="text-[#38BDF8] drop-shadow-[0_0_12px_rgba(56,189,248,0.45)]">
                        GAMES
                      </span>
                    </>
                  ) : isBen10 ? (
                    <>
                      <span className="text-white">KS</span>
                      <span className="text-[#91FF16]">GAMES</span>
                    </>
                  ) : (
                    <>
                      <span className="text-white">KS</span>
                      <span className="text-amber-300">GAMES</span>
                    </>
                  )}
                </h1>
                <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.22em] text-slate-400">
                  {isPoke
                    ? 'Pokémon Card Battle'
                    : isMarvel
                      ? 'Marvel Card Battle'
                      : isBen10
                        ? 'Omnitrix Card Battle'
                        : 'Multi-Deck Card Arena'}
                </span>
              </div>
            </div>

            <nav className="omni-glow-subtle">
              <div
                className={`omni-chamfer-sm p-[1.5px] ${isPoke || isMarvel
                  ? 'bg-[#334155]/90'
                  : isBen10
                    ? 'bg-[#6E6E6E]/70'
                    : 'bg-[#D4AF37]/45'
                  }`}
              >
                <div
                  className={`omni-chamfer-sm flex items-center gap-1 p-1 ${isPoke || isMarvel ? 'bg-[#0F172A]' : isBen10 ? 'bg-[#16191F]' : 'bg-[#0A0907]'
                    }`}
                >
                  <button
                    type="button"
                    onClick={() => setTab('play')}
                    className={`omni-chamfer-sm inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 text-xs font-black uppercase tracking-wider cursor-pointer transition-all duration-150 ${tab === 'play'
                      ? isPoke
                        ? 'bg-[#EF4444] text-white shadow-[0_0_16px_rgba(239,68,68,0.45)]'
                        : isMarvel
                          ? 'bg-[#38BDF8] text-slate-950 shadow-[0_0_16px_rgba(56,189,248,0.45)]'
                          : isBen10
                            ? 'bg-[#91FF16] text-[#141615] shadow-[0_0_16px_rgba(145,255,22,0.45)]'
                            : 'bg-gradient-to-r from-[#F0D175] to-[#C29422] text-[#0B0A08]'
                      : 'text-[#B5AF9E] hover:text-[#FAF6E9]'
                      }`}
                  >
                    <Swords className="w-3.5 h-3.5" />
                    Battle Arena
                  </button>
                  <button
                    type="button"
                    onClick={() => setTab('cards')}
                    className={`omni-chamfer-sm inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 text-xs font-black uppercase tracking-wider cursor-pointer transition-all duration-150 ${tab === 'cards'
                      ? isPoke
                        ? 'bg-[#EF4444] text-white shadow-[0_0_16px_rgba(239,68,68,0.45)]'
                        : isMarvel
                          ? 'bg-[#38BDF8] text-slate-950 shadow-[0_0_16px_rgba(56,189,248,0.45)]'
                          : isBen10
                            ? 'bg-[#91FF16] text-[#141615] shadow-[0_0_16px_rgba(145,255,22,0.45)]'
                            : 'bg-gradient-to-r from-[#F0D175] to-[#C29422] text-[#0B0A08]'
                      : 'text-[#B5AF9E] hover:text-[#FAF6E9]'
                      }`}
                  >
                    <Layers className="w-3.5 h-3.5" />
                    {isPoke ? '60 Pokémon Cards' : isMarvel ? '64 Hero Cards' : isBen10 ? '60 DNA Cards' : 'Card Decks'}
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
                <CardDexView initialDeck={dexDeck} onDeckChange={setDexDeck} />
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
        <footer
          className={`border-t py-4 text-center text-xs tracking-wide ${isPoke
            ? 'border-slate-700/80 bg-[#0B1222] text-slate-400'
            : isMarvel
              ? 'border-[#1E293B] bg-[#080D18] text-slate-400'
              : 'border-[#2B313C] bg-[#0F141D] text-slate-500'
            }`}
        >
          Developed by{' '}
          <a
            href="https://github.com/Vijay-KS-CDR"
            target="_blank"
            rel="noopener noreferrer"
            className={`font-bold hover:underline transition ${isPoke ? 'text-[#FACC15]' : isMarvel ? 'text-[#38BDF8]' : isBen10 ? 'text-[#91FF16]' : 'text-amber-300'}`}
          >
            Xytrix
          </a>
        </footer>
      </div>
    </MotionConfig>
  );
}

export default App;
