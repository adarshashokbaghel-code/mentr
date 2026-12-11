"use client";

import { Html, useTexture } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import {
  makeFillerMap,
  makeFrontFromArt,
  makeLeafMap,
  makePaperMap,
  makePlankMap,
  makePlaqueMap,
  makeRegisterMap,
  makeSpineFromArt,
} from "./cover-art";
import { HumanHands } from "./human-hand";
import { libraryQuality } from "./library-quality";
import { buildHall, type Aabb, type FeaturedSlot, type Instance, type Seat } from "./hall-layout";
import type { Volume } from "./volumes";
import { librarySession } from "./volumes";

const EYE = 1.62;
const RADIUS = 0.28;
const STEP = 0.38;
/** Standing in the aisle, level with the guide shelf. */
const SPAWN = { x: -1.05, z: 0.94 };
const LOOK_YAW = 1.25;
const BOOK_H = 0.3;
const BOOK_D = 0.18;

type Mode = "shelf" | "inspect" | "read";

function overlaps(x: number, z: number, r: number, box: Aabb) {
  return x + r > box.min[0] && x - r < box.max[0] && z + r > box.min[2] && z - r < box.max[2];
}

function groundAt(x: number, z: number, feet: number, floors: Aabb[]) {
  let ground = 0;
  for (const box of floors) {
    if (!overlaps(x, z, RADIUS * 0.65, box)) continue;
    const top = box.max[1];
    if (top <= feet + STEP) ground = Math.max(ground, top);
  }
  return ground;
}

function hitsWall(x: number, z: number, feet: number, walls: Aabb[]) {
  const head = feet + 1.2;
  for (const box of walls) {
    if (!overlaps(x, z, RADIUS, box)) continue;
    if (box.min[1] > head) continue;
    if (box.max[1] < feet + 0.15) continue;
    if (box.max[1] <= feet + STEP) continue;
    return true;
  }
  return false;
}

function paintInstances(mesh: THREE.InstancedMesh, items: Instance[]) {
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  items.forEach((item, index) => {
    dummy.position.set(item.pos[0], item.pos[1], item.pos[2]);
    dummy.rotation.set(0, item.rotY, 0);
    dummy.scale.set(item.scale[0], item.scale[1], item.scale[2]);
    dummy.updateMatrix();
    mesh.setMatrixAt(index, dummy.matrix);
    mesh.setColorAt(index, color.setHex(item.color));
  });
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  mesh.computeBoundingSphere();
}

function Instances({ items, map, roughness }: { items: Instance[]; map?: THREE.Texture | null; roughness: number }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const geo = useMemo(() => new THREE.BoxGeometry(1, 1, 1), []);
  const mat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#ffffff",
        map: map ?? null,
        roughness,
        metalness: 0.02,
      }),
    [map, roughness],
  );

  useLayoutEffect(() => {
    if (ref.current) paintInstances(ref.current, items);
  }, [items]);

  if (items.length === 0) return null;
  return <instancedMesh ref={ref} args={[geo, mat, items.length]} />;
}

const bootLoad = {
  value: 0,
  listen: null as ((value: number) => void) | null,
  frame: 0,
};

function publishBoot(loaded: number, total: number) {
  if (total > 0) bootLoad.value = Math.max(bootLoad.value, (loaded / total) * 100);
  const listen = bootLoad.listen;
  if (!listen) return;
  window.cancelAnimationFrame(bootLoad.frame);
  const value = bootLoad.value;
  bootLoad.frame = window.requestAnimationFrame(() => listen(value));
}

if (!(globalThis as { __loopLibraryBoot?: boolean }).__loopLibraryBoot) {
  (globalThis as { __loopLibraryBoot?: boolean }).__loopLibraryBoot = true;
  const manager = THREE.DefaultLoadingManager;
  const previous = {
    onStart: manager.onStart,
    onProgress: manager.onProgress,
    onLoad: manager.onLoad,
  };
  manager.onStart = (url, loaded, total) => {
    previous.onStart?.(url, loaded, total);
    publishBoot(loaded, total);
  };
  manager.onProgress = (url, loaded, total) => {
    previous.onProgress?.(url, loaded, total);
    publishBoot(loaded, total);
  };
  manager.onLoad = () => {
    previous.onLoad?.();
    bootLoad.value = 100;
    publishBoot(1, 1);
  };
}

function LoadWatch({ onProgress }: { onProgress: (value: number) => void }) {
  const onProgressRef = useRef(onProgress);
  onProgressRef.current = onProgress;
  useEffect(() => {
    bootLoad.listen = (value) => onProgressRef.current(value);
    onProgressRef.current(Math.max(bootLoad.value, 8));
    return () => {
      bootLoad.listen = null;
      window.cancelAnimationFrame(bootLoad.frame);
    };
  }, []);
  return null;
}

