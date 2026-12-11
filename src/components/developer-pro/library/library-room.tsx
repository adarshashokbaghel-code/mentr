"use client";

import { Html, useGLTF, useTexture } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import {
  makeEndpaper,
  makeFillerMap,
  makeFrontFromArt,
  makeLeafMap,
  makeLinkedInPage,
  makePaperMap,
  makePlankMap,
  makePlaqueMap,
  makeRegisterMap,
  makeSpineFromArt,
} from "./cover-art";
import { HumanHands } from "./human-hand";
import { libraryQuality } from "./library-quality";
import { buildHall, CINEMA, HALL_DOORS, SCREEN, type Aabb, type FeaturedSlot, type Instance, type Seat, type TapeSlot } from "./hall-layout";
import { TAPES, tapeThumb, type Tape } from "./tapes";
import { readingSheets, volumeLiveSrc } from "./book-pages";
import { VOLUMES, librarySession, type Volume } from "./volumes";

const EYE = 1.62;
const RADIUS = 0.28;
const STEP = 0.38;
/** In the screening room, looking down the aisle so the screen is on the right and the cassettes are on the left. */
const SPAWN = { x: -0.85, z: 0.95 };
const LOOK_YAW = -0.34;
const LOOK_PITCH = -0.12;
const BOOK_H = 0.3;
const BOOK_D = 0.18;

type Mode = "shelf" | "inspect" | "read";

function overlaps(x: number, z: number, r: number, box: Aabb) {
  return x + r > box.min[0] && x - r < box.max[0] && z + r > box.min[2] && z - r < box.max[2];
}

