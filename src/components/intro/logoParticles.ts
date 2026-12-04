import { MARK } from "@/components/brand/SolMark";

/**
 * WebGL particle wordmark for the opening intro.
 *
 * Thousands of points of warm light drift in out of focus (large, soft
 * "bokeh" near the camera, fine dust further away), spiral inwards and
 * settle onto the S.O.L letterforms, then a band of light sweeps across
 * the finished mark. Targets are sampled from the same vector geometry as
 * <SolMark>, positioned on the on-screen logo's rect, so the crisp SVG can
 * take over seamlessly once the particles have landed.
 *
 * Raw WebGL1 — no three.js — so it starts instantly on the first paint.
 */

/** Seconds until (almost) every particle has landed. */
export const FORM_TIME = 2.05;

const VERT = /* glsl */ `
attribute vec2 aTarget;
attribute vec2 aStart;
attribute float aDepth;
attribute float aSeed;
attribute float aDelay;
attribute float aTone;

uniform vec2 uRes;
uniform float uDpr;
uniform float uTime;
uniform vec2 uCenter;
uniform float uLogoLeft;
uniform float uLogoW;
uniform float uPoint;

varying float vAlpha;
varying float vSoft;
varying vec3 vColor;

float easeInOutCubic(float t) {
  return t < 0.5 ? 4.0 * t * t * t : 1.0 - pow(-2.0 * t + 2.0, 3.0) * 0.5;
}

void main() {
  float dur = 1.1 + aSeed * 0.3;
  float t = clamp((uTime - aDelay) / dur, 0.0, 1.0);
  float e = easeInOutCubic(t);
  float inv = 1.0 - e;

  // Slow drift while waiting and travelling; gone once landed.
  float tt = uTime * 0.55 + aSeed * 6.2831;
  vec2 drift = vec2(sin(tt), cos(tt * 1.3)) * (14.0 + 46.0 * aDepth) * inv;
  vec2 p = mix(aStart, aTarget, e) + drift;

  // Vortex around the logo centre, strongest early in the flight.
  float ang = inv * inv * (aSeed - 0.5) * 1.5;
  vec2 rel = p - uCenter;
  float c = cos(ang), s = sin(ang);
  p = uCenter + vec2(c * rel.x - s * rel.y, s * rel.x + c * rel.y);

  gl_Position = vec4(p.x / uRes.x * 2.0 - 1.0, 1.0 - p.y / uRes.y * 2.0, 0.0, 1.0);

  float startSize = mix(1.4, 26.0, aDepth * aDepth);
  gl_PointSize = mix(startSize, uPoint, e) * uDpr;

  float fadeIn = smoothstep(0.0, 0.7, uTime - aSeed * 0.25);
  float twinkle = 0.7 + 0.3 * sin(uTime * 2.6 + aSeed * 40.0);
  float a0 = mix(0.6, 0.09, aDepth) * twinkle;
  vAlpha = mix(a0, 1.0, e) * fadeIn;
  vSoft = mix(0.95, 0.45, e);

  vec3 ivory = vec3(0.953, 0.937, 0.914);
  vec3 sand = vec3(0.851, 0.773, 0.643);
  vColor = mix(ivory, sand, aTone * (0.25 + 0.75 * inv));

  // Light sweep across the finished mark (left → right).
  float sweep = (uTime - 1.75) / 0.85 * 1.5 - 0.25;
  float nx = (aTarget.x - uLogoLeft) / uLogoW;
  float glow = exp(-pow((nx - sweep) * 6.0, 2.0)) * e;
  vColor += glow * 0.45;
  vAlpha = min(1.0, vAlpha + glow * 0.3);
}
`;

const FRAG = /* glsl */ `
precision mediump float;
varying float vAlpha;
varying float vSoft;
varying vec3 vColor;

void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  float a = (1.0 - smoothstep(1.0 - vSoft, 1.0, d)) * vAlpha;
  if (a < 0.004) discard;
  gl_FragColor = vec4(vColor * a, a);
}
`;