function ReadyGate({ onReady }: { onReady: () => void }) {
  const sent = useRef(false);
  useEffect(() => {
    if (sent.current) return;
    sent.current = true;
    onReady();
  }, [onReady]);
  return null;
}

function basic(map: THREE.Texture | null, transparent = false) {
  return new THREE.MeshBasicMaterial({
    map: map ?? undefined,
    color: "#ffffff",
    transparent,
    opacity: 1,
  });
}

function LoopVolume({
  slot,
  mode,
  page,
  searching,
  onSelect,
  onTurn,
}: {
  slot: FeaturedSlot;
  mode: Mode;
  page: number;
  searching: boolean;
  onSelect: (href: string) => void;
  onTurn: (dir: 1 | -1) => void;
}) {
  const turn = useRef<THREE.Group>(null);
  const cover = useRef<THREE.Group>(null);
  const leaf = useRef<THREE.Group>(null);
  const [hot, setHot] = useState(false);
  const shown = useRef(0);
  const flip = useRef(0);
  const flipDir = useRef<1 | -1>(1);
  const { thickness } = slot;

  const art = useTexture(slot.volume.cover);
  const maps = useMemo(() => {
    const image = art.image as CanvasImageSource;
    const sheets = slot.volume.videos ? slot.volume.videos.map((video) => video.note) : slot.volume.sheets;
    return {
      spine: makeSpineFromArt(image, slot.volume),
      cover: makeFrontFromArt(image, slot.volume),
      paper: makePaperMap(),
      leaves: sheets.map((sheet, index) => makeLeafMap(sheet, `${index + 1}`)),
    };
  }, [art, slot.volume]);

  const mats = useMemo(() => {
    const cloth = new THREE.MeshStandardMaterial({ color: slot.volume.cloth, roughness: 0.72 });
    const edge = new THREE.MeshStandardMaterial({ color: "#f3ecdf", roughness: 0.9 });
    const spine = basic(maps.spine);
    const coverMat = basic(maps.cover);
    const left = basic(maps.leaves[0] ?? null, true);
    const right = basic(maps.leaves[1] ?? null, true);
    const paper = basic(maps.paper, true);
    left.opacity = 0;
    right.opacity = 0;
    paper.side = THREE.DoubleSide;
    paper.opacity = 0;
    const block = [coverMat, cloth, edge, cloth, spine, cloth];
    return { cloth, edge, spine, coverMat, left, right, paper, block };
  }, [maps, slot.volume.cloth]);

  useEffect(() => {
    return () => {
      maps.spine?.dispose();
      maps.cover?.dispose();
      maps.paper?.dispose();
      maps.leaves.forEach((leafMap) => leafMap?.dispose());
      [mats.cloth, mats.edge, mats.spine, mats.coverMat, mats.left, mats.right, mats.paper].forEach((material) => {
        material.dispose();
      });
    };
  }, [maps, mats]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const pull = mode === "read" ? 0.32 : mode === "inspect" ? 0.11 : hot ? 0.055 : 0;
    const yaw = mode === "read" ? -Math.PI / 2 : mode === "inspect" ? -0.38 : hot ? -0.16 : 0;
    const open = mode === "read" ? -Math.PI : 0;
    const group = turn.current;
    if (group) {
      if (searching) {
        group.position.z = THREE.MathUtils.damp(group.position.z, 0.06, 8, dt);
        group.position.y = THREE.MathUtils.damp(group.position.y, 0.02, 8, dt);
        group.rotation.x = THREE.MathUtils.damp(group.rotation.x, 0, 8, dt);
        group.rotation.y = THREE.MathUtils.damp(group.rotation.y, 0, 8, dt);
      } else {
        group.position.y = THREE.MathUtils.damp(group.position.y, 0, 12, dt);
        group.rotation.x = THREE.MathUtils.damp(group.rotation.x, 0, 12, dt);
        group.position.z = THREE.MathUtils.damp(group.position.z, pull, mode === "read" ? 3.2 : 8, dt);
        group.rotation.y = THREE.MathUtils.damp(group.rotation.y, yaw, mode === "read" ? 3.4 : 8, dt);
      }
    }
    if (cover.current) {
      cover.current.rotation.y = THREE.MathUtils.damp(cover.current.rotation.y, open, 2.6, dt);
    }

    if (mode !== "read") {
      shown.current = 0;
      flip.current = 0;
    } else if (page !== shown.current && flip.current === 0) {
      flipDir.current = page > shown.current ? 1 : -1;
      flip.current = 0.001;
    }
    if (flip.current > 0) {
      flip.current = Math.min(1, flip.current + dt * 1.35);
      if (flip.current >= 1) {
        shown.current = page;
        flip.current = 0;
        const leftMap = maps.leaves[shown.current * 2];
        const rightMap = maps.leaves[shown.current * 2 + 1];
        if (leftMap) mats.left.map = leftMap;
        if (rightMap) mats.right.map = rightMap;
        mats.left.needsUpdate = true;
        mats.right.needsUpdate = true;
      }
    }
    if (leaf.current) {
      const turned = flipDir.current < 0 ? 1 - flip.current : flip.current;
      leaf.current.rotation.y = -Math.PI * turned;
      leaf.current.visible = flip.current > 0.02 && flip.current < 1 && mode === "read";
    }

    const opened = cover.current ? Math.abs(cover.current.rotation.y) / Math.PI : 0;
    const showPages = mode === "read" && opened > 0.62 ? 1 : 0;
    mats.left.opacity = THREE.MathUtils.damp(mats.left.opacity, showPages, 5, dt);
    mats.right.opacity = THREE.MathUtils.damp(mats.right.opacity, showPages, 5, dt);
    mats.paper.opacity = leaf.current?.visible ? 1 : 0;
  });

  const select = (event: { stopPropagation: () => void }) => {
    event.stopPropagation();
    if (librarySession.dragged) return;
    onSelect(slot.volume.href);
  };

  return (
    <group position={slot.position} rotation={[0, slot.rotY, 0]}>
      <group ref={turn}>
        <mesh
          material={mats.block}
          castShadow
          onClick={select}
          onPointerOver={(event) => {
            event.stopPropagation();
            setHot(true);
            document.body.classList.add("cursor-pointer");
          }}
          onPointerOut={() => {
            setHot(false);
            document.body.classList.remove("cursor-pointer");
          }}
        >
          <boxGeometry args={[thickness, BOOK_H, BOOK_D]} />
        </mesh>

        <mesh
          position={[thickness / 2 + 0.006, 0, -0.012]}
          rotation={[0, Math.PI / 2, 0]}
          material={mats.right}
          visible={mode === "read"}
          onClick={(event) => {
            event.stopPropagation();
            if (mode === "read") onTurn(1);
          }}
        >
          <planeGeometry args={[BOOK_D * 0.9, BOOK_H * 0.9]} />
        </mesh>
        <mesh
          position={[thickness / 2 + 0.02, 0, BOOK_D * 0.98]}
          rotation={[0, Math.PI / 2, 0]}
          material={mats.left}
          visible={mode === "read"}
          onClick={(event) => {
            event.stopPropagation();
            if (mode === "read") onTurn(-1);
          }}
        >
          <planeGeometry args={[BOOK_D * 0.86, BOOK_H * 0.9]} />
        </mesh>

        <group ref={leaf} position={[thickness / 2 + 0.03, 0, 0.07]} visible={false}>
          <mesh position={[0, 0, -BOOK_D * 0.42]} rotation={[0, Math.PI / 2, 0]} material={mats.paper}>
            <planeGeometry args={[BOOK_D * 0.84, BOOK_H * 0.86]} />
          </mesh>
        </group>

        {mode === "read" ? (
          <group ref={cover} position={[thickness / 2 + 0.004, 0, BOOK_D / 2]}>
            <mesh position={[0.007, 0, -BOOK_D / 2]} material={mats.coverMat} castShadow>
              <boxGeometry args={[0.012, BOOK_H + 0.01, BOOK_D + 0.008]} />
            </mesh>
          </group>
        ) : null}
      </group>
    </group>
  );
}

