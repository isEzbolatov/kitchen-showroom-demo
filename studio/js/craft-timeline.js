export const PHASE_IDS = ["corpus", "hardware", "fronts", "softclose"];
export const DEFAULT_DURATION_MS = 3100;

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

function easeOutSoftBack(t) {
  const x = clamp01(t);
  const c1 = 0.55;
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
  pos: [4.45, 3.18, 4.96],
  target: [0.02, 1.12, -0.14]
};

export const HERO_CAMERA_END = {
  pos: [3.88, 2.78, 4.38],
  target: [0.02, 1.10, -0.14]
};

const PHASE_FOCUSES = {
  corpus: {
    t: 0.21,
    camera: { pos: [4.38, 3.12, 4.86], target: [0.0, 1.12, -0.16] }
  },
  hardware: {
    // Straight-on close-up into 3-stage rails, screw plates, shelf pins & cup hinges (fronts still at 0)
    t: 0.35,
    camera: { pos: [-0.08, 0.94, 1.66], target: [-0.17, 0.49, -0.56] }
  },
  fronts: {
    // Medium showcase showing open top drawer with cutlery organizer, open door, oven & reeded vitrine
    t: 0.69,
    camera: { pos: [2.25, 1.86, 2.68], target: [-0.08, 0.96, -0.34] }
  },
  softclose: {
    // Close-up angled into both open top drawer (cutlery tray) & open hinged door (shelves + cup hinges)
    t: 0.735,
    camera: { pos: [-0.42, 1.24, 1.58], target: [-0.14, 0.62, -0.34] }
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
  const frontsLinear = span(t, 0.38, 0.72);
  const fronts = frontsLinear === 0 ? 0 : easeOutSoftBack(frontsLinear);
  const softclose = easeOutCubic(span(t, 0.70, 1.0));

  const drawerOpen = (1 - softclose) * 0.36;
  const doorAngle = (1 - softclose) * 1.55;
  const ledGlow = smoothstep(0.56, 0.92, t);
  const aoFade = smoothstep(0.50, 0.82, t);
  const aoFrontFade = smoothstep(0.88, 0.99, t);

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
    aoFade,
    aoFrontFade,
    activePhaseId: getActivePhaseId(t),
    camera: {
      pos: lerpVec3(HERO_CAMERA_START.pos, HERO_CAMERA_END.pos, camT),
      target: lerpVec3(HERO_CAMERA_START.target, HERO_CAMERA_END.target, camT)
    }
  };
}
