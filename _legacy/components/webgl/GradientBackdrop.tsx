"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Vector2, type ShaderMaterial } from "three";
import { palette, simplex3 } from "./glsl";
import type { DriverRef } from "./driver";

const vertex = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  // full-screen quad: ignore the camera entirely
  gl_Position = vec4(position.xy, 0.999, 1.0);
}
`;

const fragment = /* glsl */ `
precision highp float;
uniform float uTime;
uniform vec2 uRes;
uniform vec2 uMouse;
uniform float uScroll;
uniform float uIntensity;
uniform float uWide;
varying vec2 vUv;
${simplex3}
${palette}

void main() {
  vec2 uv = vUv;
  float aspect = uRes.x / uRes.y;
  vec2 p = vec2(uv.x * aspect, uv.y);
  float t = uTime * 0.07;

  // domain-warped flow field
  vec2 w = vec2(snoise(vec3(p * 0.9, t)), snoise(vec3(p * 0.9 + 7.3, t * 1.1)));
  vec2 q = p + w * 0.38;
  float f = snoise(vec3(q * 0.75, t * 0.6)) * 0.5 + 0.5;
  // smoke: soft graphite → steel folds, like light moving across dark silk
  vec3 grad = mix(SOL_GRAPHITE, SOL_STEEL, f * 0.8);

  // Energy pools: right-centre on wide screens, lower-centre on portrait,
  // leaving the headline area calmer. Grows as the user scrolls.
  vec2 c1 = mix(vec2(aspect * 0.5, 0.3), vec2(aspect * 0.76, 0.46), uWide);
  c1 += vec2(0.08 * sin(uTime * 0.21), 0.06 * cos(uTime * 0.17));
  float d1 = length(q - c1);
  float reach = mix(0.85, 1.05, uWide) + uScroll * 0.9;
  float m = smoothstep(reach, 0.05, d1);
  float floorGlow = smoothstep(0.5, 0.0, uv.y + 0.15 * w.x) * 0.65;

  vec2 mp = vec2(uMouse.x * aspect, uMouse.y);
  float hover = smoothstep(0.42, 0.0, length(p - mp)) * 0.38;

  float mask = clamp(max(m, floorGlow) + hover, 0.0, 1.0) * uIntensity;
  vec3 col = mix(SOL_NIGHT, grad, mask);
  col += smoothstep(0.7, 1.0, f) * mask * 0.05;

  // dither against banding
  float n = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
  col += (n - 0.5) / 255.0;
  gl_FragColor = vec4(col, 1.0);
}
`;

/** Slow, smoky flow-field that fills the whole canvas behind everything. */
export function GradientBackdrop({ driver, intensity = 0.55 }: { driver: DriverRef; intensity?: number }) {
  const mat = useRef<ShaderMaterial>(null);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uRes: { value: new Vector2(1, 1) },
      uMouse: { value: new Vector2(0.7, 0.5) },
      uScroll: { value: 0 },
      uIntensity: { value: intensity },
      uWide: { value: 1 },
    }),
    [intensity],
  );

  useFrame((state, dt) => {
    if (!mat.current) return;
    const u = mat.current.uniforms;
    const d = driver.current;
    u.uTime.value += Math.min(dt, 0.05);
    u.uRes.value.set(state.size.width, state.size.height);
    u.uWide.value += ((state.size.width > state.size.height ? 1 : 0) - u.uWide.value) * 0.1;
    u.uMouse.value.x += (d.px * 0.5 + 0.5 - u.uMouse.value.x) * 0.04;
    u.uMouse.value.y += (d.py * 0.5 + 0.5 - u.uMouse.value.y) * 0.04;
    u.uScroll.value += (d.progress - u.uScroll.value) * 0.1;
  });

  return (
    <mesh renderOrder={-1} frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        ref={mat}
        uniforms={uniforms}
        vertexShader={vertex}
        fragmentShader={fragment}
        depthWrite={false}
        depthTest={false}
      />
    </mesh>
  );
}
