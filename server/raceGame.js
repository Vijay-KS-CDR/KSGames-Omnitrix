// server/raceGame.js
// Authoritative real-time multiplayer racing server for KSRace (in-memory RAM only)

const MAX_ROOMS = 5;
const MIN_PLAYERS = 1;
const MAX_PLAYERS = 4;
const IDLE_TIMEOUT_MS = 5 * 60 * 1000; // 5 minutes
const TICK_RATE = 30;
const TICK_DT = 1 / TICK_RATE;

const TRACK_HALF_WIDTH = 14;
const CAR_RADIUS = 1.65;
const SAMPLES_PER_TRACK = 240;
const SECTOR_COUNT = 8;

const TRACK_DEFINITIONS = {
  obsidian_circuit: {
    id: 'obsidian_circuit',
    name: 'Obsidian Neon Circuit',
    controlPoints: [
      [0, -140],
      [95, -140],
      [155, -80],
      [145, 25],
      [85, 70],
      [115, 145],
      [25, 180],
      [-95, 150],
      [-155, 65],
      [-125, -35],
      [-145, -110],
      [-75, -140],
    ],
    boostPads: [
      { t: 0.14, offset: 0 },
      { t: 0.42, offset: -3.5 },
      { t: 0.68, offset: 3.5 },
      { t: 0.89, offset: 0 },
    ],
  },
  gold_apex: {
    id: 'gold_apex',
    name: 'Gold Apex Speedway',
    controlPoints: [
      [0, -155],
      [120, -155],
      [175, -75],
      [130, 0],
      [175, 85],
      [110, 165],
      [0, 145],
      [-110, 165],
      [-175, 85],
      [-130, 0],
      [-175, -75],
      [-120, -155],
    ],
    boostPads: [
      { t: 0.12, offset: 3 },
      { t: 0.35, offset: 0 },
      { t: 0.58, offset: -3 },
      { t: 0.84, offset: 0 },
    ],
  },
};

function catmullRom(p0, p1, p2, p3, t) {
  const t2 = t * t;
  const t3 = t2 * t;
  return (
    0.5 *
    (2 * p1 +
      (-p0 + p2) * t +
      (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 +
      (-p0 + 3 * p1 - 3 * p2 + p3) * t3)
  );
}

function buildTrackLookup(def) {
  const pts = def.controlPoints;
  const n = pts.length;
  const raw = [];

  for (let i = 0; i < SAMPLES_PER_TRACK; i++) {
    const u = (i / SAMPLES_PER_TRACK) * n;
    const seg = Math.floor(u) % n;
    const localT = u - Math.floor(u);

    const p0 = pts[(seg - 1 + n) % n];
    const p1 = pts[seg];
    const p2 = pts[(seg + 1) % n];
    const p3 = pts[(seg + 2) % n];

    raw.push({
      x: catmullRom(p0[0], p1[0], p2[0], p3[0], localT),
      z: catmullRom(p0[1], p1[1], p2[1], p3[1], localT),
    });
  }

  // Compute tangents, normals, and cumulative arc length
  const samples = [];
  let totalLength = 0;

  for (let i = 0; i < SAMPLES_PER_TRACK; i++) {
    const prev = raw[(i - 1 + SAMPLES_PER_TRACK) % SAMPLES_PER_TRACK];
    const curr = raw[i];
    const next = raw[(i + 1) % SAMPLES_PER_TRACK];

    const dx = next.x - prev.x;
    const dz = next.z - prev.z;
    const len = Math.hypot(dx, dz) || 1;
    const tx = dx / len;
    const tz = dz / len;
    // Right normal in XZ plane
    const nx = -tz;
    const nz = tx;

    if (i > 0) {
      totalLength += Math.hypot(curr.x - raw[i - 1].x, curr.z - raw[i - 1].z);
    }

    samples.push({
      x: curr.x,
      z: curr.z,
      tx,
      tz,
      nx,
      nz,
      t: i / SAMPLES_PER_TRACK,
    });
  }

  totalLength += Math.hypot(
    raw[0].x - raw[SAMPLES_PER_TRACK - 1].x,
    raw[0].z - raw[SAMPLES_PER_TRACK - 1].z
  );

  // Precompute world positions for boost pads
  const boostPads = def.boostPads.map((bp) => {
    const idx = Math.floor(bp.t * SAMPLES_PER_TRACK) % SAMPLES_PER_TRACK;
    const s = samples[idx];
    return {
      x: s.x + s.nx * bp.offset,
      z: s.z + s.nz * bp.offset,
      t: bp.t,
    };
  });

  return {
    id: def.id,
    name: def.name,
    samples,
    totalLength,
    boostPads,
  };
}

const TRACK_CACHE = {
  obsidian_circuit: buildTrackLookup(TRACK_DEFINITIONS.obsidian_circuit),
  gold_apex: buildTrackLookup(TRACK_DEFINITIONS.gold_apex),
};

function getTrack(trackId) {
  return TRACK_CACHE[trackId] || TRACK_CACHE.obsidian_circuit;
}

function generateRoomId(existingRooms) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let id = '';
  do {
    id = '';
    for (let i = 0; i < 6; i++) {
      id += chars[Math.floor(Math.random() * chars.length)];
    }
  } while (existingRooms.has(id));
  return id;
}

