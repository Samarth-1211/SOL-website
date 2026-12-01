"use client";

import { useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import { MathUtils, type Group, type Mesh } from "three";
import { LiquidBlob, type BlobParams } from "./LiquidBlob";
import type { DriverRef } from "./driver";

/** Per-chapter "mood" of the core: Move = flowing, Create = wild, Own = calm & solid. */
const MOODS: BlobParams[] = [
  { amp: 0.26, freq: 1.2, speed: 0.45, hue: 0.0 },
  { amp: 0.48, freq: 2.1, speed: 0.7, hue: 0.3 },
  { amp: 0.1, freq: 0.8, speed: 0.22, hue: 0.62 },
];

const SATELLITES = 10;
const COLORS = ["#e8e8e8", "#111111", "#8c857a", "#d0d0d0", "#e9e5de"];

function Scene({ driver }: { driver: DriverRef }) {
  const params = useRef<BlobParams>({ ...MOODS[0] });
  const core = useRef<Mesh>(null);
  const ring = useRef<Group>(null);
  const halo = useRef<Mesh>(null);
  const { viewport } = useThree();
  const r = Math.min(viewport.width, viewport.height) * 0.3;
  // sit right of the copy on wide screens, centred on portrait
  const offsetX = viewport.aspect > 1 ? viewport.width * 0.17 : 0;

  const sats = useMemo(
    () =>
      Array.from({ length: SATELLITES }, (_, i) => {
        const a = (i / SATELLITES) * Math.PI * 2;
        return {
          a,
          tilt: (i % 3) * 0.35 - 0.35,
          size: 0.035 + ((i * 37) % 10) / 200,
          color: COLORS[i % COLORS.length],
        };
      }),
    [],
  );

  useFrame((state, dt) => {
    // progress runs 0 → 2 across the three chapters; blend neighbouring moods
    const d = driver.current;
    const p = MathUtils.clamp(d.progress, 0, MOODS.length - 1);
    const i = Math.min(Math.floor(p), MOODS.length - 2);
    const f = MathUtils.smootherstep(p - i, 0, 1);
    const a = MOODS[i];
    const b = MOODS[i + 1];
    const bp = params.current;
    bp.amp = MathUtils.lerp(a.amp, b.amp, f);
    bp.freq = MathUtils.lerp(a.freq, b.freq, f);
    bp.speed = MathUtils.lerp(a.speed, b.speed, f);
    bp.hue = MathUtils.lerp(a.hue, b.hue, f);

    if (core.current) {
      core.current.rotation.y += dt * 0.15;
      core.current.rotation.x += (d.py * 0.3 - core.current.rotation.x) * 0.05;
    }
    if (ring.current) {
      ring.current.rotation.z = state.clock.elapsedTime * 0.12 + p * 1.2;
      ring.current.rotation.x = 1.15 + Math.sin(p * Math.PI) * 0.35 + d.py * 0.1;
      ring.current.rotation.y = d.px * 0.25;
      // satellites spread out in "Create", gather tight in "Own"
      const spread = 1.55 + Math.sin(Math.min(p, 1) * Math.PI * 0.5) * 0.35 - Math.max(p - 1, 0) * 0.35;
      ring.current.scale.setScalar(ring.current.scale.x + (spread - ring.current.scale.x) * 0.06);
    }
    if (halo.current) halo.current.rotation.z -= dt * 0.05;
  });

  return (
    <>
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={3} position={[0, 5, -3]} scale={[10, 3, 1]} />
        <Lightformer form="rect" intensity={2} color="#ffffff" position={[-6, 0, 2]} rotation-y={Math.PI / 2} scale={[8, 4, 1]} />
        <Lightformer form="rect" intensity={2} color="#e9e5de" position={[6, 0, 2]} rotation-y={-Math.PI / 2} scale={[8, 4, 1]} />
      </Environment>
      <directionalLight position={[3, 4, 5]} intensity={1.1} />
      <ambientLight intensity={0.6} />

      <group position={[offsetX, 0, 0]}>
      <LiquidBlob ref={core} params={params} scale={r} detail={56} />

      {/* dashed orbital halo */}
      <mesh ref={halo} scale={r * 1.9}>
        <torusGeometry args={[1, 0.004, 8, 200]} />
        <meshBasicMaterial color="#f4f2ee" transparent opacity={0.16} />
      </mesh>

      <group ref={ring} scale={1.55}>
        {sats.map((s, i) => (
          <mesh
            key={i}
            position={[Math.cos(s.a) * r, Math.sin(s.a) * r, s.tilt * r * 0.4]}
            scale={r * s.size}
          >
            <sphereGeometry args={[1, 24, 24]} />
            <meshPhysicalMaterial color={s.color} roughness={0.15} metalness={i % 2 ? 0 : 1} clearcoat={1} envMapIntensity={1.2} />
          </mesh>
        ))}
      </group>
      </group>
    </>
  );
}

export default function ChapterCanvas({ driver, active, still }: { driver: DriverRef; active: boolean; still: boolean }) {
  return (
    <Canvas
      flat
      dpr={[1, 1.75]}
      frameloop={still ? "demand" : active ? "always" : "never"}
      camera={{ position: [0, 0, 6], fov: 35 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      style={{ pointerEvents: "none" }}
    >
      <Scene driver={driver} />
    </Canvas>
  );
}
