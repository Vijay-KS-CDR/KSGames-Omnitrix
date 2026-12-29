// src/race/trackBuilder.ts
import * as THREE from 'three';

export type TrackId = 'obsidian_circuit' | 'gold_apex';

export interface TrackSample {
  x: number;
  z: number;
  tx: number;
  tz: number;
  nx: number;
  nz: number;
  t: number;
}

export interface BoostPadSpot {
  x: number;
  z: number;
  yaw: number;
  t: number;
}

export interface BuiltTrack {
  id: TrackId;
  name: string;
  group: THREE.Group;
  samples: TrackSample[];
  boostPads: BoostPadSpot[];
  boostMeshes: THREE.Mesh[];
  disposables: Array<{ dispose: () => void }>;
}

export const TRACK_HALF_WIDTH = 14;
const SAMPLES_PER_TRACK = 240;

export const TRACK_META: Record<
  TrackId,
  {
    id: TrackId;
    name: string;
    subtitle: string;
    controlPoints: Array<[number, number]>;
    boostPads: Array<{ t: number; offset: number }>;
  }
> = {
  obsidian_circuit: {
    id: 'obsidian_circuit',
    name: 'Obsidian Neon Circuit',
    subtitle: 'Technical S-curves & sweeping hairpins',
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
    subtitle: 'High-speed straights & twin apex chicanes',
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

function catmullRom(p0: number, p1: number, p2: number, p3: number, t: number): number {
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

export function sampleTrackSpline(trackId: TrackId): TrackSample[] {
  const def = TRACK_META[trackId] || TRACK_META.obsidian_circuit;
  const pts = def.controlPoints;
  const n = pts.length;
  const raw: Array<{ x: number; z: number }> = [];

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

  const samples: TrackSample[] = [];
  for (let i = 0; i < SAMPLES_PER_TRACK; i++) {
    const prev = raw[(i - 1 + SAMPLES_PER_TRACK) % SAMPLES_PER_TRACK];
    const curr = raw[i];
    const next = raw[(i + 1) % SAMPLES_PER_TRACK];

    const dx = next.x - prev.x;
    const dz = next.z - prev.z;
    const len = Math.hypot(dx, dz) || 1;
    const tx = dx / len;
    const tz = dz / len;

    samples.push({
      x: curr.x,
      z: curr.z,
      tx,
      tz,
      nx: -tz,
      nz: tx,
      t: i / SAMPLES_PER_TRACK,
    });
  }

  return samples;
}

function createAsphaltTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#11131B';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 6000; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const v = 14 + Math.floor(Math.random() * 18);
    ctx.fillStyle = `rgb(${v},${v + 2},${v + 8})`;
    ctx.fillRect(x, y, 2, 2);
  }

  ctx.fillStyle = 'rgba(245, 158, 11, 0.35)';
  ctx.fillRect(26, 0, 6, 512);
  ctx.fillStyle = 'rgba(0, 240, 255, 0.35)';
  ctx.fillRect(480, 0, 6, 512);

  ctx.fillStyle = 'rgba(255, 209, 102, 0.5)';
  for (let y = 0; y < 512; y += 64) {
    ctx.fillRect(253, y + 10, 6, 34);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 75);
  return tex;
}

function createCheckeredTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const size = 32;
  for (let y = 0; y < 128; y += size) {
    for (let x = 0; x < 512; x += size) {
      const white = ((x / size) + (y / size)) % 2 === 0;
      ctx.fillStyle = white ? '#F8FAFC' : '#090B10';
      ctx.fillRect(x, y, size, size);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

function createBillboardTexture(label: string, accent: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 160;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#090B12';
  ctx.fillRect(0, 0, 512, 160);

  ctx.strokeStyle = accent;
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, 496, 144);

  ctx.fillStyle = accent;
  ctx.font = '900 66px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 256, 82);

  return new THREE.CanvasTexture(canvas);
}

function createBoostPadTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#06131E';
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = '#00F0FF';
  ctx.lineWidth = 10;
  ctx.strokeRect(8, 8, 240, 240);

  for (let i = 0; i < 3; i++) {
    const y = 195 - i * 62;
    ctx.strokeStyle = i === 2 ? '#FFD166' : '#00F0FF';
    ctx.lineWidth = 18;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(46, y);
    ctx.lineTo(128, y - 42);
    ctx.lineTo(210, y);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function buildRibbonGeometry(
  samples: TrackSample[],
  innerOffset: number,
  outerOffset: number,
  yOffset: number
): THREE.BufferGeometry {
  const n = samples.length;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= n; i++) {
    const s = samples[i % n];
    const v = i / n;

    positions.push(
      s.x + s.nx * innerOffset,
      yOffset,
      s.z + s.nz * innerOffset
    );
    uvs.push(0, v);

    positions.push(
      s.x + s.nx * outerOffset,
      yOffset,
      s.z + s.nz * outerOffset
    );
    uvs.push(1, v);

    if (i < n) {
      const a = i * 2;
      const b = i * 2 + 1;
      const c = (i + 1) * 2;
      const d = (i + 1) * 2 + 1;
      indices.push(a, c, b, b, c, d);
    }
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}

function buildGuardRailGeometry(
  samples: TrackSample[],
  offset: number,
  height: number,
  thickness: number
): THREE.BufferGeometry {
  const n = samples.length;
  const positions: number[] = [];
  const indices: number[] = [];
  const halfT = thickness / 2;

  for (let i = 0; i <= n; i++) {
    const s = samples[i % n];
    const cx = s.x + s.nx * offset;
    const cz = s.z + s.nz * offset;

    positions.push(cx - s.nx * halfT, 0, cz - s.nz * halfT);
    positions.push(cx - s.nx * halfT, height, cz - s.nz * halfT);
    positions.push(cx + s.nx * halfT, height, cz + s.nz * halfT);
    positions.push(cx + s.nx * halfT, 0, cz + s.nz * halfT);

    if (i < n) {
      const base = i * 4;
      const next = (i + 1) * 4;
      indices.push(base, base + 1, next, base + 1, next + 1, next);
      indices.push(base + 1, base + 2, next + 1, base + 2, next + 2, next + 1);
      indices.push(base + 2, base + 3, next + 2, base + 3, next + 3, next + 2);
    }
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}

export function buildTrackScene(trackId: TrackId): BuiltTrack {
  const def = TRACK_META[trackId] || TRACK_META.obsidian_circuit;
  const samples = sampleTrackSpline(def.id);
  const group = new THREE.Group();
  const disposables: Array<{ dispose: () => void }> = [];

  const groundGeom = new THREE.PlaneGeometry(1400, 1400);
  const groundMat = new THREE.MeshStandardMaterial({
    color: 0x06070b,
    roughness: 0.95,
    metalness: 0.1,
  });
  const groundMesh = new THREE.Mesh(groundGeom, groundMat);
  groundMesh.rotation.x = -Math.PI / 2;
  groundMesh.position.y = -0.05;
  group.add(groundMesh);
  disposables.push(groundGeom, groundMat);

  const gridHelper = new THREE.GridHelper(900, 60, 0x2a2110, 0x101420);
  gridHelper.position.y = -0.02;
  group.add(gridHelper);
  disposables.push(gridHelper);

  const asphaltTex = createAsphaltTexture();
  const roadGeom = buildRibbonGeometry(samples, -TRACK_HALF_WIDTH, TRACK_HALF_WIDTH, 0.02);
  const roadMat = new THREE.MeshStandardMaterial({
    map: asphaltTex,
    roughness: 0.72,
    metalness: 0.18,
  });
  const roadMesh = new THREE.Mesh(roadGeom, roadMat);
  roadMesh.receiveShadow = true;
  group.add(roadMesh);
  disposables.push(asphaltTex, roadGeom, roadMat);

  const goldTrimMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xd97706,
    emissiveIntensity: 1.5,
    roughness: 0.25,
    metalness: 0.6,
  });
  const cyanTrimMat = new THREE.MeshStandardMaterial({
    color: 0x00f0ff,
    emissive: 0x00b4d8,
    emissiveIntensity: 1.4,
    roughness: 0.25,
    metalness: 0.6,
  });
  const railBaseMat = new THREE.MeshStandardMaterial({
    color: 0x121520,
    roughness: 0.45,
    metalness: 0.7,
  });
  disposables.push(goldTrimMat, cyanTrimMat, railBaseMat);

  const leftCurbGeom = buildRibbonGeometry(
    samples,
    -TRACK_HALF_WIDTH - 0.9,
    -TRACK_HALF_WIDTH,
    0.05
  );
  const rightCurbGeom = buildRibbonGeometry(
    samples,
    TRACK_HALF_WIDTH,
    TRACK_HALF_WIDTH + 0.9,
    0.05
  );
  group.add(new THREE.Mesh(leftCurbGeom, goldTrimMat));
  group.add(new THREE.Mesh(rightCurbGeom, cyanTrimMat));
  disposables.push(leftCurbGeom, rightCurbGeom);

  const leftRailGeom = buildGuardRailGeometry(samples, -TRACK_HALF_WIDTH - 1.15, 1.35, 0.55);
  const rightRailGeom = buildGuardRailGeometry(samples, TRACK_HALF_WIDTH + 1.15, 1.35, 0.55);
  group.add(new THREE.Mesh(leftRailGeom, railBaseMat));
  group.add(new THREE.Mesh(rightRailGeom, railBaseMat));
  disposables.push(leftRailGeom, rightRailGeom);

  const leftNeonStripGeom = buildRibbonGeometry(
    samples,
    -TRACK_HALF_WIDTH - 1.32,
    -TRACK_HALF_WIDTH - 0.98,
    1.37
  );
  const rightNeonStripGeom = buildRibbonGeometry(
    samples,
    TRACK_HALF_WIDTH + 0.98,
    TRACK_HALF_WIDTH + 1.32,
    1.37
  );
  group.add(new THREE.Mesh(leftNeonStripGeom, goldTrimMat));
  group.add(new THREE.Mesh(rightNeonStripGeom, cyanTrimMat));
  disposables.push(leftNeonStripGeom, rightNeonStripGeom);

  const s0 = samples[0];
  const startYaw = Math.atan2(s0.tx, s0.tz);

  const checkerTex = createCheckeredTexture();
  const checkerGeom = new THREE.PlaneGeometry(TRACK_HALF_WIDTH * 2, 5.2);
  const checkerMat = new THREE.MeshStandardMaterial({
    map: checkerTex,
    roughness: 0.5,
  });
  const checkerMesh = new THREE.Mesh(checkerGeom, checkerMat);
  checkerMesh.rotation.x = -Math.PI / 2;
  checkerMesh.rotation.z = -startYaw;
  checkerMesh.position.set(s0.x, 0.06, s0.z);
  group.add(checkerMesh);
  disposables.push(checkerTex, checkerGeom, checkerMat);

  const archGroup = new THREE.Group();
  archGroup.position.set(s0.x, 0, s0.z);
  archGroup.rotation.y = startYaw;

  const pillarGeom = new THREE.BoxGeometry(1.6, 12.5, 2.2);
  const archSpan = TRACK_HALF_WIDTH * 2 + 3.2;
  const beamGeom = new THREE.BoxGeometry(archSpan + 1.6, 2.3, 2.6);

  const leftPillar = new THREE.Mesh(pillarGeom, railBaseMat);
  leftPillar.position.set(-archSpan / 2, 6.25, 0);
  const rightPillar = new THREE.Mesh(pillarGeom, railBaseMat);
  rightPillar.position.set(archSpan / 2, 6.25, 0);
  const topBeam = new THREE.Mesh(beamGeom, railBaseMat);
  topBeam.position.set(0, 12.4, 0);

  const signTex = createBillboardTexture('KSRACE  //  FINISH', '#FFD166');
  const signGeom = new THREE.PlaneGeometry(archSpan - 3, 2.1);
  const signMat = new THREE.MeshBasicMaterial({ map: signTex });
  const signFront = new THREE.Mesh(signGeom, signMat);
  signFront.position.set(0, 12.4, 1.35);
  const signBack = new THREE.Mesh(signGeom, signMat);
  signBack.position.set(0, 12.4, -1.35);
  signBack.rotation.y = Math.PI;

  const archLight = new THREE.PointLight(0xffd166, 28, 65, 1.5);
  archLight.position.set(0, 11, 0);

  archGroup.add(leftPillar, rightPillar, topBeam, signFront, signBack, archLight);
  group.add(archGroup);
  disposables.push(pillarGeom, beamGeom, signTex, signGeom, signMat);

  const boostPadTex = createBoostPadTexture();
  const boostPadGeom = new THREE.PlaneGeometry(4.6, 7.2);
  const boostPadMat = new THREE.MeshBasicMaterial({
    map: boostPadTex,
    transparent: true,
    opacity: 0.95,
  });
  disposables.push(boostPadTex, boostPadGeom, boostPadMat);

  const boostPads: BoostPadSpot[] = [];
  const boostMeshes: THREE.Mesh[] = [];

  for (const bp of def.boostPads) {
    const idx = Math.floor(bp.t * SAMPLES_PER_TRACK) % SAMPLES_PER_TRACK;
    const s = samples[idx];
    const yaw = Math.atan2(s.tx, s.tz);
    const x = s.x + s.nx * bp.offset;
    const z = s.z + s.nz * bp.offset;

    const padMesh = new THREE.Mesh(boostPadGeom, boostPadMat);
    padMesh.position.set(x, 0.08, z);
    padMesh.rotation.x = -Math.PI / 2;
    padMesh.rotation.z = -yaw;
    group.add(padMesh);

    boostPads.push({ x, z, yaw, t: bp.t });
    boostMeshes.push(padMesh);
  }

  const poleGeom = new THREE.CylinderGeometry(0.35, 0.55, 22, 8);
  const headGeom = new THREE.BoxGeometry(5.5, 1.6, 1.4);
  const headMat = new THREE.MeshBasicMaterial({ color: 0xfff3d6 });
  disposables.push(poleGeom, headGeom, headMat);

  for (let i = 0; i < SAMPLES_PER_TRACK; i += 30) {
    const s = samples[i];
    const side = (i / 30) % 2 === 0 ? 1 : -1;
    const dist = TRACK_HALF_WIDTH + 9;
    const px = s.x + s.nx * side * dist;
    const pz = s.z + s.nz * side * dist;

    const tower = new THREE.Group();
    tower.position.set(px, 0, pz);
    tower.lookAt(s.x, 0, s.z);

    const pole = new THREE.Mesh(poleGeom, railBaseMat);
    pole.position.y = 11;
    const head = new THREE.Mesh(headGeom, headMat);
    head.position.set(0, 21.8, 0.8);
    head.rotation.x = 0.35;

    tower.add(pole, head);
    group.add(tower);
  }

  const billboardSpecs = [
    { idx: 42, text: 'KSGAMES', color: '#00F0FF', side: 1 },
    { idx: 102, text: 'NITRO ZONE', color: '#FFD166', side: -1 },
    { idx: 162, text: 'APEX CIRCUIT', color: '#A855F7', side: 1 },
    { idx: 210, text: 'FULL THROTTLE', color: '#F59E0B', side: -1 },
  ];

  const boardGeom = new THREE.PlaneGeometry(18, 5.6);
  disposables.push(boardGeom);

  for (const bb of billboardSpecs) {
    const s = samples[bb.idx % SAMPLES_PER_TRACK];
    const tex = createBillboardTexture(bb.text, bb.color);
    const mat = new THREE.MeshBasicMaterial({
      map: tex,
      side: THREE.DoubleSide,
    });
    const board = new THREE.Mesh(boardGeom, mat);
    board.position.set(
      s.x + s.nx * bb.side * (TRACK_HALF_WIDTH + 8),
      8.5,
      s.z + s.nz * bb.side * (TRACK_HALF_WIDTH + 8)
    );
    board.lookAt(s.x, 6, s.z);
    group.add(board);
    disposables.push(tex, mat);
  }

  return {
    id: def.id,
    name: def.name,
    group,
    samples,
    boostPads,
    boostMeshes,
    disposables,
  };
}