function findClosestTrackSample(track, x, z, hintIdx = null) {
  const samples = track.samples;
  const n = samples.length;
  let bestIdx = 0;
  let bestDistSq = Infinity;

  if (hintIdx !== null) {
    // Search local window first
    const windowSize = 24;
    for (let offset = -windowSize; offset <= windowSize; offset++) {
      const idx = (hintIdx + offset + n) % n;
      const s = samples[idx];
      const dx = x - s.x;
      const dz = z - s.z;
      const d2 = dx * dx + dz * dz;
      if (d2 < bestDistSq) {
        bestDistSq = d2;
        bestIdx = idx;
      }
    }
    if (bestDistSq < (TRACK_HALF_WIDTH * 2.5) ** 2) {
      return { idx: bestIdx, sample: samples[bestIdx], distSq: bestDistSq };
    }
  }

  for (let i = 0; i < n; i++) {
    const s = samples[i];
    const dx = x - s.x;
    const dz = z - s.z;
    const d2 = dx * dx + dz * dz;
    if (d2 < bestDistSq) {
      bestDistSq = d2;
      bestIdx = i;
    }
  }

  return { idx: bestIdx, sample: samples[bestIdx], distSq: bestDistSq };
}

function normalizeAngle(angle) {
  while (angle > Math.PI) angle -= Math.PI * 2;
  while (angle < -Math.PI) angle += Math.PI * 2;
  return angle;
}

function placeCarsOnGrid(room) {
  const track = getTrack(room.trackId);
  const n = track.samples.length;
  const players = Array.from(room.players.values());

  players.forEach((player, index) => {
    const row = Math.floor(index / 2);
    const col = index % 2;
    // Start slightly behind finish line (index 0)
    const sampleOffset = -(4 + row * 4);
    const idx = (sampleOffset + n) % n;
    const s = track.samples[idx];
    const lateral = col === 0 ? -4.2 : 4.2;

    player.x = s.x + s.nx * lateral;
    player.z = s.z + s.nz * lateral;
    player.yaw = Math.atan2(s.tx, s.tz);
    player.speed = 0;
    player.vx = 0;
    player.vz = 0;
    player.nitro = 100;
    player.isNitroActive = false;
    player.isBraking = false;
    player.boostTimer = 0;
    player.steer = 0;
    player.lap = 1;
    player.nextSector = 1;
    player.passedSectors = 0;
    player.sampleIdx = idx;
    player.progress = -0.02 - row * 0.015;
    player.rank = index + 1;
    player.finished = false;
    player.finishTime = null;
    player.input = { throttle: 0, brake: 0, steer: 0, nitro: false };
  });
}

