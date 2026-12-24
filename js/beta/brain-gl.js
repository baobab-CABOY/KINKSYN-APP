// The home brain (0.11.0): a folded 3D brain that turns slowly while synapses fire. Plain WebGL, no library.
// It starts white. Each area of kinks owns a region; the region takes the area's colour as the person's own
// answers get warmer. View only: nothing is stored, no number is shown, private limits are never read.
import { warmthOf, MAX_WARMTH } from './intensity.js';
import { DOMAIN_COLORS } from './field-options.js';

// ---- pure part (unit-tested) ------------------------------------------------
// → { DOM_X: 0..1 } how strongly each region is coloured. No answers, or only "not for me" → 0 (white).
export function brainTints(content, beta) {
  const out = {};
  for (const d of content.domains) {
    const ks = content.concepts.filter(k => k.domain_ids[0] === d.id);
    const own = ks.reduce((s, k) => s + warmthOf(beta?.responses?.[k.id]?.relationship_states || []), 0) / (ks.length || 1);
    const area = warmthOf(beta?.domainResponses?.[d.id]?.relationship_states || []);
    out[d.id] = Math.min(1, Math.max(own, area * 0.6) / (MAX_WARMTH * 0.6));
  }
  return out;
}

const hash = (x, y, z) => { let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
const fade = t => t * t * (3 - 2 * t);
function noise(x, y, z) {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), u = fade(x - X), v = fade(y - Y), w = fade(z - Z);
  const l = (a, b, t) => a + (b - a) * t, c = (i, j, k) => hash(X + i, Y + j, Z + k);
  return l(l(l(c(0, 0, 0), c(1, 0, 0), u), l(c(0, 1, 0), c(1, 1, 0), u), v), l(l(c(0, 0, 1), c(1, 0, 1), u), l(c(0, 1, 1), c(1, 1, 1), u), v), w) * 2 - 1;
}
const WAVES = (() => {
  let s = 77; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  return Array.from({ length: 26 }, () => { const z = rnd() * 2 - 1, a = rnd() * Math.PI * 2, r = Math.sqrt(1 - z * z), k = 10.5; return [r * Math.cos(a) * k, z * k, r * Math.sin(a) * k, rnd() * 6.28, rnd() * 0.7]; });
})();
// Point on one half of the brain for a direction (unit vector, x = outward from the gap). Returns [x, y, z, fold 0..1].
function surface(dx, dy, dz, side) {
  let x = dx > 0 ? dx * 0.66 : dx * 0.05, y = dy * (dy < 0 ? 0.56 : 0.74), z = dz * 1.0;
  x *= 1 - 0.16 * Math.max(0, dz) - 0.05 * Math.max(0, -dz); // narrower at the front
  y -= 0.1 * dz * dz * Math.sign(dz) * 0.6;
  const temple = Math.exp(-((dy + 0.5) ** 2 * 7 + (dz - 0.22) ** 2 * 3.2)) * Math.max(0, dx); // temporal lobe
  x += temple * 0.1; y -= temple * 0.13; z += temple * 0.05;
  // Winding folds: many waves of one length, from all directions, make a labyrinth; grooves follow its zero lines.
  let f = 0;
  const wx = 0.16 * noise(dx * 1.7 + side * 3, dy * 1.7, dz * 1.7), wy = 0.16 * noise(dx * 1.7, dy * 1.7 + 9, dz * 1.7 + side);
  for (const w of WAVES) f += Math.cos((dx + wx) * w[0] + (dy + wy) * w[1] + dz * w[2] + w[3] + side * w[4]);
  f /= Math.sqrt(WAVES.length / 2);
  const fold = Math.exp(-f * f * 6.5);
  const k = 1 - 0.1 * fold;
  return [side * (x * k + 0.022), y * k + 0.08, z * k, fold];
}
// Small finely ridged part under the back.
function cerebellum(dx, dy, dz) {
  const fold = Math.pow(1 - Math.abs(Math.sin(dy * 15 + noise(dx * 2, dy * 2, dz * 2) * 1.4)), 2.4), k = 1 - 0.09 * fold;
  return [dx * 0.42 * k, dy * 0.22 * k - 0.44, dz * 0.3 * k - 0.56, fold];
}
function stem(dx, dy, dz) { const t = (dy + 1) / 2; return [dx * (0.09 + 0.04 * t), -0.86 + t * 0.55, dz * (0.09 + 0.04 * t) - 0.2 - (1 - t) * 0.12, 0]; }

