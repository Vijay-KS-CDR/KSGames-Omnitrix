// src/race/carBuilder.ts
import * as THREE from 'three';

export interface CarPreset {
  id: 'aurum' | 'cyber' | 'crimson' | 'phantom';
  name: string;
  tagline: string;
  primaryHex: string;
  secondaryHex: string;
  glowHex: string;
  primaryColor: number;
  accentColor: number;
  glowColor: number;
}

export const CAR_PRESETS: CarPreset[] = [
  {
    id: 'aurum',
    name: 'Aurum GT',
    tagline: 'Gold & Obsidian Hypercar',
    primaryHex: '#F59E0B',
    secondaryHex: '#11131A',
    glowHex: '#FFD166',
    primaryColor: 0xf59e0b,
    accentColor: 0xffd166,
    glowColor: 0xf59e0b,
  },
  {
    id: 'cyber',
    name: 'Cyber Apex',
    tagline: 'Electric Cyan Aero Wedge',
    primaryHex: '#00F0FF',
    secondaryHex: '#0D131D',
    glowHex: '#38BDF8',
    primaryColor: 0x00f0ff,
    accentColor: 0x7dd3fc,
    glowColor: 0x00f0ff,
  },
  {
    id: 'crimson',
    name: 'Crimson Viper',
    tagline: 'Molten Ruby Track Beast',
    primaryHex: '#EF4444',
    secondaryHex: '#140E12',
    glowHex: '#FB7185',
    primaryColor: 0xef4444,
    accentColor: 0xfca5a5,
    glowColor: 0xef4444,
  },
  {
    id: 'phantom',
    name: 'Violet Phantom',
    tagline: 'Plasma Violet Prototype',
    primaryHex: '#A855F7',
    secondaryHex: '#130E1D',
    glowHex: '#D8B4FE',
    primaryColor: 0xa855f7,
    accentColor: 0xe9d5ff,
    glowColor: 0xa855f7,
  },
];

export interface CarRig {
  group: THREE.Group;
  wheelSpinMeshes: THREE.Mesh[];
  frontWheelPivots: THREE.Group[];
  brakeMaterial: THREE.MeshStandardMaterial;
  nitroFlames: THREE.Mesh[];
  underglowLight: THREE.PointLight;
  dispose: () => void;
}

