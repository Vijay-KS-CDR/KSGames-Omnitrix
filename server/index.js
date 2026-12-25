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
const MAX_ROOMS = 3;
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
  res.status(200).json({ ok: true, activeRooms: rooms.size, maxRooms: MAX_ROOMS });
});

if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('/{*splat}', (_req, res) => {
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

const rooms = new Map();

function generateRoomId() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  for (let attempt = 0; attempt < 20; attempt++) {
    let code = '';
    for (let i = 0; i < 6; i++) {
      code += chars[Math.floor(Math.random() * chars.length)];
    }
    if (!rooms.has(code)) return code;
  }
  return crypto.randomBytes(3).toString('hex').toUpperCase();
}

function createRoomState(roomId) {
  return {
    roomId,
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
    gameTimer: null,
    turnTimer: null,
    lobbyWaitTimer: null,
  };
}

function findRoomByPlayerId(playerId) {
  if (!playerId) return null;
  for (const room of rooms.values()) {
    if (room.players.some((p) => p.id === playerId)) {
      return room;
    }
  }
  return null;
}

function findRoomBySocketId(socketId) {
  if (!socketId) return null;
  for (const room of rooms.values()) {
    const player = room.players.find((p) => p.socketId === socketId);
    if (player) return { room, player };
  }
  return null;
}

function buildRoomsList() {
  return Array.from(rooms.values()).map((room) => ({
    roomId: room.roomId,
    status: room.status,
    playerCount: room.players.length,
    maxPlayers: room.maxPlayers,
    hostName: room.players[0]?.name ?? 'Host',
  }));
}

function broadcastRoomsList() {
  io.emit('rooms_list', buildRoomsList());
}

function shuffle(array) {
  const copy = [...array];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = crypto.randomInt(0, i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function clearRoomTimers(room) {
  if (room.gameTimer) {
    clearTimeout(room.gameTimer);
    room.gameTimer = null;
  }
  if (room.turnTimer) {
    clearTimeout(room.turnTimer);
    room.turnTimer = null;
  }
  if (room.lobbyWaitTimer) {
    clearTimeout(room.lobbyWaitTimer);
    room.lobbyWaitTimer = null;
  }
}

function scheduleTurnTimer(room) {
  if (room.turnTimer) {
    clearTimeout(room.turnTimer);
    room.turnTimer = null;
  }
  if (room.status !== 'playing' || !room.currentTurnPlayerId) {
    room.turnEndsAt = null;
    return;
  }

  room.turnEndsAt = new Date(Date.now() + TURN_DURATION_MS).toISOString();
  const expectedPlayerId = room.currentTurnPlayerId;
  const expectedRound = room.roundNumber;

  room.turnTimer = setTimeout(() => {
    if (
      !rooms.has(room.roomId) ||
      room.status !== 'playing' ||
      room.currentTurnPlayerId !== expectedPlayerId ||
      room.roundNumber !== expectedRound
    ) {
      return;
    }
    const stats = ['power', 'speed', 'brain', 'transformTime', 'rank'];
    const randomStat = stats[Math.floor(Math.random() * stats.length)];
    executeRound(room, expectedPlayerId, randomStat);
  }, TURN_DURATION_MS);
}

function transitionToLobby(room) {
  clearRoomTimers(room);
  room.status = 'waiting';
  room.currentTurnPlayerId = null;
  room.turnEndsAt = null;
  room.tiePot = [];
  room.roundNumber = 0;
  room.startedAt = null;
  room.endsAt = null;
  room.lobbyWaitEndsAt = null;
  room.winnerId = null;
  room.rounds = [];
  room.players.forEach((player, idx) => {
    player.seatOrder = idx;
    player.hand = [];
    player.powerCard = null;
    player.powerCardUsed = false;
    player.powerCardArmed = false;
  });
}

function finalizeGame(room) {
  if (room.status !== 'playing') return;
  clearRoomTimers(room);

  const sorted = [...room.players].sort((a, b) => {
    if (b.hand.length !== a.hand.length) return b.hand.length - a.hand.length;
    return a.seatOrder - b.seatOrder;
  });

  room.status = 'finished';
  room.winnerId = sorted[0]?.id ?? null;
  room.currentTurnPlayerId = null;
  room.turnEndsAt = null;
  room.lobbyWaitEndsAt = new Date(Date.now() + LOBBY_WAIT_DURATION_MS).toISOString();

  room.lobbyWaitTimer = setTimeout(() => {
    if (!rooms.has(room.roomId) || room.status !== 'finished') return;
    transitionToLobby(room);
    broadcastRoomState(room);
    broadcastRoomsList();
  }, LOBBY_WAIT_DURATION_MS);
}

function cardStrengthScore(card) {
  const rankScore = ((CARDS.length + 1 - card.rank) / CARDS.length) * 100;
  const transformScore = Math.max(0, (5.5 - card.transformTime) / 4.5) * 100;
  return card.power + card.speed + card.brain + rankScore + transformScore;
}

function dealFairHands(playerCount) {
  const cardsPerPlayer = Math.floor(CARDS.length / playerCount);
  const totalToDeal = cardsPerPlayer * playerCount;

  const ranked = [...CARDS].sort((a, b) => cardStrengthScore(b) - cardStrengthScore(a));
  if (ranked.length > totalToDeal) {
    const midStart = Math.floor(ranked.length * 0.25);
    const midSpan = Math.max(1, Math.floor(ranked.length * 0.5));
    const dropIdx = midStart + crypto.randomInt(0, midSpan);
    ranked.splice(dropIdx, 1);
  }

  const startOffset = crypto.randomInt(0, playerCount);
  const hands = Array.from({ length: playerCount }, () => []);
  for (let tier = 0; tier < cardsPerPlayer; tier++) {
    const tierSlice = shuffle(
      ranked.slice(tier * playerCount, (tier + 1) * playerCount).map((c) => c.id)
    );
    const offset = (startOffset + tier) % playerCount;
    for (let p = 0; p < playerCount; p++) {
      hands[(p + offset) % playerCount].push(tierSlice[p]);
    }
  }

  return hands.map((hand) => shuffle(hand));
}

function startGame(room) {
  clearRoomTimers(room);
  const hands = dealFairHands(MAX_PLAYERS);

  room.players.forEach((player, idx) => {
    player.seatOrder = idx;
    player.hand = hands[idx] ?? [];
    player.powerCard = null;
    player.powerCardUsed = false;
    player.powerCardArmed = false;
  });

  const now = Date.now();
  room.status = 'playing';
  room.currentTurnPlayerId = room.players[0]?.id ?? null;
  room.tiePot = [];
  room.roundNumber = 0;
  room.startedAt = new Date(now).toISOString();
  room.endsAt = new Date(now + GAME_DURATION_MS).toISOString();
  room.lobbyWaitEndsAt = null;
  room.winnerId = null;
  room.rounds = [];

  room.gameTimer = setTimeout(() => {
    if (!rooms.has(room.roomId)) return;
    finalizeGame(room);
    broadcastRoomState(room);
    broadcastRoomsList();
  }, GAME_DURATION_MS);

  scheduleTurnTimer(room);
}

function buildPublicPlayers(room) {
  return room.players.map((p) => ({
    id: p.id,
    name: p.name,
    seatOrder: p.seatOrder,
    cardCount: p.hand.length,
    connected: p.connected,
    powerCardUsed: p.powerCardUsed,
    powerCardArmed: p.powerCardArmed,
  }));
}

function buildStateForPlayer(room, player) {
  return {
    roomId: room.roomId,
    status: room.status,
    maxPlayers: room.maxPlayers,
    currentTurnPlayerId: room.currentTurnPlayerId,
    turnEndsAt: room.turnEndsAt,
    tiePotCount: room.tiePot.length,
    roundNumber: room.roundNumber,
    startedAt: room.startedAt,
    endsAt: room.endsAt,
    lobbyWaitEndsAt: room.lobbyWaitEndsAt,
    winnerId: room.winnerId,
    rounds: room.rounds.slice(0, 5),
    players: buildPublicPlayers(room),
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

function broadcastRoomState(room) {
  for (const player of room.players) {
    if (player.socketId) {
      io.to(player.socketId).emit('game_state', buildStateForPlayer(room, player));
    }
  }
}

function executeRound(room, playerId, stat) {
  if (!['power', 'speed', 'brain', 'transformTime', 'rank'].includes(stat)) {
    return { ok: false, error: 'Invalid stat.' };
  }

  if (room.status !== 'playing') {
    return { ok: false, error: 'Game is not active.' };
  }

  if (room.endsAt && Date.now() >= new Date(room.endsAt).getTime()) {
    finalizeGame(room);
    broadcastRoomState(room);
    broadcastRoomsList();
    return { ok: true, finished: true };
  }

  if (room.currentTurnPlayerId !== playerId) {
    return { ok: false, error: 'Not your turn.' };
  }

  const activePlayers = room.players.filter((p) => p.hand.length > 0);
  const switchActive = activePlayers.some(
    (p) => p.powerCard === 'switch' && p.powerCardArmed && !p.powerCardUsed
  );

  const plays = activePlayers.map((p) => {
    const cardId = p.hand.shift();
    const card = CARD_MAP.get(cardId);
    const usingPower = Boolean(p.powerCardArmed && !p.powerCardUsed);
    const baseValue = card[stat];
    const effectiveValue =
      usingPower && p.powerCard === 'double'
        ? Math.min(100, Math.round(baseValue * 1.35))
        : baseValue;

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
  const roundNum = room.roundNumber + 1;
  const roundCards = [];

  if (wasTie) {
    for (const play of plays) {
      play.player.hand.push(play.cardId);
    }
    room.tiePot = [];
  } else {
    const winner = winners[0].player;
    for (const play of plays) {
      if (play.player.id !== winner.id && play.powerUsed === 'shield') {
        play.player.hand.push(play.cardId);
      } else {
        roundCards.push(play.cardId);
      }
    }

    const wonCards = [...room.tiePot, ...roundCards];
    winner.hand.push(...wonCards);
    room.tiePot = [];
    plays._potSize = wonCards.length;
  }

  const currentIdx = room.players.findIndex((p) => p.id === playerId);
  let nextTurnPlayerId = null;
  for (let offset = 1; offset <= room.players.length; offset++) {
    const candidate = room.players[(currentIdx + offset) % room.players.length];
    if (candidate && candidate.hand.length > 0) {
      nextTurnPlayerId = candidate.id;
      break;
    }
  }
  room.currentTurnPlayerId = nextTurnPlayerId;

  const potSize = wasTie ? room.tiePot.length : (plays._potSize ?? roundCards.length);

  room.roundNumber = roundNum;
  room.rounds.unshift({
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

  if (room.rounds.length > 10) {
    room.rounds = room.rounds.slice(0, 10);
  }

  const remainingPlayers = room.players.filter((p) => p.hand.length > 0);
  if (remainingPlayers.length <= 1) {
    finalizeGame(room);
    broadcastRoomsList();
  } else {
    scheduleTurnTimer(room);
  }

  broadcastRoomState(room);
  return { ok: true };
}

io.on('connection', (socket) => {
  socket.emit('rooms_list', buildRoomsList());

  socket.on('create_room', (payload, callback) => {
    const rawName = typeof payload?.name === 'string' ? payload.name.trim() : '';
    if (!rawName || rawName.length > 20) {
      callback?.({ ok: false, error: 'Please enter a name (1-20 characters).' });
      return;
    }

    if (rooms.size >= MAX_ROOMS) {
      callback?.({
        ok: false,
        error: `All ${MAX_ROOMS} battle rooms are active. Join an existing room or wait for one to finish.`,
      });
      return;
    }

    const roomId = generateRoomId();
    const room = createRoomState(roomId);
    const player = {
      id: crypto.randomUUID(),
      name: rawName,
      seatOrder: 0,
      socketId: socket.id,
      connected: true,
      hand: [],
      powerCard: null,
      powerCardUsed: false,
      powerCardArmed: false,
    };

    room.players.push(player);
    rooms.set(roomId, room);

    callback?.({ ok: true, playerId: player.id, roomId, name: player.name });
    broadcastRoomState(room);
    broadcastRoomsList();
  });

  socket.on('join_game', (payload, callback) => {
    const rawName = typeof payload?.name === 'string' ? payload.name.trim() : '';
    const rawRoomId =
      typeof payload?.roomId === 'string' ? payload.roomId.trim().toUpperCase() : '';

    if (!rawName || rawName.length > 20) {
      callback?.({ ok: false, error: 'Please enter a name (1-20 characters).' });
      return;
    }

    if (!rawRoomId) {
      callback?.({ ok: false, error: 'Please enter a Room ID or create a new room.' });
      return;
    }

    const room = rooms.get(rawRoomId);
    if (!room) {
      callback?.({ ok: false, error: `Room "${rawRoomId}" not found.` });
      return;
    }

    if (room.status !== 'waiting') {
      callback?.({
        ok: false,
        error: `Room ${rawRoomId} already has a game in progress.`,
      });
      return;
    }

    if (room.players.length >= MAX_PLAYERS) {
      callback?.({ ok: false, error: `Room ${rawRoomId} is full (4 players max).` });
      return;
    }

    const duplicate = room.players.some(
      (p) => p.name.toLowerCase() === rawName.toLowerCase()
    );
    if (duplicate) {
      callback?.({
        ok: false,
        error: 'That name is already taken in this room. Choose another name.',
      });
      return;
    }

    const player = {
      id: crypto.randomUUID(),
      name: rawName,
      seatOrder: room.players.length,
      socketId: socket.id,
      connected: true,
      hand: [],
      powerCard: null,
      powerCardUsed: false,
      powerCardArmed: false,
    };

    room.players.push(player);

    callback?.({ ok: true, playerId: player.id, roomId: room.roomId, name: player.name });
    broadcastRoomState(room);
    broadcastRoomsList();
  });

  socket.on('rejoin_game', (payload, callback) => {
    const playerId = typeof payload?.playerId === 'string' ? payload.playerId : null;
    if (!playerId) {
      callback?.({ ok: false });
      return;
    }
    const room = findRoomByPlayerId(playerId);
    if (!room) {
      callback?.({ ok: false });
      return;
    }
    const existing = room.players.find((p) => p.id === playerId);
    if (!existing) {
      callback?.({ ok: false });
      return;
    }

    existing.socketId = socket.id;
    existing.connected = true;
    callback?.({
      ok: true,
      playerId: existing.id,
      roomId: room.roomId,
      name: existing.name,
    });
    broadcastRoomState(room);
  });

  socket.on('start_game', (payload, callback) => {
    const playerId = typeof payload?.playerId === 'string' ? payload.playerId : null;
    const room = findRoomByPlayerId(playerId);
    const player = room?.players.find((p) => p.id === playerId && p.socketId === socket.id);
    if (!room || !player) {
      callback?.({ ok: false, error: 'Player or room not found.' });
      return;
    }
    if (player.seatOrder !== 0) {
      callback?.({ ok: false, error: 'Only the room host (Seat 1) can start the match.' });
      return;
    }
    if (room.status !== 'waiting') {
      callback?.({ ok: false, error: 'Game is already active or finished.' });
      return;
    }
    if (room.players.length < MAX_PLAYERS) {
      callback?.({
        ok: false,
        error: `Need ${MAX_PLAYERS} players to start (${room.players.length}/${MAX_PLAYERS}).`,
      });
      return;
    }

    startGame(room);
    callback?.({ ok: true });
    broadcastRoomState(room);
    broadcastRoomsList();
  });

  socket.on('leave_lobby', (payload, callback) => {
    const playerId = typeof payload?.playerId === 'string' ? payload.playerId : null;
    const room = findRoomByPlayerId(playerId);
    if (!playerId || !room) {
      callback?.({ ok: false });
      return;
    }

    const wasPlaying = room.status === 'playing';
    const wasCurrentTurn = room.currentTurnPlayerId === playerId;

    room.players = room.players
      .filter((p) => p.id !== playerId)
      .map((p, idx) => ({ ...p, seatOrder: idx }));

    if (room.players.length === 0) {
      clearRoomTimers(room);
      rooms.delete(room.roomId);
      callback?.({ ok: true });
      broadcastRoomsList();
      return;
    }

    if (wasPlaying) {
      const playersWithCards = room.players.filter((p) => p.hand.length > 0);
      if (room.players.length < 2 || playersWithCards.length <= 1) {
        finalizeGame(room);
      } else if (wasCurrentTurn) {
        room.currentTurnPlayerId = playersWithCards[0]?.id ?? null;
        scheduleTurnTimer(room);
      }
    } else if (room.status === 'finished' && room.players.length < MAX_PLAYERS) {
      transitionToLobby(room);
    }

    callback?.({ ok: true });
    broadcastRoomState(room);
    broadcastRoomsList();
  });

  socket.on('arm_power_card', (payload, callback) => {
    const playerId = typeof payload?.playerId === 'string' ? payload.playerId : null;
    const room = findRoomByPlayerId(playerId);
    const player = room?.players.find((p) => p.id === playerId && p.socketId === socket.id);
    if (!room || !player) {
      callback?.({ ok: false, error: 'Player not found.' });
      return;
    }
    if (room.status !== 'playing') {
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
    broadcastRoomState(room);
  });

  socket.on('play_round', (payload, callback) => {
    const playerId = typeof payload?.playerId === 'string' ? payload.playerId : null;
    const room = findRoomByPlayerId(playerId);
    if (!room) {
      callback?.({ ok: false, error: 'Room not found.' });
      return;
    }
    const stat = payload?.stat;
    const result = executeRound(room, playerId, stat);
    callback?.(result);
  });

  socket.on('play_again', (payload, callback) => {
    const playerId = typeof payload?.playerId === 'string' ? payload.playerId : null;
    const room = findRoomByPlayerId(playerId);
    if (!room) {
      callback?.({ ok: false, error: 'Room not found.' });
      return;
    }
    if (room.status !== 'finished') {
      callback?.({ ok: false, error: 'Game is not finished yet.' });
      return;
    }

    transitionToLobby(room);
    callback?.({ ok: true });
    broadcastRoomState(room);
    broadcastRoomsList();
  });

  socket.on('disconnect', () => {
    const found = findRoomBySocketId(socket.id);
    if (found) {
      found.player.connected = false;
      broadcastRoomState(found.room);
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
