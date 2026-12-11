"use client";

import { useTexture } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { makeNamedCover } from "./cover-art";
import { VOLUMES, type Volume } from "./volumes";

const COVER_URLS = VOLUMES.map((volume) => volume.cover);

function rank(volume: Volume, query: string) {
  const q = query.trim().toLowerCase();
  if (!q) return 1;
  const title = volume.title.toLowerCase();
  const hay = `${title} ${volume.kind} ${volume.blurb}`.toLowerCase();
  if (title.startsWith(q)) return 5;
  if (title.includes(q)) return 4;
  if (hay.includes(q)) return 3;
  const parts = q.split(/\s+/).filter(Boolean);
  const hits = parts.filter((part) => hay.includes(part)).length;
  return hits === 0 ? 0 : hits / parts.length;
}

function ShelfRail({
  query,
  onChoose,
  onFeature,
}: {
  query: string;
  onChoose: (href: string) => void;
  onFeature: (title: string | null) => void;
}) {
  const groups = useRef<(THREE.Group | null)[]>([]);
  const queryRef = useRef(query);
  const featureRef = useRef<string | null>(null);
  const onFeatureRef = useRef(onFeature);
  queryRef.current = query;
  onFeatureRef.current = onFeature;

  const arts = useTexture(COVER_URLS);
  const books = useMemo(
    () =>
      VOLUMES.map((volume, index) => {
        const image = arts[index]?.image as CanvasImageSource | undefined;
        const faceMap = image ? makeNamedCover(image, volume) : null;
        const cloth = new THREE.MeshBasicMaterial({ color: volume.cloth, transparent: true, opacity: 0 });
        const pages = new THREE.MeshBasicMaterial({ color: "#f3ecdf", transparent: true, opacity: 0 });
        const face = new THREE.MeshBasicMaterial({ map: faceMap ?? undefined, transparent: true, opacity: 0 });
        return { volume, materials: [cloth, cloth, pages, cloth, face, cloth] as THREE.Material[] };
      }),
    [arts],
  );

  useEffect(() => {
    return () => {
      books.forEach((book) => {
        book.materials.forEach((material) => {
          const mapped = material as THREE.MeshBasicMaterial;
          mapped.map?.dispose();
          material.dispose();
        });
      });
    };
  }, [books]);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const q = queryRef.current.trim();
    const scored = VOLUMES.map((volume, index) => ({ index, score: rank(volume, q) })).sort(
      (a, b) => b.score - a.score || a.index - b.index,
    );
    const live = q ? scored.filter((item) => item.score > 0) : [];
    const placed = new Map<number, { x: number; y: number; z: number; s: number; fade: number }>();

    if (!q) {
      const span = VOLUMES.length * 0.64;
      const scroll = (clock.elapsedTime * 0.22) % span;
      VOLUMES.forEach((_, index) => {
        let x = index * 0.64 - scroll;
        x = ((x % span) + span) % span;
        x -= span / 2;
        const near = 1 - Math.min(1, Math.abs(x) / 1.05);
        placed.set(index, { x, y: 0, z: 0, s: 0.82 + near * 0.38, fade: 0.4 + near * 0.6 });
      });
    } else {
      live.forEach((item, order) => {
        const x = order === 0 ? 0 : (order % 2 === 1 ? 1 : -1) * Math.ceil(order / 2) * 0.66;
        placed.set(item.index, { x, y: 0, z: 0, s: order === 0 ? 1.22 : 0.9, fade: 1 });
      });
      scored
        .filter((item) => item.score === 0)
        .forEach((item, index) => {
          const x = (index % 2 === 0 ? -1 : 1) * (2.1 + index * 0.15);
          placed.set(item.index, { x, y: -0.55, z: 0, s: 0.55, fade: 0.08 });
        });
    }

    books.forEach((book, index) => {
      const group = groups.current[index];
      const target = placed.get(index);
      if (!group || !target) return;
      const arriving = group.position.z < -0.04;
      group.position.x = THREE.MathUtils.damp(group.position.x, target.x, arriving ? 7 : 8, dt);
      group.position.y = THREE.MathUtils.damp(group.position.y, target.y, arriving ? 7 : 8, dt);
      group.position.z = THREE.MathUtils.damp(group.position.z, 0, 8, dt);
      if (arriving) {
        group.rotation.y += dt * (index % 2 === 0 ? 2.2 : -2.2);
        group.rotation.x += dt * 0.8;
      } else {
        group.rotation.y = THREE.MathUtils.damp(group.rotation.y, 0, 4, dt);
        group.rotation.x = THREE.MathUtils.damp(group.rotation.x, 0, 4, dt);
        group.rotation.z = THREE.MathUtils.damp(group.rotation.z, 0, 4, dt);
      }
      const scale = THREE.MathUtils.damp(group.scale.x, target.s, 4.5, dt);
      group.scale.setScalar(Math.max(scale, 0.001));
      book.materials.forEach((material) => {
        material.opacity = THREE.MathUtils.damp(material.opacity, target.fade, 5, dt);
      });
    });

    let settled = groups.current.length > 0;
    let nearest = 0;
    let nearestAbs = Infinity;
    groups.current.forEach((group, index) => {
      if (!group) {
        settled = false;
        return;
      }
      if (group.position.z < -0.05) settled = false;
      if (group.position.y > -0.2 && Math.abs(group.position.x) < nearestAbs) {
        nearestAbs = Math.abs(group.position.x);
        nearest = index;
      }
    });
    const next = settled ? VOLUMES[nearest].title : null;
    if (next !== featureRef.current) {
      featureRef.current = next;
      onFeatureRef.current(next);
    }
  });

  return (
    <group>
      {books.map((book, index) => (
        <group
          key={book.volume.href}
          ref={(node) => {
            groups.current[index] = node;
          }}
          position={[(index - 4.5) * 0.28, index % 2 === 0 ? 0.12 : -0.08, -0.38]}
          rotation={[0.25, (index - 4.5) * 0.45, 0.12]}
        >
          <mesh
            material={book.materials}
            onClick={(event) => {
              event.stopPropagation();
              onChoose(book.volume.href);
            }}
            onPointerOver={(event) => {
              event.stopPropagation();
              document.body.classList.add("cursor-pointer");
            }}
            onPointerOut={() => document.body.classList.remove("cursor-pointer")}
          >
            <boxGeometry args={[0.48, 0.66, 0.05]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export function RegisterVisor({ onClose, onChoose }: { onClose: () => void; onChoose: (href: string) => void }) {
  const [query, setQuery] = useState("");
  const [feature, setFeature] = useState<string | null>(null);
  const best = VOLUMES.map((volume) => ({ volume, score: rank(volume, query) })).sort(
    (a, b) => b.score - a.score,
  )[0];
  const typed = query.trim().length > 0;
  const matched = typed && best && best.score > 0 ? best.volume : null;

  return (
    <div className="pointer-events-none absolute inset-0 z-40">
      <div className="pointer-events-auto relative mx-auto mt-12 w-[min(640px,86vw)]">
        <label className="block">
          <span className="font-loop-mono text-[10px] uppercase tracking-[0.2em] text-white/65">Library search</span>
          <input
            autoFocus
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search guides, tools, posts"
            className="mt-2 w-full rounded-full border border-white/30 bg-white/12 px-5 py-3 font-loop text-[15px] text-white outline-none backdrop-blur-xl placeholder:text-white/40"
          />
        </label>
      </div>
      <div className="pointer-events-auto relative mx-auto mt-2 h-[48vh] w-full max-w-5xl">
        <Canvas
          className="h-full w-full"
          camera={{ position: [0, 0.35, 2.55], fov: 36 }}
          gl={{ alpha: true, antialias: true }}
          onCreated={({ gl }) => {
            gl.setClearColor(0x000000, 0);
          }}
        >
          <ambientLight intensity={0.7} />
          <directionalLight position={[2, 4, 3]} intensity={1.4} />
          <Suspense fallback={null}>
            <ShelfRail query={query} onChoose={onChoose} onFeature={setFeature} />
          </Suspense>
        </Canvas>
      </div>
      <div className="pointer-events-auto relative mx-auto mt-2 w-[min(640px,86vw)] text-center">
        <p className="font-loop text-lg font-medium tracking-[-0.03em]">
          {matched ? matched.title : typed ? "Nothing on the shelf matches" : (feature ?? "Books are leaving the shelf")}
        </p>
        {matched ? (
          <p className="mt-1 font-loop-mono text-[10px] uppercase tracking-[0.16em] text-white/55">{matched.kind}</p>
        ) : null}
        <button
          type="button"
          onClick={onClose}
          className="mt-4 inline-flex h-8 items-center rounded-full border border-white/25 px-4 font-loop text-[12px] text-white/80 transition hover:text-white"
        >
          Close
        </button>
      </div>
    </div>
  );
}