// One seed per area, spread over the outside of both halves.
const SEEDS = [[0.5, 0.5, 0.75], [0.75, 0.6, 0], [0.9, 0.05, 0.45], [0.55, 0.05, 0.95], [0.95, 0.15, -0.35], [0.5, -0.1, -1], [0.45, 0.85, 0.3], [0.9, -0.55, 0.3], [0.4, 0.75, -0.55], [0.75, 0.35, -0.8], [0.8, -0.55, -0.35]]
  .map(p => { const l = Math.hypot(...p); return p.map(v => v / l); });
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
const WHITE = [0.93, 0.92, 0.96];
function colorAt(d, tints, ids) {
  const w = SEEDS.map(s => Math.exp(12 * (Math.abs(d[0]) * s[0] + d[1] * s[1] + d[2] * s[2])));
  const sum = w.reduce((a, b) => a + b, 0), c = [0, 0, 0];
  ids.forEach((id, i) => { const t = tints[id] || 0, col = rgb(DOMAIN_COLORS[id] || '#ffffff'); for (let j = 0; j < 3; j++) c[j] += (w[i] / sum) * (WHITE[j] + (col[j] - WHITE[j]) * t); });
  return c;
}

function buildMesh(tints, ids, small) {
  const pos = [], col = [], fold = [], idx = [], nor = [];
  const add = (fn, U, V, tint) => {
    const base = pos.length / 3;
    for (let j = 0; j <= V; j++) for (let i = 0; i <= U; i++) {
      const a = (i / U) * Math.PI * 2, b = (j / V) * Math.PI, d = [Math.sin(b) * Math.cos(a), Math.cos(b), Math.sin(b) * Math.sin(a)];
      const p = fn(...d);
      pos.push(p[0], p[1], p[2]); fold.push(p[3]); col.push(...(tint ? colorAt(d, tints, ids) : colorAt([0.6, -0.4, -0.7], tints, ids))); nor.push(0, 0, 0);
      if (i < U && j < V) { const q = base + j * (U + 1) + i; idx.push(q, q + 1, q + U + 1, q + 1, q + U + 2, q + U + 1); }
    }
    for (let j = 0; j <= V; j++) { // smooth the seam later: both ends share a normal
      seams.push([base + j * (U + 1), base + j * (U + 1) + U]);
    }
  };
  const seams = [], n = small ? 190 : 240;
  add((x, y, z) => surface(x, y, z, 1), n, n >> 1, true);
  add((x, y, z) => surface(x, y, z, -1), n, n >> 1, true);
  add(cerebellum, 64, 60, false);
  add(stem, 20, 12, false);
  for (let t = 0; t < idx.length; t += 3) {
    const [a, b, c] = [idx[t] * 3, idx[t + 1] * 3, idx[t + 2] * 3];
    const e = [0, 1, 2].map(k => pos[b + k] - pos[a + k]), f = [0, 1, 2].map(k => pos[c + k] - pos[a + k]);
    const N = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]];
    for (const v of [a, b, c]) for (let k = 0; k < 3; k++) nor[v + k] += N[k];
  }
  seams.forEach(([a, b]) => { for (let k = 0; k < 3; k++) nor[a * 3 + k] = nor[b * 3 + k] = nor[a * 3 + k] + nor[b * 3 + k]; });
  return { pos, col, fold, nor, idx };
}

