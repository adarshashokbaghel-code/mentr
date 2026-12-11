"use client";

import { useGLTF } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { clone as cloneSkinned } from "three/examples/jsm/utils/SkeletonUtils.js";
import { libraryQuality } from "./library-quality";
import { librarySession } from "./volumes";

const LEFT = "/library/hand-left.gltf";
const RIGHT = "/library/hand-right.gltf";

useGLTF.preload(LEFT);
useGLTF.preload(RIGHT);

function RealHand({ url }: { url: string }) {
  const { scene } = useGLTF(url);
  const skin = useMemo(() => {
    const color = "#c6865a";
    if (libraryQuality().lean) {
      return new THREE.MeshStandardMaterial({ color, roughness: 0.7, metalness: 0 });
    }
    return new THREE.MeshPhysicalMaterial({
      color,
      roughness: 0.62,
      metalness: 0,
      sheen: 0.18,
      sheenRoughness: 0.6,
      sheenColor: new THREE.Color("#e8b898"),
    });
  }, []);
  const model = useMemo(() => {
    const copy = cloneSkinned(scene);
    copy.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (!mesh.isMesh) return;
      mesh.material = skin;
      mesh.frustumCulled = false;
      mesh.castShadow = false;
    });
    return copy;
  }, [scene, skin]);

  return <primitive object={model} />;
}

/** First-person hands. They stay on the camera and sway with the walk. */
export function HumanHands() {
  const camera = useThree((state) => state.camera);
  const rig = useRef<THREE.Group>(null);
  const pose = useRef<THREE.Group>(null);
  const left = useRef<THREE.Group>(null);
  const right = useRef<THREE.Group>(null);
  const phase = useRef(0);
  const sway = useRef(0);

  useFrame((_, delta) => {
    const group = rig.current;
    const hold = pose.current;
    if (!group || !hold) return;
    const dt = Math.min(delta, 0.05);
    const held = librarySession.held;
    const stick = librarySession.stick;
    const moving = held.w || held.a || held.s || held.d || Math.abs(stick.x) + Math.abs(stick.z) > 0.08;
    const strafe = (held.d ? 1 : 0) - (held.a ? 1 : 0) + stick.x;
    phase.current += dt * (moving ? 8.5 : 1.5);
    sway.current = THREE.MathUtils.damp(sway.current, strafe * 0.045, 7, dt);
    const bob = Math.sin(phase.current) * (moving ? 0.028 : 0.01);
    const nod = Math.cos(phase.current) * (moving ? 0.016 : 0.004);

    group.position.copy(camera.position);
    group.quaternion.copy(camera.quaternion);
    hold.position.set(sway.current, bob, nod);
    hold.rotation.z = THREE.MathUtils.damp(hold.rotation.z, -strafe * 0.06, 7, dt);

    const perspective = camera instanceof THREE.PerspectiveCamera ? camera : null;
    const fov = perspective?.fov ?? 48;
    const aspect = perspective?.aspect ?? 1.6;
    const span = Math.tan(THREE.MathUtils.degToRad(fov) / 2) * 0.38 * aspect - 0.01;
    const fit = THREE.MathUtils.clamp(span / 0.2, 0.52, 0.64);
    const reach = Math.min(0.25, Math.max(0.05, span * 0.86));
    const lift = aspect < 1 ? -0.1 : -0.2;
    const sweep = Math.sin(Math.min(1, Math.max(0, librarySession.pageTurn)) * Math.PI);
    if (left.current && right.current) {
      left.current.position.x = -reach;
      right.current.position.x = reach - sweep * 0.16;
      left.current.position.y = lift;
      right.current.position.y = lift + sweep * 0.05;
      right.current.position.z = -0.4 - sweep * 0.14;
      right.current.rotation.z = 2.24 - sweep * 0.7;
      left.current.scale.setScalar(fit);
      right.current.scale.setScalar(fit);
    }
  });

  return (
    <group ref={rig}>
      <group ref={pose}>
        <group ref={left} position={[-0.22, -0.2, -0.4]} rotation={[0.85, 0.55, 0.9]} scale={0.64}>
          <RealHand url={LEFT} />
        </group>
        <group ref={right} position={[0.22, -0.2, -0.4]} rotation={[0.85, -0.55, 2.24]} scale={0.64}>
          <RealHand url={RIGHT} />
        </group>
      </group>
    </group>
  );
}