function groundAt(x: number, z: number, feet: number, floors: Aabb[]) {
  let ground = 0;
  let found = false;
  for (const box of floors) {
    if (!overlaps(x, z, RADIUS * 0.65, box)) continue;
    const top = box.max[1];
    if (top > feet + STEP) continue;
    if (!found || top > ground) {
      ground = top;
      found = true;
    }
  }
  return found ? ground : 0;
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
      leaves: sheets.map((sheet, index) =>
        makeLeafMap({
          kicker: slot.volume.kind,
          title: slot.volume.title,
          body: sheet,
          folio: `${index + 1}`,
        }),
      ),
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
    const block = [cloth, cloth, edge, cloth, spine, cloth];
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
  watching,
  walls,
  floors,
  seat,
}: {
  reading: boolean;
  watching: boolean;
  walls: Aabb[];
  floors: Aabb[];
  seat: Seat;
}) {
  const { camera, gl } = useThree();
  const feet = useRef(new THREE.Vector3(SPAWN.x, 0, SPAWN.z));
  const yaw = useRef(LOOK_YAW);
  const pitch = useRef(LOOK_PITCH);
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
      if (down && (event.metaKey || event.ctrlKey || event.altKey)) return;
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
    const locked = reading || watching;
    if (watching && !reading) {
      lookDelta.current.x = 0;
      lookDelta.current.y = 0;
    }
    const take = 1 - Math.exp(-dt * 20);
    yaw.current -= lookDelta.current.x * 0.00215 * take;
    pitch.current = THREE.MathUtils.clamp(
      pitch.current - lookDelta.current.y * 0.0017 * take,
      -0.7,
      0.55,
    );
    lookDelta.current.x *= 1 - take;
    lookDelta.current.y *= 1 - take;

    mix.current = THREE.MathUtils.damp(mix.current, locked ? 1 : 0, 2.8, dt);
    if (locked) librarySession.wheel = 0;
    if (watching && !reading) {
      yaw.current = THREE.MathUtils.damp(yaw.current, -Math.PI / 2, 4, dt);
      pitch.current = THREE.MathUtils.damp(pitch.current, 0, 4, dt);
    }
    const held = librarySession.held;
    held.w = keys.current.has("KeyW") || keys.current.has("ArrowUp");
    held.a = keys.current.has("KeyA") || keys.current.has("ArrowLeft");
    held.s = keys.current.has("KeyS") || keys.current.has("ArrowDown");
    held.d = keys.current.has("KeyD") || keys.current.has("ArrowRight");

    if (!locked) {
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
      const nextX = THREE.MathUtils.clamp(feet.current.x + stepX, -7.4, 14.4);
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
    librarySession.yaw = yaw.current;

    const eye = feet.current.y + EYE + Math.sin(bob.current) * 0.012;
    walkPos.current.set(feet.current.x, eye, feet.current.z);
    walkLook.current.set(
      feet.current.x - Math.sin(yaw.current) * 6,
      eye + Math.sin(pitch.current) * 6,
      feet.current.z - Math.cos(yaw.current) * 6,
    );

    const sit = reading ? seat : CINEMA;
    if (locked) {
      feet.current.x = THREE.MathUtils.damp(feet.current.x, sit.stand[0], 4, dt);
      feet.current.z = THREE.MathUtils.damp(feet.current.z, sit.stand[2], 4, dt);
      readPos.current.set(sit.eye[0], sit.eye[1], sit.eye[2]);
      readLook.current.set(sit.look[0], sit.look[1], sit.look[2]);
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

function AnchorTrack({ slot, tape }: { slot: FeaturedSlot | null; tape: [number, number, number] | null }) {
  const { camera, gl } = useThree();
  const point = useRef(new THREE.Vector3());

  useFrame(() => {
    const anchor = librarySession.anchor;
    if (tape) {
      point.current.set(tape[0] + 0.22, tape[1], tape[2]);
    } else if (slot) {
      point.current.set(slot.position[0] + slot.aisle[0] * 0.12, slot.position[1], slot.position[2]);
    } else {
      anchor.visible = false;
      return;
    }
    point.current.project(camera);
    const rect = gl.domElement.getBoundingClientRect();
    anchor.x = rect.left + (point.current.x * 0.5 + 0.5) * rect.width;
    anchor.y = rect.top + (-point.current.y * 0.5 + 0.5) * rect.height;
    anchor.visible = point.current.z < 1;
  });

  return null;
}

function faceCopy(volume: Volume, spread: number, side: 0 | 1) {
  if (volume.videos) {
    const film = volume.videos[spread];
    return {
      kicker: "Hash and Hashmap",
      title: film?.title ?? volume.title,
      body: film?.note ?? volume.blurb,
      folio: String(spread + 1),
    };
  }
  const index = spread * 2 + side;
  const text = readingSheets(volume)[index] ?? volume.blurb;
  return {
    kicker: volume.kind,
    title: index === 0 ? volume.title : "",
    body: text,
    folio: String(index + 1),
  };
}

function YouTubeFace({ film, folio }: { film: { id: string; title: string; note: string }; folio: string }) {
  return (
    <article className="flex h-[250px] w-[180px] flex-col bg-[#f6f1e6] px-2 py-2 text-[#23180f]">
      <p className="px-1 font-loop-mono text-[9px] uppercase tracking-[0.16em] text-[#8a6434]">YouTube</p>
      <div className="mt-1 overflow-hidden bg-black">
        <iframe
          key={film.id}
          title={film.title}
          src={`https://www.youtube-nocookie.com/embed/${film.id}?rel=0`}
          className="pointer-events-auto h-[100px] w-full bg-black"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
        />
      </div>
      <div className="mt-1.5 flex items-start gap-1.5 px-1">
        <span className="mt-0.5 h-5 w-5 shrink-0 rounded-full bg-[#ff0000]" />
        <span>
          <span className="block font-loop text-[11px] font-semibold leading-4">{film.title}</span>
          <span className="block font-loop text-[10px] text-[#606060]">Hash and Hashmap</span>
        </span>
      </div>
      <p className="mt-1 px-1 font-loop text-[10px] leading-4 text-[#23180f]/80">{film.note}</p>
      <p className="mt-auto text-center font-loop text-[10px] text-[#8a6434]">{folio}</p>
    </article>
  );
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
  const sheet = useRef<THREE.Group>(null);
    const shown = useRef(0);
    const flip = useRef(0);
    const open = useRef(0);
    const opened = useRef(false);
    const [spread, setSpread] = useState(0);
  const [openEnough, setOpenEnough] = useState(false);
  const film = volume.videos?.[spread] ?? null;
  const linkedin = volume.kind === "Post";
  const liveSrc = volumeLiveSrc(volume);
  const maps = useMemo(() => {
    const image = art.image as CanvasImageSource;
    const faces = readingSheets(volume);
    const leaves = linkedin || liveSrc
      ? []
      : volume.videos
        ? volume.videos.map((_, index) => makeLeafMap(faceCopy(volume, index, 0)))
        : faces.map((_, index) => makeLeafMap(faceCopy(volume, Math.floor(index / 2), (index % 2) as 0 | 1)));
    return {
      front: makeFrontFromArt(image, volume),
      inside: makeEndpaper(volume),
      paper: makePaperMap(),
      profile: linkedin ? makeLinkedInPage("profile") : null,
      about: linkedin ? makeLinkedInPage("about") : null,
      leaves,
    };
  }, [art, linkedin, liveSrc, volume]);
  const mats = useMemo(() => {
    const cloth = new THREE.MeshStandardMaterial({ color: volume.cloth, roughness: 0.7 });
    const front = basic(maps.front);
    const inside = basic(maps.inside);
    if (maps.inside) {
      maps.inside.center.set(0.5, 0.5);
      maps.inside.rotation = Math.PI;
    }
    const paper = basic(maps.paper, true);
    const profile = basic(maps.profile);
    const about = basic(maps.about);
    const left = basic(maps.leaves[0] ?? maps.profile, true);
    const right = basic(maps.leaves[1] ?? maps.about, true);
    paper.side = THREE.DoubleSide;
    paper.opacity = 0;
    const coverFaces = [cloth, cloth, front, inside, cloth, cloth];
    return { cloth, front, inside, paper, profile, about, left, right, coverFaces };
  }, [maps, volume.cloth]);

  useEffect(() => {
    return () => {
      librarySession.pageTurn = 0;
      maps.front?.dispose();
      maps.inside?.dispose();
      maps.paper?.dispose();
      maps.profile?.dispose();
      maps.about?.dispose();
      maps.leaves.forEach((leaf) => leaf?.dispose());
      [mats.cloth, mats.front, mats.inside, mats.paper, mats.profile, mats.about, mats.left, mats.right].forEach((material) =>
        material.dispose(),
      );
    };
  }, [maps, mats]);

  useEffect(() => {
    if (linkedin) {
      if (maps.profile) mats.left.map = maps.profile;
      if (maps.about) mats.right.map = maps.about;
    } else if (volume.videos) {
      const note = maps.leaves[spread];
      if (note) mats.left.map = note;
    } else {
      const leftMap = maps.leaves[spread * 2];
      const rightMap = maps.leaves[spread * 2 + 1];
      if (leftMap) mats.left.map = leftMap;
      if (rightMap) mats.right.map = rightMap;
    }
    mats.left.needsUpdate = true;
    mats.right.needsUpdate = true;
    mats.right.opacity = volume.videos ? 0 : 1;
  }, [linkedin, maps, mats, spread, volume.videos]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    open.current = Math.min(1, open.current + dt * 3.2);
    const eased = 1 - (1 - open.current) ** 3;
    if (cover.current) cover.current.rotation.z = eased * Math.PI;
    if (eased > 0.7 && !opened.current) {
      opened.current = true;
      setOpenEnough(true);
    }
    if (page !== shown.current && flip.current === 0) flip.current = 0.001;
    if (flip.current > 0) {
      flip.current = Math.min(1, flip.current + dt * 2.1);
      if (flip.current >= 1) {
        shown.current = page;
        flip.current = 0;
        setSpread(page);
      }
    }
    librarySession.pageTurn = flip.current;
    if (sheet.current) {
      const lift = Math.sin(flip.current * Math.PI);
      sheet.current.rotation.z = flip.current * Math.PI;
      sheet.current.rotation.x = lift * 0.55;
      sheet.current.visible = flip.current > 0.02 && flip.current < 0.98;
    }
    mats.paper.opacity = flip.current > 0.02 && flip.current < 0.98 ? 1 : 0;
  });

  const pageTurn = (dir: 1 | -1) => {
    if (flip.current > 0) return;
    onTurn(dir);
  };

  return (
    <group>
      <mesh position={[0, 0.004, 0]}>
        <boxGeometry args={[0.4, 0.012, 0.25]} />
        <meshStandardMaterial color={volume.cloth} roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.014, 0]}>
        <boxGeometry args={[0.018, 0.02, 0.24]} />
        <meshStandardMaterial color={volume.cloth} roughness={0.55} />
      </mesh>
      <mesh
        position={[-0.095, 0.02, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={mats.left}
        visible={!liveSrc}
        onClick={(event) => {
          event.stopPropagation();
          pageTurn(-1);
        }}
      >
        <planeGeometry args={[0.18, 0.23]} />
      </mesh>
      <mesh
        position={[0.095, 0.02, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={mats.right}
        visible={!liveSrc}
        onClick={(event) => {
          event.stopPropagation();
          pageTurn(1);
        }}
      >
        <planeGeometry args={[0.18, 0.23]} />
      </mesh>
      {openEnough && liveSrc ? (
        <group position={[0.02, 0.2, 0.01]} rotation={[-0.98, 0, 0]}>
          <mesh position={[0, 0, -0.01]}>
            <boxGeometry args={[0.72, 0.5, 0.016]} />
            <meshStandardMaterial color="#1c1c1e" metalness={0.55} roughness={0.32} />
          </mesh>
          <Html
            transform
            occlude={false}
            position={[0, 0, 0.004]}
            distanceFactor={0.38}
            zIndexRange={[30, 0]}
            className="pointer-events-none"
          >
            <div className="relative">
              <iframe
                title={volume.title}
                src={liveSrc}
                className="pointer-events-auto h-[640px] w-[920px] border-0 bg-white shadow-[0_12px_40px_rgba(0,0,0,0.35)]"
              />
              <div className="pointer-events-none absolute top-1/2 -right-16 flex -translate-y-1/2 flex-col items-center gap-2 text-white">
                <span
                  className="library-nudge-up grid h-10 w-10 place-items-center rounded-full bg-black/75 text-[18px] shadow-lg"
                >
                  ↑
                </span>
                <span className="rounded-full bg-black/70 px-2 py-1 font-sans text-[11px] tracking-wide">Scroll</span>
                <span
                  className="library-nudge-down grid h-10 w-10 place-items-center rounded-full bg-black/75 text-[18px] shadow-lg"
                >
                  ↓
                </span>
              </div>
            </div>
          </Html>
        </group>
      ) : null}
      {openEnough && film ? (
        <Html
          transform
          occlude={false}
          position={[0.095, 0.03, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          distanceFactor={0.36}
          zIndexRange={[30, 0]}
          className="pointer-events-none"
        >
          <YouTubeFace film={film} folio={String(spread + 1)} />
        </Html>
      ) : null}
      <group ref={sheet} position={[0, 0.03, 0]}>
        <mesh position={[0.09, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mats.paper}>
          <planeGeometry args={[0.17, 0.22]} />
        </mesh>
      </group>
      <group ref={cover} position={[-0.2, 0.02, 0]}>
        <mesh position={[0.09, 0, 0]} material={mats.coverFaces}>
          <boxGeometry args={[0.175, 0.006, 0.23]} />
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
  onActivate,
}: {
  seat: [number, number, number];
  back: [number, number, number];
  color: string;
  leg: string;
  onActivate?: () => void;
}) {
  const corners: [number, number][] = [
    [-0.18, -0.15],
    [0.18, -0.15],
    [-0.18, 0.15],
    [0.18, 0.15],
  ];
  const activate = (event: { stopPropagation: () => void }) => {
    event.stopPropagation();
    if (librarySession.dragged || !onActivate) return;
    onActivate();
  };
  return (
    <group>
      <mesh
        position={seat}
        castShadow
        onClick={onActivate ? activate : undefined}
        onPointerOver={
          onActivate
            ? (event) => {
                event.stopPropagation();
                document.body.classList.add("cursor-pointer");
              }
            : undefined
        }
        onPointerOut={onActivate ? () => document.body.classList.remove("cursor-pointer") : undefined}
      >
        <boxGeometry args={[0.46, 0.06, 0.42]} />
        <meshStandardMaterial color={color} roughness={0.72} />
      </mesh>
      <mesh position={back} castShadow onClick={onActivate ? activate : undefined}>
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

function ReadingRoom() {
  const floor = -2.2;
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[7.15, 0.02, -1.15]} receiveShadow>
        <planeGeometry args={[4.7, 4.5]} />
        <meshStandardMaterial color="#c4aa8c" roughness={0.94} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[5.1, 0.02, -5.8]} receiveShadow>
        <planeGeometry args={[1.3, 1.8]} />
        <meshStandardMaterial color="#c4aa8c" roughness={0.94} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[11.2, floor + 0.02, -5.9]} receiveShadow>
        <planeGeometry args={[4.6, 5.6]} />
        <meshStandardMaterial color="#6e342c" roughness={1} />
      </mesh>
      <pointLight position={[7.2, 1.9, -1.15]} intensity={7} distance={7} color="#ffe2bf" />
      <pointLight position={[11.3, floor + 1.8, -5.9]} intensity={12} distance={10} color="#ffe2bf" />
      {[
        { x: 10.15, z: -7.4 },
        { x: 12.45, z: -4.5 },
      ].map((table) => (
        <group key={`${table.x}-${table.z}`}>
          <mesh position={[table.x, floor + 0.74, table.z]}>
            <boxGeometry args={[1.15, 0.045, 0.62]} />
            <meshStandardMaterial color="#8d5e38" roughness={0.55} />
          </mesh>
          {[
            [-0.48, -0.24],
            [0.48, -0.24],
            [-0.48, 0.24],
            [0.48, 0.24],
          ].map(([x, z]) => (
            <mesh key={`${x}-${z}`} position={[table.x + x, floor + 0.36, table.z + z]}>
              <boxGeometry args={[0.05, 0.7, 0.05]} />
              <meshStandardMaterial color="#3a2416" roughness={0.7} />
            </mesh>
          ))}
          <group position={[table.x, floor + 0.785, table.z]} rotation={[0, 0.18, 0]}>
            <mesh position={[-0.105, 0.012, 0]} rotation={[0, 0, 0.07]}>
              <boxGeometry args={[0.2, 0.008, 0.26]} />
              <meshBasicMaterial color="#f4efe4" />
            </mesh>
            <mesh position={[0.105, 0.012, 0]} rotation={[0, 0, -0.07]}>
              <boxGeometry args={[0.2, 0.008, 0.26]} />
              <meshBasicMaterial color="#f7f3ea" />
            </mesh>
            <mesh position={[0, 0.006, 0]}>
              <boxGeometry args={[0.018, 0.014, 0.26]} />
              <meshStandardMaterial color="#6a4030" roughness={0.7} />
            </mesh>
          </group>
        </group>
      ))}
      {[
        [10.15, -8.05, -8.28],
        [10.15, -6.75, -6.52],
        [12.45, -5.15, -5.38],
        [12.45, -3.85, -3.62],
      ].map(([x, z, backZ]) => (
        <group key={`chair-${x}-${z}`}>
          <mesh position={[x, floor + 0.46, z]}>
            <boxGeometry args={[0.46, 0.06, 0.42]} />
            <meshStandardMaterial color="#4e382f" roughness={0.72} />
          </mesh>
          <mesh position={[x, floor + 0.72, backZ]}>
            <boxGeometry args={[0.46, 0.42, 0.045]} />
            <meshStandardMaterial color="#4e382f" roughness={0.72} />
          </mesh>
          {[
            [-0.18, -0.15],
            [0.18, -0.15],
            [-0.18, 0.15],
            [0.18, 0.15],
          ].map(([dx, dz]) => (
            <mesh key={`${dx}-${dz}`} position={[x + dx, floor + 0.22, z + dz]}>
              <boxGeometry args={[0.035, 0.44, 0.035]} />
              <meshStandardMaterial color="#3a2416" roughness={0.68} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

function Plaques({ plaques }: { plaques: { label: string; position: [number, number, number]; rotY: number; size?: [number, number] }[] }) {
  const maps = useMemo(() => plaques.map((plaque) => makePlaqueMap(plaque.label)), [plaques]);
  useEffect(() => {
    return () => maps.forEach((map) => map?.dispose());
  }, [maps]);
  return (
    <>
      {plaques.map((plaque, index) => (
        <mesh key={plaque.label} position={plaque.position} rotation={[0, plaque.rotY, 0]}>
          <planeGeometry args={plaque.size ?? [0.3, 0.062]} />
          <meshBasicMaterial map={maps[index] ?? undefined} color="#ffffff" />
        </mesh>
      ))}
    </>
  );
}

function FloorArrow({ position, rotY }: { position: [number, number, number]; rotY: number }) {
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh position={[0, 0, 0.02]} rotation={[-Math.PI / 2, 0, 0.55]}>
        <planeGeometry args={[0.22, 0.04]} />
        <meshBasicMaterial color="#e8d6b0" />
      </mesh>
      <mesh position={[0, 0, 0.02]} rotation={[-Math.PI / 2, 0, -0.55]}>
        <planeGeometry args={[0.22, 0.04]} />
        <meshBasicMaterial color="#e8d6b0" />
      </mesh>
    </group>
  );
}

function RelicBook({
  position,
  onClaim,
}: {
  position: [number, number, number];
  onClaim: (href: string) => void;
}) {
  const volume = VOLUMES.find((item) => item.kind === "Post") ?? VOLUMES[0];
  const art = useTexture(volume.cover);
  const group = useRef<THREE.Group>(null);
  const spin = useRef(0);
  const map = useMemo(() => makeFrontFromArt(art.image as CanvasImageSource, volume), [art, volume]);
  const materials = useMemo(() => {
    const cloth = new THREE.MeshStandardMaterial({ color: volume.cloth, roughness: 0.6, emissive: "#0a66c2", emissiveIntensity: 0.18 });
    const face = basic(map);
    return [cloth, cloth, cloth, cloth, face, face];
  }, [map, volume.cloth]);

  useEffect(() => {
    return () => {
      map?.dispose();
      materials.forEach((material) => material.dispose());
    };
  }, [map, materials]);

  useFrame((_, delta) => {
    const node = group.current;
    if (!node) return;
    spin.current += delta;
    node.position.y = Math.sin(spin.current * 2.4) * 0.08;
    node.rotation.y = spin.current * 0.9;
  });

  if (!volume) return null;

  return (
    <group position={[position[0], position[1], position[2]]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.9, 0]}>
        <ringGeometry args={[0.12, 0.28, 28]} />
        <meshBasicMaterial color="#ffb15a" transparent opacity={0.9} />
      </mesh>
      <mesh position={[0, -0.48, 0]}>
        <cylinderGeometry args={[0.03, 0.12, 0.95, 12, 1, true]} />
        <meshBasicMaterial color="#ffd7a1" transparent opacity={0.28} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
      {[0, 1, 2].map((index) => (
        <mesh key={index} position={[0, -0.78 + index * 0.06, 0]} rotation={[0, index * 0.7, 0]}>
          <coneGeometry args={[0.07 - index * 0.015, 0.14, 7]} />
          <meshBasicMaterial color={index === 2 ? "#ffe7c2" : "#ff7a32"} transparent opacity={0.9} />
        </mesh>
      ))}
      <pointLight position={[0, -0.2, 0]} intensity={10} distance={4.2} color="#ffb15a" />
      <group ref={group}>
        <mesh
          material={materials}
          onClick={(event) => {
            event.stopPropagation();
            onClaim(volume.href);
          }}
          onPointerOver={(event) => {
            event.stopPropagation();
            document.body.classList.add("cursor-pointer");
          }}
          onPointerOut={() => document.body.classList.remove("cursor-pointer")}
        >
          <boxGeometry args={[0.32, 0.44, 0.06]} />
        </mesh>
      </group>
    </group>
  );
}

function PlayMark() {
  const tri = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-0.012, 0.022);
    shape.lineTo(-0.012, -0.022);
    shape.lineTo(0.02, 0);
    shape.closePath();
    return new THREE.ShapeGeometry(shape);
  }, []);
  useEffect(() => () => tri.dispose(), [tri]);
  return (
    <group>
      <mesh position={[0, 0, -0.001]}>
        <circleGeometry args={[0.078, 32]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.45} depthWrite={false} />
      </mesh>
      <mesh>
        <circleGeometry args={[0.062, 32]} />
        <meshBasicMaterial color="#ff0033" />
      </mesh>
      <mesh position={[0.004, 0, 0.002]} geometry={tri}>
        <meshBasicMaterial color="#ffffff" side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

function titleTexture(title: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 72;
  const draw = canvas.getContext("2d");
  if (!draw) return null;
  draw.fillStyle = "#101010";
  draw.fillRect(0, 0, canvas.width, canvas.height);
  draw.fillStyle = "#f4f4f4";
  draw.font = "600 22px ui-sans-serif, system-ui, sans-serif";
  draw.textBaseline = "middle";
  let text = title;
  while (text.length > 2 && draw.measureText(text).width > 480) text = text.slice(0, -2);
  if (text !== title) text = `${text.slice(0, -1)}…`;
  draw.fillText(text, 18, 36);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

function Cassette({
  tape,
  slot,
  playing,
  onPlay,
}: {
  tape: Tape;
  slot: TapeSlot;
  playing: boolean;
  onPlay: (id: string) => void;
}) {
  const map = useTexture(tapeThumb(tape.id));
  const group = useRef<THREE.Group>(null);
  const point = useRef(new THREE.Vector3());
  const [hot, setHot] = useState(false);
  const [label, setLabel] = useState<THREE.CanvasTexture | null>(null);
  const { camera, gl } = useThree();
  useEffect(() => {
    const texture = titleTexture(tape.title);
    setLabel(texture);
    return () => texture?.dispose();
  }, [tape.title]);
  useLayoutEffect(() => {
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 8;
  }, [map]);
  useFrame((_, delta) => {
    const node = group.current;
    if (!node) return;
    const pull = playing ? 0.14 : hot ? 0.07 : 0;
    node.position.z = THREE.MathUtils.damp(node.position.z, pull, 8, Math.min(delta, 0.05));
    const preview = librarySession.preview;
    if (!hot) {
      if (preview.id === tape.id) preview.on = false;
      return;
    }
    point.current.set(slot.position[0], slot.position[1], slot.position[2]);
    point.current.project(camera);
    const rect = gl.domElement.getBoundingClientRect();
    preview.id = tape.id;
    preview.x = rect.left + (point.current.x * 0.5 + 0.5) * rect.width;
    preview.y = rect.top + (-point.current.y * 0.5 + 0.5) * rect.height;
    preview.on = point.current.z < 1;
  });
  return (
    <group position={slot.position} rotation={[0, slot.rotY, 0]}>
      <group ref={group}>
        <mesh
          castShadow
          onClick={(event) => {
            event.stopPropagation();
            if (librarySession.dragged) return;
            onPlay(tape.id);
          }}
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
          <boxGeometry args={[0.64, 0.46, 0.045]} />
          <meshStandardMaterial color={playing ? "#1a0505" : "#0c0c0c"} roughness={0.4} metalness={0.35} />
        </mesh>
        <mesh position={[0, 0, -0.012]}>
          <boxGeometry args={[0.68, 0.5, 0.02]} />
          <meshStandardMaterial color={playing ? "#ff0000" : "#2a2118"} metalness={0.55} roughness={0.38} />
        </mesh>
        <mesh position={[0, 0.055, 0.02]}>
          <boxGeometry args={[0.6, 0.34, 0.008]} />
          <meshStandardMaterial color="#161616" metalness={0.45} roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.055, 0.026]}>
          <planeGeometry args={[0.56, 0.315]} />
          <meshBasicMaterial map={map} toneMapped={false} />
        </mesh>
        <group position={[0, 0.055, 0.032]}>
          <PlayMark />
        </group>
        {label ? (
          <mesh position={[0, -0.155, 0.024]}>
            <planeGeometry args={[0.58, 0.07]} />
            <meshBasicMaterial map={label} />
          </mesh>
        ) : null}
        <mesh position={[0, -0.108, 0.025]}>
          <planeGeometry args={[0.58, 0.012]} />
          <meshBasicMaterial color="#ff0000" />
        </mesh>
      </group>
    </group>
  );
}

function CinemaScreen({ filmId }: { filmId: string | null }) {
  const map = useTexture(tapeThumb(filmId ?? TAPES[0].id));
  useLayoutEffect(() => {
    map.colorSpace = THREE.SRGBColorSpace;
  }, [map]);
  return (
    <group position={SCREEN.center} rotation={[0, -Math.PI / 2, 0]}>
      <mesh position={[0, 0, -0.04]}>
        <boxGeometry args={[SCREEN.width + 0.24, SCREEN.height + 0.24, 0.06]} />
        <meshStandardMaterial color="#0c0c0c" metalness={0.62} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0, 0.012]}>
        <planeGeometry args={[SCREEN.width, SCREEN.height]} />
        <meshBasicMaterial map={filmId ? map : undefined} color={filmId ? "#ffffff" : "#070709"} />
      </mesh>
    </group>
  );
}

function adj3(m: number[]) {
  return [
    m[4] * m[8] - m[5] * m[7],
    m[2] * m[7] - m[1] * m[8],
    m[1] * m[5] - m[2] * m[4],
    m[5] * m[6] - m[3] * m[8],
    m[0] * m[8] - m[2] * m[6],
    m[2] * m[3] - m[0] * m[5],
    m[3] * m[7] - m[4] * m[6],
    m[1] * m[6] - m[0] * m[7],
    m[0] * m[4] - m[1] * m[3],
  ];
}

function mul3(a: number[], b: number[]) {
  const c = Array<number>(9).fill(0);
  for (let i = 0; i < 3; i += 1) {
    for (let j = 0; j < 3; j += 1) {
      c[3 * i + j] = a[3 * i] * b[j] + a[3 * i + 1] * b[3 + j] + a[3 * i + 2] * b[6 + j];
    }
  }
  return c;
}

function mulv(m: number[], v: number[]) {
  return [
    m[0] * v[0] + m[1] * v[1] + m[2] * v[2],
    m[3] * v[0] + m[4] * v[1] + m[5] * v[2],
    m[6] * v[0] + m[7] * v[1] + m[8] * v[2],
  ];
}

function basisToPoints(x1: number, y1: number, x2: number, y2: number, x3: number, y3: number, x4: number, y4: number) {
  const m = [x1, x2, x3, y1, y2, y3, 1, 1, 1];
  const v = mulv(adj3(m), [x4, y4, 1]);
  return mul3(m, [v[0], 0, 0, 0, v[1], 0, 0, 0, v[2]]);
}

/** Maps a 960×540 rectangle onto the wall screen, so the picture stays on the wall. */
function wallMatrix(tl: number[], tr: number[], bl: number[], br: number[]) {
  const w = 960;
  const h = 540;
  const from = basisToPoints(0, 0, w, 0, 0, h, w, h);
  const to = basisToPoints(tl[0], tl[1], tr[0], tr[1], bl[0], bl[1], br[0], br[1]);
  const t = mul3(to, adj3(from));
  const n = t[8] || 1;
  for (let i = 0; i < 9; i += 1) t[i] /= n;
  return `matrix3d(${t[0]},${t[3]},0,${t[6]},${t[1]},${t[4]},0,${t[7]},0,0,1,0,${t[2]},${t[5]},0,${t[8]})`;
}

function ScreenProject({ filmOn }: { filmOn: boolean }) {
  const { camera, gl } = useThree();
  const corner = useRef(new THREE.Vector3());
  const forward = useRef(new THREE.Vector3());
  const aim = useRef(new THREE.Vector3());
  const corners = useMemo(() => {
    const [x, y, z] = SCREEN.center;
    const hw = SCREEN.width / 2;
    const hh = SCREEN.height / 2;
    return {
      tl: new THREE.Vector3(x, y + hh, z - hw),
      tr: new THREE.Vector3(x, y + hh, z + hw),
      bl: new THREE.Vector3(x, y - hh, z - hw),
      br: new THREE.Vector3(x, y - hh, z + hw),
    };
  }, []);

  useFrame(() => {
    const box = librarySession.screen;
    if (!filmOn) {
      box.on = false;
      return;
    }
    const rect = gl.domElement.getBoundingClientRect();
    const project = (point: THREE.Vector3) => {
      corner.current.copy(point).project(camera);
      return {
        behind: corner.current.z > 1,
        x: (corner.current.x * 0.5 + 0.5) * rect.width,
        y: (-corner.current.y * 0.5 + 0.5) * rect.height,
      };
    };
    const tl = project(corners.tl);
    const tr = project(corners.tr);
    const bl = project(corners.bl);
    const br = project(corners.br);
    aim.current.set(SCREEN.center[0], SCREEN.center[1], SCREEN.center[2]).sub(camera.position).normalize();
    camera.getWorldDirection(forward.current);
    const looking = forward.current.dot(aim.current) > 0.2;
    const xs = [tl.x, tr.x, bl.x, br.x];
    const ys = [tl.y, tr.y, bl.y, br.y];
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);
    const overlapW = Math.min(maxX, rect.width) - Math.max(minX, 0);
    const overlapH = Math.min(maxY, rect.height) - Math.max(minY, 0);
    const onWall =
      looking &&
      !tl.behind &&
      !tr.behind &&
      !bl.behind &&
      !br.behind &&
      overlapW > 32 &&
      overlapH > 24;
    if (!onWall) {
      box.on = false;
      return;
    }
    box.transform = wallMatrix([tl.x, tl.y], [tr.x, tr.y], [bl.x, bl.y], [br.x, br.y]);
    box.on = true;
  });

  return null;
}

const LOUNGE_URL = "/library/chair/lounge.gltf";
useGLTF.preload(LOUNGE_URL);

function RestChair({ onSit, seated }: { onSit: () => void; seated: boolean }) {
  const { scene } = useGLTF(LOUNGE_URL);
  const model = useMemo(() => {
    const copy = scene.clone(true);
    copy.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (!mesh.isMesh) return;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
    });
    return copy;
  }, [scene]);
  const activate = (event: { stopPropagation: () => void }) => {
    event.stopPropagation();
    if (librarySession.dragged) return;
    onSit();
  };
  return (
    <group position={[1.02, 0, SCREEN.center[2]]} rotation={[0, Math.PI / 2, 0]}>
      <primitive
        object={model}
        onClick={activate}
        onPointerOver={(event: { stopPropagation: () => void }) => {
          event.stopPropagation();
          document.body.classList.add("cursor-pointer");
        }}
        onPointerOut={() => document.body.classList.remove("cursor-pointer")}
      />
      {seated ? null : (
        <Html position={[0, 1.35, 0.15]} center distanceFactor={1.8} zIndexRange={[12, 0]}>
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              onSit();
            }}
            className="whitespace-nowrap rounded-full border border-white/40 bg-[#16130f]/90 px-3 py-1.5 font-loop text-[13px] font-medium text-[#e8d6b0] shadow-[0_8px_24px_rgba(0,0,0,0.45)]"
          >
            Sit and watch
          </button>
        </Html>
      )}
    </group>
  );
}

function Hall({
  picked,
  reading,
  searching,
  page,
  filmId,
  seated,
  onPick,
  onTurn,
  onRegister,
  onClaim,
  onReady,
  onPlay,
  onSit,
}: {
  picked: string | null;
  reading: boolean;
  searching: boolean;
  page: number;
  filmId: string | null;
  seated: boolean;
  onPick: (href: string | null) => void;
  onTurn: (dir: 1 | -1) => void;
  onRegister: () => void;
  onClaim: (href: string) => void;
  onReady: () => void;
  onPlay: (id: string) => void;
  onSit: () => void;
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
  const tapeIndex = TAPES.findIndex((tape) => tape.id === filmId);
  const tapePoint = tapeIndex >= 0 ? (hall.tapes[tapeIndex]?.position ?? null) : null;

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
      <mesh position={[4.48, 1.7, -10.8]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[5, 3.5]} />
        <meshStandardMaterial color="#3a2a20" roughness={1} />
      </mesh>
      <mesh position={[0, 3.48, -5]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[9.2, 17]} />
        <meshStandardMaterial color="#241c16" roughness={1} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.4, 0.02, SCREEN.center[2]]}>
        <planeGeometry args={[4.4, 3.8]} />
        <meshStandardMaterial color="#14110f" roughness={1} />
      </mesh>
      <pointLight position={[2.15, 2.2, SCREEN.center[2]]} intensity={9} distance={8} color="#d7e4ff" />
      <pointLight position={[-2.1, 1.7, SCREEN.center[2]]} intensity={14} distance={8} color="#fff4e4" />

      <ReadingRoom />
      <FloorArrow position={[0, 0.03, -7.55]} rotY={Math.PI} />
      <FloorArrow position={[3.15, 0.03, (HALL_DOORS.stacks.z0 + HALL_DOORS.stacks.z1) / 2]} rotY={Math.PI / 2} />
      <FloorArrow position={[3.15, 0.03, (HALL_DOORS.reading.z0 + HALL_DOORS.reading.z1) / 2]} rotY={Math.PI / 2} />
      <RelicBook position={hall.relic.position} onClaim={onClaim} />
      <Instances items={hall.wood} roughness={0.78} />
      <Instances items={hall.books} map={filler} roughness={0.7} />
      <Suspense fallback={null}>
        {hall.slots.map((slot) => (
          <LoopVolume
            key={`${slot.volume.href}-${slot.position.join("-")}`}
            slot={slot}
            page={slot.volume.href === picked ? page : 0}
            searching={searching}
            mode={slot.volume.href === picked && !reading ? "inspect" : "shelf"}
            onSelect={onPick}
            onTurn={onTurn}
          />
        ))}
        {hall.tapes.map((slot, index) => {
          const tape = TAPES[index];
          if (!tape) return null;
          return (
            <Cassette
              key={tape.id}
              tape={tape}
              slot={slot}
              playing={tape.id === filmId}
              onPlay={onPlay}
            />
          );
        })}
        <CinemaScreen filmId={filmId} />
        <HumanHands />
        <ReadyGate onReady={onReady} />
      </Suspense>
      <RestChair onSit={onSit} seated={seated} />
      <ScreenProject filmOn={Boolean(filmId)} />
      <Plaques plaques={hall.plaques} />
      <group position={[7.15, 0, 1.05]}>
        <Nook />
        <Register onOpen={onRegister} />
      </group>
      {reading && pickedSlot ? (
        <Suspense fallback={null}>
          <group position={hall.seat.book}>
            <TableBook volume={pickedSlot.volume} page={page} onTurn={onTurn} />
          </group>
        </Suspense>
      ) : null}
      <Walker reading={reading} watching={seated} walls={hall.walls} floors={hall.floors} seat={hall.seat} />
      <AnchorTrack slot={filmId ? null : pickedSlot} tape={tapePoint} />
    </>
  );
}

