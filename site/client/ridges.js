// A synthetic fingerprint. The ridge direction comes from the zero-pole model (cores and deltas); repeated
// filtering along and across that direction turns noise into ridges, as in the SFinGe generator.
// Dragging displaces the ridges, and the same filter lets them grow back into place.

import { dark, loop, onScreen, picks } from './runtime.js';

const H = 300, W = 212, PERIOD = 8.2;                                      // simulation size and ridge period in texels

const QUAD = `#version 300 es
out vec2 uv; void main() { uv = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2.; gl_Position = vec4(uv * 2. - 1., 0., 1.); }`;

const COMMON = `#version 300 es
precision highp float; in vec2 uv; out vec4 o;
uniform sampler2D uTex; uniform int uType; uniform float uTime;
const vec2 S = vec2(${W}., ${H}.);
float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float noise(vec2 p) { vec2 i = floor(p), f = p - i; f *= f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y); }
vec2 pos(vec2 p) { return (p - .5) * S / (.5 * S.y); }                      // y in [-1, 1]
float arg(vec2 p) { return atan(p.y, p.x); }
float flow(vec2 z) {
  if (uType == 0) return .5 * (arg(z - vec2(.02, .20)) + arg(z - vec2(-.02, -.06)) - arg(z - vec2(-.60, -.66)) - arg(z - vec2(.60, -.70)));
  if (uType == 1) return .5 * (arg(z - vec2(.04, .10)) + arg(z - vec2(-.46, -1.30)) - arg(z - vec2(.54, -.58)) - arg(z - vec2(-1.7, -1.1)));
  return atan(max(0., 1.05 - .62 * abs(z.y + .16)) * -sin(z.x * 3.6) * .95);
}`;

const FILTER = `${COMMON}
uniform vec2 uAcross; uniform vec4 uDrag; uniform float uFront, uMix;       // uMix: how fast ridges grow back
void main() {
  vec2 z = pos(uv); float a = flow(z); vec2 d = vec2(cos(a), sin(a)); float s = 0., grown = 1.;
  if (uAcross.x < .5) {
    vec2 q = uv; vec2 w = (z - uDrag.xy) / .15; q -= uDrag.zw * exp(-dot(w, w));     // drag moves the ridges first
    float k = 0.;
    for (int i = -5; i <= 5; i++) { float g = exp(-float(i * i) / 9.); s += g * (texture(uTex, q + d * float(i) * 1.15 / S).r * 2. - 1.); k += g; }
    s = mix(texture(uTex, q).r * 2. - 1., s / k, uMix);
  } else {
    d = vec2(-d.y, d.x); float m = 0., k = 0., f = 6.28318 / (${PERIOD.toFixed(2)} * (1. + .10 * (noise(z * 2.2 + 7.) - .5)));
    for (int i = -9; i <= 9; i++) {
      float t = float(i), g = exp(-t * t / 20.), v = texture(uTex, uv + d * t / S).r * 2. - 1.;
      s += g * cos(f * t) * v; m += g * v; k += g;
    }
    s = (s - .02 * m) / k * 2.;
    grown = smoothstep(uFront, uFront - .20, length((z - vec2(0., -.02)) * vec2(1.02, .92)) + .16 * noise(z * 5.));
    s = mix(texture(uTex, uv).r * 2. - 1., tanh(s * 3.4) + (hash(uv * S + fract(uTime) * 91.) - .5) * .22, uMix) * grown;
  }
  o = vec4(s * .5 + .5, grown, 0., 1.);
}`;

const SHOW = `${COMMON}
uniform vec2 uCanvas; uniform vec3 uInk; uniform float uScale;
void main() {
  vec2 p = (gl_FragCoord.xy - .5 * uCanvas) / uScale; vec2 q = p / S + .5;
  vec2 z = pos(q); float v = texture(uTex, q).r * 2. - 1.;
  float e = length((z - vec2(0., -.02)) * vec2(1.57, 1.03)), press = noise(z * 3.1 + 3.) * .55 + noise(z * 9.) * .25 + noise(z * 46.) * .34;
  float t = .02 + (press - .57) * .75 + smoothstep(.62, 1., e) * 1.05;
  float w = fwidth(v) * .8 + .03, a = smoothstep(t - w, t + w, v) * step(e, 1.04) * smoothstep(.55, .95, texture(uTex, q).g);
  if (q.x < 0. || q.x > 1. || q.y < 0. || q.y > 1.) a = 0.;
  o = vec4(uInk * a, a);
}`;