// Paths between points on the surface; each carries a spark that travels along it.
function buildSparks(tints, ids) {
  const pos = [], data = [], col = [];
  let s = 5; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const pts = Array.from({ length: 46 }, () => { const a = rnd() * Math.PI * 2, y = rnd() * 1.6 - 0.6, r = Math.sqrt(Math.max(0, 1 - y * y)); return [Math.abs(Math.cos(a) * r), y, Math.sin(a) * r, rnd() < 0.5 ? 1 : -1]; });
  pts.forEach((p, i) => {
    pts.map((q, j) => [j, q[3] === p[3] ? (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2 : 9]).filter(([j, d]) => j > i && d < 1.1).sort((a, b) => a[1] - b[1]).slice(0, 2).forEach(([j]) => {
      const q = pts[j], seed = rnd(), bend = rnd() * 0.5 - 0.25, n = 44;
      for (let k = 0; k < n; k++) {
        const t = k / (n - 1), d = [0, 1, 2].map(m => p[m] + (q[m] - p[m]) * t); d[1] += Math.sin(t * Math.PI) * bend;
        const l = Math.hypot(...d), u = d.map(v => v / l), P = surface(...u, p[3]);
        const lift = 1.03 + 0.05 * Math.sin(t * Math.PI);
        pos.push(P[0] * lift, (P[1] - 0.08) * lift + 0.08, P[2] * lift); data.push(t, seed); col.push(...colorAt(u, tints, ids));
      }
    });
  });
  return { pos, data, col, count: pos.length / 3 };
}

const VS = `attribute vec3 p,n,c;attribute float f;uniform mat3 r;uniform float a;varying vec3 vn,vc,vp;varying float vf;
void main(){vec3 q=r*p;vn=r*n;vc=c;vf=f;vp=p;gl_Position=vec4(q.x*1.02/a,q.y*1.02,-q.z*.4,1.-q.z*.16);}`;
const FS = `precision highp float;varying vec3 vn,vc,vp;varying float vf;uniform vec4 w[5];uniform float still;
void main(){vec3 n=normalize(vn);if(!gl_FrontFacing)n=-n;if(n.z<0.)n=-n;
float key=max(0.,dot(n,normalize(vec3(-.45,.75,.6)))),fill=max(0.,dot(n,normalize(vec3(.8,-.2,.5))));
float rim=pow(1.-max(0.,n.z),2.6);float groove=1.-.7*smoothstep(.1,.85,vf);
vec3 k=vc*(.2+.86*key+.26*fill)*groove;k+=vc*rim*.55+vec3(.35,.42,.85)*rim*.28;
float g=0.;for(int i=0;i<5;i++){float d=distance(vp,w[i].xyz)-w[i].w*.95;g+=exp(-d*d*130.)*(1.-smoothstep(.35,1.,w[i].w))*step(.001,w[i].w);}
k+=(vc*.75+.35)*g*(.35+.9*vf)*(1.-still);
gl_FragColor=vec4(k,1.);}`;
const PV = `attribute vec3 p,c;attribute vec2 d;uniform mat3 r;uniform float a,t,s;varying vec4 v;
void main(){vec3 q=r*p;gl_Position=vec4(q.x*1.02/a,q.y*1.02,-q.z*.4,1.-q.z*.16);
float cyc=fract(t*(.16+.12*d.y)+d.y*7.3);float h=cyc*2.2-.2;float x=h-d.x;float b=x>0.?exp(-x*9.):exp(-x*x*900.);
float end=exp(-pow((d.x-1.)*14.,2.))*exp(-pow((h-1.)*6.,2.));b=max(b,end*1.3);
v=vec4(mix(c,vec3(1.),.45+.4*b),.05+b*.95);gl_PointSize=s*(1.1+5.2*b);}`;
const PF = `precision mediump float;varying vec4 v;void main(){float d=length(gl_PointCoord-.5)*2.;float a=exp(-d*d*4.)*v.a;gl_FragColor=vec4(v.rgb*a,a);}`;

function program(gl, v, f) {
  const p = gl.createProgram();
  [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(([t, s]) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(p, o); });
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || 'shader');
  return p;
}