function serializeRoomList(rooms) {
  const list = [];
  for (const room of rooms.values()) {
    list.push({
      roomId: room.roomId,
      trackId: room.trackId,
      trackName: getTrack(room.trackId).name,
      totalLaps: room.totalLaps,
      playerCount: room.players.size,
      maxPlayers: MAX_PLAYERS,
      status: room.status,
      hasPassword: Boolean(room.password),
      hostName:
        room.players.get(room.hostId)?.playerName || 'Host',
    });
  }
  return list;
}

function serializeRoomState(room, extra = {}) {
  const players = Array.from(room.players.values()).map((p) => ({
    id: p.id,
    playerName: p.playerName,
    avatarId: p.avatarId,
    carId: p.carId,
    x: Number(p.x.toFixed(3)),
    z: Number(p.z.toFixed(3)),
    yaw: Number(p.yaw.toFixed(4)),
    speed: Number(p.speed.toFixed(2)),
    steer: Number(p.steer.toFixed(2)),
    nitro: Number(p.nitro.toFixed(1)),
    isNitroActive: p.isNitroActive,
    isBraking: p.isBraking,
    boostTimer: Number(p.boostTimer.toFixed(2)),
    lap: p.lap,
    progress: Number(p.progress.toFixed(4)),
    rank: p.rank,
    finished: p.finished,
    finishTime: p.finishTime,
  }));

  return {
    roomId: room.roomId,
    status: room.status,
    trackId: room.trackId,
    totalLaps: room.totalLaps,
    hostId: room.hostId,
    hasPassword: Boolean(room.password),
    countdown: room.countdown,
    raceStartTime: room.raceStartTime,
    winnerId: room.winnerId,
    finishOrder: room.finishOrder,
    serverTime: Date.now(),
    players,
    ...extra,
  };
}