export function buildCarRig(carId: string, enableHeadlight = false): CarRig {
  const preset = CAR_PRESETS.find((c) => c.id === carId) || CAR_PRESETS[0];
  const group = new THREE.Group();
  const disposables: Array<{ dispose: () => void }> = [];

  const bodyMat = new THREE.MeshStandardMaterial({
    color: preset.primaryColor,
    roughness: 0.24,
    metalness: 0.78,
  });
  const carbonMat = new THREE.MeshStandardMaterial({
    color: 0x101218,
    roughness: 0.5,
    metalness: 0.55,
  });
  const cockpitMat = new THREE.MeshStandardMaterial({
    color: 0x060910,
    roughness: 0.08,
    metalness: 0.92,
  });
  const neonTrimMat = new THREE.MeshStandardMaterial({
    color: preset.accentColor,
    emissive: preset.glowColor,
    emissiveIntensity: 1.8,
    roughness: 0.2,
  });
  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xfff3c4,
    emissiveIntensity: 2.5,
  });
  const brakeMaterial = new THREE.MeshStandardMaterial({
    color: 0x991b1b,
    emissive: 0xff1e1e,
    emissiveIntensity: 0.8,
  });
  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x14161c,
    roughness: 0.85,
    metalness: 0.1,
  });
  const rimMat = new THREE.MeshStandardMaterial({
    color: preset.accentColor,
    emissive: preset.glowColor,
    emissiveIntensity: 0.6,
    metalness: 0.85,
    roughness: 0.2,
  });
  const flameMat = new THREE.MeshBasicMaterial({
    color: 0x00f0ff,
    transparent: true,
    opacity: 0.9,
  });

  disposables.push(
    bodyMat,
    carbonMat,
    cockpitMat,
    neonTrimMat,
    headlightMat,
    brakeMaterial,
    tireMat,
    rimMat,
    flameMat
  );

  const chassisGeom = new THREE.BoxGeometry(2.1, 0.34, 4.5);
  const chassis = new THREE.Mesh(chassisGeom, carbonMat);
  chassis.position.set(0, 0.38, 0);
  group.add(chassis);
  disposables.push(chassisGeom);

  const mainBodyGeom = new THREE.BoxGeometry(1.92, 0.44, 4.1);
  const mainBody = new THREE.Mesh(mainBodyGeom, bodyMat);
  mainBody.position.set(0, 0.66, -0.04);
  group.add(mainBody);
  disposables.push(mainBodyGeom);

  const hoodGeom = new THREE.BoxGeometry(1.66, 0.28, 1.35);
  const hood = new THREE.Mesh(hoodGeom, bodyMat);
  hood.position.set(0, 0.72, 1.38);
  hood.rotation.x = 0.14;
  group.add(hood);
  disposables.push(hoodGeom);

  if (preset.id === 'aurum' || preset.id === 'crimson') {
    const hoodStripeGeom = new THREE.BoxGeometry(0.42, 0.04, 3.6);
    const stripe = new THREE.Mesh(hoodStripeGeom, neonTrimMat);
    stripe.position.set(0, 0.9, 0.1);
    group.add(stripe);
    disposables.push(hoodStripeGeom);
  } else {
    const bladeGeom = new THREE.BoxGeometry(0.08, 0.12, 3.5);
    const leftBlade = new THREE.Mesh(bladeGeom, neonTrimMat);
    leftBlade.position.set(-1.02, 0.56, 0);
    const rightBlade = new THREE.Mesh(bladeGeom, neonTrimMat);
    rightBlade.position.set(1.02, 0.56, 0);
    group.add(leftBlade, rightBlade);
    disposables.push(bladeGeom);
  }

  const canopyGeom = new THREE.BoxGeometry(1.36, 0.42, 1.95);
  const canopy = new THREE.Mesh(canopyGeom, cockpitMat);
  canopy.position.set(0, 1.02, -0.18);
  group.add(canopy);
  disposables.push(canopyGeom);

  const strutGeom = new THREE.BoxGeometry(0.1, 0.42, 0.25);
  const wingGeom = new THREE.BoxGeometry(
    preset.id === 'crimson' ? 2.25 : 2.05,
    0.09,
    0.52
  );
  const leftStrut = new THREE.Mesh(strutGeom, carbonMat);
  leftStrut.position.set(-0.65, 1.04, -1.85);
  const rightStrut = new THREE.Mesh(strutGeom, carbonMat);
  rightStrut.position.set(0.65, 1.04, -1.85);
  const wing = new THREE.Mesh(wingGeom, bodyMat);
  wing.position.set(0, 1.26, -1.9);
  wing.rotation.x = -0.12;
  group.add(leftStrut, rightStrut, wing);
  disposables.push(strutGeom, wingGeom);

  const headlightGeom = new THREE.BoxGeometry(0.42, 0.12, 0.1);
  const hlLeft = new THREE.Mesh(headlightGeom, headlightMat);
  hlLeft.position.set(-0.66, 0.62, 2.06);
  const hlRight = new THREE.Mesh(headlightGeom, headlightMat);
  hlRight.position.set(0.66, 0.62, 2.06);
  group.add(hlLeft, hlRight);
  disposables.push(headlightGeom);

  if (enableHeadlight) {
    const spot = new THREE.SpotLight(0xfff5d6, 24, 52, Math.PI / 5, 0.45, 1.2);
    spot.position.set(0, 0.9, 2.0);
    spot.target.position.set(0, 0.2, 20);
    group.add(spot, spot.target);
  }

  const brakeGeom = new THREE.BoxGeometry(0.55, 0.12, 0.08);
  const blLeft = new THREE.Mesh(brakeGeom, brakeMaterial);
  blLeft.position.set(-0.6, 0.68, -2.11);
  const blRight = new THREE.Mesh(brakeGeom, brakeMaterial);
  blRight.position.set(0.6, 0.68, -2.11);
  group.add(blLeft, blRight);
  disposables.push(brakeGeom);

  const pipeGeom = new THREE.CylinderGeometry(0.11, 0.13, 0.24, 10);
  pipeGeom.rotateX(Math.PI / 2);
  const flameGeom = new THREE.ConeGeometry(0.15, 0.95, 10);
  flameGeom.rotateX(-Math.PI / 2);
  disposables.push(pipeGeom, flameGeom);

  const nitroFlames: THREE.Mesh[] = [];
  for (const xOff of [-0.32, 0.32]) {
    const pipe = new THREE.Mesh(pipeGeom, carbonMat);
    pipe.position.set(xOff, 0.46, -2.18);
    const flame = new THREE.Mesh(flameGeom, flameMat);
    flame.position.set(xOff, 0.46, -2.68);
    flame.visible = false;
    group.add(pipe, flame);
    nitroFlames.push(flame);
  }

  const tireGeom = new THREE.CylinderGeometry(0.38, 0.38, 0.34, 16);
  tireGeom.rotateZ(Math.PI / 2);
  const rimGeom = new THREE.CylinderGeometry(0.22, 0.22, 0.36, 8);
  rimGeom.rotateZ(Math.PI / 2);
  disposables.push(tireGeom, rimGeom);

  const wheelSpinMeshes: THREE.Mesh[] = [];
  const frontWheelPivots: THREE.Group[] = [];

  const wheelCoords: Array<{ x: number; z: number; front: boolean }> = [
    { x: -1.04, z: 1.32, front: true },
    { x: 1.04, z: 1.32, front: true },
    { x: -1.04, z: -1.32, front: false },
    { x: 1.04, z: -1.32, front: false },
  ];

  for (const wc of wheelCoords) {
    const pivot = new THREE.Group();
    pivot.position.set(wc.x, 0.38, wc.z);

    const tire = new THREE.Mesh(tireGeom, tireMat);
    const rim = new THREE.Mesh(rimGeom, rimMat);
    tire.add(rim);
    pivot.add(tire);
    group.add(pivot);

    wheelSpinMeshes.push(tire);
    if (wc.front) {
      frontWheelPivots.push(pivot);
    }
  }

  const underglowLight = new THREE.PointLight(preset.glowColor, 3.5, 9, 2);
  underglowLight.position.set(0, 0.25, 0);
  group.add(underglowLight);

  return {
    group,
    wheelSpinMeshes,
    frontWheelPivots,
    brakeMaterial,
    nitroFlames,
    underglowLight,
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}