function Walker({
  reading,
  walls,
  floors,
  seat,
}: {
  reading: boolean;
  walls: Aabb[];
  floors: Aabb[];
  seat: Seat;
}) {
  const { camera, gl } = useThree();
  const feet = useRef(new THREE.Vector3(SPAWN.x, 0, SPAWN.z));
  const yaw = useRef(LOOK_YAW);
  const pitch = useRef(0);
  const lookDelta = useRef({ x: 0, y: 0 });
  const keys = useRef(new Set<string>());
  const vel = useRef({ f: 0, s: 0 });
  const bob = useRef(0);
  const mix = useRef(0);
  const vy = useRef(0);
  const walkPos = useRef(new THREE.Vector3());
  const readPos = useRef(new THREE.Vector3());
  const walkLook = useRef(new THREE.Vector3());
  const readLook = useRef(new THREE.Vector3());
  const blended = useRef(new THREE.Vector3());

  useEffect(() => {
    const onKey = (event: KeyboardEvent, down: boolean) => {
      const code = event.code;
      const typing = event.target instanceof HTMLElement && Boolean(event.target.closest("input, textarea"));
      const arrow = code.startsWith("Arrow");
      if (typing && !arrow) return;
      if (arrow || code === "Space") event.preventDefault();
      if (down) {
        keys.current.add(code);
        if (code.startsWith("Key") || code.startsWith("Arrow")) librarySession.goto = null;
      } else keys.current.delete(code);
    };
    const down = (event: KeyboardEvent) => onKey(event, true);
    const up = (event: KeyboardEvent) => onKey(event, false);
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      keys.current.clear();
    };
  }, []);

  useEffect(() => {
    const el = gl.domElement;
    let pointer = -1;
    let lastX = 0;
    let lastY = 0;
    const onDown = (event: PointerEvent) => {
      if (event.button !== 0 || pointer !== -1) return;
      pointer = event.pointerId;
      lastX = event.clientX;
      lastY = event.clientY;
      librarySession.dragged = false;
    };
    const onMove = (event: PointerEvent) => {
      if (event.pointerId !== pointer) return;
      const dx = event.clientX - lastX;
      const dy = event.clientY - lastY;
      lastX = event.clientX;
      lastY = event.clientY;
      if (Math.abs(dx) + Math.abs(dy) > 2) librarySession.dragged = true;
      lookDelta.current.x += dx;
      lookDelta.current.y += dy;
    };
    const onUp = (event: PointerEvent) => {
      if (event.pointerId !== pointer) return;
      pointer = -1;
      window.setTimeout(() => {
        librarySession.dragged = false;
      }, 0);
    };
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      librarySession.wheel += Math.max(-1, Math.min(1, event.deltaY / 80));
      librarySession.goto = null;
    };
    el.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      el.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      el.removeEventListener("wheel", onWheel);
    };
  }, [gl]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const take = 1 - Math.exp(-dt * 20);
    yaw.current -= lookDelta.current.x * 0.00215 * take;
    pitch.current = THREE.MathUtils.clamp(
      pitch.current - lookDelta.current.y * 0.0017 * take,
      -0.7,
      0.55,
    );
    lookDelta.current.x *= 1 - take;
    lookDelta.current.y *= 1 - take;

    mix.current = THREE.MathUtils.damp(mix.current, reading ? 1 : 0, 2.8, dt);
    if (reading) librarySession.wheel = 0;
    const held = librarySession.held;
    held.w = keys.current.has("KeyW") || keys.current.has("ArrowUp");
    held.a = keys.current.has("KeyA") || keys.current.has("ArrowLeft");
    held.s = keys.current.has("KeyS") || keys.current.has("ArrowDown");
    held.d = keys.current.has("KeyD") || keys.current.has("ArrowRight");

    if (!reading) {
      const stick = librarySession.stick;
      let forward = stick.z;
      let strafe = stick.x;
      if (held.w) forward += 1;
      if (held.s) forward -= 1;
      if (held.d) strafe += 1;
      if (held.a) strafe -= 1;
      forward -= librarySession.wheel;
      librarySession.wheel *= Math.exp(-dt * 8);

      const goal = librarySession.goto;
      if (goal && Math.abs(forward) + Math.abs(strafe) < 0.05) {
        const dx = goal.x - feet.current.x;
        const dz = goal.z - feet.current.z;
        const dist = Math.hypot(dx, dz);
        if (dist < 0.35) {
          yaw.current = THREE.MathUtils.damp(yaw.current, goal.yaw, 6, dt);
          const yawErr = Math.abs(Math.atan2(Math.sin(goal.yaw - yaw.current), Math.cos(goal.yaw - yaw.current)));
          let pitchErr = 0;
          if (goal.pitch !== undefined) {
            pitch.current = THREE.MathUtils.damp(pitch.current, goal.pitch, 6, dt);
            pitchErr = Math.abs(goal.pitch - pitch.current);
          }
          if (yawErr < 0.04 && pitchErr < 0.04) librarySession.goto = null;
        } else {
          forward = 1;
          yaw.current = THREE.MathUtils.damp(yaw.current, Math.atan2(-dx, -dz), 5, dt);
        }
      }

      const sprint = keys.current.has("ShiftLeft") || keys.current.has("ShiftRight");
      const max = sprint ? 3.15 : 2.05;
      vel.current.f = THREE.MathUtils.damp(vel.current.f, forward * max, 6.5, dt);
      vel.current.s = THREE.MathUtils.damp(vel.current.s, strafe * max * 0.82, 6.5, dt);
      const sy = Math.sin(yaw.current);
      const cy = Math.cos(yaw.current);
      const stepX = (-sy * vel.current.f + cy * vel.current.s) * dt;
      const stepZ = (-cy * vel.current.f - sy * vel.current.s) * dt;
      const nextX = THREE.MathUtils.clamp(feet.current.x + stepX, -4.05, 4.05);
      const nextZ = THREE.MathUtils.clamp(feet.current.z + stepZ, -12.85, 3.15);
      if (!hitsWall(nextX, feet.current.z, feet.current.y, walls)) feet.current.x = nextX;
      if (!hitsWall(feet.current.x, nextZ, feet.current.y, walls)) feet.current.z = nextZ;

      const ground = groundAt(feet.current.x, feet.current.z, feet.current.y, floors);
      if (feet.current.y <= ground + 0.05) {
        feet.current.y = ground;
        vy.current = 0;
      } else {
        vy.current -= 18 * dt;
        feet.current.y = Math.max(ground, feet.current.y + vy.current * dt);
      }
      const moving = Math.abs(vel.current.f) + Math.abs(vel.current.s) > 0.25;
      if (moving) bob.current += dt * (sprint ? 11 : 8.5);
    } else {
      vel.current.f = 0;
      vel.current.s = 0;
    }

    librarySession.feet.x = feet.current.x;
    librarySession.feet.y = feet.current.y;
    librarySession.feet.z = feet.current.z;

    const eye = feet.current.y + EYE + Math.sin(bob.current) * 0.012;
    walkPos.current.set(feet.current.x, eye, feet.current.z);
    walkLook.current.set(
      feet.current.x - Math.sin(yaw.current) * 6,
      eye + Math.sin(pitch.current) * 6,
      feet.current.z - Math.cos(yaw.current) * 6,
    );

    if (reading) {
      feet.current.x = THREE.MathUtils.damp(feet.current.x, seat.stand[0], 4, dt);
      feet.current.z = THREE.MathUtils.damp(feet.current.z, seat.stand[2], 4, dt);
      readPos.current.set(seat.eye[0], seat.eye[1], seat.eye[2]);
      readLook.current.set(seat.look[0], seat.look[1], seat.look[2]);
    } else {
      readPos.current.copy(walkPos.current);
      readLook.current.copy(walkLook.current);
    }

    const t = mix.current;
    camera.position.lerpVectors(walkPos.current, readPos.current, t);
    blended.current.lerpVectors(walkLook.current, readLook.current, t);
    camera.lookAt(blended.current);
  });

  return null;
}

