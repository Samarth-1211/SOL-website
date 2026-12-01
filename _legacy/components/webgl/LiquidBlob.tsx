"use client";

import { forwardRef, useMemo, useRef, type RefObject } from "react";
import { useFrame, type ThreeElements } from "@react-three/fiber";
import type { Mesh, ShaderMaterial } from "three";
import { palette, simplex3 } from "./glsl";

const vertex = /* glsl */ `
uniform float uTime;
uniform float uAmp;
uniform float uFreq;
uniform float uSpeed;
varying vec3 vN;
varying vec3 vV;
varying vec3 vObjN;
varying float vD;
${simplex3}

float field(vec3 d) {
  float n = snoise(d * uFreq + vec3(0.0, uTime * uSpeed, 0.0));
  n += 0.45 * snoise(d * uFreq * 2.1 - vec3(uTime * uSpeed * 0.7));
  return n;
}
vec3 displaced(vec3 d) { return d * (1.0 + uAmp * field(d)); }
vec3 orthogonal(vec3 v) {
  return normalize(abs(v.x) > abs(v.z) ? vec3(-v.y, v.x, 0.0) : vec3(0.0, -v.z, v.y));
}

void main() {
  vec3 d = normalize(position);
  vec3 p = displaced(d);

  // Recompute the normal from two neighbouring displaced points.
  vec3 t = orthogonal(d);
  vec3 b = normalize(cross(d, t));
  float e = 0.012;
  vec3 pt = displaced(normalize(d + t * e));
  vec3 pb = displaced(normalize(d + b * e));
  vec3 n = normalize(cross(pt - p, pb - p));
  if (dot(n, d) < 0.0) n = -n;

  vD = field(d);
  vObjN = n;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  vV = -mv.xyz;
  vN = normalize(normalMatrix * n);
  gl_Position = projectionMatrix * mv;
}
`;

const fragment = /* glsl */ `
precision highp float;
uniform float uTime;
uniform float uHue;
varying vec3 vN;
varying vec3 vV;
varying vec3 vObjN;
varying float vD;
${palette}

void main() {
  vec3 N = normalize(vN);
  vec3 V = normalize(vV);
  float ndv = clamp(dot(N, V), 0.0, 1.0);
  float fres = pow(1.0 - ndv, 2.2);

  // Liquid chrome: a dark body that mirrors a studio of softboxes.
  vec3 R = reflect(-V, N);
  float h = uHue + vD * 0.18 + uTime * 0.015;

  // fake environment: horizon gradient + two softbox strips + floor bounce
  float sky = R.y * 0.5 + 0.5;
  vec3 env = mix(SOL_GRAPHITE * 0.6, SOL_STEEL, smoothstep(0.25, 0.75, sky));
  env += smoothstep(0.82, 0.9, sky) * (1.0 - smoothstep(0.96, 1.0, sky)) * 1.1;           // top softbox
  env += smoothstep(0.55, 0.62, R.x * 0.5 + 0.5) * (1.0 - smoothstep(0.66, 0.72, R.x * 0.5 + 0.5)) * 0.55; // side strip
  env = mix(env, solPalette(h), 0.22); // a whisper of warm stone moving through

  vec3 L1 = normalize(vec3(0.6, 0.75, 0.65));
  float s1 = pow(max(dot(R, L1), 0.0), 64.0);
  vec3 col = env * (0.35 + 0.65 * fres) + env * 0.45;
  col += s1 * 0.9;
  col = mix(col, SOL_SILVER, fres * 0.25);

  gl_FragColor = vec4(col, 1.0);
}
`;

export type BlobParams = { amp: number; freq: number; speed: number; hue: number };

type Props = {
  /** Live targets — mutate `params.current` from outside; uniforms ease toward them. */
  params: RefObject<BlobParams>;
  detail?: number;
} & Omit<ThreeElements["mesh"], "args" | "ref">;

/**
 * The "SOL core": a noise-displaced sphere with an iridescent gradient skin.
 */
export const LiquidBlob = forwardRef<Mesh, Props>(function LiquidBlob({ params, detail = 48, ...mesh }, ref) {
  const mat = useRef<ShaderMaterial>(null);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uAmp: { value: 0.2 },
      uFreq: { value: 1.1 },
      uSpeed: { value: 0.3 },
      uHue: { value: 0 },
    }),
    [],
  );

  useFrame((_, dt) => {
    if (!mat.current) return;
    const u = mat.current.uniforms;
    const p = params.current;
    const k = 0.06;
    u.uTime.value += Math.min(dt, 0.05);
    u.uAmp.value += (p.amp - u.uAmp.value) * k;
    u.uFreq.value += (p.freq - u.uFreq.value) * k;
    u.uSpeed.value += (p.speed - u.uSpeed.value) * k;
    u.uHue.value += (p.hue - u.uHue.value) * k;
  });

  return (
    <mesh ref={ref} {...mesh}>
      <icosahedronGeometry args={[1, detail]} />
      <shaderMaterial ref={mat} uniforms={uniforms} vertexShader={vertex} fragmentShader={fragment} />
    </mesh>
  );
});
