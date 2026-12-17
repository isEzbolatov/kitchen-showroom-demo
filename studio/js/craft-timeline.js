export const PHASE_IDS = ["corpus", "hardware", "fronts", "softclose"];
export const DEFAULT_DURATION_MS = 2800;

export function clamp01(v) {
  return v <= 0 ? 0 : v >= 1 ? 1 : v;
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function stepDamp(current, target, lambda, dt) {
  return lerp(current, target, 1 - Math.exp(-lambda * Math.max(0, Math.min(dt, 0.1))));
}

function easeOutCubic(t) {
  const x = clamp01(t);
  return 1 - Math.pow(1 - x, 3);
}

function easeOutQuart(t) {
  const x = clamp01(t);
  return 1 - Math.pow(1 - x, 4);
}

function easeOutSoftBack(t) {
  const x = clamp01(t);
  const c1 = 0.65;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}

function smoothstep(edge0, edge1, x) {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function span(t, start, end) {
  return clamp01((t - start) / (end - start));
}

export function lerpVec3(a, b, t) {
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
}

export const HERO_CAMERA_START = {
  pos: [3.85, 2.85, 4.35],
  target: [0.02, 1.06, -0.14]
};

export const HERO_CAMERA_END = {
  pos: [3.28, 2.46, 3.74],
  target: [0.02, 1.02, -0.14]
};

const PHASE_FOCUSES = {
  corpus: {
    t: 0.22,
    camera: { pos: [3.75, 2.82, 4.18], target: [0.0, 1.04, -0.16] }
  },
  hardware: {
    // Straight-on view into both the extended drawer rails & cup hinges while fronts are still at 0
    t: 0.36,
    camera: { pos: [-0.14, 0.88, 1.48], target: [-0.18, 0.49, -0.60] }
  },
  fronts: {
    t: 0.68,
    camera: { pos: [2.42, 1.88, 2.86], target: [-0.04, 0.96, -0.34] }
  },
  softclose: {
    // t=0.78 keeps drawer visibly ~5 cm ajar & door ~10 deg open to read soft-close catch
    t: 0.78,
    camera: { pos: [0.85, 0.98, 1.62], target: [-0.22, 0.58, -0.44] }
  }
};

export function getPhaseFocus(phaseId) {
  return PHASE_FOCUSES[phaseId] || { t: 1, camera: HERO_CAMERA_END };
}

export function getActivePhaseId(t) {
  const x = clamp01(t);
  if (x < 0.24) return "corpus";
  if (x < 0.44) return "hardware";
  if (x < 0.72) return "fronts";
  return "softclose";
}

export function evaluateAssembly(rawT) {
  const t = clamp01(rawT);
  const corpus = easeOutCubic(span(t, 0.0, 0.34));
  const hardware = easeOutCubic(span(t, 0.18, 0.50));
  const fronts = span(t, 0.38, 0.72) === 0 ? 0 : easeOutSoftBack(span(t, 0.38, 0.72));
  const frontsLinear = span(t, 0.38, 0.72);
  const softclose = easeOutQuart(span(t, 0.66, 1.0));

  // Drawer & hinged door start ajar once fronts arrive, then glide softly flush
  const drawerOpen = (1 - softclose) * 0.34;
  const doorAngle = (1 - softclose) * 0.78;
  const ledGlow = smoothstep(0.62, 0.98, t);

  const camT = easeOutCubic(t);
  return {
    t,
    corpus,
    hardware,
    fronts,
    frontsLinear,
    softclose,
    drawerOpen,
    doorAngle,
    ledGlow,
    activePhaseId: getActivePhaseId(t),
    camera: {
      pos: lerpVec3(HERO_CAMERA_START.pos, HERO_CAMERA_END.pos, camT),
      target: lerpVec3(HERO_CAMERA_START.target, HERO_CAMERA_END.target, camT)
    }
  };
}