export function registerRaceHandlers(io) {
  const rooms = new Map();
  const socketToRoom = new Map();

  function broadcastRoomsList() {
    io.emit('race_rooms_list', serializeRoomList(rooms));
  }

  function emitRoomState(room, extra = {}) {
    io.to(room.roomId).emit('race_state', serializeRoomState(room, extra));
  }

  function leaveCurrentRoom(socket, reason = null) {
    const roomId = socketToRoom.get(socket.id);
    if (!roomId) return;

    socketToRoom.delete(socket.id);
    socket.leave(roomId);

    const room = rooms.get(roomId);
    if (!room) return;

    room.players.delete(socket.id);
    room.lastActivity = Date.now();

    if (room.players.size === 0) {
      rooms.delete(roomId);
      broadcastRoomsList();
      return;
    }

    if (room.hostId === socket.id) {
      const nextHost = room.players.values().next().value;
      room.hostId = nextHost.id;
    }

    // If a race is active and only 1 unfinished player remains, award win
    if (
      (room.status === 'countdown' || room.status === 'racing') &&
      room.players.size === 1
    ) {
      const solePlayer = room.players.values().next().value;
      if (!solePlayer.finished) {
        solePlayer.finished = true;
        solePlayer.finishTime =
          room.raceStartTime ? Date.now() - room.raceStartTime : 0;
        if (!room.finishOrder.includes(solePlayer.id)) {
          room.finishOrder.push(solePlayer.id);
        }
      }
      if (!room.winnerId) {
        room.winnerId = room.finishOrder[0] || solePlayer.id;
      }
      room.status = 'finished';
      room.countdown = 0;
    }

    emitRoomState(room, reason ? { notice: reason } : {});
    broadcastRoomsList();
  }

  function stepRoomPhysics(room, dt) {
    const now = Date.now();

    if (room.status === 'countdown') {
      const elapsed = now - room.countdownStartTime;
      const remaining = Math.max(0, Math.ceil((3000 - elapsed) / 1000));
      room.countdown = remaining;

      if (elapsed >= 3000) {
        room.status = 'racing';
        room.countdown = 0;
        room.raceStartTime = now;
      }
      emitRoomState(room);
      return;
    }

    if (room.status !== 'racing') return;

    const track = getTrack(room.trackId);
    const players = Array.from(room.players.values());

    for (const p of players) {
      if (p.finished) {
        // Coast smoothly after crossing finish line
        p.speed *= Math.pow(0.25, dt);
        p.x += Math.sin(p.yaw) * p.speed * dt;
        p.z += Math.cos(p.yaw) * p.speed * dt;
        p.isNitroActive = false;
        p.isBraking = false;
        p.boostTimer = Math.max(0, p.boostTimer - dt);
        continue;
      }

      const inp = p.input || { throttle: 0, brake: 0, steer: 0, nitro: false };
      const throttle = Math.max(0, Math.min(1, Number(inp.throttle) || 0));
      const brake = Math.max(0, Math.min(1, Number(inp.brake) || 0));
      const steer = Math.max(-1, Math.min(1, Number(inp.steer) || 0));
      const wantsNitro = Boolean(inp.nitro);

      p.steer = steer;
      p.boostTimer = Math.max(0, p.boostTimer - dt);

      const hasBoostPad = p.boostTimer > 0;
      const usingNitro = wantsNitro && p.nitro > 2 && throttle > 0.05;
      p.isNitroActive = usingNitro;

      if (usingNitro) {
        p.nitro = Math.max(0, p.nitro - 32 * dt);
      } else {
        p.nitro = Math.min(100, p.nitro + 7.5 * dt);
      }

      // Acceleration & Top Speed
      let maxSpeed = 68; // ~245 km/h
      let accel = 44;
      if (usingNitro) {
        maxSpeed = 92; // ~331 km/h
        accel = 72;
      }
      if (hasBoostPad) {
        maxSpeed = Math.max(maxSpeed, 99); // ~356 km/h
        accel = Math.max(accel, 95);
      }

      p.isBraking = brake > 0.1 && p.speed > 2;

      if (throttle > 0) {
        p.speed += throttle * accel * dt;
      }
      if (brake > 0) {
        if (p.speed > 1) {
          p.speed -= brake * 78 * dt;
        } else {
          // Reverse gear
          p.speed -= brake * 28 * dt;
        }
      }

      // Natural rolling resistance & drag
      if (throttle === 0 && brake === 0) {
        p.speed *= Math.pow(0.45, dt);
      } else if (p.speed > maxSpeed) {
        // Gentle overspeed decay back toward cap
        p.speed -= (p.speed - maxSpeed) * Math.min(1, dt * 3.5);
      }

      p.speed = Math.max(-24, Math.min(105, p.speed));

      // Steering rate scales cleanly with speed
      const speedAbs = Math.abs(p.speed);
      const steerEffectiveness = Math.min(1, speedAbs / 12) * (1 - Math.min(0.32, speedAbs / 180));
      const reverseDir = p.speed >= -0.5 ? 1 : -1;
      const turnRate = 2.45;
      p.yaw = normalizeAngle(
        p.yaw - steer * turnRate * steerEffectiveness * reverseDir * dt
      );

      // Integrate velocity with subtle grip blending
      const targetVx = Math.sin(p.yaw) * p.speed;
      const targetVz = Math.cos(p.yaw) * p.speed;
      const grip = Math.min(1, dt * 9.5);
      p.vx = p.vx + (targetVx - p.vx) * grip;
      p.vz = p.vz + (targetVz - p.vz) * grip;

      p.x += p.vx * dt;
      p.z += p.vz * dt;

      // Boost pad check
      for (const pad of track.boostPads) {
        const dx = p.x - pad.x;
        const dz = p.z - pad.z;
        if (dx * dx + dz * dz < 4.2 * 4.2) {
          if (p.boostTimer < 0.8) {
            p.nitro = Math.min(100, p.nitro + 14);
          }
          p.boostTimer = 1.35;
          p.speed = Math.max(p.speed, 88);
        }
      }

      // Track boundary collision & progress
      const closest = findClosestTrackSample(track, p.x, p.z, p.sampleIdx);
      p.sampleIdx = closest.idx;
      const s = closest.sample;

      const relX = p.x - s.x;
      const relZ = p.z - s.z;
      const lateralOffset = relX * s.nx + relZ * s.nz;
      const maxOffset = TRACK_HALF_WIDTH - CAR_RADIUS;

      if (Math.abs(lateralOffset) > maxOffset) {
        const sign = Math.sign(lateralOffset);
        const clampedOffset = sign * maxOffset;
        const alongOffset = relX * s.tx + relZ * s.tz;

        p.x = s.x + s.tx * alongOffset + s.nx * clampedOffset;
        p.z = s.z + s.tz * alongOffset + s.nz * clampedOffset;

        // Reflect outward normal velocity & dampen speed
        const vn = p.vx * s.nx + p.vz * s.nz;
        if (vn * sign > 0) {
          p.vx -= 1.35 * vn * s.nx;
          p.vz -= 1.35 * vn * s.nz;
        }
        p.speed *= 0.84;
        p.vx *= 0.88;
        p.vz *= 0.88;

        // Gently nudge yaw back toward track tangent
        const trackYaw = Math.atan2(s.tx, s.tz);
        const diff = normalizeAngle(trackYaw - p.yaw);
        p.yaw = normalizeAngle(p.yaw + diff * 0.14);
      }

      // Sector checkpoint progression (prevents reverse-lap cheating)
      const currentSector = Math.floor(s.t * SECTOR_COUNT) % SECTOR_COUNT;
      if (currentSector === p.nextSector) {
        p.passedSectors += 1;
        p.nextSector = (p.nextSector + 1) % SECTOR_COUNT;

        // Completed full lap when crossing back into sector 0 after all sectors
        if (currentSector === 0 && p.passedSectors >= SECTOR_COUNT) {
          p.passedSectors = 0;
          if (p.lap >= room.totalLaps) {
            p.finished = true;
            p.finishTime = now - room.raceStartTime;
            p.progress = room.totalLaps + 1;
            room.finishOrder.push(p.id);
            if (!room.winnerId) {
              room.winnerId = p.id;
            }
          } else {
            p.lap += 1;
          }
        }
      }

      if (!p.finished) {
        // Monotonic race progress metric for ranking
        const sectorFrac = p.passedSectors / SECTOR_COUNT;
        const fineInSector =
          ((s.t * SECTOR_COUNT) % 1) / SECTOR_COUNT;
        const approxProgress = Math.max(
          sectorFrac,
          currentSector === ((p.nextSector - 1 + SECTOR_COUNT) % SECTOR_COUNT)
            ? sectorFrac + fineInSector * 0.85
            : sectorFrac
        );
        p.progress = (p.lap - 1) + Math.min(0.999, approxProgress);
      }
    }

    // Car-to-car soft elastic collisions
    for (let i = 0; i < players.length; i++) {
      for (let j = i + 1; j < players.length; j++) {
        const a = players[i];
        const b = players[j];
        if (a.finished || b.finished) continue;

        const dx = b.x - a.x;
        const dz = b.z - a.z;
        const dist = Math.hypot(dx, dz);
        const minDist = CAR_RADIUS * 2.05;

        if (dist > 0.001 && dist < minDist) {
          const nx = dx / dist;
          const nz = dz / dist;
          const overlap = (minDist - dist) * 0.5;

          a.x -= nx * overlap;
          a.z -= nz * overlap;
          b.x += nx * overlap;
          b.z += nz * overlap;

          const rvx = b.vx - a.vx;
          const rvz = b.vz - a.vz;
          const velAlongNormal = rvx * nx + rvz * nz;

          if (velAlongNormal < 0) {
            const impulse = -velAlongNormal * 0.65;
            a.vx -= impulse * nx;
            a.vz -= impulse * nz;
            b.vx += impulse * nx;
            b.vz += impulse * nz;
            a.speed *= 0.94;
            b.speed *= 0.94;
          }
        }
      }
    }

    // Compute live rankings
    const ranked = [...players].sort((a, b) => {
      if (a.finished && b.finished) {
        return (a.finishTime || 0) - (b.finishTime || 0);
      }
      if (a.finished) return -1;
      if (b.finished) return 1;
      return b.progress - a.progress;
    });
    ranked.forEach((p, idx) => {
      p.rank = idx + 1;
    });

    const allFinished = players.every((p) => p.finished);
    if (allFinished) {
      room.status = 'finished';
      room.lastActivity = now;
      broadcastRoomsList();
    }

    emitRoomState(room);
  }

  // Physics loop (30 Hz)
  const tickInterval = setInterval(() => {
    for (const room of rooms.values()) {
      if (room.status === 'countdown' || room.status === 'racing') {
        stepRoomPhysics(room, TICK_DT);
      }
    }
  }, 1000 / TICK_RATE);

  // Idle room cleanup (every 30s, cleans up rooms idle > 5 min)
  const cleanupInterval = setInterval(() => {
    const now = Date.now();
    let changed = false;

    for (const [roomId, room] of rooms.entries()) {
      if (now - room.lastActivity > IDLE_TIMEOUT_MS) {
        io.to(roomId).emit('race_state', {
          roomId: null,
          closedReason: 'Room closed due to 5 minutes of inactivity.',
        });
        for (const playerId of room.players.keys()) {
          socketToRoom.delete(playerId);
          const s = io.sockets.sockets.get(playerId);
          if (s) s.leave(roomId);
        }
        rooms.delete(roomId);
        changed = true;
      }
    }

    if (changed) {
      broadcastRoomsList();
    }
  }, 30000);

  // Prevent dangling timers if server closes
  if (io.httpServer && typeof io.httpServer.on === 'function') {
    io.httpServer.on('close', () => {
      clearInterval(tickInterval);
      clearInterval(cleanupInterval);
    });
  }

  io.on('connection', (socket) => {
    socket.on('race_rooms_list', () => {
      socket.emit('race_rooms_list', serializeRoomList(rooms));
    });

    socket.on('race_create_room', (payload = {}, ack) => {
      const reply = typeof ack === 'function' ? ack : () => {};

      if (rooms.size >= MAX_ROOMS) {
        return reply({
          ok: false,
          error: `Maximum ${MAX_ROOMS} active race rooms reached. Join an existing room or try shortly.`,
        });
      }

      leaveCurrentRoom(socket);

      const roomId = generateRoomId(rooms);
      const trackId = TRACK_CACHE[payload.trackId]
        ? payload.trackId
        : 'obsidian_circuit';
      const lapsNum = Number(payload.laps);
      const totalLaps = [1, 2, 3, 5].includes(lapsNum) ? lapsNum : 3;
      const password =
        typeof payload.password === 'string' && payload.password.trim()
          ? payload.password.trim().slice(0, 24)
          : '';

      const player = {
        id: socket.id,
        playerName: String(payload.playerName || 'Racer').slice(0, 20),
        avatarId: String(payload.avatarId || 'grandpa_max'),
        carId: String(payload.carId || 'aurum'),
        x: 0,
        z: 0,
        yaw: 0,
        speed: 0,
        vx: 0,
        vz: 0,
        steer: 0,
        nitro: 100,
        isNitroActive: false,
        isBraking: false,
        boostTimer: 0,
        lap: 1,
        nextSector: 1,
        passedSectors: 0,
        sampleIdx: 0,
        progress: 0,
        rank: 1,
        finished: false,
        finishTime: null,
        input: { throttle: 0, brake: 0, steer: 0, nitro: false },
      };

      const room = {
        roomId,
        trackId,
        totalLaps,
        password,
        hostId: socket.id,
        status: 'lobby',
        countdown: 0,
        countdownStartTime: 0,
        raceStartTime: 0,
        winnerId: null,
        finishOrder: [],
        lastActivity: Date.now(),
        players: new Map([[socket.id, player]]),
      };

      placeCarsOnGrid(room);
      rooms.set(roomId, room);
      socketToRoom.set(socket.id, roomId);
      socket.join(roomId);

      const state = serializeRoomState(room);
      emitRoomState(room);
      broadcastRoomsList();
      reply({ ok: true, state });
    });

    socket.on('race_join_room', (payload = {}, ack) => {
      const reply = typeof ack === 'function' ? ack : () => {};
      const roomId = String(payload.roomId || '')
        .trim()
        .toUpperCase();

      const room = rooms.get(roomId);
      if (!room) {
        return reply({ ok: false, error: 'Room not found.' });
      }
      if (room.status !== 'lobby') {
        return reply({
          ok: false,
          error: 'Race already in progress in this room.',
        });
      }
      if (room.players.size >= MAX_PLAYERS) {
        return reply({ ok: false, error: 'Room is full (max 4 players).' });
      }
      if (room.password && room.password !== String(payload.password || '').trim()) {
        return reply({ ok: false, error: 'Incorrect room password.' });
      }

      leaveCurrentRoom(socket);

      const player = {
        id: socket.id,
        playerName: String(payload.playerName || 'Racer').slice(0, 20),
        avatarId: String(payload.avatarId || 'grandpa_max'),
        carId: String(payload.carId || 'cyber'),
        x: 0,
        z: 0,
        yaw: 0,
        speed: 0,
        vx: 0,
        vz: 0,
        steer: 0,
        nitro: 100,
        isNitroActive: false,
        isBraking: false,
        boostTimer: 0,
        lap: 1,
        nextSector: 1,
        passedSectors: 0,
        sampleIdx: 0,
        progress: 0,
        rank: room.players.size + 1,
        finished: false,
        finishTime: null,
        input: { throttle: 0, brake: 0, steer: 0, nitro: false },
      };

      room.players.set(socket.id, player);
      room.lastActivity = Date.now();
      placeCarsOnGrid(room);

      socketToRoom.set(socket.id, roomId);
      socket.join(roomId);

      const state = serializeRoomState(room);
      emitRoomState(room);
      broadcastRoomsList();
      reply({ ok: true, state });
    });

    socket.on('race_leave_room', (_payload, ack) => {
      leaveCurrentRoom(socket);
      socket.emit('race_state', { roomId: null, left: true });
      if (typeof ack === 'function') ack({ ok: true });
    });

    socket.on('race_start', (payload = {}, ack) => {
      const reply = typeof ack === 'function' ? ack : () => {};
      const roomId = socketToRoom.get(socket.id) || payload.roomId;
      const room = rooms.get(roomId);

      if (!room) {
        return reply({ ok: false, error: 'Room not found.' });
      }
      if (room.hostId !== socket.id) {
        return reply({ ok: false, error: 'Only the host can start the race.' });
      }
      if (room.players.size < MIN_PLAYERS) {
        return reply({
          ok: false,
          error: `Need at least ${MIN_PLAYERS} players to start.`,
        });
      }

      room.status = 'countdown';
      room.countdown = 3;
      room.countdownStartTime = Date.now();
      room.raceStartTime = 0;
      room.winnerId = null;
      room.finishOrder = [];
      room.lastActivity = Date.now();
      placeCarsOnGrid(room);

      emitRoomState(room);
      broadcastRoomsList();
      reply({ ok: true });
    });

    socket.on('race_input', (payload = {}) => {
      const roomId = socketToRoom.get(socket.id);
      if (!roomId) return;
      const room = rooms.get(roomId);
      if (!room) return;
      const player = room.players.get(socket.id);
      if (!player) return;

      room.lastActivity = Date.now();

      // Allow car switching & return-to-lobby reset when in lobby/finished
      if (room.status === 'lobby' || room.status === 'finished') {
        if (typeof payload.carId === 'string') {
          player.carId = payload.carId;
          emitRoomState(room);
        }
        if (payload.returnToLobby && room.hostId === socket.id) {
          room.status = 'lobby';
          room.winnerId = null;
          room.finishOrder = [];
          placeCarsOnGrid(room);
          emitRoomState(room);
          broadcastRoomsList();
        }
        return;
      }

      if (room.status === 'racing') {
        player.input = {
          throttle: payload.throttle ?? 0,
          brake: payload.brake ?? 0,
          steer: payload.steer ?? 0,
          nitro: Boolean(payload.nitro),
        };
      }
    });

    socket.on('disconnect', () => {
      leaveCurrentRoom(socket, 'A player disconnected.');
    });
  });
}
