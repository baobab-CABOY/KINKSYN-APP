// The home brain (0.12.0): nothing but synapses firing in the dark. Their paths wind the way brain folds do, so the
// eye completes the shape. Plain WebGL, no library. The light is white at first; each area of kinks owns a region,
// and that region's sparks take the area's colour as the person's own answers get warmer.
// View only: nothing is stored, no number is shown, private limits are never read.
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

const WAVES = (() => {
  let s = 77; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  return Array.from({ length: 26 }, () => { const z = rnd() * 2 - 1, a = rnd() * Math.PI * 2, r = Math.sqrt(1 - z * z), k = 10.5; return [r * Math.cos(a) * k, z * k, r * Math.sin(a) * k, rnd() * 6.28, rnd() * 0.7]; });
})();
// Fold field: its zero lines are the winding grooves of a brain.
const field = (d, side) => { let f = 0; for (const w of WAVES) f += Math.cos(d[0] * w[0] + d[1] * w[1] + d[2] * w[2] + w[3] + side * w[4]); return f / Math.sqrt(WAVES.length / 2); };
// Smooth outline of one half (d = unit direction, d[0] >= 0 points away from the gap).
function outline(d, side) {
  let x = d[0] * 0.66, y = d[1] * (d[1] < 0 ? 0.56 : 0.74), z = d[2];
  x *= 1 - 0.16 * Math.max(0, d[2]); y -= 0.06 * d[2] * Math.abs(d[2]);
  const temple = Math.exp(-((d[1] + 0.5) ** 2 * 7 + (d[2] - 0.22) ** 2 * 3.2)) * d[0];
  return [side * (x + temple * 0.1 + 0.035), y - temple * 0.13 + 0.08, z + temple * 0.05];
}
const norm = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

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


function buildSparks(tints, ids, small) {
  const pos = [], data = [], col = [];
  let s = 5; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const push = (P, t, seed, c) => { pos.push(...P); data.push(t, seed); col.push(...c); };
  const paths = small ? 420 : 560, N = 60;
  for (let i = 0; i < paths; i++) {
    const side = i % 2 ? 1 : -1, a = rnd() * Math.PI * 2, y = rnd() * 1.75 - 0.8, r = Math.sqrt(Math.max(0, 1 - y * y));
    let d = [Math.abs(Math.cos(a) * r), y, Math.sin(a) * r], dir = null;
    const seed = rnd(), step = 0.011 + rnd() * 0.007;
    const depth = rnd() < 0.16 ? 0.55 + rnd() * 0.35 : 1; // a few run inside, for depth
    for (let k = 0; k < N; k++) {
      const f = field(d, side), e = 0.004;
      const g = [0, 1, 2].map(j => { const q = [...d]; q[j] += e; return (field(q, side) - f) / e; });
      let along = norm(cross(d, g)); // follow the groove…
      if (dir && along[0] * dir[0] + along[1] * dir[1] + along[2] * dir[2] < 0) along = along.map(v => -v);
      const gl = Math.hypot(...g) || 1, pull = Math.max(-0.02, Math.min(0.02, (f / gl) * 0.5)); // …and slide into it
      const m = dir ? norm(along.map((v, j) => v * 0.45 + dir[j] * 0.55)) : along;
      d = norm(d.map((v, j) => v + m[j] * step - (g[j] / gl) * pull)); d[0] = Math.abs(d[0]); dir = m;
      const P = outline(d, side);
      push([P[0] * depth, (P[1] - 0.08) * depth + 0.08, P[2] * depth], k / (N - 1), seed, colorAt(d, tints, ids));
    }
  }
  const low = colorAt(norm([0.6, -0.4, -0.7]), tints, ids);
  for (let i = 0; i < (small ? 22 : 30); i++) { // cerebellum: short flat arcs under the back; then the stem
    const v = (rnd() - 0.5) * 1.5, a0 = rnd() * 6.28, seed = rnd(), R = Math.sqrt(1 - v * v * 0.8);
    for (let k = 0; k < 30; k++) { const a = a0 + k * 0.05; push([Math.cos(a) * 0.4 * R, v * 0.2 - 0.42, Math.sin(a) * 0.27 * R - 0.56], k / 29, seed, low); }
  }
  for (let i = 0; i < 9; i++) { const a = rnd() * 6.28, seed = rnd(); for (let k = 0; k < 30; k++) { const t = k / 29, w = 0.1 - 0.04 * t; push([Math.cos(a) * w, -0.4 - t * 0.46, Math.sin(a) * w - 0.2 - t * 0.12], 1 - t, seed, low); } }
  return { pos, data, col, count: pos.length / 3 };
}