export function LibraryRoom({
  picked,
  reading,
  searching,
  page,
  filmId,
  seated,
  onPick,
  onTurn,
  onRegister,
  onClaim,
  onReady,
  onProgress,
  onPlay,
  onSit,
}: {
  picked: string | null;
  reading: boolean;
  searching: boolean;
  page: number;
  filmId: string | null;
  seated: boolean;
  onPick: (href: string | null) => void;
  onTurn: (dir: 1 | -1) => void;
  onRegister: () => void;
  onClaim: (href: string) => void;
  onReady: () => void;
  onProgress: (value: number) => void;
  onPlay: (id: string) => void;
  onSit: () => void;
}) {
  const quality = libraryQuality();
  return (
    <>
      <style>{`@keyframes library-nudge-up{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}.library-nudge-up{animation:library-nudge-up 1.15s ease-in-out infinite}@keyframes library-nudge-down{0%,100%{transform:translateY(0)}50%{transform:translateY(8px)}}.library-nudge-down{animation:library-nudge-down 1.15s ease-in-out infinite}`}</style>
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
          EYE + Math.sin(LOOK_PITCH) * 6,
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
        filmId={filmId}
        seated={seated}
        onPick={onPick}
        onTurn={onTurn}
        onRegister={onRegister}
        onClaim={onClaim}
        onReady={onReady}
        onPlay={onPlay}
        onSit={onSit}
      />
      <LoadWatch onProgress={onProgress} />
    </Canvas>
    </>
  );
}
