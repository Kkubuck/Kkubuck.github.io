// Stipple renderer.
//
// A model is a set of surfels (point, normal, luminance, group, radius) in farthest-point order, so any
// prefix is an evenly spaced, coarser version of the same surface. Two passes per frame:
//
//   body   every surfel as an oriented disc into the depth buffer only: a closed, invisible surface
//   ink    every front-facing surfel as one round dot whose area follows the tone at that point
//
// File layout (gzip): 'SRF2' u32 n, int16 x[] y[] z[], int8 nx[] ny[] nz[], uint8 lum[] group[] radius[]

const HEAD = `#version 300 es
precision highp float;
layout(location=0) in float ax; layout(location=1) in float ay; layout(location=2) in float az;
layout(location=3) in float nx; layout(location=4) in float ny; layout(location=5) in float nz;
layout(location=6) in float aLum; layout(location=7) in float aGroup; layout(location=8) in float aRad;
uniform mat3 uRot; uniform vec3 uShift; uniform float uZoom, uDist, uSpace; uniform vec2 uHalf;
vec3 view(out float w) { vec3 p = uRot * (vec3(ax, ay, az) - uShift); w = (uDist - p.z) / uDist; return p; }
vec4 place(vec3 p, float w) { return vec4(p.xy * uZoom / uHalf, 0., w); }
float depth(float z) { return .5 - z / 3.4; }
`;

const BODY_V = `${HEAD}
out vec3 vN; out float vZ, vW, vR, vS;
void main() {
  float w; vec3 p = view(w), n = normalize(uRot * vec3(nx, ny, nz)), e = normalize(vec3(0., 0., uDist) - p);
  float r = uSpace * aRad * 1.45;
  gl_Position = place(p, w); gl_PointSize = 2. * r * uZoom / w + 2.;
  if (dot(n, e) < .02) gl_Position = vec4(2., 2., 2., 1.);
  vN = n; vZ = p.z; vW = w; vR = r; vS = gl_PointSize;
}`;

const BODY_F = `#version 300 es
precision highp float;
in vec3 vN; in float vZ, vW, vR, vS;
uniform float uZoom, uSpace; out vec4 o;
void main() {
  vec2 q = (gl_PointCoord - .5) * vec2(vS, -vS) * vW / uZoom;
  float dz = -dot(vN.xy, q) / max(vN.z, .12);
  if (dot(q, q) + dz * dz > vR * vR) discard;
  gl_FragDepth = .5 - (vZ + dz - uSpace * .55) / 3.4;
  o = vec4(0.);
}`;

const INK_V = `${HEAD}
uniform vec3 uLight; uniform float uDark, uGain, uExpo; uniform float uFocus[32];
out float vR, vS, vA;
void main() {
  float w; vec3 p = view(w), n = normalize(uRot * vec3(nx, ny, nz)), e = normalize(vec3(0., 0., uDist) - p);
  float f = dot(n, e), lit = max(dot(n, uLight), 0.), rim = pow(1. - max(f, 0.), 3.);
  float l = uExpo * aLum * (.46 + .74 * lit) + .08 * pow(max(dot(reflect(-uLight, n), e), 0.), 18.);
  float t = uDark > .5 ? pow(clamp(l * .86 + rim * .14, 0., 1.), 1.6) : pow(clamp(1. - l + rim * .30, 0., 1.), 1.15);
  float focus = uFocus[int(aGroup + .5)];
  t *= focus;
  float s = uSpace * aRad * uZoom / w * uGain;
  float r = s * .5 * sqrt(t);
  vA = smoothstep(.12, .55, r) * smoothstep(.0, .16, f); vR = max(r, .45); vS = 2. * vR + 2.;
  gl_Position = place(p, w); gl_Position.z = (2. * depth(p.z) - 1.) * w; gl_PointSize = vS;
  if (f < .0 || vA <= .001) gl_Position = vec4(2., 2., 2., 1.);
}`;

const INK_F = `#version 300 es
precision highp float;
in float vR, vS, vA; uniform vec3 uInk; out vec4 o;
void main() {
  float d = length(gl_PointCoord - .5) * vS, a = vA * clamp(vR - d + .5, 0., 1.);
  if (a < .004) discard;
  o = vec4(uInk * a, a);
}`;

function program(gl, vs, fs) {
  const p = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
    const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    gl.attachShader(p, s);
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  const at = {};
  for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
    const u = gl.getActiveUniform(p, i); at[u.name.replace('[0]', '')] = gl.getUniformLocation(p, u.name);
  }
  return { p, at };
}

