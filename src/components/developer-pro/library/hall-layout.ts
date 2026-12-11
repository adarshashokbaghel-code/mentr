import { TAPES } from "./tapes";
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
  size?: [number, number];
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

export type TapeSlot = {
  position: [number, number, number];
  rotY: number;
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
  tapes: TapeSlot[];
  /** LinkedIn volume, floating above the landing like a pickup. */
  relic: { position: [number, number, number] };
};

/** Picture on the right-hand wall of the first room. Faces -X. */
export const SCREEN = {
  center: [3.8, 1.2, -3.42] as [number, number, number],
  width: 2.4,
  height: 1.35,
};

/** Eye level with the picture, so the player sits square on the screen. */
export const CINEMA = {
  stand: [1.7, 0, -3.42] as [number, number, number],
  eye: [1.48, 1.2, -3.42] as [number, number, number],
  look: [3.8, 1.2, -3.42] as [number, number, number],
};

/** Openings in the right wall. The rest of that wall is solid. */
export const HALL_DOORS = {
  stacks: { z0: -0.42, z1: -1.82 },
  reading: { z0: -5.02, z1: -6.58 },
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
 * Featured volumes stand in the filler rows, on the same boards, with the same spine depth.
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

  const placeRow = (
    volumes: Volume[],
    x: number,
    y: number,
    zCenter: number,
    rotY: number,
    aisle: [number, number, number],
    gap = 0.014,
  ) => {
    const thicknesses = volumes.map(thicknessOf);
    const span = thicknesses.reduce((sum, thickness) => sum + thickness, 0) + gap * (volumes.length - 1);
    let cursor = zCenter + span / 2;
    return volumes.map((volume, index) => {
      const thickness = thicknesses[index] ?? 0.08;
      cursor -= thickness / 2;
      const slot: FeaturedSlot = {
        volume,
        position: [x, y, cursor],
        rotY,
        thickness,
        aisle,
      };
      cursor -= thickness / 2 + gap;
      return slot;
    });
  };

  const shelfX = -3.22;
  const lowerShelf = 0.98;
  const upperShelf = 1.58;
  const lower = placeRow(
    VOLUMES.slice(0, 8),
    shelfX,
    lowerShelf + BOOK_H / 2 + 0.01,
    -0.7,
    Math.PI / 2,
    [1, 0, 0],
  );
  const upper = placeRow(
    VOLUMES.slice(8),
    shelfX,
    upperShelf + BOOK_H / 2 + 0.01,
    -0.7,
    Math.PI / 2,
    [1, 0, 0],
  );
  const slots = [
    ...lower,
    ...upper,
    ...placeRow(VOLUMES.slice(0, 6), 8.55, 1.01, -2.45, -Math.PI / 2, [-1, 0, 0], 0.05),
    ...placeRow(VOLUMES.slice(6), 8.55, 1.59, 0.35, -Math.PI / 2, [-1, 0, 0], 0.05),
  ];
  const rowSpan = (row: FeaturedSlot[]): [number, number] => {
    let min = Infinity;
    let max = -Infinity;
    for (const slot of row) {
      min = Math.min(min, slot.position[2] - slot.thickness / 2);
      max = Math.max(max, slot.position[2] + slot.thickness / 2);
    }
    return [min - 0.02, max + 0.02];
  };
  const stock = (x: number, y: number, z0: number, z1: number, rotY: number, skip?: [number, number]) => {
    const a = Math.min(z0, z1);
    const b = Math.max(z0, z1);
    if (b - a < 0.2) return;
    pushWood([x, y - 0.02, (a + b) / 2], [0.3, 0.035, b - a], BOARD);
    let z = a + 0.03;
    while (z < b - 0.04) {
      const t = 0.048 + rng() * 0.016;
      const h = 0.22 + rng() * 0.08;
      const mid = z + t / 2;
      if (!skip || mid < skip[0] || mid > skip[1]) pushBook([x, y + h / 2 + 0.01, mid], rotY, t, h);
      z += t + 0.012;
    }
  };
  const filmNear = -2.2;
  const filmFar = -7.15;
  const pictureNear = SCREEN.center[2] + SCREEN.width / 2 + 0.28;
  const pictureFar = SCREEN.center[2] - SCREEN.width / 2 - 0.28;
  for (const y of [0.42, 2.22]) {
    stock(-3.22, y, 1.4, filmNear, Math.PI / 2);
    stock(-3.22, y, filmFar, -7.5, Math.PI / 2);
    stock(3.18, y, 1.4, HALL_DOORS.stacks.z0 + 0.08, -Math.PI / 2);
    stock(3.18, y, HALL_DOORS.stacks.z1 - 0.08, pictureNear, -Math.PI / 2);
    stock(3.18, y, pictureFar, HALL_DOORS.reading.z0 + 0.08, -Math.PI / 2);
    stock(3.18, y, HALL_DOORS.reading.z1 - 0.08, -7.5, -Math.PI / 2);
  }
  stock(-3.22, lowerShelf, 1.4, -2.15, Math.PI / 2, rowSpan(lower));
  stock(-3.22, lowerShelf, filmFar, -7.5, Math.PI / 2);
  stock(-3.22, upperShelf, 1.4, -2.15, Math.PI / 2, rowSpan(upper));
  stock(-3.22, upperShelf, filmFar, -7.5, Math.PI / 2);

  const ceil = 3.5;
  const doorTop = 2.18;
  const wallX = 3.92;
  const wallT = 0.16;
  const hallFront = 3.46;
  const hallBack = zFar - 0.2;
  const { stacks: stacksDoor, reading: readDoor } = HALL_DOORS;

  const seal = (z0: number, z1: number, y0: number, y1: number) => {
    const a = Math.min(z0, z1);
    const b = Math.max(z0, z1);
    if (b - a < 0.02 || y1 - y0 < 0.02) return;
    pushWood([wallX, (y0 + y1) / 2, (a + b) / 2], [wallT, y1 - y0, b - a], DARK);
    walls.push(box(wallX - wallT / 2, y0, a, wallX + wallT / 2, y1, b));
  };
  const jamb = (z: number, x0: number, x1: number) => {
    const a = Math.min(x0, x1);
    const b = Math.max(x0, x1);
    pushWood([(a + b) / 2, ceil / 2, z], [b - a, ceil, 0.12], DARK);
    walls.push(box(a, 0, z - 0.06, b, ceil, z + 0.06));
  };
  const frameDoor = (z0: number, z1: number) => {
    const a = Math.min(z0, z1);
    const b = Math.max(z0, z1);
    const mid = (a + b) / 2;
    pushWood([wallX - 0.1, doorTop + 0.04, mid], [0.08, 0.08, b - a + 0.16], FRAME);
    pushWood([wallX - 0.1, doorTop / 2, a], [0.08, doorTop, 0.08], FRAME);
    pushWood([wallX - 0.1, doorTop / 2, b], [0.08, doorTop, 0.08], FRAME);
  };

  seal(hallFront, stacksDoor.z0, 0, ceil);
  seal(stacksDoor.z0, stacksDoor.z1, doorTop, ceil);
  seal(stacksDoor.z1, readDoor.z0, 0, ceil);
  seal(readDoor.z0, readDoor.z1, doorTop, ceil);
  seal(readDoor.z1, hallBack, 0, ceil);
  jamb(stacksDoor.z0, wallX, 4.78);
  jamb(stacksDoor.z1, wallX, 4.78);
  jamb(readDoor.z0, wallX, 5.05);
  jamb(readDoor.z1, wallX, 5.05);
  frameDoor(stacksDoor.z0, stacksDoor.z1);
  frameDoor(readDoor.z0, readDoor.z1);
  pushWood(
    [3.98, SCREEN.center[1], SCREEN.center[2]],
    [0.18, SCREEN.height + 0.9, SCREEN.width + 0.55],
    DARK,
  );

  const pitch = 0.74;
  const nearZ = -2.48;
  const rowSlots = (count: number, y: number): TapeSlot[] =>
    Array.from({ length: count }, (_, index) => ({
      position: [-3.68, y, nearZ - index * pitch],
      rotY: Math.PI / 2,
    }));
  const topCount = Math.ceil(TAPES.length / 2);
  const bottomCount = TAPES.length - topCount;
  const tapes: TapeSlot[] = [...rowSlots(topCount, 1.68), ...rowSlots(bottomCount, 1.02)];
  const tapeSpan = (topCount - 1) * pitch;
  const bottomSpan = (bottomCount - 1) * pitch;
  pushWood([-3.52, 1.42, nearZ - tapeSpan / 2], [0.62, 0.05, tapeSpan + 0.7], BOARD);
  pushWood([-3.52, 0.76, nearZ - bottomSpan / 2], [0.62, 0.05, bottomSpan + 0.7], BOARD);
  pushWood([-4.15, 1.35, nearZ - tapeSpan / 2], [0.08, 2.5, tapeSpan + 0.9], DARK);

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

  walls.push(box(6.53, 0, -1.69, 7.77, 0.78, -0.93));
  walls.push(box(7.87, 0, -1.5, 8.07, 1.35, -1.1));
  walls.push(box(6.91, 0, -2.13, 7.39, 0.9, -1.75));

  walls.push(box(-4.55, 0, landingFar - 0.2, -4.28, 3.4, 3.4));
  const rightOuter = (z0: number, z1: number, y0 = 0, y1 = 3.4) => {
    const a = Math.min(z0, z1);
    const b = Math.max(z0, z1);
    walls.push(box(4.28, y0, a, 4.55, y1, b));
    pushWood([4.42, (y0 + y1) / 2, (a + b) / 2], [0.16, y1 - y0, b - a], DARK);
  };
  rightOuter(hallBack, landingFar - 0.2);
  walls.push(box(-4.5, 0, landingFar - 0.25, 4.5, 3.4, landingFar - 0.05));
  walls.push(box(-4.5, 0, 3.2, 4.5, 3.4, 3.45));

  const shell = (x0: number, x1: number, z0: number, z1: number, y0: number, y1: number) => {
    pushWood([(x0 + x1) / 2, (y0 + y1) / 2, z0], [x1 - x0, y1 - y0, 0.1], DARK);
    pushWood([(x0 + x1) / 2, (y0 + y1) / 2, z1], [x1 - x0, y1 - y0, 0.1], DARK);
    pushWood([x1, (y0 + y1) / 2, (z0 + z1) / 2], [0.1, y1 - y0, z1 - z0], DARK);
    pushWood([(x0 + x1) / 2, y1, (z0 + z1) / 2], [x1 - x0, 0.08, z1 - z0], 0x24180f);
    walls.push(box(x0, y0, z0 - 0.08, x1, y1, z0 + 0.06));
    walls.push(box(x0, y0, z1 - 0.06, x1, y1, z1 + 0.08));
    walls.push(box(x1 - 0.06, y0, z0, x1 + 0.08, y1, z1));
  };

  shell(4.7, 9.6, -3.55, 1.2, 0, 2.7);
  const closeStacks = (z0: number, z1: number) => {
    const a = Math.min(z0, z1);
    const b = Math.max(z0, z1);
    pushWood([4.72, 1.35, (a + b) / 2], [0.1, 2.7, b - a], DARK);
    walls.push(box(4.66, 0, a, 4.78, 2.7, b));
  };
  closeStacks(1.2, HALL_DOORS.stacks.z0 + 0.04);
  closeStacks(HALL_DOORS.stacks.z1 - 0.04, -3.55);
  for (const top of [0.28, 0.86, 1.44]) {
    pushWood([9.2, top, -1.15], [0.28, 0.03, 4.1], BOARD);
    let z = -3.1;
    while (z < 0.85) {
      const t = 0.05 + rng() * 0.012;
      const h = 0.22 + rng() * 0.05;
      pushBook([9.2, top + h / 2 + 0.02, z], 0, t, h);
      z += t + 0.04;
    }
  }

  const readY = -2.2;
  const stairZ = -5.8;
  const stepDrop = 0.2;
  const stepRun = 0.32;
  const stairSteps = 11;
  for (let i = 0; i < stairSteps; i += 1) {
    const top = -(i + 1) * stepDrop;
    const x0 = 5.15 + i * stepRun;
    const x1 = x0 + stepRun;
    pushWood([(x0 + x1) / 2, top - 0.08, stairZ], [stepRun, 0.16, 1.35], i % 2 === 0 ? BOARD : FRAME);
    floors.push(box(x0, top - 0.2, stairZ - 0.8, x1, top, stairZ + 0.8));
  }
  const stairEnd = 5.15 + stairSteps * stepRun;
  walls.push(box(4.9, -2.4, stairZ - 0.98, stairEnd, 1.3, stairZ - 0.8));
  walls.push(box(4.9, -2.4, stairZ + 0.8, stairEnd, 1.3, stairZ + 0.98));

  const roomX0 = stairEnd - 0.2;
  const roomX1 = 14.05;
  const roomZ0 = -9.35;
  const roomZ1 = -2.45;
  pushWood([(roomX0 + roomX1) / 2, readY - 0.04, (roomZ0 + roomZ1) / 2], [roomX1 - roomX0, 0.08, roomZ1 - roomZ0], DARK);
  floors.push(box(roomX0, readY - 0.12, roomZ0, roomX1, readY, roomZ1));
  shell(roomX0, roomX1, roomZ0, roomZ1, readY, readY + 2.55);
  walls.push(box(roomX0 - 0.2, readY, stairZ + 0.85, roomX0 + 0.15, readY + 2.4, roomZ1));
  walls.push(box(roomX0 - 0.2, readY, roomZ0, roomX0 + 0.15, readY + 2.4, stairZ - 0.85));
  for (const top of [readY + 0.4, readY + 1.0, readY + 1.6]) {
    pushWood([roomX1 - 0.4, top, (roomZ0 + roomZ1) / 2], [0.28, 0.03, 5.4], BOARD);
    let z = roomZ0 + 0.45;
    while (z < roomZ1 - 0.4) {
      const t = 0.05 + rng() * 0.01;
      const h = 0.22 + rng() * 0.04;
      pushBook([roomX1 - 0.4, top + h / 2 + 0.02, z], 0, t, h);
      z += t + 0.045;
    }
  }

  const plaques: Plaque[] = [
    {
      label: "SPEAKING COLLECTIONS",
      position: [-4.06, 2.22, -5.07],
      rotY: Math.PI / 2,
      size: [1.55, 0.2],
    },
    { label: "SCREEN", position: [3.7, 2.32, SCREEN.center[2]], rotY: -Math.PI / 2 },
    { label: "GUIDES", position: [8.32, 1.28, -2.45], rotY: -Math.PI / 2 },
    { label: "TOOLS", position: [8.32, 1.86, 0.35], rotY: -Math.PI / 2 },
    { label: "ARCHIVE", position: [0, landingY + 1.78, archiveZ + 0.22], rotY: 0 },
    {
      label: "STACKS",
      position: [3.7, 2.42, (HALL_DOORS.stacks.z0 + HALL_DOORS.stacks.z1) / 2],
      rotY: -Math.PI / 2,
    },
    {
      label: "READING",
      position: [3.7, 2.42, (HALL_DOORS.reading.z0 + HALL_DOORS.reading.z1) / 2],
      rotY: -Math.PI / 2,
    },
  ];

  const wings: Wing[] = [
    { id: "guides", label: "Guides", x: 7.2, z: -2.45, yaw: -1.2 },
    { id: "table", label: "Table", x: 7.15, z: -0.65, yaw: 0 },
    { id: "tools", label: "Tools", x: 7.2, z: 0.35, yaw: -1.2 },
    { id: "screen", label: "Screen", x: 0.2, z: SCREEN.center[2], yaw: -Math.PI / 2 },
    { id: "stairs", label: "Stairs", x: 0, z: stairStart + 0.85, yaw: 0.02 },
    { id: "archive", label: "Archive", x: 0, z: landingZ0 - 0.85, yaw: 0 },
  ];

  const seat: Seat = {
    stand: [0, 0, -1.62],
    eye: [0, 1.4, -1.78],
    look: [0, 0.78, -2.28],
    book: [0, 0.763, -2.22],
  };

  const relic = {
    position: [0, landingY + 0.95, landingZ0 - 0.45] as [number, number, number],
  };

  return { wood, books, floors, walls, slots, plaques, wings, seat, tapes, relic };
}