// ---- one living brain, moved between renders so the browser never runs out of WebGL contexts -------
let brain = null;
function makeBrain() {
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  const gl = canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true });
  if (!gl) return null;
  const uints = gl.getExtension('OES_element_index_uint');
  if (!uints) return null;
  const A = program(gl, VS, FS), B = program(gl, PV, PF);
  const buf = {}; const put = (name, arr, size, prog, attr) => {
    buf[name] = buf[name] || gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf[name]);
    if (arr) gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(arr), gl.STATIC_DRAW);
    const l = gl.getAttribLocation(prog, attr); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, size, gl.FLOAT, false, 0, 0);
  };
  const ib = gl.createBuffer();
  const st = { canvas, yaw: -0.75, pitch: 0.16, count: 0, sparks: 0, key: '', time: 0, last: 0, paused: false, raf: 0, drag: null, waves: Array.from({ length: 5 }, (_, i) => ({ t: -i * 0.35, p: [0, 9, 0] })) };
  let mesh, sp;
  st.paint = (tints, ids) => {
    const key = ids.map(i => (tints[i] || 0).toFixed(3)).join();
    if (key === st.key) return;
    st.key = key;
    mesh = buildMesh(tints, ids, Math.min(innerWidth, innerHeight) < 700); sp = buildSparks(tints, ids);
    st.count = mesh.idx.length; st.sparks = sp.count; st.fresh = true;
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(mesh.idx), gl.STATIC_DRAW);
  };
  st.draw = still => {
    const box = canvas.parentElement?.clientWidth || 200, dpr = Math.min(2, devicePixelRatio || 1), W = Math.round(box * dpr);
    if (canvas.width !== W) { canvas.width = canvas.height = W; }
    const cy = Math.cos(st.yaw), sy = Math.sin(st.yaw), cx = Math.cos(st.pitch), sx = Math.sin(st.pitch);
    const R = [cy, sx * sy, -cx * sy, 0, cx, sx, sy, -sx * cy, cx * cy];
    gl.viewport(0, 0, W, W); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.depthMask(true);
    gl.useProgram(A);
    put('p', st.fresh && mesh.pos, 3, A, 'p'); put('n', st.fresh && mesh.nor, 3, A, 'n'); put('c', st.fresh && mesh.col, 3, A, 'c'); put('f', st.fresh && mesh.fold, 1, A, 'f');
    gl.uniformMatrix3fv(gl.getUniformLocation(A, 'r'), false, R); gl.uniform1f(gl.getUniformLocation(A, 'a'), 1); gl.uniform1f(gl.getUniformLocation(A, 'still'), still ? 1 : 0);
    gl.uniform4fv(gl.getUniformLocation(A, 'w[0]'), st.waves.flatMap(w => [...w.p, Math.max(0, w.t)]));
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.drawElements(gl.TRIANGLES, st.count, gl.UNSIGNED_INT, 0);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.depthMask(false);
    gl.useProgram(B);
    put('sp', st.fresh && sp.pos, 3, B, 'p'); put('sc', st.fresh && sp.col, 3, B, 'c'); put('sd', st.fresh && sp.data, 2, B, 'd');
    gl.uniformMatrix3fv(gl.getUniformLocation(B, 'r'), false, R); gl.uniform1f(gl.getUniformLocation(B, 'a'), 1);
    gl.uniform1f(gl.getUniformLocation(B, 't'), st.time + 3); gl.uniform1f(gl.getUniformLocation(B, 's'), W / 260);
    gl.drawArrays(gl.POINTS, 0, st.sparks);
    st.fresh = false;
  };
  st.wave = w => { const i = Math.floor(Math.random() * (mesh.pos.length / 3) * 0.8) * 3; w.p = mesh.pos.slice(i, i + 3); w.t = 0.01; };
  st.loop = now => {
    st.raf = 0;
    if (!canvas.isConnected) return; // left the page: stop; mounting again restarts it
    if (!document.hidden && !st.paused) {
      const dt = Math.min(0.05, (now - st.last) / 1000 || 0);
      st.time += dt; if (!st.drag) st.yaw += dt * 0.22;
      st.waves.forEach(w => { w.t += dt * 0.7; if (w.t > 1) { st.wave(w); w.t = 0.01; } });
      st.draw(false);
    }
    st.last = now;
    st.raf = requestAnimationFrame(st.loop);
  };
  canvas.addEventListener('pointerdown', e => { st.drag = { x: e.clientX, yaw: st.yaw }; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => { if (st.drag) { st.yaw = st.drag.yaw + (e.clientX - st.drag.x) * 0.012; if (!st.raf || st.paused) st.draw(st.paused); } });
  ['pointerup', 'pointercancel'].forEach(t => canvas.addEventListener(t, () => { st.drag = null; }));
  canvas.addEventListener('webglcontextlost', () => { cancelAnimationFrame(st.raf); brain = null; });
  return st;
}

// Puts the brain in `host`. Returns false when WebGL is missing (the host keeps its still picture).
export function mountBrain(host, content, beta) {
  if (!host) return false;
  try { brain = brain || makeBrain(); } catch (e) { console.warn('Brain:', e.message); brain = null; }
  if (!brain) return false;
  brain.paint(brainTints(content, beta), content.domains.map(d => d.id));
  host.replaceChildren(brain.canvas);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (calm) brain.paused = true;
  brain.draw(brain.paused);
  if (!brain.raf) { brain.last = performance.now(); brain.raf = requestAnimationFrame(brain.loop); }
  return true;
}
export const brainPaused = () => Boolean(brain?.paused);
export function toggleBrain() { if (brain) { brain.paused = !brain.paused; brain.draw(brain.paused); } return brainPaused(); }