export async function loadSurfels(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  const raw = await new Response(res.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const n = new DataView(raw).getUint32(4, true);
  return { n, data: new Uint8Array(raw, 8) };
}

export class Stipple {
  constructor(canvas) {
    const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: 'low-power' });
    if (!gl) throw new Error('WebGL2 is not available');
    Object.assign(this, { canvas, gl, model: null, yaw: 0, pitch: 0, count: Infinity, zoom: 1, dist: 4.2, gain: 1.12, expo: 1.3, shift: [0, 0, 0], spacing: .016, dark: false, ink: [0, 0, 0], light: [-.46, .66, .6], focus: new Float32Array(32).fill(1) });
    this.body = program(gl, BODY_V, BODY_F); this.dots = program(gl, INK_V, INK_F);
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.clearColor(0, 0, 0, 0);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  }

  upload({ n, data }) {
    const { gl } = this, vao = gl.createVertexArray(), buffer = gl.createBuffer();
    gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, buffer); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    let at = 0;
    const attr = (i, type, size, normalized) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 1, type, normalized, 0, at); at += n * size; };
    for (const i of [0, 1, 2]) attr(i, gl.SHORT, 2, true);
    for (const i of [3, 4, 5]) attr(i, gl.BYTE, 1, true);
    attr(6, gl.UNSIGNED_BYTE, 1, true); attr(7, gl.UNSIGNED_BYTE, 1, false); attr(8, gl.UNSIGNED_BYTE, 1, true);
    gl.bindVertexArray(null);
    return { n, vao };
  }

  /** Row-major 3x3 rotation of the current view. */
  matrix() {
    const [a, b] = [this.yaw, this.pitch], [c, s, d, t] = [Math.cos(a), Math.sin(a), Math.cos(b), Math.sin(b)];
    return [c, 0, s, t * s, d, -t * c, -d * s, t, d * c];
  }

  /** Canvas position (CSS pixels) of a model point. */
  project([x, y, z]) {
    const m = this.matrix(), [u, v, w] = [x - this.shift[0], y - this.shift[1], z - this.shift[2]];
    const p = [0, 3, 6].map((i) => m[i] * u + m[i + 1] * v + m[i + 2] * w), k = this.zoom / ((this.dist - p[2]) / this.dist);
    return [this.canvas.clientWidth / 2 + p[0] * k, this.canvas.clientHeight / 2 - p[1] * k, p[2]];
  }

  resize() {
    const r = Math.min(window.devicePixelRatio || 1, 2.5), w = Math.round(this.canvas.clientWidth * r), h = Math.round(this.canvas.clientHeight * r);
    if (this.canvas.width !== w || this.canvas.height !== h) { this.canvas.width = w; this.canvas.height = h; }
    this.ratio = r;
  }

  draw() {
    const { gl, model } = this;
    if (!model) return;
    this.resize();
    const W = this.canvas.width, H = this.canvas.height, m = this.matrix(), n = Math.min(model.n, Math.max(1, Math.round(this.count)));
    const rot = [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]];
    const set = ({ p, at }, space) => {
      gl.useProgram(p);
      gl.uniformMatrix3fv(at.uRot, false, rot); gl.uniform3fv(at.uShift, this.shift); gl.uniform2f(at.uHalf, W / 2, H / 2);
      gl.uniform1f(at.uZoom, this.zoom * this.ratio); gl.uniform1f(at.uDist, this.dist); gl.uniform1f(at.uSpace, space);
    };
    gl.viewport(0, 0, W, H); gl.depthMask(true); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.bindVertexArray(model.vao);
    gl.disable(gl.BLEND); gl.colorMask(false, false, false, false);
    set(this.body, this.spacing); gl.drawArrays(gl.POINTS, 0, model.n);
    gl.colorMask(true, true, true, true); gl.enable(gl.BLEND); gl.depthMask(false);
    set(this.dots, this.spacing * Math.sqrt(model.n / n));
    gl.uniform3fv(this.dots.at.uLight, this.light); gl.uniform3fv(this.dots.at.uInk, this.ink);
    gl.uniform1f(this.dots.at.uDark, this.dark ? 1 : 0); gl.uniform1f(this.dots.at.uGain, this.gain); gl.uniform1f(this.dots.at.uExpo, this.expo); gl.uniform1fv(this.dots.at.uFocus, this.focus);
    gl.drawArrays(gl.POINTS, 0, n);
    gl.bindVertexArray(null);
  }
}
