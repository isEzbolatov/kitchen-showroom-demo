export const PHASE_IDS = ["corpus", "hardware", "fronts", "softclose"];
export const DEFAULT_DURATION_MS = 3400;

export function clamp01(v) {
  return v <= 0 ? 0 : v >= 1 ? 1 : v;
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function stepDamp(current, target, lambda, dt) {
  return lerp(current, target, 1 - Math.exp(-lambda * Math.max(0, Math.min(dt, 0.05))));
}

// Monotonic heavy-damper quintic out (zero bounce)
export function easeOutQuint(t) {
  const x = clamp01(t);
  return 1 - Math.pow(1 - x, 5);
}

function easeInOutSine(t) {
  const x = clamp01(t);
  return 0.5 - 0.5 * Math.cos(Math.PI * x);
}

export function smoothstep(edge0, edge1, x) {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function span(t, start, end) {
  return clamp01((t - start) / (end - start));
}

export function lerpVec3(a, b, t) {
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
}

// Slightly lowered eye-level architectural framing (fits full limestone podium cleanly)
export const HERO_CAMERA_START = {
  pos: [4.62, 2.24, 5.52],
  target: [0.06, 0.98, -0.04]
};

export const HERO_CAMERA_END = {
  pos: [4.16, 2.06, 4.96],
  target: [0.06, 0.96, -0.04]
};

const PHASE_FOCUSES = {
  corpus: {
    // Clean left-to-right installer wave of carcasses & legs; hardware still at 0
    t: 0.115,
    camera: { pos: [4.62, 2.38, 5.46], target: [0.06, 0.98, -0.06] }
  },
  hardware: {
    // Straight-on close-up into 3-stage rails, screw plates, shelf pins & cup hinges (fronts === 0, no oven)
    t: 0.36,
    camera: { pos: [0.04, 0.94, 1.66], target: [-0.10, 0.49, -0.56] }
  },
  fronts: {
    // Medium showcase capturing vitrine dishware, concealed hood, oven, sink & open top drawer
    t: 0.69,
    camera: { pos: [2.36, 1.72, 2.86], target: [0.06, 1.12, -0.38] }
  },
  softclose: {
    // High-angle close-up into open top drawer (cutlery tray) & open hinged door (shelves + hinges)
    t: 0.72,
    camera: { pos: [-0.46, 1.54, 1.44], target: [-0.20, 0.58, -0.34] }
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
  const corpusLinear = span(t, 0.0, 0.36);
  const hardwareLinear = span(t, 0.18, 0.52);
  const frontsLinear = span(t, 0.38, 0.72);
  const softcloseLinear = span(t, 0.70, 1.0);

  const corpus = easeOutQuint(corpusLinear);
  const hardware = easeOutQuint(hardwareLinear);
  const fronts = easeOutQuint(frontsLinear);
  const softclose = easeOutQuint(softcloseLinear);

  const drawerOpen = (1 - softclose) * 0.36;
  const doorAngle = (1 - softclose) * 1.55;
  const ledGlow = smoothstep(0.56, 0.92, t);
  const shadowGapFade = smoothstep(0.56, 0.80, frontsLinear);
  const aoFade = smoothstep(0.50, 0.82, t);
  const aoFrontFade = smoothstep(0.88, 0.99, t);

  // Single continuous architectural camera glide with subtle horizontal arc
  const camT = easeInOutSine(t);
  const arc = Math.sin(Math.PI * camT);
  const pos = lerpVec3(HERO_CAMERA_START.pos, HERO_CAMERA_END.pos, camT);
  pos[0] += arc * 0.12;
  pos[1] += arc * 0.04;

  return {
    t,
    corpus,
    corpusLinear,
    hardware,
    hardwareLinear,
    fronts,
    frontsLinear,
    softclose,
    drawerOpen,
    doorAngle,
    ledGlow,
    shadowGapFade,
    aoFade,
    aoFrontFade,
    activePhaseId: getActivePhaseId(t),
    camera: {
      pos,
      target: lerpVec3(HERO_CAMERA_START.target, HERO_CAMERA_END.target, camT)
    }
  };
}