// Dark until a signal passes: a small head of light, a fading trail, and a flash where it reaches the next cell.
const VS = `attribute vec3 p,c;attribute vec2 d;uniform mat3 r;uniform float t,s;varying vec4 v;
void main(){vec3 q=r*p;gl_Position=vec4(q.x*.95,q.y*.95+.02,-q.z*.4,1.-q.z*.16);
float per=2.2+3.2*fract(d.y*91.7);float h=mod(t+d.y*47.,per)/1.15*1.5-.25;float x=h-d.x;
float b=x>0.?exp(-x*3.6):exp(-x*x*2500.);b*=smoothstep(1.75,1.2,h);
float head=exp(-x*x*900.);float end=exp(-pow((d.x-1.)*40.,2.))*exp(-pow((h-1.06)*7.,2.));
float z=mix(.22,1.,smoothstep(-.75,.55,q.z));
v=vec4(mix(c*1.15,vec3(1.),.75*max(head,end)),(.075+b*1.05+end)*z);
gl_PointSize=s*(1.5+1.7*head+7.*end)*(.75+.35*z);}`;
const FS = `precision mediump float;varying vec4 v;void main(){float d=length(gl_PointCoord-.5)*2.;float a=exp(-d*d*3.2)*(1.-smoothstep(.8,1.,d))*v.a;gl_FragColor=vec4(v.rgb*a,a);}`;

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
  const gl = canvas.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: true });
  if (!gl) return null;
  const prog = program(gl, VS, FS), U = n => gl.getUniformLocation(prog, n), bufs = {};
  const st = { canvas, yaw: -0.95, pitch: 0.14, count: 0, key: '', time: 0, last: 0, paused: false, raf: 0, drag: null };
  gl.useProgram(prog); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.clearColor(0, 0, 0, 0);
  st.paint = (tints, ids) => {
    const key = ids.map(i => (tints[i] || 0).toFixed(3)).join();
    if (key === st.key) return;
    st.key = key;
    const sp = buildSparks(tints, ids, Math.min(innerWidth, innerHeight) < 700);
    st.count = sp.count;
    [['p', sp.pos, 3], ['c', sp.col, 3], ['d', sp.data, 2]].forEach(([n, arr, size]) => {
      bufs[n] = bufs[n] || gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bufs[n]); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(arr), gl.STATIC_DRAW);
      const l = gl.getAttribLocation(prog, n); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, size, gl.FLOAT, false, 0, 0);
    });
  };
  st.draw = () => {
    const box = canvas.parentElement?.clientWidth || 200, W = Math.round(box * Math.min(3, devicePixelRatio || 1));
    if (canvas.width !== W) canvas.width = canvas.height = W;
    const cy = Math.cos(st.yaw), sy = Math.sin(st.yaw), cx = Math.cos(st.pitch), sx = Math.sin(st.pitch);
    gl.viewport(0, 0, W, W); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniformMatrix3fv(U('r'), false, [cy, sx * sy, -cx * sy, 0, cx, sx, sy, -sx * cy, cx * cy]);
    gl.uniform1f(U('t'), st.time + 20); gl.uniform1f(U('s'), Math.max(1, W / 190));
    gl.drawArrays(gl.POINTS, 0, st.count);
  };
  st.loop = now => {
    st.raf = 0;
    if (!canvas.isConnected) return; // left the page: stop; mounting again restarts it
    if (!document.hidden && !st.paused) {
      const dt = Math.min(0.05, (now - st.last) / 1000 || 0);
      st.time += dt; if (!st.drag) st.yaw += dt * 0.2;
      st.draw();
    }
    st.last = now;
    st.raf = requestAnimationFrame(st.loop);
  };
  canvas.addEventListener('pointerdown', e => { st.drag = { x: e.clientX, yaw: st.yaw }; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => { if (st.drag) { st.yaw = st.drag.yaw + (e.clientX - st.drag.x) * 0.012; if (!st.raf || st.paused) st.draw(); } });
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
  brain.draw();
  if (!brain.raf) { brain.last = performance.now(); brain.raf = requestAnimationFrame(brain.loop); }
  return true;
}
export const brainPaused = () => Boolean(brain?.paused);
export function toggleBrain() { if (brain) { brain.paused = !brain.paused; brain.draw(); } return brainPaused(); }