function AnchorTrack({ slot }: { slot: FeaturedSlot | null }) {
  const { camera, gl } = useThree();
  const point = useRef(new THREE.Vector3());

  useFrame(() => {
    const anchor = librarySession.anchor;
    if (!slot) {
      anchor.visible = false;
      return;
    }
    point.current.set(slot.position[0] + slot.aisle[0] * 0.12, slot.position[1], slot.position[2]);
    point.current.project(camera);
    const rect = gl.domElement.getBoundingClientRect();
    anchor.x = rect.left + (point.current.x * 0.5 + 0.5) * rect.width;
    anchor.y = rect.top + (-point.current.y * 0.5 + 0.5) * rect.height;
    anchor.visible = point.current.z < 1;
  });

  return null;
}

function TableBook({
  volume,
  page,
  onTurn,
}: {
  volume: Volume;
  page: number;
  onTurn: (dir: 1 | -1) => void;
}) {
  const art = useTexture(volume.cover);
  const cover = useRef<THREE.Group>(null);
  const shown = useRef(0);
  const flip = useRef(0);
  const open = useRef(0);
  const [playing, setPlaying] = useState(false);
  const film = volume.videos?.[page] ?? null;
  const maps = useMemo(() => {
    const image = art.image as CanvasImageSource;
    const faces = volume.videos ? volume.videos.map((video) => video.note) : volume.sheets;
    return {
      front: makeFrontFromArt(image, volume),
      paper: makePaperMap(),
      leaves: faces.map((text, index) => makeLeafMap(text, `${index + 1}`)),
    };
  }, [art, volume]);
  const mats = useMemo(() => {
    const cloth = new THREE.MeshStandardMaterial({ color: volume.cloth, roughness: 0.7 });
    const front = basic(maps.front);
    const left = basic(maps.leaves[0] ?? null, true);
    const right = basic(maps.leaves[1] ?? null, true);
    const paper = basic(maps.paper, true);
    paper.side = THREE.DoubleSide;
    left.opacity = 0;
    right.opacity = 0;
    const coverFaces = [cloth, cloth, front, cloth, cloth, cloth];
    return { cloth, front, left, right, paper, coverFaces };
  }, [maps, volume.cloth]);

  useEffect(() => {
    return () => {
      maps.front?.dispose();
      maps.paper?.dispose();
      maps.leaves.forEach((leaf) => leaf?.dispose());
      [mats.cloth, mats.front, mats.left, mats.right, mats.paper].forEach((material) => material.dispose());
    };
  }, [maps, mats]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    open.current = Math.min(1, open.current + dt * 3.4);
    const eased = 1 - (1 - open.current) ** 3;
    if (cover.current) cover.current.rotation.z = eased * Math.PI;
    const show = eased > 0.72 ? 1 : 0;
    if (film) {
      if (page !== shown.current) {
        shown.current = page;
        const leftMap = maps.leaves[page];
        if (leftMap) {
          mats.left.map = leftMap;
          mats.left.needsUpdate = true;
        }
      }
      if (show === 1 && !playing) setPlaying(true);
    } else if (page !== shown.current && flip.current === 0) {
      flip.current = 0.001;
    }
    if (!film && flip.current > 0) {
      flip.current = Math.min(1, flip.current + dt * 2.4);
      if (flip.current >= 1) {
        shown.current = page;
        flip.current = 0;
        const leftMap = maps.leaves[shown.current * 2];
        const rightMap = maps.leaves[shown.current * 2 + 1];
        if (leftMap) mats.left.map = leftMap;
        if (rightMap) mats.right.map = rightMap;
        mats.left.needsUpdate = true;
        mats.right.needsUpdate = true;
      }
    }
    mats.left.opacity = THREE.MathUtils.damp(mats.left.opacity, show, 8, dt);
    mats.right.opacity = THREE.MathUtils.damp(mats.right.opacity, film ? 0 : show, 8, dt);
    mats.paper.opacity = flip.current > 0.02 && flip.current < 1 ? 1 : 0;
  });

  return (
    <group>
      <mesh position={[0, 0.006, 0]}>
        <boxGeometry args={[0.38, 0.012, 0.24]} />
        <meshStandardMaterial color={volume.cloth} roughness={0.7} />
      </mesh>
      <mesh
        position={[0.095, 0.016, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={mats.right}
        onClick={(event) => {
          event.stopPropagation();
          if (!film) onTurn(1);
        }}
      >
        <planeGeometry args={[0.17, 0.21]} />
      </mesh>
      <mesh
        position={[-0.095, 0.016, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={mats.left}
        onClick={(event) => {
          event.stopPropagation();
          onTurn(-1);
        }}
      >
        <planeGeometry args={[0.17, 0.21]} />
      </mesh>
      {playing && film ? (
        <Html
          transform
          occlude={false}
          position={[0.095, 0.02, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          distanceFactor={0.28}
          zIndexRange={[30, 0]}
          style={{ width: "240px", height: "136px", pointerEvents: "auto" }}
        >
          <iframe
            key={film.id}
            title={film.title}
            src={`https://www.youtube-nocookie.com/embed/${film.id}?rel=0`}
            className="h-full w-full bg-black"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />
        </Html>
      ) : null}
      <group ref={cover} position={[-0.18, 0.02, 0]}>
        <mesh position={[0.085, 0, 0]} material={mats.coverFaces}>
          <boxGeometry args={[0.16, 0.006, 0.22]} />
        </mesh>
      </group>
    </group>
  );
}

function Chair({
  seat,
  back,
  color,
  leg,
}: {
  seat: [number, number, number];
  back: [number, number, number];
  color: string;
  leg: string;
}) {
  const corners: [number, number][] = [
    [-0.18, -0.15],
    [0.18, -0.15],
    [-0.18, 0.15],
    [0.18, 0.15],
  ];
  return (
    <group>
      <mesh position={seat} castShadow>
        <boxGeometry args={[0.46, 0.06, 0.42]} />
        <meshStandardMaterial color={color} roughness={0.72} />
      </mesh>
      <mesh position={back} castShadow>
        <boxGeometry args={[0.46, 0.46, 0.045]} />
        <meshStandardMaterial color={color} roughness={0.72} />
      </mesh>
      {corners.map(([x, z]) => (
        <mesh key={`${x}-${z}`} position={[seat[0] + x, 0.22, seat[2] + z]} castShadow>
          <boxGeometry args={[0.035, 0.44, 0.035]} />
          <meshStandardMaterial color={leg} roughness={0.68} />
        </mesh>
      ))}
    </group>
  );
}

function Register({ onOpen }: { onOpen: () => void }) {
  const map = useMemo(() => makeRegisterMap(), []);
  const materials = useMemo(() => {
    const leather = new THREE.MeshStandardMaterial({ color: "#5c3a24", roughness: 0.55 });
    const pages = new THREE.MeshStandardMaterial({ color: "#f3ecdf", roughness: 0.9 });
    const cover = new THREE.MeshBasicMaterial({ map: map ?? undefined });
    return [leather, leather, cover, leather, pages, pages];
  }, [map]);

  useEffect(() => {
    return () => {
      map?.dispose();
      materials.forEach((material) => material.dispose());
    };
  }, [map, materials]);

  return (
    <mesh
      position={[0.46, 0.783, -2.58]}
      rotation={[0, -0.15, 0]}
      material={materials}
      onClick={(event) => {
        event.stopPropagation();
        onOpen();
      }}
      onPointerOver={(event) => {
        event.stopPropagation();
        document.body.classList.add("cursor-pointer");
      }}
      onPointerOut={() => document.body.classList.remove("cursor-pointer")}
    >
      <boxGeometry args={[0.28, 0.04, 0.36]} />
    </mesh>
  );
}

function Nook() {
  const wood = "#8d5e38";
  const leg = "#3a2416";
  const chair = "#4e382f";
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, -2.2]}>
        <planeGeometry args={[2.2, 1.8]} />
        <meshStandardMaterial color="#6e342c" roughness={1} />
      </mesh>
      <mesh position={[0, 0.74, -2.35]} castShadow receiveShadow>
        <boxGeometry args={[1.2, 0.045, 0.72]} />
        <meshStandardMaterial color={wood} roughness={0.5} />
      </mesh>
      {[
        [-0.52, -0.28],
        [0.52, -0.28],
        [-0.52, 0.28],
        [0.52, 0.28],
      ].map(([x, z]) => (
        <mesh key={`${x}-${z}`} position={[x ?? 0, 0.36, -2.35 + (z ?? 0)]}>
          <boxGeometry args={[0.055, 0.72, 0.055]} />
          <meshStandardMaterial color={leg} roughness={0.7} />
        </mesh>
      ))}
      <Chair seat={[0, 0.48, -1.7]} back={[0, 0.74, -1.5]} color={chair} leg={leg} />
      <Chair seat={[0, 0.48, -2.98]} back={[0, 0.74, -3.18]} color={chair} leg={leg} />
      <mesh position={[0.82, 0.7, -2.35]}>
        <cylinderGeometry args={[0.018, 0.022, 1.4, 8]} />
        <meshStandardMaterial color="#2c2118" roughness={0.6} />
      </mesh>
      <mesh position={[0.82, 1.42, -2.35]}>
        <cylinderGeometry args={[0.11, 0.16, 0.08, 12]} />
        <meshBasicMaterial color="#ffe7c4" />
      </mesh>
      <pointLight position={[0, 1.15, -2.22]} intensity={1.5} distance={2.6} color="#fff1dc" />
    </group>
  );
}

function Plaques({ plaques }: { plaques: { label: string; position: [number, number, number]; rotY: number }[] }) {
  const maps = useMemo(() => plaques.map((plaque) => makePlaqueMap(plaque.label)), [plaques]);
  useEffect(() => {
    return () => maps.forEach((map) => map?.dispose());
  }, [maps]);
  return (
    <>
      {plaques.map((plaque, index) => (
        <mesh key={plaque.label} position={plaque.position} rotation={[0, plaque.rotY, 0]}>
          <planeGeometry args={[0.3, 0.062]} />
          <meshBasicMaterial map={maps[index] ?? undefined} color="#ffffff" />
        </mesh>
      ))}
    </>
  );
}

function Hall({
  picked,
  reading,
  searching,
  page,
  onPick,
  onTurn,
  onRegister,
  onReady,
}: {
  picked: string | null;
  reading: boolean;
  searching: boolean;
  page: number;
  onPick: (href: string | null) => void;
  onTurn: (dir: 1 | -1) => void;
  onRegister: () => void;
  onReady: () => void;
}) {
  const hall = useMemo(() => buildHall(), []);
  const plank = useMemo(() => {
    const map = makePlankMap();
    if (map) {
      map.wrapS = THREE.RepeatWrapping;
      map.wrapT = THREE.RepeatWrapping;
      map.repeat.set(6, 14);
    }
    return map;
  }, []);
  const filler = useMemo(() => makeFillerMap(), []);
  const pickedSlot = hall.slots.find((slot) => slot.volume.href === picked) ?? null;

  useEffect(() => {
    return () => {
      plank?.dispose();
      filler?.dispose();
    };
  }, [filler, plank]);

  return (
    <>
      <color attach="background" args={["#1a140f"]} />
      <fog attach="fog" args={["#1a140f", 12, 30]} />
      <hemisphereLight args={["#f3efe6", "#5c4030", 0.85]} />
      <ambientLight intensity={0.28} />
      <spotLight
        position={[-0.2, 3.2, 1.2]}
        angle={0.7}
        penumbra={0.5}
        intensity={28}
        color="#ffe6c8"
        castShadow={libraryQuality().shadows}
      />
      <spotLight position={[0.2, 3.05, -6.5]} angle={0.65} penumbra={0.55} intensity={18} color="#ffe0b8" />
      {(libraryQuality().lean ? [1.2, -4.2, -10.4] : [1.2, -1.4, -4.2, -7.2, -10.4]).map((z) => (
        <group key={z} position={[0, 3.12, z]}>
          <mesh>
            <sphereGeometry args={[0.04, 10, 10]} />
            <meshBasicMaterial color="#ffe7c2" />
          </mesh>
          <pointLight intensity={5.5} distance={7.5} decay={2} color="#ffd7ae" />
        </group>
      ))}
      <pointLight position={[3.2, 2.15, -2.2]} intensity={4} distance={7} color="#c5d6f0" />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -5]} receiveShadow>
        <planeGeometry args={[9.2, 17]} />
        <meshStandardMaterial map={plank ?? undefined} color="#c8b39a" roughness={0.92} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0.2]}>
        <planeGeometry args={[2.4, 3.8]} />
        <meshStandardMaterial color="#6e342c" roughness={1} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 1.45, -11.6]}>
        <planeGeometry args={[2.2, 2.4]} />
        <meshStandardMaterial color="#6e342c" roughness={1} />
      </mesh>
      <mesh position={[0, 1.7, -13.05]}>
        <planeGeometry args={[9, 3.4]} />
        <meshStandardMaterial color="#3a2b22" roughness={1} />
      </mesh>
      <mesh position={[-4.48, 1.7, -5]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[17, 3.5]} />
        <meshStandardMaterial color="#3d2c22" roughness={1} />
      </mesh>
      <mesh position={[4.48, 1.7, -5]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[17, 3.5]} />
        <meshStandardMaterial color="#3a2a20" roughness={1} />
      </mesh>
      <mesh position={[0, 3.48, -5]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[9.2, 17]} />
        <meshStandardMaterial color="#241c16" roughness={1} />
      </mesh>
      <mesh position={[4.34, 1.9, -2.4]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[1.6, 2.1]} />
        <meshStandardMaterial color="#d7e4f4" emissive="#9eb8dc" emissiveIntensity={0.35} />
      </mesh>

      <Instances items={hall.wood} roughness={0.78} />
      <Instances items={hall.books} map={filler} roughness={0.7} />
      <Suspense fallback={null}>
        {hall.slots.map((slot) => (
          <LoopVolume
            key={slot.volume.href}
            slot={slot}
            page={slot.volume.href === picked ? page : 0}
            searching={searching}
            mode={slot.volume.href === picked && !reading ? "inspect" : "shelf"}
            onSelect={onPick}
            onTurn={onTurn}
          />
        ))}
        <HumanHands />
        <ReadyGate onReady={onReady} />
      </Suspense>
      <Plaques plaques={hall.plaques} />
      <Nook />
      <Register onOpen={onRegister} />
      {reading && pickedSlot ? (
        <Suspense fallback={null}>
          <group position={hall.seat.book}>
            <TableBook volume={pickedSlot.volume} page={page} onTurn={onTurn} />
          </group>
        </Suspense>
      ) : null}
      <Walker reading={reading} walls={hall.walls} floors={hall.floors} seat={hall.seat} />
      <AnchorTrack slot={pickedSlot} />
    </>
  );
}

