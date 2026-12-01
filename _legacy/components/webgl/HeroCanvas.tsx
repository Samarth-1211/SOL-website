"use client";

import { useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Float, Lightformer, RoundedBox } from "@react-three/drei";
import type { Group, Mesh } from "three";
import { GradientBackdrop } from "./GradientBackdrop";
import { LiquidBlob, type BlobParams } from "./LiquidBlob";
import type { DriverRef } from "./driver";

/** Polished material shared by the satellites: lacquer (metal=0) or chrome (metal=1). */
function Candy({ color, rough = 0.12, metal = 0.05 }: { color: string; rough?: number; metal?: number }) {
  return (
    <meshPhysicalMaterial
      color={color}
      roughness={rough}
      metalness={metal}
      clearcoat={1}
      clearcoatRoughness={0.08}
      envMapIntensity={1.15}
    />
  );
}

function Scene({ driver }: { driver: DriverRef }) {
  const rig = useRef<Group>(null);
  const core = useRef<Mesh>(null);
  const orbit = useRef<Group>(null);
  const params = useRef<BlobParams>({ amp: 0.2, freq: 1.05, speed: 0.26, hue: 0.05 });
  const { viewport } = useThree();

  const wide = viewport.aspect > 1;
  const unit = Math.min(viewport.width, viewport.height);
  const coreR = unit * (wide ? 0.3 : 0.2);
  const coreX = wide ? viewport.width * 0.2 : 0;
  const coreY = wide ? -viewport.height * 0.02 : -viewport.height * 0.33;

  useFrame((state, dt) => {
    const d = driver.current;
    const p = d.progress;
    // scrolling "charges" the core: more turbulence, reflections drift toward warm stone
    const bp = params.current;
    bp.amp = 0.2 + p * 0.25;
    bp.freq = 1.05 + p * 0.7;
    bp.speed = 0.26 + p * 0.35;
    bp.hue = 0.05 + p * 0.4;

    if (rig.current) {
      rig.current.rotation.y += (d.px * 0.32 - rig.current.rotation.y) * 0.05;
      rig.current.rotation.x += (-d.py * 0.2 - rig.current.rotation.x) * 0.05;
      rig.current.position.y += (coreY + p * viewport.height * 0.35 - rig.current.position.y) * 0.1;
    }
    if (core.current) {
      core.current.rotation.y += dt * 0.12;
      const s = coreR * (1 + p * 0.35);
      core.current.scale.setScalar(core.current.scale.x + (s - core.current.scale.x) * 0.08);
    }
    if (orbit.current) orbit.current.rotation.z = state.clock.elapsedTime * 0.08 + p * 1.4;
  });

  return (
    <>
      <GradientBackdrop driver={driver} />

      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={3} position={[0, 5, -4]} scale={[10, 3, 1]} />
        <Lightformer form="rect" intensity={2.2} color="#ffffff" position={[-6, 1, 2]} rotation-y={Math.PI / 2} scale={[8, 4, 1]} />
        <Lightformer form="rect" intensity={2.4} color="#e9e5de" position={[6, 0, 2]} rotation-y={-Math.PI / 2} scale={[8, 4, 1]} />
        <Lightformer form="circle" intensity={4} position={[2, 3, 5]} scale={2} />
      </Environment>
      <directionalLight position={[3, 4, 5]} intensity={1.2} />
      <ambientLight intensity={0.5} />

      <group ref={rig} position={[coreX, coreY, 0]}>
        <LiquidBlob ref={core} params={params} scale={coreR} />

        {/* glass ring — refracts the gradient behind it */}
        <Float speed={1.4} rotationIntensity={0.6} floatIntensity={0.8}>
          <mesh rotation={[1.1, 0.3, 0]} scale={coreR * 1.38}>
            <torusGeometry args={[1, 0.035, 32, 160]} />
            <meshPhysicalMaterial
              transmission={1}
              thickness={0.6}
              roughness={0.05}
              ior={1.4}
              iridescence={1}
              iridescenceIOR={1.3}
              color="#ffffff"
              envMapIntensity={1.4}
            />
          </mesh>
        </Float>

        <group ref={orbit}>
          <Float speed={2.2} rotationIntensity={1.4} floatIntensity={1.6}>
            <mesh position={[-coreR * 1.25, coreR * 0.95, coreR * 0.3]} scale={coreR * 0.3}>
              <torusGeometry args={[1, 0.42, 48, 96]} />
              <Candy color="#e8e8e8" metal={1} rough={0.15} />
            </mesh>
          </Float>
          <Float speed={1.8} rotationIntensity={1.8} floatIntensity={1.2}>
            <mesh position={[coreR * 1.25, -coreR * 0.75, coreR * 0.5]} rotation={[0.4, 0, 0.9]} scale={coreR * 0.17}>
              <capsuleGeometry args={[0.7, 1.6, 12, 32]} />
              <Candy color="#111111" rough={0.08} />
            </mesh>
          </Float>
          <Float speed={2.6} rotationIntensity={0.4} floatIntensity={2}>
            <mesh position={[coreR * 1.05, coreR * 1.1, -coreR * 0.2]} scale={coreR * 0.14}>
              <sphereGeometry args={[1, 48, 48]} />
              <Candy color="#e9e5de" rough={0.35} />
            </mesh>
          </Float>
          <Float speed={1.6} rotationIntensity={2} floatIntensity={1.4}>
            <RoundedBox
              args={[1, 1, 1]}
              radius={0.18}
              smoothness={6}
              position={[-coreR * 1.05, -coreR * 1.05, coreR * 0.2]}
              rotation={[0.6, 0.5, 0.2]}
              scale={coreR * 0.24}
            >
              <Candy color="#8c857a" rough={0.25} />
            </RoundedBox>
          </Float>
          <Float speed={3} rotationIntensity={0.5} floatIntensity={2.4}>
            <mesh position={[-coreR * 0.1, -coreR * 1.45, coreR * 0.6]} scale={coreR * 0.08}>
              <sphereGeometry args={[1, 32, 32]} />
              <Candy color="#d0d0d0" metal={1} rough={0.1} />
            </mesh>
          </Float>
        </group>
      </group>
    </>
  );
}

export default function HeroCanvas({ driver, active, still }: { driver: DriverRef; active: boolean; still: boolean }) {
  return (
    <Canvas
      flat
      dpr={[1, 1.75]}
      frameloop={still ? "demand" : active ? "always" : "never"}
      camera={{ position: [0, 0, 6], fov: 35 }}
      gl={{ antialias: true, alpha: false, powerPreference: "high-performance" }}
      style={{ pointerEvents: "none" }}
    >
      <Scene driver={driver} />
    </Canvas>
  );
}
