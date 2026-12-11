import { VOLUMES, type Volume } from "./volumes";

export type Instance = {
  pos: [number, number, number];
  rotY: number;
  scale: [number, number, number];
  color: number;
};

export type Aabb = {
  min: [number, number, number];
  max: [number, number, number];
};

export type FeaturedSlot = {
  volume: Volume;
  position: [number, number, number];
  rotY: number;
  thickness: number;
  /** Unit direction from the book into the aisle. */
  aisle: [number, number, number];
};

export type Plaque = {
  label: string;
  position: [number, number, number];
  rotY: number;
};

export type Wing = {
  id: string;
  label: string;
  x: number;
  z: number;
  yaw: number;
  pitch?: number;
};

export type Seat = {
  /** Where the feet rest once you sit. */
  stand: [number, number, number];
  eye: [number, number, number];
  look: [number, number, number];
  book: [number, number, number];
};

export type HallLayout = {
  wood: Instance[];
  books: Instance[];
  floors: Aabb[];
  walls: Aabb[];
  slots: FeaturedSlot[];
  plaques: Plaque[];
  wings: Wing[];
  seat: Seat;
};

const CLOTH = [
  0x4a3568, 0x2a5278, 0x7a4038, 0x246858, 0x8a5a30, 0x3a4458, 0x6a4a38, 0x2e4060, 0x5c3848, 0x2a5c72,
  0x6c5040, 0x3a4c68,
];

const FRAME = 0x4a301c;
const BOARD = 0x6a4428;
const DARK = 0x2c1c12;

const BOOK_H = 0.3;
const BOOK_D = 0.18;
const ROWS = [0.18, 0.72, 1.26, 1.8, 2.34];
const BAY = 1.22;
const BAYS = 8;
const Z_NEAR = 1.55;