export function LibraryRoom({
  picked,
  reading,
  searching,
  page,
  onPick,
  onTurn,
  onRegister,
  onReady,
  onProgress,
}: {
  picked: string | null;
  reading: boolean;
  searching: boolean;
  page: number;
  onPick: (href: string | null) => void;
  onTurn: (dir: 1 | -1) => void;
  onRegister: () => void;
  onReady: () => void;
  onProgress: (value: number) => void;
}) {
  const quality = libraryQuality();
  return (
    <Canvas
      className="h-full w-full touch-none"
      shadows={quality.shadows}
      dpr={quality.dpr}
      performance={{ min: quality.lean ? 0.5 : 0.8 }}
      camera={{ fov: 48, position: [SPAWN.x, EYE, SPAWN.z], near: 0.06, far: 40 }}
      gl={{
        antialias: quality.antialias,
        powerPreference: quality.lean ? "default" : "high-performance",
        alpha: false,
      }}
      onCreated={({ camera, gl }) => {
        camera.position.set(SPAWN.x, EYE, SPAWN.z);
        camera.lookAt(
          SPAWN.x - Math.sin(LOOK_YAW) * 6,
          EYE,
          SPAWN.z - Math.cos(LOOK_YAW) * 6,
        );
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.15;
      }}
      onPointerMissed={() => {
        if (librarySession.dragged || reading) return;
        onPick(null);
      }}
    >
      <Hall
        picked={picked}
        reading={reading}
        searching={searching}
        page={page}
        onPick={onPick}
        onTurn={onTurn}
        onRegister={onRegister}
        onReady={onReady}
      />
      <LoadWatch onProgress={onProgress} />
    </Canvas>
  );
}