/** Sample points inside the wordmark, laid out on `rect` (CSS px). */
function sampleMark(rect: DOMRect, target: number) {
  const w = Math.max(1, Math.round(rect.width));
  const h = Math.max(1, Math.round(rect.height));
  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  const ctx = cv.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;
  ctx.scale(w / MARK.width, h / MARK.height);
  ctx.fillStyle = "#fff";
  for (const d of MARK.paths) ctx.fill(new Path2D(d), "evenodd");
  for (const dot of MARK.dots) {
    ctx.beginPath();
    ctx.arc(dot.cx, dot.cy, dot.r, 0, Math.PI * 2);
    ctx.fill();
  }
  const data = ctx.getImageData(0, 0, w, h).data;
  const inside = (x: number, y: number) => {
    const xi = Math.min(w - 1, Math.max(0, Math.round(x)));
    const yi = Math.min(h - 1, Math.max(0, Math.round(y)));
    return data[(yi * w + xi) * 4 + 3] > 140;
  };

  let filled = 0;
  for (let i = 3; i < data.length; i += 4) if (data[i] > 140) filled++;
  const gap = Math.max(1.35, Math.sqrt(filled / target));

  const pts: [number, number][] = [];
  for (let y = gap / 2; y < h; y += gap) {
    for (let x = gap / 2; x < w; x += gap) {
      const jx = x + (Math.random() - 0.5) * gap * 0.7;
      const jy = y + (Math.random() - 0.5) * gap * 0.7;
      if (inside(jx, jy)) pts.push([rect.left + jx, rect.top + jy]);
    }
  }
  return { pts, gap };
}

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const sh = gl.createShader(type);
  if (!sh) return null;
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    gl.deleteShader(sh);
    return null;
  }
  return sh;
}

export type ParticleController = { stop: () => void };

/**
 * Start the particle intro on `canvas`, landing on `logoRect`.
 * Returns null when WebGL isn't available (caller falls back to DOM).
 */
export function startLogoParticles(canvas: HTMLCanvasElement, logoRect: DOMRect): ParticleController | null {
  const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false });
  if (!gl) return null;

  const vs = compile(gl, gl.VERTEX_SHADER, VERT);
  const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
  const prog = gl.createProgram();
  if (!vs || !fs || !prog) return null;
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);

  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(vw * dpr);
  canvas.height = Math.round(vh * dpr);
  gl.viewport(0, 0, canvas.width, canvas.height);

  const small = vw < 768;
  const sampled = sampleMark(logoRect, small ? 4200 : 9000);
  if (!sampled?.pts.length) return null;
  const { pts, gap } = sampled;

  const cx = logoRect.left + logoRect.width / 2;
  const cy = logoRect.top + logoRect.height / 2;
  const reach = Math.max(vw, vh) * 0.72;
  const ambient = small ? 70 : 160;
  const count = pts.length + ambient;

  // Interleaved: target(2) start(2) depth seed delay tone
  const STRIDE = 8;
  const buf = new Float32Array(count * STRIDE);
  for (let i = 0; i < count; i++) {
    const o = i * STRIDE;
    const ang = Math.random() * Math.PI * 2;
    const r = reach * (0.3 + 0.95 * Math.pow(Math.random(), 0.7));
    const sx = cx + Math.cos(ang) * r;
    const sy = cy + Math.sin(ang) * r * 0.75;
    const seed = Math.random();

    if (i < pts.length) {
      const [tx, ty] = pts[i];
      const nx = (tx - logoRect.left) / logoRect.width;
      buf.set([tx, ty, sx, sy, Math.pow(Math.random(), 1.6), seed, 0.05 + nx * 0.45 + Math.random() * 0.2, Math.random() < 0.3 ? 1 : 0], o);
    } else {
      // Ambient dust: never lands, just floats out of focus.
      const ax = Math.random() * vw;
      const ay = Math.random() * vh;
      buf.set([ax, ay, ax, ay, 0.5 + Math.random() * 0.5, seed, 1e4, Math.random() < 0.5 ? 1 : 0], o);
    }
  }

  const vbo = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
  gl.bufferData(gl.ARRAY_BUFFER, buf, gl.STATIC_DRAW);

  const F = 4;
  const attr = (name: string, size: number, offset: number) => {
    const loc = gl.getAttribLocation(prog, name);
    if (loc < 0) return;
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, size, gl.FLOAT, false, STRIDE * F, offset * F);
  };
  attr("aTarget", 2, 0);
  attr("aStart", 2, 2);
  attr("aDepth", 1, 4);
  attr("aSeed", 1, 5);
  attr("aDelay", 1, 6);
  attr("aTone", 1, 7);

  const u = (name: string) => gl.getUniformLocation(prog, name);
  gl.uniform2f(u("uRes"), vw, vh);
  gl.uniform1f(u("uDpr"), dpr);
  gl.uniform2f(u("uCenter"), cx, cy);
  gl.uniform1f(u("uLogoLeft"), logoRect.left);
  gl.uniform1f(u("uLogoW"), logoRect.width);
  gl.uniform1f(u("uPoint"), gap * 1.45);
  const uTime = u("uTime");

  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.clearColor(0, 0, 0, 0);

  let raf = 0;
  let running = true;
  const t0 = performance.now();
  const frame = (now: number) => {
    if (!running) return;
    gl.uniform1f(uTime, (now - t0) / 1000);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.POINTS, 0, count);
    raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);

  return {
    stop() {
      running = false;
      cancelAnimationFrame(raf);
      gl.deleteBuffer(vbo);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.clear(gl.COLOR_BUFFER_BIT);
    },
  };
}