function rand(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function box(minx: number, miny: number, minz: number, maxx: number, maxy: number, maxz: number): Aabb {
  return { min: [minx, miny, minz], max: [maxx, maxy, maxz] };
}

function thicknessOf(volume: Volume) {
  return 0.058 + ((volume.width - 28) / 18) * 0.016;
}

/**
 * Hall running down -Z. Left wall is -X.
 * Closed books use local +Z as the spine. rotY of +π/2 turns that spine toward world +X.
 * Featured volumes keep a readable gap. Filler uses the same spine width, with air between books.
 */
export function buildHall(): HallLayout {
  const rng = rand(42);
  const wood: Instance[] = [];
  const books: Instance[] = [];
  const floors: Aabb[] = [];
  const walls: Aabb[] = [];
  const zFar = Z_NEAR - BAYS * BAY;

  const pushWood = (pos: [number, number, number], scale: [number, number, number], color: number, rotY = 0) => {
    wood.push({ pos, rotY, scale, color });
  };

  const pushBook = (pos: [number, number, number], rotY: number, t: number, h: number) => {
    books.push({
      pos,
      rotY,
      scale: [t, h, BOOK_D],
      color: CLOTH[Math.floor(rng() * CLOTH.length)] ?? CLOTH[0],
    });
  };

  const packRow = (
    x: number,
    rotY: number,
    z0: number,
    z1: number,
    shelfTop: number,
    skips: { z0: number; z1: number }[],
  ) => {
    const dir = z1 > z0 ? 1 : -1;
    let z = z0;
    while (dir > 0 ? z < z1 : z > z1) {
      const t = 0.052 + rng() * 0.016;
      const gap = 0.04;
      const center = z + dir * (t / 2);
      const skipped = skips.some((skip) => center <= skip.z0 && center >= skip.z1);
      if (!skipped) {
        const h = 0.24 + rng() * 0.06;
        pushBook([x, shelfTop + h / 2, center], rotY, t, h);
      }
      z += dir * (t + gap);
      if (Math.abs(z - z0) > 40) break;
    }
  };

  const addSideCase = (xBook: number, rotY: number, xFrame: number) => {
    pushWood([xFrame, 1.32, (Z_NEAR + zFar) / 2], [0.08, 2.64, Z_NEAR - zFar], DARK);
    for (let i = 0; i <= BAYS; i += 1) {
      const z = Z_NEAR - i * BAY;
      pushWood([xFrame + (xBook - xFrame) * 0.45, 1.32, z], [0.34, 2.64, 0.045], FRAME);
    }
    pushWood([xFrame + (xBook - xFrame) * 0.45, 2.64, (Z_NEAR + zFar) / 2], [0.38, 0.05, Z_NEAR - zFar], FRAME);
    pushWood([xFrame + (xBook - xFrame) * 0.45, 0.04, (Z_NEAR + zFar) / 2], [0.4, 0.08, Z_NEAR - zFar], DARK);
    for (const top of ROWS) {
      pushWood([xFrame + (xBook - xFrame) * 0.45, top - 0.016, (Z_NEAR + zFar) / 2], [0.38, 0.028, Z_NEAR - zFar], BOARD);
    }
    const wallMinX = Math.min(xFrame, xBook) - 0.06;
    const wallMaxX = Math.max(xFrame, xBook) - 0.02;
    walls.push(box(wallMinX, 0, zFar - 0.05, wallMaxX, 2.75, Z_NEAR + 0.05));
  };

  const leftX = -2.72;
  const rightX = 2.72;
  addSideCase(leftX, Math.PI / 2, -3.32);
  addSideCase(rightX, -Math.PI / 2, 3.32);

  const eyeRow = ROWS[2] ?? 1.26;
  const placeSet = (volumes: Volume[], zCenter: number) => {
    const gap = 0.05;
    const thicknesses = volumes.map(thicknessOf);
    const span = thicknesses.reduce((sum, thickness) => sum + thickness, 0) + gap * (volumes.length - 1);
    let cursor = zCenter + span / 2;
    const slots: FeaturedSlot[] = volumes.map((volume, index) => {
      const thickness = thicknesses[index] ?? 0.08;
      cursor -= thickness / 2;
      const slot: FeaturedSlot = {
        volume,
        position: [leftX, eyeRow + BOOK_H / 2, cursor],
        rotY: Math.PI / 2,
        thickness,
        aisle: [1, 0, 0],
      };
      cursor -= thickness / 2 + gap;
      return slot;
    });
    return {
      slots,
      skip: { z0: zCenter + span / 2 + 0.04, z1: zCenter - span / 2 - 0.04 },
    };
  };

  const guides = placeSet(VOLUMES.slice(0, 6), Z_NEAR - BAY / 2);
  const tools = placeSet(VOLUMES.slice(6), Z_NEAR - 4.5 * BAY);
  const slots = [...guides.slots, ...tools.slots];
  const skips = [guides.skip, tools.skip];

  for (const top of ROWS) {
    packRow(leftX, Math.PI / 2, Z_NEAR - 0.08, zFar + 0.08, top, top === eyeRow ? skips : []);
    packRow(rightX, -Math.PI / 2, Z_NEAR - 0.08, zFar + 0.08, top, []);
  }

  for (const skip of skips) {
    pushWood([leftX, eyeRow + BOOK_H / 2, skip.z0], [0.16, BOOK_H, 0.035], 0xcbbca4);
    pushWood([leftX, eyeRow + BOOK_H / 2, skip.z1], [0.16, BOOK_H, 0.035], 0xcbbca4);
  }

  const stepCount = 9;
  const rise = 0.16;
  const run = 0.28;
  const stairStart = zFar - 0.35;
  for (let i = 0; i < stepCount; i += 1) {
    const top = (i + 1) * rise;
    const zFront = stairStart - i * run;
    const zBack = zFront - run;
    pushWood([0, top / 2, (zFront + zBack) / 2], [1.8, top, run], i % 2 === 0 ? BOARD : FRAME);
    floors.push(box(-0.9, top - 0.03, zBack, 0.9, top, zFront));
  }
  const landingY = stepCount * rise;
  const landingZ0 = stairStart - stepCount * run;
  const landingFar = -13.15;
  pushWood([0, landingY - 0.04, (landingZ0 + landingFar) / 2], [6.5, 0.08, landingZ0 - landingFar], DARK);
  floors.push(box(-3.2, landingY - 0.06, landingFar, 3.2, landingY, landingZ0));
  walls.push(box(-4.15, 0, landingZ0 - 0.02, -0.95, landingY + 0.9, stairStart + 0.15));
  walls.push(box(0.95, 0, landingZ0 - 0.02, 4.15, landingY + 0.9, stairStart + 0.15));
  pushWood([-1.08, landingY * 0.5, (stairStart + landingZ0) / 2], [0.06, landingY, stairStart - landingZ0], FRAME);
  pushWood([1.08, landingY * 0.5, (stairStart + landingZ0) / 2], [0.06, landingY, stairStart - landingZ0], FRAME);
  walls.push(box(-3.2, landingY, landingZ0 - 0.08, -0.98, landingY + 0.7, landingZ0 + 0.05));
  walls.push(box(0.98, landingY, landingZ0 - 0.08, 3.2, landingY + 0.7, landingZ0 + 0.05));

  const upperRows = [landingY + 0.1, landingY + 0.62, landingY + 1.14];
  const archiveZ = landingFar + 0.55;
  for (const top of upperRows) {
    pushWood([0, top - 0.015, archiveZ], [6.2, 0.03, 0.36], BOARD);
    let x = -2.8;
    while (x < 2.8) {
      const t = 0.052 + rng() * 0.016;
      const h = 0.24 + rng() * 0.06;
      pushBook([x + t / 2, top + h / 2, archiveZ + 0.02], 0, t, h);
      x += t + 0.04;
    }
  }
  pushWood([0, landingY + 1.4, landingFar + 0.16], [6.4, 2.4, 0.08], DARK);
  walls.push(box(-3.3, landingY, landingFar - 0.05, 3.3, landingY + 2.5, landingFar + 0.28));

  for (let i = 0; i < 6; i += 1) {
    const z = 1.2 - i * 2.15;
    pushWood([0, 3.28, z], [7.4, 0.1, 0.14], DARK);
  }
  pushWood([0, 3.2, -5.2], [0.14, 0.1, 16.5], DARK);

  walls.push(box(-0.62, 0, -2.74, 0.62, 0.78, -1.98));
  walls.push(box(0.72, 0, -2.55, 0.92, 1.35, -2.15));
  walls.push(box(-0.24, 0, -3.18, 0.24, 0.9, -2.8));

  walls.push(box(-4.55, 0, landingFar - 0.2, -4.28, 3.4, 3.4));
  walls.push(box(4.28, 0, landingFar - 0.2, 4.55, 3.4, 3.4));
  walls.push(box(-4.5, 0, landingFar - 0.25, 4.5, 3.4, landingFar - 0.05));
  walls.push(box(-4.5, 0, 3.2, 4.5, 3.4, 3.45));

  const mid = (skip: { z0: number; z1: number }) => (skip.z0 + skip.z1) / 2;
  const signY = eyeRow + BOOK_H + 0.16;
  const plaques: Plaque[] = [
    { label: "GUIDES", position: [-2.52, signY, mid(guides.skip)], rotY: Math.PI / 2 },
    { label: "TOOLS", position: [-2.52, signY, mid(tools.skip)], rotY: Math.PI / 2 },
    { label: "ARCHIVE", position: [0, landingY + 1.78, archiveZ + 0.22], rotY: 0 },
  ];

  const wings: Wing[] = [
    { id: "guides", label: "Guides", x: -1.15, z: Z_NEAR - BAY / 2, yaw: 1.25 },
    { id: "table", label: "Table", x: 1.55, z: -1.15, yaw: 0.91, pitch: -0.42 },
    { id: "tools", label: "Tools", x: -1.15, z: Z_NEAR - 4.5 * BAY, yaw: 1.25 },
    { id: "stairs", label: "Stairs", x: 0, z: stairStart + 0.85, yaw: 0.02 },
    { id: "archive", label: "Archive", x: 0, z: landingZ0 - 0.85, yaw: 0 },
  ];

  const seat: Seat = {
    stand: [0, 0, -1.62],
    eye: [0, 1.4, -1.78],
    look: [0, 0.78, -2.28],
    book: [0, 0.763, -2.22],
  };

  return { wood, books, floors, walls, slots, plaques, wings, seat };
}