export function mount(figure) {
  const canvas = figure.querySelector('canvas');
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: 'low-power' });
  if (!gl) throw new Error('WebGL2 is not available');
  const make = (fs) => {
    const p = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, QUAD], [gl.FRAGMENT_SHADER, fs]]) {
      const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      gl.attachShader(p, s);
    }
    gl.linkProgram(p);
    return new Proxy({ p }, { get: (t, k) => (k in t ? t[k] : (t[k] = gl.getUniformLocation(p, k))) });
  };
  const filter = make(FILTER), show = make(SHOW);
  const buffers = [0, 1].map(() => {
    const tex = gl.createTexture(), fb = gl.createFramebuffer();
    gl.bindTexture(gl.TEXTURE_2D, tex); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, W, H);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    return { tex, fb };
  });
  gl.bindVertexArray(gl.createVertexArray()); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ZERO);

  let type = 0, front = 0, rest = 0, ink = [0, 0, 0], drag = [9, 9, 0, 0], last = null, visible = false, time = 0;
  function reset(n) {
    type = n; front = rest = 0;
    gl.clearColor(.5, 0, 0, 1);
    for (const b of buffers) { gl.bindFramebuffer(gl.FRAMEBUFFER, b.fb); gl.clear(gl.COLOR_BUFFER_BIT); }
  }
  function pass(from, to, across) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, to.fb); gl.viewport(0, 0, W, H); gl.useProgram(filter.p); gl.bindTexture(gl.TEXTURE_2D, from.tex);
    gl.uniform1i(filter.uType, type); gl.uniform1f(filter.uTime, time); gl.uniform2f(filter.uAcross, across, 0); gl.uniform1f(filter.uFront, front); gl.uniform1f(filter.uMix, front < 1.7 ? 1 : .16); gl.uniform4fv(filter.uDrag, drag);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function step(n = 1) { for (let i = 0; i < n; i++) { time += .013; pass(buffers[0], buffers[1], 0); pass(buffers[1], buffers[0], 1); drag[2] = drag[3] = 0; } }
  function draw() {
    const r = Math.min(devicePixelRatio || 1, 2.5), w = Math.round(canvas.clientWidth * r), h = Math.round(canvas.clientHeight * r);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, w, h); gl.useProgram(show.p); gl.bindTexture(gl.TEXTURE_2D, buffers[0].tex);
    gl.uniform2f(show.uCanvas, w, h); gl.uniform3fv(show.uInk, ink); gl.uniform1f(show.uScale, h / H);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  const run = loop((dt) => {
    front = Math.min(3, front + dt * .36); rest += dt;
    step(front < 1.7 ? 2 : 1); draw();
    return visible && (front < 1.7 || rest < 4);
  });
  const wake = () => { rest = 0; if (visible) run.start(); };

  const where = (e) => { const b = canvas.getBoundingClientRect(); return [(e.clientX - b.left - b.width / 2) / (b.height / 2), -(e.clientY - b.top - b.height / 2) / (b.height / 2)]; };
  canvas.addEventListener('pointerdown', (e) => { canvas.setPointerCapture(e.pointerId); last = where(e); });
  canvas.addEventListener('pointermove', (e) => {
    if (!last) return;
    const p = where(e), k = H / W; drag = [p[0], p[1], drag[2] + (p[0] - last[0]) * .42 * k, drag[3] + (p[1] - last[1]) * .42]; last = p; wake();
  });
  for (const t of ['pointerup', 'pointercancel']) canvas.addEventListener(t, () => { last = null; });

  picks(figure, (n) => { reset(n); wake(); });
  dark.watch((on) => { ink = on ? [.94, .94, .94] : [.047, .047, .047]; draw(); });
  onScreen(figure, (on) => { visible = on; if (on && front < 1.7) run.start(); else if (!on) run.stop(); }, .3);
  new ResizeObserver(draw).observe(canvas);
  reset(0); draw();
}
