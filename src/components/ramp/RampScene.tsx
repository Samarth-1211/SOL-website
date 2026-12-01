"use client";

import { Component, Suspense, useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from "react";
import { useRouter } from "next/navigation";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import type { RampLook, RampState } from "./types";

/* ------------------------------------------------------------------ */
/*  Set dimensions (metres) and the brand palette                      */
/* ------------------------------------------------------------------ */
const SPACING = 5.5; // distance between looks queued down the ramp
const RUNWAY = { width: 2.4, height: 0.22, length: 44, near: 5 };
const PANEL = { w: 1.6, h: 2, d: 0.05, lift: 0.14 }; // 4:5, like the product photos
const PANEL_Y = RUNWAY.height + PANEL.lift + PANEL.h / 2;

const C = {
  bg: "#f3efe9",
  floor: "#e7e0d5",
  runway: "#fbf9f6",
  edge: "#f7f3ed",
  bench: "#ede7de",
  glow: "#fff3df",
  ink: "#141414",
};

const { damp, smoothstep } = THREE.MathUtils;

/* ------------------------------------------------------------------ */
/*  Canvas textures (drawn locally — no external font or image loads)  */
/* ------------------------------------------------------------------ */
function canvasTexture(w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext("2d")!);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const siteFont = () => getComputedStyle(document.body).fontFamily || "sans-serif";

function spaced(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, spacing: number) {
  ctx.letterSpacing = `${spacing}px`;
  ctx.fillText(text, x + spacing / 2, y);
  ctx.letterSpacing = "0px";
}

/** Shown until (or instead of) the product photo. */
function placeholderTexture(look: RampLook) {
  return canvasTexture(800, 1000, (ctx) => {
    const font = siteFont();
    ctx.fillStyle = "#ece8e2";
    ctx.fillRect(0, 0, 800, 1000);
    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(20,20,20,0.12)";
    ctx.font = `700 120px ${font}`;
    spaced(ctx, "S.O.L", 400, 460, 28);
    ctx.fillStyle = "rgba(20,20,20,0.45)";
    ctx.font = `600 22px ${font}`;
    spaced(ctx, look.category.toUpperCase(), 400, 840, 5);
    ctx.fillStyle = "rgba(20,20,20,0.8)";
    ctx.font = `500 34px ${font}`;
    ctx.fillText(look.name, 400, 890, 700);
  });
}

function backdropTexture() {
  return canvasTexture(2048, 1024, (ctx) => {
    const font = siteFont();
    ctx.fillStyle = C.bg;
    ctx.fillRect(0, 0, 2048, 1024);
    ctx.textAlign = "center";
    ctx.fillStyle = "#ebe4da";
    ctx.font = `700 260px ${font}`;
    spaced(ctx, "S.O.L", 1024, 640, 70);
    ctx.fillStyle = "#d8cfc2";
    ctx.font = `600 36px ${font}`;
    spaced(ctx, "SOUL OF LIFESTYLE", 1024, 740, 18);
  });
}

let shadowTex: THREE.Texture | null = null;
function blobShadow() {
  shadowTex ??= canvasTexture(128, 128, (ctx) => {
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "rgba(40,30,20,0.55)");
    g.addColorStop(1, "rgba(40,30,20,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
  });
  return shadowTex;
}

/** Loads a photo texture in the background; null until it arrives. */
function usePhoto(url?: string) {
  const [photo, setPhoto] = useState<THREE.Texture | null>(null);
  const gl = useThree((s) => s.gl);

  useEffect(() => {
    if (!url) return;
    let alive = true;
    new THREE.TextureLoader().load(url, (tex) => {
      if (!alive) return tex.dispose();
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = gl.capabilities.getMaxAnisotropy();
      setPhoto(tex);
    });
    return () => {
      alive = false;
    };
  }, [url, gl]);

  useEffect(() => () => photo?.dispose(), [photo]);
  return photo;
}

/** Front photo (placeholder until loaded) and the optional back photo. */
function useLookTextures(look: RampLook) {
  const placeholder = useMemo(() => placeholderTexture(look), [look]);
  useEffect(() => () => placeholder.dispose(), [placeholder]);
  const front = usePhoto(look.image);
  const back = usePhoto(look.back);
  return { front: front ?? placeholder, back };
}

/* ------------------------------------------------------------------ */
/*  A look: walks down the ramp, poses, turns off to the side          */
/* ------------------------------------------------------------------ */
function Look({ look, index, last, stateRef }: { look: RampLook; index: number; last: boolean; stateRef: RefObject<RampState> }) {
  const router = useRouter();
  const group = useRef<THREE.Group>(null!);
  const shadow = useRef<THREE.Mesh>(null!);
  const edge = useRef<THREE.MeshStandardMaterial>(null!);
  const face = useRef<THREE.MeshStandardMaterial>(null!);
  const rear = useRef<THREE.MeshStandardMaterial>(null);
  const shade = useRef<THREE.MeshBasicMaterial>(null!);
  const { front: texture, back: backTexture } = useLookTextures(look);
  const shadowMap = useMemo(() => blobShadow(), []);
  const side = index % 2 ? 1 : -1; // alternate exits left / right

  useFrame(({ clock }) => {
    const { focus, rawFocus } = stateRef.current;
    const d = index - focus; // > 0 still to come, 0 posing, < 0 leaving
    let x = 0;
    let z: number;
    let yaw = 0;
    let fade = 1;

    if (d >= 0) {
      z = -d * SPACING;
    } else {
      const t = smoothstep(Math.min(-d, 1), 0, 1);
      z = t * 1.4;
      x = side * t * 3.8;
      yaw = side * t * 1.15;
      fade = 1 - smoothstep(-d, 0.55, 1);
    }

    // Stride: bob and sway are tied to position, so a look only "walks"
    // while it moves, then settles into a slow pose turn at the front.
    const moving = Math.min(Math.abs(d) * 4, 1);
    const stride = (z + x) * 2.3;
    const bob = Math.abs(Math.sin(stride)) * 0.07 * moving;
    const pose = 1 - moving;
    // At the end of the ramp the look does a full twirl — front, back,
    // front — driven by scroll while it holds its pose. Models spin slowly.
    // (The last look finishes earlier — the page ends while it's posing.)
    const end = last ? index : index + 0.2;
    const twirl = look.back ? smoothstep(rawFocus, end - 0.4, end) * Math.PI * 2 : 0;
    const sway = look.model ? clock.elapsedTime * 0.6 : Math.sin(clock.elapsedTime * 0.7) * 0.12;
    const turn = twirl + sway;

    const g = group.current;
    g.position.set(x, PANEL_Y + bob, z);
    g.rotation.set(0, yaw + turn * pose, Math.sin(stride) * 0.022 * moving);
    g.visible = fade > 0.01 && d < 7;

    edge.current.opacity = face.current.opacity = fade;
    if (rear.current) rear.current.opacity = fade;
    shade.current.opacity = fade * (1 - bob * 4);
    const onRunway = Math.abs(x) < RUNWAY.width / 2 + 0.2;
    shadow.current.position.set(x, (onRunway ? RUNWAY.height : 0) + 0.003, z + 0.05);
    shadow.current.visible = g.visible;
  });

  const isFront = () => Math.abs(index - stateRef.current.focus) < 0.45;

  // The photo panel: a slim off-white board with the product shot on its face.
  const panel = (
    <group>
      <mesh>
        <boxGeometry args={[PANEL.w, PANEL.h, PANEL.d]} />
        <meshStandardMaterial ref={edge} color={C.edge} roughness={0.6} transparent />
      </mesh>
      <mesh position-z={PANEL.d / 2 + 0.001}>
        <planeGeometry args={[PANEL.w - 0.04, PANEL.h - 0.04]} />
        <meshStandardMaterial
          ref={face}
          map={texture}
          emissiveMap={texture}
          emissive="#ffffff"
          emissiveIntensity={0.28}
          roughness={0.9}
          transparent
        />
      </mesh>
      {backTexture && (
        <mesh position-z={-PANEL.d / 2 - 0.001} rotation-y={Math.PI}>
          <planeGeometry args={[PANEL.w - 0.04, PANEL.h - 0.04]} />
          <meshStandardMaterial
            ref={rear}
            map={backTexture}
            emissiveMap={backTexture}
            emissive="#ffffff"
            emissiveIntensity={0.28}
            roughness={0.9}
            transparent
          />
        </mesh>
      )}
    </group>
  );

  return (
    <>
      <group
        ref={group}
        onClick={(e) => {
          if (!isFront()) return;
          e.stopPropagation();
          router.push(look.href);
        }}
        onPointerOver={() => {
          if (isFront()) document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          document.body.style.cursor = "";
        }}
      >
        {look.model ? (
          <ModelBoundary fallback={panel}>
            <Suspense fallback={panel}>
              <GarmentModel url={look.model} />
            </Suspense>
          </ModelBoundary>
        ) : (
          panel
        )}
      </group>
      <mesh ref={shadow} rotation-x={-Math.PI / 2} renderOrder={1}>
        <planeGeometry args={[PANEL.w * 1.3, 0.9]} />
        <meshBasicMaterial ref={shade} map={shadowMap} transparent depthWrite={false} />
      </mesh>
    </>
  );
}

/** A glTF garment, scaled to the same height as a photo panel and centred. */
function GarmentModel({ url }: { url: string }) {
  const { scene } = useGLTF(url);
  const object = useMemo(() => {
    const copy = scene.clone(true);
    const box = new THREE.Box3().setFromObject(copy);
    const size = box.getSize(new THREE.Vector3());
    const scale = (PANEL.h * 1.1) / (size.y || 1);
    copy.scale.setScalar(scale);
    copy.position.copy(box.getCenter(new THREE.Vector3()).multiplyScalar(-scale));
    return copy;
  }, [scene]);
  return <primitive object={object} />;
}

class ModelBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

/* ------------------------------------------------------------------ */
/*  The set: floor, ramp, edge lights, light posts, benches, backdrop  */
/* ------------------------------------------------------------------ */
function Venue() {
  const backdrop = useMemo(() => backdropTexture(), []);
  useEffect(() => () => backdrop.dispose(), [backdrop]);

  const far = RUNWAY.near - RUNWAY.length;
  const midZ = (RUNWAY.near + far) / 2;
  const posts = Array.from({ length: 12 }, (_, i) => RUNWAY.near - 1 - i * 3.6);

  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, midZ]}>
        <planeGeometry args={[60, 90]} />
        <meshStandardMaterial color={C.floor} roughness={0.95} />
      </mesh>

      <mesh position={[0, RUNWAY.height / 2, midZ]}>
        <boxGeometry args={[RUNWAY.width, RUNWAY.height, RUNWAY.length]} />
        <meshStandardMaterial color={C.runway} roughness={0.45} />
      </mesh>

      {/* Warm light strips along both edges of the ramp */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * (RUNWAY.width / 2 + 0.012), RUNWAY.height * 0.55, midZ]}>
          <boxGeometry args={[0.02, 0.03, RUNWAY.length]} />
          <meshStandardMaterial color={C.glow} emissive={C.glow} emissiveIntensity={1.6} />
        </mesh>
      ))}

      {/* Slim light posts and low benches either side */}
      {posts.map((z) =>
        [-1, 1].map((s) => (
          <mesh key={`${z}${s}`} position={[s * 2.05, 0.9, z]}>
            <boxGeometry args={[0.018, 1.8, 0.018]} />
            <meshStandardMaterial color={C.glow} emissive={C.glow} emissiveIntensity={1.2} />
          </mesh>
        )),
      )}
      {[-1, 1].map((s) =>
        [3.2, 4.3].map((x, row) => (
          <mesh key={`${s}${x}`} position={[s * x, 0.16 + row * 0.08, midZ]}>
            <boxGeometry args={[0.6, 0.32 + row * 0.16, RUNWAY.length - 6]} />
            <meshStandardMaterial color={C.bench} emissive={C.bench} emissiveIntensity={0.25} roughness={0.9} />
          </mesh>
        )),
      )}

      <mesh position={[0, 3.6, far - 1]}>
        <planeGeometry args={[26, 13]} />
        <meshBasicMaterial map={backdrop} fog={false} toneMapped={false} />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/*  Camera: front-row seat with a gentle pointer drift                 */
