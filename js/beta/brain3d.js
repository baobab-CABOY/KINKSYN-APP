// 3D "brain" view of the beta map: drag to rotate, wheel/pinch to zoom, optional auto-spin.
// Plain SVG + a tiny projection (no library) so it works offline, in tests and keeps nodes focusable.
// Rotation state lives in app.betaMap.rot so re-renders (answer edits, selection) keep the orientation.
import { project3D, BRAIN_AXES } from './model.js';

const R = 320;
const SHELL_RINGS = (() => {
  const ring = fn => Array.from({ length: 65 }, (_, i) => fn((i / 64) * Math.PI * 2));
  const ax = R * BRAIN_AXES.x * 1.08, ay = R * BRAIN_AXES.y * 1.08, az = R * BRAIN_AXES.z * 1.08;
  return [
    ring(t => ({ x: Math.cos(t) * ax, y: 0, z: Math.sin(t) * az })),                 // horizontal
    ring(t => ({ x: 0, y: Math.cos(t) * ay, z: Math.sin(t) * az })),                 // midline (between "hemispheres")
    ring(t => ({ x: Math.cos(t) * ax, y: Math.sin(t) * ay, z: 0 })),                 // coronal
    ring(t => ({ x: Math.cos(t) * ax * 0.86, y: -ay * 0.5, z: Math.sin(t) * az * 0.86 })),
    ring(t => ({ x: Math.cos(t) * ax * 0.86, y: ay * 0.5, z: Math.sin(t) * az * 0.86 }))
  ];
})();

const reducedMotion = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export function defaultRotation() {
  return { yaw: 0.6, pitch: -0.22, zoom: null, auto: !reducedMotion() };
}

export function attachBrain3D(app) {
  const svg = document.getElementById('beta3dSvg');
  if (!svg) return;
  const rot = (app.betaMap.rot = app.betaMap.rot || defaultRotation());
  const pos = app.beta3dLayout;
  const nodeEls = [...svg.querySelectorAll('#b3dNodes .beta-node')];
  const edgeEls = [...svg.querySelectorAll('#b3dEdges line')];
  const shellEls = [...svg.querySelectorAll('#b3dShell path')];
  const nodesGroup = svg.querySelector('#b3dNodes');
  let order = '';
  let dragging = null;
  let pinch = null;
  const pointers = new Map();
  let last = performance.now();

  const baseZoom = () => {
    const w = svg.clientWidth || 360, h = svg.clientHeight || 360;
    return Math.min(w / (2 * R * BRAIN_AXES.x * 1.35), h / (2 * R * BRAIN_AXES.y * 1.6));
  };
  if (!rot.zoom) rot.zoom = baseZoom();

  function frame(now) {
    if (!document.body.contains(svg)) return; // view was re-rendered or left: stop this loop
    const dt = Math.min(64, now - last);
    last = now;
    if (rot.auto && !dragging && pointers.size === 0) rot.yaw += dt * 0.00018;
    draw();
    requestAnimationFrame(frame);
  }

  function draw() {
    const w = svg.clientWidth || 360, h = svg.clientHeight || 360;
    const opts = { yaw: rot.yaw, pitch: rot.pitch, zoom: rot.zoom, cx: w / 2, cy: h / 2 };
    const z0 = baseZoom();
    const proj = {};
    nodeEls.forEach(el => {
      const id = el.dataset.id;
      const p = project3D(pos[id], opts);
      proj[id] = p;
      const front = Math.max(0, Math.min(1, 0.5 - p.z / (2 * R * 1.1))); // 1 = nearest
      const s = 0.85 * (p.scale / rot.zoom) * Math.sqrt(rot.zoom / z0);
      el.setAttribute('transform', `translate(${p.x.toFixed(1)},${p.y.toFixed(1)}) scale(${s.toFixed(3)})`);
      el.setAttribute('opacity', (0.28 + 0.72 * front).toFixed(2));
      el.dataset.back = front < 0.45 ? '1' : '0';
    });
    edgeEls.forEach(el => {
      const a = proj[el.dataset.s], b = proj[el.dataset.t];
      if (!a || !b) return;
      el.setAttribute('x1', a.x.toFixed(1)); el.setAttribute('y1', a.y.toFixed(1));
      el.setAttribute('x2', b.x.toFixed(1)); el.setAttribute('y2', b.y.toFixed(1));
      const front = Math.max(0, Math.min(1, 0.5 - (a.z + b.z) / (4 * R * 1.1)));
      if (!el.dataset.hi) el.setAttribute('stroke-opacity', (0.04 + 0.16 * front).toFixed(3));
    });
    shellEls.forEach((el, i) => {
      el.setAttribute('d', SHELL_RINGS[i].map((pt, j) => {
        const p = project3D(pt, opts);
        return `${j ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
      }).join(''));
    });
    // Painter's order: far nodes first. Only touch the DOM when the order changes.
    const sorted = nodeEls.slice().sort((a, b) => proj[b.dataset.id].z - proj[a.dataset.id].z);
    const key = sorted.map(e => e.dataset.id).join();
    if (key !== order) {
      sorted.forEach(el => nodesGroup.appendChild(el));
      order = key;
    }
  }

  svg.addEventListener('pointerdown', e => {
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size === 1) dragging = { x: e.clientX, y: e.clientY, yaw: rot.yaw, pitch: rot.pitch, moved: false };
    if (pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      pinch = Math.hypot(a.x - b.x, a.y - b.y);
    }
  });
  svg.addEventListener('pointermove', e => {
    if (!pointers.has(e.pointerId)) return;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size === 2 && pinch) {
      const [a, b] = [...pointers.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      rot.zoom = Math.max(0.15, Math.min(4, rot.zoom * (d / pinch)));
      pinch = d;
      if (dragging) dragging.moved = true;
      return;
    }
    if (!dragging) return;
    const dx = e.clientX - dragging.x, dy = e.clientY - dragging.y;
    if (!dragging.moved && Math.hypot(dx, dy) > 6) {
      dragging.moved = true;
      try { svg.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ }
    }
    if (dragging.moved) {
      rot.yaw = dragging.yaw + dx * 0.008;
      rot.pitch = Math.max(-1.3, Math.min(1.3, dragging.pitch + dy * 0.008));
    }
  });
  const end = e => {
    pointers.delete(e.pointerId);
    if (pointers.size < 2) pinch = null;
    if (pointers.size === 0 && dragging) {
      app.betaMapDragged = dragging.moved;
      setTimeout(() => { app.betaMapDragged = false; }, 0);
      dragging = null;
    }
  };
  svg.addEventListener('pointerup', end);
  svg.addEventListener('pointercancel', end);
  svg.addEventListener('wheel', e => {
    e.preventDefault();
    rot.zoom = Math.max(0.15, Math.min(4, rot.zoom * (e.deltaY < 0 ? 1.1 : 0.91)));
  }, { passive: false });
  svg.addEventListener('keydown', e => {
    if (e.target !== svg) return;
    const k = { ArrowLeft: [-0.15, 0], ArrowRight: [0.15, 0], ArrowUp: [0, -0.15], ArrowDown: [0, 0.15] }[e.key];
    if (!k) return;
    e.preventDefault();
    rot.yaw += k[0];
    rot.pitch = Math.max(-1.3, Math.min(1.3, rot.pitch + k[1]));
    rot.auto = false;
  });

  draw();
  requestAnimationFrame(frame);
}
