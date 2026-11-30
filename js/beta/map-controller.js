// Pan / zoom / pinch for the beta SVG map. View state lives in app.betaMap.view so re-renders keep it.
// Listeners are attached to the (re-created) <svg> element only — nothing leaks onto window.

const MIN_K = 0.25;
const MAX_K = 3;

// Fit the whole layout (plus label room) into the visible SVG.
export function fitView(svg, layout = null, pad = 290) {
  const w = svg.clientWidth || 360;
  const h = svg.clientHeight || 360;
  let minX = -560, maxX = 560, minY = -540, maxY = 540;
  const pts = layout ? Object.values(layout).filter(Boolean) : [];
  if (pts.length) {
    minX = Math.min(...pts.map(p => p.x)) - pad; maxX = Math.max(...pts.map(p => p.x)) + pad;
    minY = Math.min(...pts.map(p => p.y)) - pad; maxY = Math.max(...pts.map(p => p.y)) + pad;
  }
  const k = Math.max(MIN_K, Math.min(1.4, Math.min(w / (maxX - minX), h / (maxY - minY))));
  return { k, x: w / 2 - ((minX + maxX) / 2) * k, y: h / 2 - ((minY + maxY) / 2) * k };
}

function applyNow(app) {
  const vp = document.getElementById('betaViewport');
  const v = app.betaMap.view;
  if (vp && v) vp.setAttribute('transform', `translate(${v.x.toFixed(1)},${v.y.toFixed(1)}) scale(${v.k.toFixed(3)})`);
  const svg = document.getElementById('betaSvg');
  if (svg && v) {
    // Keep labels readable when zoomed out; minor labels fade (not pop) when far out (tap still opens details).
    svg.style.setProperty('--ls', Math.min(2.3, Math.max(1, 0.9 / v.k)).toFixed(2));
    svg.classList.toggle('beta-far', v.k < 0.6);
  }
}

// Coalesce many pointer/wheel events into one DOM write per frame (smoother on phones).
let rafId = 0;
function apply(app, now = false) {
  if (now || typeof requestAnimationFrame === 'undefined') { if (rafId) cancelAnimationFrame(rafId); rafId = 0; applyNow(app); return; }
  if (rafId) return;
  rafId = requestAnimationFrame(() => { rafId = 0; applyNow(app); });
}

// Wheel → zoom factor proportional to the scroll amount (a trackpad sends many tiny deltas; a mouse a few big ones).
export function wheelFactor(e) {
  const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1;
  const dy = Math.max(-120, Math.min(120, e.deltaY * unit));
  return Math.exp(-dy * (e.ctrlKey ? 0.01 : 0.0022)); // ctrlKey = trackpad pinch
}

export const applyView = app => apply(app, true);

export function zoomAt(app, factor, cx, cy) {
  const v = app.betaMap.view;
  const k = Math.max(MIN_K, Math.min(MAX_K, v.k * factor));
  const f = k / v.k;
  app.betaMap.view = { k, x: cx - (cx - v.x) * f, y: cy - (cy - v.y) * f };
  apply(app);
}

// Smooth glide (≈300 ms, eased) so the map moves instead of snapping. Instant with reduced motion.
let glideId = 0;
export function glideTo(app, target) {
  const from = app.betaMap.view;
  if (!from) return;
  cancelAnimationFrame(glideId);
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const t0 = performance.now(), dur = reduce ? 0 : 320;
  const step = now => {
    const t = dur ? Math.min(1, (now - t0) / dur) : 1;
    const e = 1 - Math.pow(1 - t, 3);
    app.betaMap.view = { k: from.k + (target.k - from.k) * e, x: from.x + (target.x - from.x) * e, y: from.y + (target.y - from.y) * e };
    applyNow(app);
    if (t < 1) glideId = requestAnimationFrame(step);
  };
  glideId = requestAnimationFrame(step);
}

// Bring a world point (layout coords) to the middle of the map. With `span`, also zoom OUT (never in)
// so a circle of that world radius around the point fits on screen.
export function centerOn(app, wx, wy, span = 0) {
  const svg = document.getElementById('betaSvg');
  const v = app.betaMap.view;
  if (!svg || !v) return;
  const w = svg.clientWidth || 360, h = svg.clientHeight || 360;
  const k = span ? Math.max(MIN_K, Math.min(v.k, Math.min(w, h) / (2 * span))) : v.k;
  glideTo(app, { k, x: w / 2 - wx * k, y: h / 2 - wy * k });
}

function pan(app, dx, dy) {
  const v = app.betaMap.view;
  app.betaMap.view = { ...v, x: v.x + dx, y: v.y + dy };
  apply(app);
}

export function attachMapController(app) {
  const svg = document.getElementById('betaSvg');
  if (!svg) return;
  if (!app.betaMap.view) app.betaMap.view = fitView(svg, app.betaVisiblePos || app.betaLayout, app.betaFitPad);
  apply(app);

  apply(app, true);

  // Gesture state is relative to the LAST event (not to where the gesture began), so switching between
  // one finger and two never snaps the map back to an old position.
  const pointers = new Map();
  let last = null;   // one-finger pan: previous point
  let moved = false;
  let pinch = null;  // { d, mx, my }

  const pinchState = () => {
    const [a, b] = [...pointers.values()];
    return { d: Math.hypot(a.x - b.x, a.y - b.y), mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 };
  };

  svg.addEventListener('pointerdown', e => {
    cancelAnimationFrame(glideId);
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size === 1) { last = { x: e.clientX, y: e.clientY }; moved = false; }
    else if (pointers.size === 2) { pinch = pinchState(); moved = true; }
  });

  svg.addEventListener('pointermove', e => {
    if (!pointers.has(e.pointerId)) return;
    const prev = pointers.get(e.pointerId);
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const rect = svg.getBoundingClientRect();
    if (pointers.size >= 2 && pinch) {
      const p = pinchState();
      if (pinch.d > 0) zoomAt(app, p.d / pinch.d, p.mx - rect.left, p.my - rect.top);
      pan(app, p.mx - pinch.mx, p.my - pinch.my); // two-finger drag pans too
      pinch = p;
      return;
    }
    if (!last) return;
    if (!moved) {
      if (Math.hypot(e.clientX - last.x, e.clientY - last.y) <= 6) return; // still a tap
      moved = true;
      try { svg.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ }
      pan(app, e.clientX - last.x, e.clientY - last.y);
    } else pan(app, e.clientX - prev.x, e.clientY - prev.y);
    last = { x: e.clientX, y: e.clientY };
  });

  const end = e => {
    pointers.delete(e.pointerId);
    if (pointers.size < 2) pinch = null;
    if (pointers.size === 1) { const p = [...pointers.values()][0]; last = { x: p.x, y: p.y }; } // re-anchor the remaining finger
    if (pointers.size === 0) {
      // Suppress the click that follows a drag so panning never opens a node.
      app.betaMapDragged = moved;
      setTimeout(() => { app.betaMapDragged = false; }, 0);
      last = null;
      moved = false;
    }
  };
  svg.addEventListener('pointerup', end);
  svg.addEventListener('pointercancel', end);

  svg.addEventListener('wheel', e => {
    e.preventDefault();
    const rect = svg.getBoundingClientRect();
    zoomAt(app, wheelFactor(e), e.clientX - rect.left, e.clientY - rect.top);
  }, { passive: false });
}
