import express from 'express';
import http from 'http';
import os from 'os';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import { Server } from 'socket.io';
import { CARDS, CARD_MAP } from './cards.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distDir = path.resolve(__dirname, '../dist');

const PORT = Number(process.env.PORT) || 3000;
const MAX_PLAYERS = 4;
const GAME_DURATION_MS = 15 * 60 * 1000;
const TURN_DURATION_MS = 30 * 1000;
const LOBBY_WAIT_DURATION_MS = 30 * 1000;

const allowedOrigins = process.env.CLIENT_URL
  ? process.env.CLIENT_URL.split(',')
      .map((origin) => origin.trim().replace(/\/+$/, ''))
      .filter(Boolean)
  : null;

const app = express();
const httpServer = http.createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: allowedOrigins && allowedOrigins.length > 0 ? allowedOrigins : '*',
    methods: ['GET', 'POST'],
  },
});

app.get('/health', (_req, res) => {
  res.status(200).json({ ok: true });
});

if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('/{*splat}', (_req, res) => {
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

let gameTimer = null;
let turnTimer = null;
let lobbyWaitTimer = null;

function createInitialState() {
  return {
    status: 'waiting', // 'waiting' | 'playing' | 'finished'
    maxPlayers: MAX_PLAYERS,
    players: [],
    currentTurnPlayerId: null,
    turnEndsAt: null,
    tiePot: [],
    roundNumber: 0,
    startedAt: null,
    endsAt: null,
    lobbyWaitEndsAt: null,
    winnerId: null,
    rounds: [],
  };
}

let gameState = createInitialState();

function shuffle(array) {
  const copy = [...array];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function clearGameTimer() {
  if (gameTimer) {
    clearTimeout(gameTimer);
    gameTimer = null;
  }
  if (turnTimer) {
    clearTimeout(turnTimer);
    turnTimer = null;
  }
  if (lobbyWaitTimer) {
    clearTimeout(lobbyWaitTimer);
    lobbyWaitTimer = null;
  }
}

function scheduleTurnTimer() {
  if (turnTimer) {
    clearTimeout(turnTimer);
    turnTimer = null;
  }
  if (gameState.status !== 'playing' || !gameState.currentTurnPlayerId) {
    gameState.turnEndsAt = null;
    return;
  }

  gameState.turnEndsAt = new Date(Date.now() + TURN_DURATION_MS).toISOString();
  const expectedPlayerId = gameState.currentTurnPlayerId;
  const expectedRound = gameState.roundNumber;

  turnTimer = setTimeout(() => {
    if (
      gameState.status !== 'playing' ||
      gameState.currentTurnPlayerId !== expectedPlayerId ||
      gameState.roundNumber !== expectedRound
    ) {
      return;
    }
    const stats = ['power', 'speed', 'brain', 'transformTime', 'rank'];
    const randomStat = stats[Math.floor(Math.random() * stats.length)];
    executeRound(expectedPlayerId, randomStat);
  }, TURN_DURATION_MS);
}

function transitionToLobby() {
  clearGameTimer();
  gameState.status = 'waiting';
  gameState.currentTurnPlayerId = null;
  gameState.turnEndsAt = null;
  gameState.tiePot = [];
  gameState.roundNumber = 0;
  gameState.startedAt = null;
  gameState.endsAt = null;
  gameState.lobbyWaitEndsAt = null;
  gameState.winnerId = null;
  gameState.rounds = [];
  gameState.players.forEach((player, idx) => {
    player.seatOrder = idx;
    player.hand = [];
    player.powerCard = null;
    player.powerCardUsed = false;
    player.powerCardArmed = false;
  });
}

function finalizeGame() {
  if (gameState.status !== 'playing') return;
  clearGameTimer();

  const sorted = [...gameState.players].sort((a, b) => {
    if (b.hand.length !== a.hand.length) return b.hand.length - a.hand.length;
    return a.seatOrder - b.seatOrder;
  });

  gameState.status = 'finished';
  gameState.winnerId = sorted[0]?.id ?? null;
  gameState.currentTurnPlayerId = null;
  gameState.turnEndsAt = null;
  gameState.lobbyWaitEndsAt = new Date(Date.now() + LOBBY_WAIT_DURATION_MS).toISOString();

  lobbyWaitTimer = setTimeout(() => {
    if (gameState.status !== 'finished') return;
    if (gameState.players.length === MAX_PLAYERS) {
      startGame();
    } else {
      transitionToLobby();
    }
    broadcastState();
  }, LOBBY_WAIT_DURATION_MS);
}

function startGame() {
  clearGameTimer();
  const shuffledIds = shuffle(CARDS.map((c) => c.id));
  const cardsPerPlayer = shuffledIds.length / MAX_PLAYERS; // 10 each

  gameState.players.forEach((player, idx) => {
    player.seatOrder = idx;
    player.hand = shuffledIds.slice(idx * cardsPerPlayer, (idx + 1) * cardsPerPlayer);
    player.powerCard = null;
    player.powerCardUsed = false;
    player.powerCardArmed = false;
  });

  const now = Date.now();
  gameState.status = 'playing';
  gameState.currentTurnPlayerId = gameState.players[0]?.id ?? null;
  gameState.tiePot = [];
  gameState.roundNumber = 0;
  gameState.startedAt = new Date(now).toISOString();
  gameState.endsAt = new Date(now + GAME_DURATION_MS).toISOString();
  gameState.lobbyWaitEndsAt = null;
  gameState.winnerId = null;
  gameState.rounds = [];

  gameTimer = setTimeout(() => {
    finalizeGame();
    broadcastState();
  }, GAME_DURATION_MS);

  scheduleTurnTimer();
}

function buildPublicPlayers() {
  return gameState.players.map((p) => ({
    id: p.id,
    name: p.name,
    seatOrder: p.seatOrder,
    cardCount: p.hand.length,
    connected: p.connected,
    powerCardUsed: p.powerCardUsed,
    powerCardArmed: p.powerCardArmed,
  }));
}

function buildStateForPlayer(player) {
  return {
    status: gameState.status,
    maxPlayers: gameState.maxPlayers,
    currentTurnPlayerId: gameState.currentTurnPlayerId,
    turnEndsAt: gameState.turnEndsAt,
    tiePotCount: gameState.tiePot.length,
    roundNumber: gameState.roundNumber,
    startedAt: gameState.startedAt,
    endsAt: gameState.endsAt,
    lobbyWaitEndsAt: gameState.lobbyWaitEndsAt,
    winnerId: gameState.winnerId,
    rounds: gameState.rounds.slice(0, 5),
    players: buildPublicPlayers(),
    me: player
      ? {
          id: player.id,
          name: player.name,
          seatOrder: player.seatOrder,
          cardCount: player.hand.length,
          powerCard: player.powerCard,
          powerCardUsed: player.powerCardUsed,
          powerCardArmed: player.powerCardArmed,
          hand: player.hand,
        }
      : null,
  };
}

function broadcastState() {
  for (const player of gameState.players) {
    if (player.socketId) {
      io.to(player.socketId).emit('game_state', buildStateForPlayer(player));
    }
  }
}

function executeRound(playerId, stat) {
  if (!['power', 'speed', 'brain', 'transformTime', 'rank'].includes(stat)) {
    return { ok: false, error: 'Invalid stat.' };
  }

  if (gameState.status !== 'playing') {
    return { ok: false, error: 'Game is not active.' };
  }

  if (gameState.endsAt && Date.now() >= new Date(gameState.endsAt).getTime()) {
    finalizeGame();
    broadcastState();
    return { ok: true, finished: true };
  }

  if (gameState.currentTurnPlayerId !== playerId) {
    return { ok: false, error: 'Not your turn.' };
  }

  const activePlayers = gameState.players.filter((p) => p.hand.length > 0);
  const switchActive = activePlayers.some(
    (p) => p.powerCard === 'switch' && p.powerCardArmed && !p.powerCardUsed
  );

  const plays = activePlayers.map((p) => {
    const cardId = p.hand.shift();
    const card = CARD_MAP.get(cardId);
    const usingPower = Boolean(p.powerCardArmed && !p.powerCardUsed);
    const baseValue = card[stat];
    const effectiveValue = usingPower && p.powerCard === 'double' ? baseValue * 2 : baseValue;

    if (usingPower) {
      p.powerCardUsed = true;
      p.powerCardArmed = false;
    }

    return {
      player: p,
      cardId,
      cardName: card.name,
      baseValue,
      effectiveValue,
      powerUsed: usingPower ? p.powerCard : null,
    };
  });

  const isLowerWinsStat = stat === 'transformTime' || stat === 'rank';
  const compareLowest = switchActive ? !isLowerWinsStat : isLowerWinsStat;
  const bestValue = compareLowest
    ? Math.min(...plays.map((x) => x.effectiveValue))
    : Math.max(...plays.map((x) => x.effectiveValue));

  const winners = plays.filter((x) => x.effectiveValue === bestValue);
  const wasTie = winners.length > 1;
  const winnerId = wasTie ? null : winners[0].player.id;
  const roundNum = gameState.roundNumber + 1;
  const roundCards = [];

  if (wasTie) {
    for (const play of plays) {
      play.player.hand.push(play.cardId);
    }
    gameState.tiePot = [];
  } else {
    const winner = winners[0].player;
    for (const play of plays) {
      if (play.player.id !== winner.id && play.powerUsed === 'shield') {
        play.player.hand.push(play.cardId);
      } else {
        roundCards.push(play.cardId);
      }
    }

    const wonCards = [...gameState.tiePot, ...roundCards];
    winner.hand.push(...wonCards);
    gameState.tiePot = [];

    // Record pot size as total cards won in this round
    plays._potSize = wonCards.length;
  }

  // Advance turn in a circular manner (seat 0 -> 1 -> 2 -> 3 -> 0) regardless of who won
  const currentIdx = gameState.players.findIndex((p) => p.id === playerId);
  let nextTurnPlayerId = null;
  for (let offset = 1; offset <= gameState.players.length; offset++) {
    const candidate =
      gameState.players[(currentIdx + offset) % gameState.players.length];
    if (candidate && candidate.hand.length > 0) {
      nextTurnPlayerId = candidate.id;
      break;
    }
  }
  gameState.currentTurnPlayerId = nextTurnPlayerId;

  const potSize = wasTie ? gameState.tiePot.length : (plays._potSize ?? roundCards.length);

  gameState.roundNumber = roundNum;
  gameState.rounds.unshift({
    round_number: roundNum,
    picker_user_id: playerId,
    stat_chosen: stat,
    winner_user_id: winnerId,
    was_tie: wasTie,
    switch_active: switchActive,
    pot_size: potSize,
    played_cards: plays.map((x) => ({
      user_id: x.player.id,
      username: x.player.name,
      card_id: x.cardId,
      card_name: x.cardName,
      base_value: x.baseValue,
      effective_value: x.effectiveValue,
      power_used: x.powerUsed,
    })),
  });

  if (gameState.rounds.length > 10) {
    gameState.rounds = gameState.rounds.slice(0, 10);
  }

  const remainingPlayers = gameState.players.filter((p) => p.hand.length > 0);
  if (remainingPlayers.length <= 1) {
    finalizeGame();
  } else {
    scheduleTurnTimer();
  }

  broadcastState();
  return { ok: true };
}

io.on('connection', (socket) => {
  socket.on('join_game', (payload, callback) => {
    const rawName = typeof payload?.name === 'string' ? payload.name.trim() : '';
    const existingId = typeof payload?.playerId === 'string' ? payload.playerId : null;

    if (existingId) {
      const existing = gameState.players.find((p) => p.id === existingId);
      if (existing) {
        existing.socketId = socket.id;
        existing.connected = true;
        callback?.({ ok: true, playerId: existing.id, name: existing.name });
        broadcastState();
        return;
      }
    }

    if (!rawName || rawName.length > 20) {
      callback?.({ ok: false, error: 'Please enter a name (1-20 characters).' });
      return;
    }

    if (gameState.status !== 'waiting') {
      callback?.({ ok: false, error: 'Game already in progress. Please wait for it to finish.' });
      return;
    }

    if (gameState.players.length >= MAX_PLAYERS) {
      callback?.({ ok: false, error: 'Room is full (4 players max).' });
      return;
    }

    const duplicate = gameState.players.some(
      (p) => p.name.toLowerCase() === rawName.toLowerCase()
    );
    if (duplicate) {
      callback?.({ ok: false, error: 'That name is already taken. Choose another name.' });
      return;
    }

    const player = {
      id: crypto.randomUUID(),
      name: rawName,
      seatOrder: gameState.players.length,
      socketId: socket.id,
      connected: true,
      hand: [],
      powerCard: null,
      powerCardUsed: false,
      powerCardArmed: false,
    };

    gameState.players.push(player);

    if (gameState.players.length === MAX_PLAYERS) {
      startGame();
    }

    callback?.({ ok: true, playerId: player.id, name: player.name });
    broadcastState();
  });

  socket.on('rejoin_game', (payload, callback) => {
    const playerId = typeof payload?.playerId === 'string' ? payload.playerId : null;
    if (!playerId) {
      callback?.({ ok: false });
      return;
    }
    const existing = gameState.players.find((p) => p.id === playerId);
    if (!existing) {
      callback?.({ ok: false });
      return;
    }

    existing.socketId = socket.id;
    existing.connected = true;
    callback?.({ ok: true, playerId: existing.id, name: existing.name });
    broadcastState();
  });

  socket.on('leave_lobby', (payload, callback) => {
    const playerId = typeof payload?.playerId === 'string' ? payload.playerId : null;
    if (!playerId) {
      callback?.({ ok: false });
      return;
    }

    const wasPlaying = gameState.status === 'playing';
    const wasCurrentTurn = gameState.currentTurnPlayerId === playerId;

    gameState.players = gameState.players
      .filter((p) => p.id !== playerId)
      .map((p, idx) => ({ ...p, seatOrder: idx }));

    if (gameState.players.length === 0) {
      clearGameTimer();
      gameState = createInitialState();
      callback?.({ ok: true });
      return;
    }

    if (wasPlaying) {
      const playersWithCards = gameState.players.filter((p) => p.hand.length > 0);
      if (gameState.players.length < 2 || playersWithCards.length <= 1) {
        finalizeGame();
      } else if (wasCurrentTurn) {
        gameState.currentTurnPlayerId = playersWithCards[0]?.id ?? null;
        scheduleTurnTimer();
      }
    } else if (gameState.status === 'finished' && gameState.players.length < MAX_PLAYERS) {
      transitionToLobby();
    }

    callback?.({ ok: true });
    broadcastState();
  });

  socket.on('arm_power_card', (payload, callback) => {
    const playerId = typeof payload?.playerId === 'string' ? payload.playerId : null;
    const player = gameState.players.find((p) => p.id === playerId && p.socketId === socket.id);
    if (!player) {
      callback?.({ ok: false, error: 'Player not found.' });
      return;
    }
    if (gameState.status !== 'playing') {
      callback?.({ ok: false, error: 'Game is not active.' });
      return;
    }
    if (player.powerCardUsed) {
      callback?.({ ok: false, error: 'Power card already used this game.' });
      return;
    }
    if (player.hand.length === 0) {
      callback?.({ ok: false, error: 'No cards left.' });
      return;
    }

    player.powerCardArmed = Boolean(payload?.armed);
    callback?.({ ok: true });
    broadcastState();
  });

  socket.on('play_round', (payload, callback) => {
    const playerId = typeof payload?.playerId === 'string' ? payload.playerId : null;
    const stat = payload?.stat;
    const result = executeRound(playerId, stat);
    callback?.(result);
  });

  socket.on('play_again', (_payload, callback) => {
    if (gameState.status !== 'finished') {
      callback?.({ ok: false, error: 'Game is not finished yet.' });
      return;
    }

    if (gameState.players.length === MAX_PLAYERS) {
      startGame();
    } else {
      transitionToLobby();
    }

    callback?.({ ok: true });
    broadcastState();
  });

  socket.on('disconnect', () => {
    const player = gameState.players.find((p) => p.socketId === socket.id);
    if (player) {
      player.connected = false;
      broadcastState();
    }
  });
});

function getLanAddresses() {
  const interfaces = os.networkInterfaces();
  const addresses = [];
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name] ?? []) {
      if (
        iface.family === 'IPv4' &&
        !iface.internal &&
        !iface.address.startsWith('169.254.')
      ) {
        addresses.push({ name, address: iface.address });
      }
    }
  }
  return addresses;
}

httpServer.listen(PORT, '0.0.0.0', () => {
  console.log(`\nKSGames server running on:`);
  console.log(`  Local:   http://localhost:${PORT}`);
  for (const { name, address } of getLanAddresses()) {
    console.log(`  Wi-Fi (${name}): http://${address}:${PORT}`);
  }
  console.log('');
});
