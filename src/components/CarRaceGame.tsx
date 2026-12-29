// src/components/CarRaceGame.tsx
import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import type { Socket } from 'socket.io-client';
import {
  buildTrackScene,
  TRACK_META,
  type TrackId,
  type BuiltTrack,
} from '../race/trackBuilder';
import { buildCarRig, CAR_PRESETS, type CarRig } from '../race/carBuilder';
import { AvatarBadge } from './AvatarBadge';

export interface CarRaceGameProps {
  socket: Socket;
  playerName: string;
  avatarId: string;
  onExitToGames: () => void;
  onMatchFinish: (didWin: boolean) => void;
}

export interface RaceRoomSummary {
  roomId: string;
  trackId: TrackId;
  trackName: string;
  totalLaps: number;
  playerCount: number;
  maxPlayers: number;
  status: 'lobby' | 'countdown' | 'racing' | 'finished';
  hasPassword: boolean;
  hostName: string;
}

interface PlayerState {
  id: string;
  playerName: string;
  avatarId: string;
  carId: string;
  x: number;
  z: number;
  yaw: number;
  speed: number;
  steer: number;
  nitro: number;
  isNitroActive: boolean;
  isBraking: boolean;
  boostTimer: number;
  lap: number;
  progress: number;
  rank: number;
  finished: boolean;
  finishTime: number | null;
}

interface RaceRoomState {
  roomId: string | null;
  status?: 'lobby' | 'countdown' | 'racing' | 'finished';
  trackId?: TrackId;
  totalLaps?: number;
  hostId?: string;
  hasPassword?: boolean;
  countdown?: number;
  raceStartTime?: number;
  winnerId?: string | null;
  finishOrder?: string[];
  serverTime?: number;
  players?: PlayerState[];
  closedReason?: string;
  left?: boolean;
  notice?: string;
}

interface VisualCarEntry {
  rig: CarRig;
  carId: string;
  curX: number;
  curZ: number;
  curYaw: number;
  targetX: number;
  targetZ: number;
  targetYaw: number;
  speed: number;
  steer: number;
  isNitroActive: boolean;
  isBraking: boolean;
  boostTimer: number;
  lastServerAt: number;
}

function lerpAngle(a: number, b: number, t: number): number {
  let diff = b - a;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return a + diff * t;
}

function formatOrdinal(rank: number): string {
  if (rank === 1) return '1st';
  if (rank === 2) return '2nd';
  if (rank === 3) return '3rd';
  return `${rank}th`;
}

function formatMs(ms: number | null): string {
  if (ms === null || ms < 0) return '--:--.--';
  const totalSeconds = ms / 1000;
  const mins = Math.floor(totalSeconds / 60);
  const secs = Math.floor(totalSeconds % 60);
  const hundredths = Math.floor((ms % 1000) / 10);
  return `${mins}:${secs.toString().padStart(2, '0')}.${hundredths
    .toString()
    .padStart(2, '0')}`;
}