/* ------------------------------------------------------------------ */
function Rig({ stateRef }: { stateRef: RefObject<RampState> }) {
  const size = useThree((s) => s.size);
  const portrait = size.width < size.height;

  useFrame(({ camera, pointer }, dt) => {
    // Ease the scroll target into the focus the looks read from.
    const s = stateRef.current;
    s.focus = damp(s.focus, s.target, 3.2, dt);
    s.rawFocus = damp(s.rawFocus, s.raw, 3.2, dt);

    const z = portrait ? 7.6 : 6;
    camera.position.x = damp(camera.position.x, pointer.x * 0.55, 2.5, dt);
    camera.position.y = damp(camera.position.y, 1.75 + pointer.y * 0.22, 2.5, dt);
    camera.position.z = damp(camera.position.z, z, 2.5, dt);
    // On phones aim lower so the posing look sits above the product card.
    camera.lookAt(0, portrait ? 0.5 : 1.2, -3);
  });
  return null;
}

/* ------------------------------------------------------------------ */
/*  Scene                                                              */
/* ------------------------------------------------------------------ */
export default function RampScene({ looks, stateRef }: { looks: RampLook[]; stateRef: RefObject<RampState> }) {
  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ fov: 40, near: 0.1, far: 120, position: [0, 1.75, 5.6] }}
      gl={{ antialias: true, toneMapping: THREE.NeutralToneMapping }}
      className="touch-pan-y [&_canvas]:touch-pan-y"
      aria-hidden="true"
    >
      <color attach="background" args={[C.bg]} />
      <fog attach="fog" args={[C.bg, 14, 52]} />

      <ambientLight intensity={0.8} />
      <hemisphereLight args={["#ffffff", "#d8cdbd", 0.9]} />
      <directionalLight position={[3, 8, 6]} intensity={1.3} />
      <spotLight position={[0, 6.5, 4]} angle={0.42} penumbra={0.9} intensity={45} decay={1.5} />

      <Venue />
      {looks.map((look, i) => (
        <Look key={look.slug} look={look} index={i} last={i === looks.length - 1} stateRef={stateRef} />
      ))}
      <Rig stateRef={stateRef} />
    </Canvas>
  );
}