export const CarRaceGame: React.FC<CarRaceGameProps> = ({
  socket,
  playerName,
  avatarId,
  onExitToGames,
  onMatchFinish,
}) => {
  const [rooms, setRooms] = useState<RaceRoomSummary[]>([]);
  const [roomState, setRoomState] = useState<RaceRoomState | null>(null);
  const [selectedCar, setSelectedCar] = useState<string>('aurum');
  const [createTrack, setCreateTrack] = useState<TrackId>('obsidian_circuit');
  const [createLaps, setCreateLaps] = useState<number>(3);
  const [createPassword, setCreatePassword] = useState<string>('');
  const [joinCode, setJoinCode] = useState<string>('');
  const [joinPassword, setJoinPassword] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showTouchControls, setShowTouchControls] = useState<boolean>(() =>
    typeof window !== 'undefined' &&
    window.matchMedia?.('(pointer: coarse)').matches
  );

  const [hud, setHud] = useState({
    speedKmh: 0,
    lap: 1,
    totalLaps: 3,
    rank: 1,
    totalPlayers: 1,
    nitro: 100,
    boosting: false,
    wrongWay: false,
  });

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const minimapRef = useRef<HTMLCanvasElement | null>(null);

  const roomStateRef = useRef<RaceRoomState | null>(null);
  const finishAwardedRef = useRef<string | null>(null);
  const onMatchFinishRef = useRef(onMatchFinish);
  onMatchFinishRef.current = onMatchFinish;

  const keysRef = useRef({
    up: false,
    down: false,
    left: false,
    right: false,
    nitro: false,
  });
  const touchRef = useRef({
    up: false,
    down: false,
    left: false,
    right: false,
    nitro: false,
  });

  const myId = socket.id;

  useEffect(() => {
    const handleRoomsList = (list: RaceRoomSummary[]) => {
      setRooms(Array.isArray(list) ? list : []);
    };

    const handleRaceState = (state: RaceRoomState) => {
      if (state.closedReason) {
        setErrorMsg(state.closedReason);
        roomStateRef.current = null;
        setRoomState(null);
        return;
      }
      if (state.left || !state.roomId) {
        roomStateRef.current = null;
        setRoomState(null);
        return;
      }

      if (state.status === 'countdown' || state.status === 'lobby') {
        finishAwardedRef.current = null;
      }

      if (
        state.status === 'finished' &&
        state.roomId &&
        state.raceStartTime &&
        finishAwardedRef.current !== `${state.roomId}:${state.raceStartTime}`
      ) {
        finishAwardedRef.current = `${state.roomId}:${state.raceStartTime}`;
        const didWin = Boolean(state.winnerId && state.winnerId === socket.id);
        onMatchFinishRef.current(didWin);
      }

      roomStateRef.current = state;
      setRoomState(state);
    };

    socket.on('race_rooms_list', handleRoomsList);
    socket.on('race_state', handleRaceState);
    socket.emit('race_rooms_list');

    return () => {
      socket.off('race_rooms_list', handleRoomsList);
      socket.off('race_state', handleRaceState);
    };
  }, [socket]);

  useEffect(() => {
    return () => {
      if (roomStateRef.current?.roomId) {
        socket.emit('race_leave_room');
      }
    };
  }, [socket]);

  useEffect(() => {
    const setKey = (code: string, pressed: boolean, e: KeyboardEvent) => {
      const inRace =
        roomStateRef.current?.status === 'racing' ||
        roomStateRef.current?.status === 'countdown';

      if (
        inRace &&
        ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(code)
      ) {
        e.preventDefault();
      }

      if (code === 'KeyW' || code === 'ArrowUp') keysRef.current.up = pressed;
      if (code === 'KeyS' || code === 'ArrowDown') keysRef.current.down = pressed;
      if (code === 'KeyA' || code === 'ArrowLeft') keysRef.current.left = pressed;
      if (code === 'KeyD' || code === 'ArrowRight') keysRef.current.right = pressed;
      if (code === 'ShiftLeft' || code === 'ShiftRight' || code === 'Space') {
        keysRef.current.nitro = pressed;
      }
    };

    const onKeyDown = (e: KeyboardEvent) => setKey(e.code, true, e);
    const onKeyUp = (e: KeyboardEvent) => setKey(e.code, false, e);

    window.addEventListener('keydown', onKeyDown, { passive: false });
    window.addEventListener('keyup', onKeyUp);

    const inputInterval = setInterval(() => {
      const st = roomStateRef.current;
      if (!st || st.status !== 'racing') return;

      const k = keysRef.current;
      const t = touchRef.current;
      const throttle = k.up || t.up ? 1 : 0;
      const brake = k.down || t.down ? 1 : 0;
      const steerLeft = k.left || t.left ? 1 : 0;
      const steerRight = k.right || t.right ? 1 : 0;
      const steer = steerRight - steerLeft;
      const nitro = Boolean(k.nitro || t.nitro);

      socket.emit('race_input', { throttle, brake, steer, nitro });
    }, 1000 / 30);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      clearInterval(inputInterval);
    };
  }, [socket]);

  const activeRoomId = roomState?.roomId ?? null;
  const activeTrackId: TrackId = roomState?.trackId ?? 'obsidian_circuit';

  useEffect(() => {
    if (!activeRoomId || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x08090d);
    scene.fog = new THREE.FogExp2(0x08090d, 0.0042);

    const camera = new THREE.PerspectiveCamera(64, 16 / 9, 0.5, 650);
    camera.position.set(0, 14, -22);

    const hemi = new THREE.HemisphereLight(0x94a3b8, 0x08090d, 0.75);
    scene.add(hemi);

    const dirLight = new THREE.DirectionalLight(0xffe4b5, 1.35);
    dirLight.position.set(80, 120, 60);
    scene.add(dirLight);

    const rimLight = new THREE.DirectionalLight(0x00f0ff, 0.55);
    rimLight.position.set(-90, 70, -80);
    scene.add(rimLight);

    const builtTrack: BuiltTrack = buildTrackScene(activeTrackId);
    scene.add(builtTrack.group);

    const visualCars = new Map<string, VisualCarEntry>();

    const starCount = 450;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      starPositions[i * 3] = (Math.random() - 0.5) * 480;
      starPositions[i * 3 + 1] = 2 + Math.random() * 55;
      starPositions[i * 3 + 2] = (Math.random() - 0.5) * 480;
    }
    const starGeom = new THREE.BufferGeometry();
    starGeom.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    const starMat = new THREE.PointsMaterial({
      color: 0xffd166,
      size: 0.55,
      transparent: true,
      opacity: 0.45,
    });
    const stars = new THREE.Points(starGeom, starMat);
    scene.add(stars);

    const handleResize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const w = parent.clientWidth;
      const h = parent.clientHeight;
      if (w > 0 && h > 0) {
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      }
    };
    handleResize();
    const resizeObs = new ResizeObserver(handleResize);
    if (canvas.parentElement) resizeObs.observe(canvas.parentElement);

    let lastFrameTime = performance.now();
    let hudTimer = 0;
    let rafId = 0;
    const camPos = new THREE.Vector3(0, 12, -20);
    const camLook = new THREE.Vector3(0, 1.2, 0);

    const drawMinimap = (players: PlayerState[]) => {
      const mm = minimapRef.current;
      if (!mm) return;
      const ctx = mm.getContext('2d');
      if (!ctx) return;

      const w = mm.width;
      const h = mm.height;
      ctx.clearRect(0, 0, w, h);

      let minX = Infinity,
        maxX = -Infinity,
        minZ = Infinity,
        maxZ = -Infinity;
      for (const s of builtTrack.samples) {
        if (s.x < minX) minX = s.x;
        if (s.x > maxX) maxX = s.x;
        if (s.z < minZ) minZ = s.z;
        if (s.z > maxZ) maxZ = s.z;
      }

      const pad = 14;
      const scale = Math.min(
        (w - pad * 2) / (maxX - minX || 1),
        (h - pad * 2) / (maxZ - minZ || 1)
      );
      const cx = w / 2 - ((minX + maxX) / 2) * scale;
      const cy = h / 2 - ((minZ + maxZ) / 2) * scale;

      ctx.beginPath();
      builtTrack.samples.forEach((s, idx) => {
        const px = cx + s.x * scale;
        const py = cy + s.z * scale;
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.closePath();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
      ctx.lineWidth = 5;
      ctx.stroke();

      ctx.strokeStyle = 'rgba(245, 158, 11, 0.75)';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      const s0 = builtTrack.samples[0];
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(cx + s0.x * scale - 2.5, cy + s0.z * scale - 2.5, 5, 5);

      for (const p of players) {
        const preset = CAR_PRESETS.find((c) => c.id === p.carId) || CAR_PRESETS[0];
        const px = cx + p.x * scale;
        const py = cy + p.z * scale;
        const isMe = p.id === socket.id;

        ctx.beginPath();
        ctx.arc(px, py, isMe ? 5 : 3.6, 0, Math.PI * 2);
        ctx.fillStyle = isMe ? '#FFD166' : preset.primaryHex;
        ctx.fill();

        if (isMe) {
          ctx.lineWidth = 2;
          ctx.strokeStyle = '#FFFFFF';
          ctx.stroke();
        }
      }
    };

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, (now - lastFrameTime) / 1000);
      lastFrameTime = now;

      const st = roomStateRef.current;
      const players = st?.players || [];
      const activeIds = new Set(players.map((p) => p.id));

      for (const [pid, entry] of visualCars.entries()) {
        if (!activeIds.has(pid)) {
          scene.remove(entry.rig.group);
          entry.rig.dispose();
          visualCars.delete(pid);
        }
      }

      for (const p of players) {
        let entry = visualCars.get(p.id);
        if (!entry || entry.carId !== p.carId) {
          if (entry) {
            scene.remove(entry.rig.group);
            entry.rig.dispose();
          }
          const rig = buildCarRig(p.carId, p.id === socket.id);
          rig.group.position.set(p.x, 0, p.z);
          rig.group.rotation.y = p.yaw;
          scene.add(rig.group);
          entry = {
            rig,
            carId: p.carId,
            curX: p.x,
            curZ: p.z,
            curYaw: p.yaw,
            targetX: p.x,
            targetZ: p.z,
            targetYaw: p.yaw,
            speed: p.speed,
            steer: p.steer,
            isNitroActive: p.isNitroActive,
            isBraking: p.isBraking,
            boostTimer: p.boostTimer,
            lastServerAt: now,
          };
          visualCars.set(p.id, entry);
        } else {
          entry.targetX = p.x;
          entry.targetZ = p.z;
          entry.targetYaw = p.yaw;
          entry.speed = p.speed;
          entry.steer = p.steer;
          entry.isNitroActive = p.isNitroActive;
          entry.isBraking = p.isBraking;
          entry.boostTimer = p.boostTimer;
        }
      }

      const blend = Math.min(1, dt * 16);
      for (const [pid, entry] of visualCars.entries()) {
        const extrapX = entry.targetX + Math.sin(entry.targetYaw) * entry.speed * 0.018;
        const extrapZ = entry.targetZ + Math.cos(entry.targetYaw) * entry.speed * 0.018;

        entry.curX += (extrapX - entry.curX) * blend;
        entry.curZ += (extrapZ - entry.curZ) * blend;
        entry.curYaw = lerpAngle(entry.curYaw, entry.targetYaw, blend);

        entry.rig.group.position.set(entry.curX, 0, entry.curZ);
        entry.rig.group.rotation.y = entry.curYaw;
        entry.rig.group.rotation.z = entry.steer * 0.045 * Math.min(1, Math.abs(entry.speed) / 30);

        const spin = (entry.speed / 0.38) * dt;
        for (const w of entry.rig.wheelSpinMeshes) {
          w.rotation.x += spin;
        }
        for (const pivot of entry.rig.frontWheelPivots) {
          pivot.rotation.y = -entry.steer * 0.42;
        }

        entry.rig.brakeMaterial.emissiveIntensity = entry.isBraking ? 4.2 : 0.7;

        const flaming = entry.isNitroActive || entry.boostTimer > 0;
        const flicker = 0.75 + Math.random() * 0.65;
        for (const flame of entry.rig.nitroFlames) {
          flame.visible = flaming;
          if (flaming) {
            flame.scale.set(
              entry.boostTimer > 0 ? 1.35 : 1.0,
              entry.boostTimer > 0 ? 1.35 : 1.0,
              (entry.boostTimer > 0 ? 1.65 : 1.1) * flicker
            );
          }
        }
        entry.rig.underglowLight.intensity = flaming ? 6.5 : 3.2;

        if (pid === socket.id) {
          const isLobby = st?.status === 'lobby';
          if (isLobby) {
            const orbit = now * 0.00045;
            const desiredPos = new THREE.Vector3(
              entry.curX + Math.sin(orbit) * 11,
              4.2,
              entry.curZ + Math.cos(orbit) * 11
            );
            camPos.lerp(desiredPos, Math.min(1, dt * 4));
            camLook.lerp(new THREE.Vector3(entry.curX, 0.9, entry.curZ), Math.min(1, dt * 6));
            camera.fov += (60 - camera.fov) * Math.min(1, dt * 5);
            camera.updateProjectionMatrix();
          } else {
            const fwdX = Math.sin(entry.curYaw);
            const fwdZ = Math.cos(entry.curYaw);
            const speedNorm = Math.min(1, Math.abs(entry.speed) / 95);

            const followDist = 8.4 + speedNorm * 2.2;
            const followHeight = 3.55 + speedNorm * 0.65;

            let shakeX = 0;
            let shakeY = 0;
            if (flaming) {
              shakeX = (Math.random() - 0.5) * 0.16;
              shakeY = (Math.random() - 0.5) * 0.12;
            }

            const desiredPos = new THREE.Vector3(
              entry.curX - fwdX * followDist + shakeX,
              followHeight + shakeY,
              entry.curZ - fwdZ * followDist
            );
            const desiredLook = new THREE.Vector3(
              entry.curX + fwdX * 7.5,
              1.15,
              entry.curZ + fwdZ * 7.5
            );

            camPos.lerp(desiredPos, Math.min(1, dt * 10));
            camLook.lerp(desiredLook, Math.min(1, dt * 14));

            const targetFov = 62 + speedNorm * 16 + (flaming ? 5 : 0);
            camera.fov += (targetFov - camera.fov) * Math.min(1, dt * 6);
            camera.updateProjectionMatrix();
          }

          camera.position.copy(camPos);
          camera.lookAt(camLook);
        }
      }

      const pulse = 0.72 + Math.sin(now * 0.008) * 0.25;
      builtTrack.boostMeshes.forEach((m) => {
        (m.material as THREE.MeshBasicMaterial).opacity = pulse;
      });

      hudTimer += dt;
      if (hudTimer >= 0.05) {
        hudTimer = 0;
        drawMinimap(players);
        const me = players.find((p) => p.id === socket.id);
        if (me) {
          let wrongWay = false;
          if (st?.status === 'racing' && Math.abs(me.speed) > 8) {
            let bestDist = Infinity;
            let bestSample = builtTrack.samples[0];
            for (const s of builtTrack.samples) {
              const d = (me.x - s.x) ** 2 + (me.z - s.z) ** 2;
              if (d < bestDist) {
                bestDist = d;
                bestSample = s;
              }
            }
            const dot =
              Math.sin(me.yaw) * bestSample.tx +
              Math.cos(me.yaw) * bestSample.tz;
            wrongWay = dot < -0.45 && me.speed > 6;
          }

          setHud({
            speedKmh: Math.round(Math.abs(me.speed) * 3.6),
            lap: me.lap,
            totalLaps: st?.totalLaps || 3,
            rank: me.rank,
            totalPlayers: players.length,
            nitro: Math.round(me.nitro),
            boosting: me.isNitroActive || me.boostTimer > 0,
            wrongWay,
          });
        }
      }

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObs.disconnect();
      for (const entry of visualCars.values()) {
        entry.rig.dispose();
      }
      visualCars.clear();
      builtTrack.disposables.forEach((d) => d.dispose());
      starGeom.dispose();
      starMat.dispose();
      renderer.dispose();
    };
  }, [activeRoomId, activeTrackId, socket.id]);

  const handleCreateRoom = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      setErrorMsg(null);
      socket.emit(
        'race_create_room',
        {
          playerName,
          avatarId,
          carId: selectedCar,
          trackId: createTrack,
          laps: createLaps,
          password: createPassword.trim(),
        },
        (res: { ok: boolean; error?: string }) => {
          if (res && !res.ok) {
            setErrorMsg(res.error || 'Failed to create room.');
          }
        }
      );
    },
    [socket, playerName, avatarId, selectedCar, createTrack, createLaps, createPassword]
  );

  const handleJoinRoom = useCallback(
    (roomId: string, passwordAttempt = '') => {
      setErrorMsg(null);
      socket.emit(
        'race_join_room',
        {
          roomId: roomId.trim().toUpperCase(),
          playerName,
          avatarId,
          carId: selectedCar,
          password: passwordAttempt,
        },
        (res: { ok: boolean; error?: string }) => {
          if (res && !res.ok) {
            setErrorMsg(res.error || 'Could not join room.');
          }
        }
      );
    },
    [socket, playerName, avatarId, selectedCar]
  );

  const handleLeaveRoom = useCallback(() => {
    socket.emit('race_leave_room');
    roomStateRef.current = null;
    setRoomState(null);
  }, [socket]);

  const handleStartRace = useCallback(() => {
    setErrorMsg(null);
    socket.emit(
      'race_start',
      { roomId: roomState?.roomId },
      (res: { ok: boolean; error?: string }) => {
        if (res && !res.ok) {
          setErrorMsg(res.error || 'Cannot start race.');
        }
      }
    );
  }, [socket, roomState?.roomId]);

  const handleChangeCarInLobby = useCallback(
    (carId: string) => {
      setSelectedCar(carId);
      if (roomState?.roomId) {
        socket.emit('race_input', { carId });
      }
    },
    [socket, roomState?.roomId]
  );

  const bindTouch = (field: keyof typeof touchRef.current) => ({
    onPointerDown: (e: React.PointerEvent) => {
      e.preventDefault();
      touchRef.current[field] = true;
    },
    onPointerUp: (e: React.PointerEvent) => {
      e.preventDefault();
      touchRef.current[field] = false;
    },
    onPointerCancel: () => {
      touchRef.current[field] = false;
    },
    onPointerLeave: () => {
      touchRef.current[field] = false;
    },
  });

  if (!roomState?.roomId) {
    return (
      <div className="min-h-[calc(100vh-5rem)] text-slate-100 p-2 sm:p-4 md:p-6 flex flex-col items-center">
        <div className="w-full max-w-6xl space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border border-amber-500/20 bg-[#0E111A]/90 rounded-2xl p-5 shadow-[0_0_40px_rgba(245,158,11,0.08)]">
            <div className="flex items-center gap-4">
              <AvatarBadge avatarId={avatarId} size="lg" />
              <div>
                <div className="flex items-center gap-3">
                  <span className="px-2.5 py-0.5 text-xs font-black uppercase tracking-widest rounded bg-amber-500/20 text-amber-400 border border-amber-500/40">
                    3D Multiplayer
                  </span>
                  <span className="text-xs text-cyan-400 font-semibold">
                    +40 Trophies on 1st Place
                  </span>
                </div>
                <h1 className="text-2xl sm:text-3xl md:text-4xl font-black tracking-tight mt-1 bg-gradient-to-r from-amber-300 via-amber-500 to-cyan-400 bg-clip-text text-transparent">
                  KSRACE // NEON CIRCUIT
                </h1>
                <p className="text-sm text-slate-400">
                  Racing as <span className="text-amber-300 font-semibold">{playerName}</span> • 1–4 Players per Room
                </p>
              </div>
            </div>
            <button
              onClick={onExitToGames}
              className="px-4 py-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 border border-slate-700 text-sm font-semibold transition cursor-pointer"
            >
              ← Exit to Games
            </button>
          </div>

          {errorMsg && (
            <div className="rounded-xl bg-red-500/15 border border-red-500/40 px-4 py-3 text-sm text-red-300 flex items-center justify-between">
              <span>{errorMsg}</span>
              <button
                onClick={() => setErrorMsg(null)}
                className="text-red-200 hover:text-white font-bold ml-4 cursor-pointer"
              >
                ✕
              </button>
            </div>
          )}

          <div className="border border-slate-800 bg-[#0D1018]/95 rounded-2xl p-5">
            <h2 className="text-sm font-bold uppercase tracking-wider text-amber-400 mb-3">
              1. Select Your Machine
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {CAR_PRESETS.map((car) => {
                const active = selectedCar === car.id;
                return (
                  <button
                    key={car.id}
                    type="button"
                    onClick={() => setSelectedCar(car.id)}
                    className={`text-left rounded-xl p-4 border transition cursor-pointer ${
                      active
                        ? 'border-amber-400 bg-amber-500/10 shadow-[0_0_20px_rgba(245,158,11,0.18)]'
                        : 'border-slate-800 bg-[#121622] hover:border-slate-600'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span
                        className="w-4 h-4 rounded-full border border-white/30"
                        style={{
                          backgroundColor: car.primaryHex,
                          boxShadow: `0 0 12px ${car.glowHex}`,
                        }}
                      />
                      {active && (
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-amber-500 text-black">
                          Selected
                        </span>
                      )}
                    </div>
                    <div className="font-bold text-white">{car.name}</div>
                    <div className="text-xs text-slate-400 mt-0.5">{car.tagline}</div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <form
              onSubmit={handleCreateRoom}
              className="border border-slate-800 bg-[#0D1018]/95 rounded-2xl p-6 space-y-4"
            >
              <h2 className="text-lg font-extrabold text-white flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-amber-400" />
                Create Race Room
              </h2>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                  Circuit
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {(Object.keys(TRACK_META) as TrackId[]).map((tid) => {
                    const meta = TRACK_META[tid];
                    const active = createTrack === tid;
                    return (
                      <button
                        key={tid}
                        type="button"
                        onClick={() => setCreateTrack(tid)}
                        className={`text-left p-3 rounded-xl border transition cursor-pointer ${
                          active
                            ? 'border-cyan-400 bg-cyan-500/10'
                            : 'border-slate-800 bg-[#121622] hover:border-slate-700'
                        }`}
                      >
                        <div className="font-bold text-sm text-white">{meta.name}</div>
                        <div className="text-[11px] text-slate-400 mt-0.5">
                          {meta.subtitle}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                    Laps
                  </label>
                  <select
                    value={createLaps}
                    onChange={(e) => setCreateLaps(Number(e.target.value))}
                    className="w-full rounded-xl bg-[#121622] border border-slate-700 px-3 py-2.5 text-sm text-white focus:outline-none focus:border-amber-400"
                  >
                    <option value={1}>1 Lap (Sprint)</option>
                    <option value={2}>2 Laps</option>
                    <option value={3}>3 Laps (Standard)</option>
                    <option value={5}>5 Laps (Endurance)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                    Room Password (Optional)
                  </label>
                  <input
                    type="password"
                    maxLength={24}
                    placeholder="Public room"
                    value={createPassword}
                    onChange={(e) => setCreatePassword(e.target.value)}
                    className="w-full rounded-xl bg-[#121622] border border-slate-700 px-3 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl font-black uppercase tracking-wider text-sm bg-gradient-to-r from-amber-500 to-amber-400 text-black hover:brightness-110 transition shadow-[0_0_24px_rgba(245,158,11,0.35)] cursor-pointer"
              >
                Create & Enter Paddock
              </button>
            </form>

            <div className="border border-slate-800 bg-[#0D1018]/95 rounded-2xl p-6 space-y-5 flex flex-col">
              <div>
                <h2 className="text-lg font-extrabold text-white flex items-center gap-2 mb-3">
                  <span className="w-2 h-2 rounded-full bg-cyan-400" />
                  Join by Room Code
                </h2>
                <div className="flex flex-wrap sm:flex-nowrap gap-2">
                  <input
                    type="text"
                    maxLength={6}
                    placeholder="CODE (e.g. A7K9P2)"
                    value={joinCode}
                    onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                    className="flex-1 min-w-[140px] rounded-xl bg-[#121622] border border-slate-700 px-3 py-2.5 text-sm uppercase tracking-widest font-mono text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
                  />
                  <input
                    type="password"
                    placeholder="Password (if locked)"
                    value={joinPassword}
                    onChange={(e) => setJoinPassword(e.target.value)}
                    className="w-40 rounded-xl bg-[#121622] border border-slate-700 px-3 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
                  />
                  <button
                    type="button"
                    disabled={joinCode.trim().length < 4}
                    onClick={() => handleJoinRoom(joinCode, joinPassword)}
                    className="px-5 py-2.5 rounded-xl font-bold text-sm bg-cyan-500 hover:bg-cyan-400 disabled:opacity-40 text-black transition cursor-pointer"
                  >
                    Join
                  </button>
                </div>
              </div>

              <div className="flex-1 flex flex-col">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Active Rooms ({rooms.length}/5)
                  </span>
                  <button
                    type="button"
                    onClick={() => socket.emit('race_rooms_list')}
                    className="text-xs text-cyan-400 hover:text-cyan-300 font-semibold cursor-pointer"
                  >
                    Refresh
                  </button>
                </div>

                {rooms.length === 0 ? (
                  <div className="flex-1 min-h-[140px] rounded-xl border border-dashed border-slate-800 flex items-center justify-center text-sm text-slate-500">
                    No active race rooms. Create one to start!
                  </div>
                ) : (
                  <div className="space-y-2.5 max-h-[230px] overflow-y-auto pr-1">
                    {rooms.map((r) => (
                      <div
                        key={r.roomId}
                        className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#121622] border border-slate-800"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-bold text-amber-400 text-sm">
                              {r.roomId}
                            </span>
                            {r.hasPassword && (
                              <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-amber-300 border border-slate-700">
                                LOCKED
                              </span>
                            )}
                            <span
                              className={`text-[10px] px-1.5 py-0.5 rounded uppercase font-bold ${
                                r.status === 'lobby'
                                  ? 'bg-emerald-500/20 text-emerald-300'
                                  : 'bg-amber-500/20 text-amber-300'
                              }`}
                            >
                              {r.status}
                            </span>
                          </div>
                          <div className="text-xs text-slate-400 truncate mt-0.5">
                            {r.trackName} • {r.totalLaps} Laps • Host: {r.hostName}
                          </div>
                        </div>

                        <div className="flex items-center gap-3 shrink-0">
                          <span className="text-xs font-bold text-slate-300">
                            {r.playerCount}/{r.maxPlayers}
                          </span>
                          <button
                            type="button"
                            disabled={
                              r.status !== 'lobby' || r.playerCount >= r.maxPlayers
                            }
                            onClick={() => {
                              if (r.hasPassword) {
                                const pw = window.prompt(
                                  `Enter password for room ${r.roomId}:`
                                );
                                if (pw !== null) handleJoinRoom(r.roomId, pw);
                              } else {
                                handleJoinRoom(r.roomId, '');
                              }
                            }}
                            className="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-black transition cursor-pointer"
                          >
                            Join
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const players = roomState.players || [];
  const isHost = roomState.hostId === myId;
  const status = roomState.status || 'lobby';
  const sortedStandings = [...players].sort((a, b) => a.rank - b.rank);
  const winnerPlayer = players.find((p) => p.id === roomState.winnerId);
  const didIWin = Boolean(roomState.winnerId && roomState.winnerId === myId);

  return (
    <div className="relative w-full h-[calc(100vh-5.5rem)] min-h-[540px] rounded-2xl border border-amber-500/25 bg-[#08090D] overflow-hidden select-none">
      <canvas ref={canvasRef} className="w-full h-full block" />

      <div className="absolute top-3 left-3 right-3 flex items-start justify-between pointer-events-none z-20">
        <div className="flex flex-wrap items-center gap-2.5 pointer-events-auto">
          <div className="bg-[#08090D]/80 backdrop-blur-md border border-amber-500/35 rounded-xl px-3.5 py-2 flex items-center gap-4 shadow-lg">
            <div>
              <div className="text-[10px] uppercase tracking-widest text-slate-400 font-bold">
                Position
              </div>
              <div className="text-xl font-black text-amber-400 leading-tight">
                {formatOrdinal(hud.rank)}
                <span className="text-xs text-slate-400 font-semibold">
                  {' '}
                  / {hud.totalPlayers}
                </span>
              </div>
            </div>
            <div className="h-7 w-px bg-slate-700" />
            <div>
              <div className="text-[10px] uppercase tracking-widest text-slate-400 font-bold">
                Lap
              </div>
              <div className="text-xl font-black text-cyan-400 leading-tight">
                {hud.lap}
                <span className="text-xs text-slate-400 font-semibold">
                  {' '}
                  / {hud.totalLaps}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-[#08090D]/80 backdrop-blur-md border border-slate-700/80 rounded-xl px-3 py-2 text-xs">
            <div className="text-[10px] uppercase text-slate-400 font-bold">
              Room
            </div>
            <div className="font-mono font-bold text-white tracking-wider">
              {roomState.roomId}
            </div>
          </div>
        </div>

        <div className="flex flex-col items-end gap-2 pointer-events-auto">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowTouchControls((v) => !v)}
              className="px-3 py-1.5 rounded-lg bg-[#08090D]/85 border border-slate-700 text-xs font-semibold text-slate-300 hover:text-white cursor-pointer"
            >
              {showTouchControls ? 'Hide Touch Pad' : 'Touch Pad'}
            </button>
            <button
              type="button"
              onClick={handleLeaveRoom}
              className="px-3 py-1.5 rounded-lg bg-red-500/20 hover:bg-red-500/35 border border-red-500/40 text-xs font-bold text-red-200 transition cursor-pointer"
            >
              Leave Room
            </button>
          </div>

          <div className="bg-[#08090D]/80 backdrop-blur-md border border-amber-500/30 rounded-xl p-1.5 shadow-lg">
            <canvas ref={minimapRef} width={144} height={108} className="block" />
          </div>
        </div>
      </div>

      {status === 'racing' && hud.wrongWay && (
        <div className="absolute top-24 left-1/2 -translate-x-1/2 z-20 pointer-events-none">
          <div className="px-5 py-2 rounded-xl bg-red-600/90 border border-red-300 text-white font-black tracking-widest uppercase text-sm animate-pulse shadow-lg">
            ⚠ WRONG WAY
          </div>
        </div>
      )}

      {status === 'countdown' && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-30">
          <div className="text-center">
            <div className="text-xs font-bold uppercase tracking-[0.35em] text-cyan-300 mb-2">
              Engines Ready
            </div>
            <div className="text-7xl md:text-9xl font-black text-amber-400 drop-shadow-[0_0_35px_rgba(245,158,11,0.8)] animate-bounce">
              {roomState.countdown && roomState.countdown > 0
                ? roomState.countdown
                : 'GO!'}
            </div>
          </div>
        </div>
      )}

      {(status === 'countdown' || status === 'racing') && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 pointer-events-none flex flex-col items-center gap-2">
          <div className="bg-[#08090D]/85 backdrop-blur-md border border-amber-500/30 rounded-2xl px-5 py-2.5 flex items-center gap-5 shadow-[0_0_30px_rgba(0,0,0,0.65)]">
            <div className="text-center min-w-[82px]">
              <div className="text-3xl font-black font-mono text-white leading-none">
                {hud.speedKmh}
              </div>
              <div className="text-[10px] font-bold uppercase tracking-widest text-amber-400 mt-0.5">
                KM/H
              </div>
            </div>

            <div className="w-36 sm:w-48">
              <div className="flex justify-between text-[10px] font-bold uppercase tracking-wider mb-1">
                <span className={hud.boosting ? 'text-cyan-300' : 'text-slate-400'}>
                  {hud.boosting ? 'NITRO ACTIVE' : 'NITRO (SHIFT / SPACE)'}
                </span>
                <span className="text-cyan-300 font-mono">{hud.nitro}%</span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-slate-800 overflow-hidden border border-slate-700">
                <div
                  className={`h-full transition-all duration-75 ${
                    hud.boosting
                      ? 'bg-gradient-to-r from-cyan-400 via-white to-amber-400'
                      : 'bg-gradient-to-r from-amber-500 to-cyan-400'
                  }`}
                  style={{ width: `${hud.nitro}%` }}
                />
              </div>
            </div>
          </div>

          <div className="hidden md:block text-[11px] text-slate-400 bg-[#08090D]/70 px-3 py-1 rounded-full border border-slate-800">
            WASD / Arrows to Drive • Shift or Space for Nitro
          </div>
        </div>
      )}

      {showTouchControls && (status === 'countdown' || status === 'racing') && (
        <>
          <div className="absolute bottom-5 left-4 z-30 flex items-center gap-3">
            <button
              type="button"
              {...bindTouch('left')}
              className="w-16 h-16 rounded-2xl bg-[#0D111A]/85 active:bg-amber-500/40 border border-amber-500/40 text-2xl font-black text-white shadow-lg touch-none"
            >
              ◀
            </button>
            <button
              type="button"
              {...bindTouch('right')}
              className="w-16 h-16 rounded-2xl bg-[#0D111A]/85 active:bg-amber-500/40 border border-amber-500/40 text-2xl font-black text-white shadow-lg touch-none"
            >
              ▶
            </button>
          </div>

          <div className="absolute bottom-5 right-4 z-30 flex items-center gap-2.5">
            <button
              type="button"
              {...bindTouch('nitro')}
              className="w-16 h-16 rounded-2xl bg-cyan-500/25 active:bg-cyan-400/50 border border-cyan-400 text-xs font-black uppercase text-cyan-200 shadow-lg touch-none"
            >
              Nitro
            </button>
            <button
              type="button"
              {...bindTouch('down')}
              className="w-14 h-16 rounded-2xl bg-red-500/25 active:bg-red-500/50 border border-red-400/70 text-xs font-black uppercase text-red-200 shadow-lg touch-none"
            >
              Brk
            </button>
            <button
              type="button"
              {...bindTouch('up')}
              className="w-16 h-20 rounded-2xl bg-amber-500/30 active:bg-amber-500/60 border border-amber-400 text-xs font-black uppercase text-amber-200 shadow-lg touch-none"
            >
              Gas
            </button>
          </div>
        </>
      )}

      {status === 'lobby' && (
        <div className="absolute inset-0 z-30 bg-[#08090D]/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-2xl bg-[#0D1018]/95 border border-amber-500/35 rounded-2xl p-6 shadow-[0_0_50px_rgba(0,0,0,0.85)] space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs font-bold uppercase tracking-widest text-cyan-400">
                  {TRACK_META[activeTrackId]?.name} • {roomState.totalLaps} Laps
                </div>
                <h2 className="text-2xl font-black text-white">
                  Paddock Room{' '}
                  <span className="font-mono text-amber-400">
                    {roomState.roomId}
                  </span>
                </h2>
              </div>
              <div className="text-xs text-slate-400">
                Solo or up to 4 players — share room code with friends
              </div>
            </div>

            {errorMsg && (
              <div className="rounded-xl bg-red-500/15 border border-red-500/40 px-3 py-2 text-xs text-red-300">
                {errorMsg}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {players.map((p) => {
                const car =
                  CAR_PRESETS.find((c) => c.id === p.carId) || CAR_PRESETS[0];
                return (
                  <div
                    key={p.id}
                    className={`flex items-center justify-between p-3 rounded-xl border ${
                      p.id === myId
                        ? 'border-amber-400/60 bg-amber-500/10'
                        : 'border-slate-800 bg-[#121622]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <AvatarBadge avatarId={p.avatarId} size="sm" />
                      <div className="truncate">
                        <div className="text-sm font-bold text-white truncate">
                          {p.playerName}{' '}
                          {p.id === myId && (
                            <span className="text-[10px] text-amber-300">(You)</span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
                          <span
                            className="w-2 h-2 rounded-full inline-block"
                            style={{ backgroundColor: car.primaryHex }}
                          />
                          {car.name}
                        </div>
                      </div>
                    </div>
                    {p.id === roomState.hostId && (
                      <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40">
                        Host
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                Swap Car
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {CAR_PRESETS.map((c) => {
                  const active = selectedCar === c.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => handleChangeCarInLobby(c.id)}
                      className={`p-2.5 rounded-xl border text-left transition cursor-pointer ${
                        active
                          ? 'border-amber-400 bg-amber-500/15'
                          : 'border-slate-800 bg-[#121622] hover:border-slate-600'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: c.primaryHex }}
                        />
                        <span className="text-xs font-bold text-white">
                          {c.name}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={handleLeaveRoom}
                className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 cursor-pointer"
              >
                Leave Room
              </button>

              {isHost ? (
                <button
                  type="button"
                  disabled={players.length < 1}
                  onClick={handleStartRace}
                  className="px-6 py-3 rounded-xl font-black uppercase tracking-wider text-sm bg-gradient-to-r from-amber-500 to-amber-400 text-black hover:brightness-110 disabled:opacity-40 transition shadow-[0_0_25px_rgba(245,158,11,0.4)] cursor-pointer"
                >
                  Start Race
                </button>
              ) : (
                <div className="text-xs font-semibold text-cyan-300 animate-pulse">
                  Waiting for host to start the race...
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {status === 'finished' && (
        <div className="absolute inset-0 z-30 bg-[#08090D]/75 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-xl bg-[#0D1018]/95 border border-amber-500/40 rounded-2xl p-6 shadow-[0_0_60px_rgba(245,158,11,0.2)] space-y-5 text-center">
            <div>
              <div className="text-xs font-black uppercase tracking-[0.25em] text-cyan-400">
                Checkered Flag
              </div>
              <h2 className="text-3xl font-black text-white mt-1">
                {winnerPlayer ? `${winnerPlayer.playerName} Wins!` : 'Race Complete'}
              </h2>
              {didIWin && (
                <div className="inline-flex items-center gap-2 mt-2 px-4 py-1.5 rounded-full bg-amber-500/20 border border-amber-400 text-amber-300 text-xs font-black uppercase tracking-wider">
                  🏆 Victory! +40 Trophies Earned
                </div>
              )}
            </div>

            <div className="space-y-2 text-left">
              {sortedStandings.map((p) => {
                const car =
                  CAR_PRESETS.find((c) => c.id === p.carId) || CAR_PRESETS[0];
                return (
                  <div
                    key={p.id}
                    className={`flex items-center justify-between px-4 py-3 rounded-xl border ${
                      p.rank === 1
                        ? 'border-amber-400 bg-amber-500/15'
                        : 'border-slate-800 bg-[#121622]'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-black ${
                          p.rank === 1
                            ? 'bg-amber-400 text-black'
                            : p.rank === 2
                            ? 'bg-slate-300 text-black'
                            : p.rank === 3
                            ? 'bg-amber-700 text-white'
                            : 'bg-slate-800 text-slate-300'
                        }`}
                      >
                        {p.rank}
                      </span>
                      <AvatarBadge avatarId={p.avatarId} size="sm" />
                      <div>
                        <div className="text-sm font-bold text-white">
                          {p.playerName}{' '}
                          {p.id === myId && (
                            <span className="text-xs text-amber-300">(You)</span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-400">{car.name}</div>
                      </div>
                    </div>
                    <div className="font-mono text-xs font-bold text-cyan-300">
                      {formatMs(p.finishTime)}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              {isHost && (
                <button
                  type="button"
                  onClick={() => socket.emit('race_input', { returnToLobby: true })}
                  className="px-5 py-2.5 rounded-xl font-black text-xs uppercase tracking-wider bg-amber-500 hover:bg-amber-400 text-black transition cursor-pointer"
                >
                  Back to Paddock (Rematch)
                </button>
              )}
              <button
                type="button"
                onClick={handleLeaveRoom}
                className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 cursor-pointer"
              >
                Room Browser
              </button>
              <button
                type="button"
                onClick={() => {
                  handleLeaveRoom();
                  onExitToGames();
                }}
                className="px-4 py-2.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-500/40 text-xs font-bold text-cyan-200 cursor-pointer"
              >
                Exit to Games
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CarRaceGame;
