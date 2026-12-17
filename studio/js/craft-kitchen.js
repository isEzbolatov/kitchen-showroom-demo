import { RoundedBoxGeometry } from "./vendor/three.bundle.min.js?v=3";
import { clamp01, easeOutQuint, smoothstep } from "./craft-timeline.js?v=5.1";
import { buildHardwareModules } from "./craft-hardware.js?v=5.1";
import {
  buildBacksplash,
  buildConcealedHood,
  buildCountertopAndSink,
  buildCountertopProps,
  buildOvenAndMicro
} from "./craft-details.js?v=5";
import { buildVitrine } from "./craft-vitrine.js?v=5";

const T = 0.018;
const G = 0.006;
const FT = 0.02;

export function buildKitchenAssembly(THREE, materials) {
  const root = new THREE.Group();
  const geos = [];
  const animated = [];

  const regGeo = (g) => { geos.push(g); return g; };
  const addBox = (parent, w, h, d, mat, x, y, z, shadow = true) => {
    const m = new THREE.Mesh(regGeo(new THREE.BoxGeometry(w, h, d)), mat);
    m.position.set(x, y, z);
    m.castShadow = shadow; m.receiveShadow = shadow;
    parent.add(m);
    return m;
  };
  const addRound = (parent, w, h, d, mat, x, y, z) => {
    const r = Math.min(0.004, Math.min(w, h, d) * 0.28);
    const m = new THREE.Mesh(regGeo(new RoundedBoxGeometry(w, h, d, 3, r)), mat);
    m.position.set(x, y, z);
    m.castShadow = true; m.receiveShadow = true;
    parent.add(m);
    return m;
  };
  const addAoStrip = (parent, w, h, x, y, z, rot, mat = materials.ao) => {
    const m = new THREE.Mesh(regGeo(new THREE.PlaneGeometry(w, h)), mat);
    m.position.set(x, y, z); m.rotation.set(...rot);
    m.renderOrder = 1;
    parent.add(m);
    return m;
  };
  const trackPart = (obj, phase, offset, stagger = 0, opts = null) => {
    animated.push({
      obj, phase, rest: obj.position.clone(), offset, stagger,
      isShadowGap: Boolean(opts && opts.isShadowGap),
      growY: Boolean(opts && opts.growY)
    });
    return obj;
  };

  // Real 5-panel exploded cabinet box — all offsets strictly from open room side (+X, +Y, +Z)
  const addExplodedCabinet = (cx, yBot, cz, w, h, d, mat, baseStag, shelves = 0, opts = {}) => {
    const faceDir = typeof opts === "string" ? opts : (opts.faceDir || "z");
    const openTop = typeof opts === "object" && Boolean(opts.openTop);
    const corner = typeof opts === "object" && Boolean(opts.corner);
    const upper = typeof opts === "object" && Boolean(opts.upper);
    const midY = yBot + h / 2;
    if (faceDir === "x") {
      const zPad = corner ? 0.30 : 0;
      trackPart(addBox(root, T, h, d, mat, cx - w / 2 + T / 2, midY, cz), "corpus", [0.28, 0, zPad], baseStag);
      trackPart(addBox(root, w - T, T, d - T * 2, mat, cx + T / 2, yBot + T / 2, cz), "corpus", [0.34, 0, zPad], baseStag + 0.015);
      trackPart(addBox(root, w - T, h, T, mat, cx + T / 2, midY, cz - d / 2 + T / 2), "corpus", [0.38, 0.02, zPad], baseStag + 0.03);
      trackPart(addBox(root, w - T, h, T, mat, cx + T / 2, midY, cz + d / 2 - T / 2), "corpus", [0.42, 0.02, zPad + 0.04], baseStag + 0.045);
      trackPart(addBox(root, w - T, T, d - T * 2, mat, cx + T / 2, yBot + h - T / 2, cz), "corpus", [0.40, 0.04, zPad], baseStag + 0.06);
    } else {
      const yLift = upper ? 0.04 : 0;
      trackPart(addBox(root, w, h, T, mat, cx, midY, cz - d / 2 + T / 2), "corpus", [0, yLift, 0.26], baseStag);
      trackPart(addBox(root, w - T * 2, T, d - T, mat, cx, yBot + T / 2, cz + T / 2), "corpus", [0, upper ? 0.02 : 0, 0.32], baseStag + 0.015);
      trackPart(addBox(root, T, h, d - T, mat, cx - w / 2 + T / 2, midY, cz + T / 2), "corpus", [0, yLift + 0.01, 0.36], baseStag + 0.03);
      trackPart(addBox(root, T, h, d - T, mat, cx + w / 2 - T / 2, midY, cz + T / 2), "corpus", [0.04, yLift + 0.01, 0.40], baseStag + 0.045);
      if (openTop) {
        const stD = 0.06;
        trackPart(addBox(root, w - T * 2, T, stD, mat, cx, yBot + h - T / 2, cz - d / 2 + T + stD / 2), "corpus", [0, 0.04, 0.38], baseStag + 0.06);
        trackPart(addBox(root, w - T * 2, T, stD, mat, cx, yBot + h - T / 2, cz + d / 2 - stD / 2), "corpus", [0, 0.04, 0.42], baseStag + 0.075);
      } else {
        trackPart(addBox(root, w - T * 2, T, d - T, mat, cx, yBot + h - T / 2, cz + T / 2), "corpus", [0, upper ? 0.05 : 0.04, 0.36], baseStag + 0.06);
      }
    }
    const ys = Array.isArray(shelves)
      ? shelves
      : Array.from({ length: shelves }, (_, i) => yBot + (h / (shelves + 1)) * (i + 1));
    ys.forEach((sy, idx) => {
      if (faceDir === "x") {
        trackPart(addBox(root, w - 0.05, T, d - T * 2 - 0.004, mat, cx - 0.005, sy, cz), "hardware", [0.24, 0, 0], 0.06 + idx * 0.04);
      } else {
        trackPart(addBox(root, w - T * 2 - 0.004, T, d - 0.05, mat, cx, sy, cz - 0.005), "hardware", [0, 0, 0.24], 0.08 + idx * 0.05);
      }
    });
  };

  const helpers = { addBox, addRound, addAoStrip, trackPart, regGeo };

  // --- Ground shadow plane + baked soft L-shaped contact shadow ---
  const shadowMat = new THREE.ShadowMaterial({ opacity: 0.28 });
  const floor = new THREE.Mesh(regGeo(new THREE.PlaneGeometry(11, 11)), shadowMat);
  floor.rotation.x = -Math.PI / 2; floor.position.y = -0.002; floor.receiveShadow = true;
  root.add(floor);
  const contact = new THREE.Mesh(regGeo(new THREE.PlaneGeometry(5.3, 4.5)), materials.contactShadow);
  contact.rotation.x = -Math.PI / 2; contact.position.set(0.0, 0.001, -0.05);
  root.add(contact);

  // --- Architectural cutaway L-wall shell (stationary stage for real-installer context) ---
  const wallG = new THREE.Group();
  addBox(wallG, 3.16, 2.28, 0.06, materials.wallShell, 0.04, 1.14, -1.01);
  addBox(wallG, 0.06, 2.28, 1.94, materials.wallShell, -1.51, 1.14, -0.01);
  addBox(wallG, 3.16, 0.05, 0.36, materials.wallShell, 0.04, 2.305, -0.86);
  addBox(wallG, 0.60, 0.05, 1.24, materials.wallShell, -1.24, 2.305, 0.34);
  root.add(wallG);

  // --- Adjustable black plinth legs growing smoothly upward from floor y = 0 ---
  const legGeo = regGeo(new THREE.CylinderGeometry(0.020, 0.022, 0.12, 12));
  const footGeo = regGeo(new THREE.CylinderGeometry(0.028, 0.028, 0.010, 12));
  [
    [-0.95, 0.84], [-0.95, 0.38], [-0.95, -0.22], [-1.38, 0.84],
    [-0.80, -0.46], [-0.14, -0.46], [0.42, -0.46], [1.06, -0.46], [1.48, -0.46]
  ].forEach(([lx, lz], i) => {
    const lg = new THREE.Group();
    lg.position.set(lx, 0, lz);
    const stem = new THREE.Mesh(legGeo, materials.darkMetal); stem.position.y = 0.06; lg.add(stem);
    const ft = new THREE.Mesh(footGeo, materials.darkMetal); ft.position.y = 0.005; lg.add(ft);
    root.add(trackPart(lg, "corpus", [0, 0, 0], i * 0.012, { growY: true }));
  });
  trackPart(addBox(root, 0.018, 0.118, 1.33, materials.facade, -0.92, 0.06, 0.254), "fronts", [0.22, 0, 0], 0.02);
  trackPart(addBox(root, 2.48, 0.118, 0.018, materials.facade, 0.32, 0.06, -0.42), "fronts", [0, 0, 0.22], 0.04);

  // --- Left wing: Tall fridge column & oven/microwave tower (strict +X entry) ---
  addExplodedCabinet(-1.18, 0.12, 0.62, 0.60, 2.10, 0.60, materials.carcass, 0.04, 4, "x");
  trackPart(addBox(root, 0.002, 2.09, 0.57, materials.shadowGap, -0.879, 1.17, 0.62, false), "fronts", [0, 0, 0], 0, { isShadowGap: true });
  trackPart(addRound(root, 0.60, 2.22, FT, materials.facade, -1.18, 1.11, 0.932), "fronts", [0.22, 0, 0.24], 0.04);
  [[0.125, 0.72], [0.85, 0.96], [1.815, 0.40]].forEach(([y, h], i) => {
    trackPart(addRound(root, FT, h - G, 0.60 - G, materials.facade, -0.868, y + h / 2, 0.62), "fronts", [0.36, 0, 0], 0.04 + i * 0.06);
  });

  addExplodedCabinet(-1.18, 0.12, 0.02, 0.60, 2.10, 0.60, materials.carcass, 0.10, [0.645, 1.242, 1.645], "x");
  trackPart(addBox(root, 0.002, 2.09, 0.57, materials.shadowGap, -0.879, 1.17, 0.02, false), "fronts", [0, 0, 0], 0, { isShadowGap: true });
  [[0.125, 0.27], [0.40, 0.238], [1.655, 0.56]].forEach(([y, h], i) => {
    trackPart(addRound(root, FT, h - G, 0.60 - G, materials.facade, -0.868, y + h / 2, 0.02), "fronts", [0.36, 0, 0], 0.08 + i * 0.06);
  });
  root.add(trackPart(buildOvenAndMicro(THREE, materials, helpers), "hardware", [0.48, 0, 0], 0.18));

  // Matching top cap panels (y_top = 2.238; +0.035 lift stays below soffit y = 2.28)
  trackPart(addRound(root, 0.60, 0.018, 1.20, materials.facade, -1.18, 2.229, 0.32), "fronts", [0.24, 0.035, 0], 0.10);
  trackPart(addRound(root, 1.44, 0.018, 0.36, materials.facade, -0.16, 2.229, -0.80), "fronts", [0, 0.035, 0.24], 0.14);

  // Continuous vertical dark bronze Gola channel between fridge & oven towers (peeks cleanly in 6mm gap)
  trackPart(addBox(root, 0.016, 2.09, 0.005, materials.bronze, -0.867, 1.17, 0.32), "hardware", [0.22, 0, 0], 0.16);

  // Corner left walnut return (diagonal +X/+Z entry so zero wall clipping)
  addExplodedCabinet(-1.18, 0.12, -0.63, 0.60, 0.74, 0.70, materials.carcass, 0.14, 0, { faceDir: "x", corner: true });
  trackPart(addRound(root, FT, 0.71, 0.09, materials.wood, -0.892, 0.482, -0.328), "fronts", [0.24, 0, 0.12], 0.12);
  const cornerUpG = new THREE.Group();
  addBox(cornerUpG, 0.60, 0.74, 0.36, materials.wood, -1.18, 1.85, -0.80);
  addBox(cornerUpG, 0.36, 0.74, 0.34, materials.wood, -1.30, 1.85, -0.45);
  root.add(trackPart(cornerUpG, "corpus", [0.24, 0.04, 0.24], 0.28));

  // --- Back run showcase hardware modules (3-drawer + cutlery tray + hinged door) ---
  const hw = buildHardwareModules(THREE, materials, helpers);
  root.add(hw.group);

  // --- Sink base (openTop) & walnut end base ---
  addExplodedCabinet(0.78, 0.12, -0.68, 0.64, 0.74, 0.60, materials.carcass, 0.29, 0, { openTop: true });
  trackPart(addBox(root, 0.636, 0.714, 0.002, materials.shadowGap, 0.78, 0.482, -0.378, false), "fronts", [0, 0, 0], 0, { isShadowGap: true });
  trackPart(addRound(root, 0.64 - G, 0.708, FT, materials.facade, 0.78, 0.482, -0.366), "fronts", [0, 0, 0.34], 0.26);
  trackPart(addBox(root, 0.63, 0.008, 0.012, materials.bronze, 0.78, 0.842, -0.369), "fronts", [0, 0, 0.34], 0.26);

  addExplodedCabinet(1.33, 0.12, -0.68, 0.46, 0.74, 0.60, materials.carcass, 0.33, 1);
  trackPart(addRound(root, 0.46 - G, 0.715, FT, materials.wood, 1.33, 0.485, -0.366), "fronts", [0, 0, 0.34], 0.30);
  trackPart(addRound(root, FT, 0.86, 0.60, materials.wood, 1.572, 0.43, -0.68), "fronts", [0.28, 0, 0], 0.28);

  // --- Backsplash (front press) & Countertop + hollow sink + cooktop (strict +Y drop) ---
  const splash = buildBacksplash(THREE, materials, helpers);
  root.add(trackPart(splash.back, "fronts", [0, 0, 0.24], 0.06));
  root.add(trackPart(splash.left, "fronts", [0.24, 0, 0], 0.08));
  root.add(trackPart(buildCountertopAndSink(THREE, materials, helpers), "fronts", [0, 0.24, 0], 0.16));

  // --- Exploded upper wall cabinets + concealed range hood ---
  addExplodedCabinet(-0.16, 1.48, -0.80, 1.44, 0.74, 0.36, materials.carcass, 0.31, 1, { upper: true });
  trackPart(addBox(root, 1.434, 0.734, 0.002, materials.shadowGap, -0.16, 1.85, -0.618, false), "fronts", [0, 0, 0], 0, { isShadowGap: true });
  [-0.40, 0.08].forEach((sx) => {
    trackPart(addBox(root, 0.0035, 0.732, 0.014, materials.shadowGap, sx, 1.85, -0.606, false), "fronts", [0, 0, 0], 0, { isShadowGap: true });
  });
  [-0.64, -0.16, 0.32].forEach((ux, i) => {
    trackPart(addRound(root, 0.48 - G, 0.74 - G, FT, materials.facade, ux, 1.85, -0.606), "fronts", [0, 0, 0.34], 0.12 + i * 0.07);
  });
  root.add(trackPart(buildConcealedHood(THREE, materials, helpers), "fronts", [0, 0, 0.24], 0.22));

  // --- Backlit smoked-glass vitrine (staggered) & living countertop props ---
  root.add(buildVitrine(THREE, materials, helpers));
  root.add(trackPart(buildCountertopProps(THREE, materials, helpers), "fronts", [0, 0.12, 0], 0.56));

  // --- Warm 2700K LED strip (routed near backsplash behind concealed hood) + 3 point lights ---
  trackPart(addBox(root, 2.94, 0.008, 0.016, materials.led, 0.08, 1.476, -0.93, false), "fronts", [0, 0, 0.14], 0.18);
  const ledL = new THREE.PointLight(0xffb860, 0, 2.6, 1.7); ledL.position.set(-0.68, 1.33, -0.66);
  const ledR = new THREE.PointLight(0xffb860, 0, 2.6, 1.7); ledR.position.set(0.42, 1.33, -0.66);
  const ledV = new THREE.PointLight(0xffbe6a, 0, 2.0, 1.5); ledV.position.set(1.06, 2.04, -0.78);
  root.add(ledL, ledR, ledV);

  const phaseKey = { corpus: "corpusLinear", hardware: "hardwareLinear", fronts: "frontsLinear" };

  return {
    root,
    animated,
    setWarmLights(on) {
      materials.led.emissiveIntensity = on ? 1 : 0;
      ledL.intensity = on ? 1 : 0;
      ledR.intensity = on ? 1 : 0;
      ledV.intensity = on ? 1 : 0;
    },
    applyState(evalState) {
      for (const it of animated) {
        if (it.isShadowGap) {
          it.obj.position.copy(it.rest);
          it.obj.visible = evalState.shadowGapFade > 0.005;
          continue;
        }
        const lin = evalState[phaseKey[it.phase]];
        const pLin = it.stagger > 0 ? clamp01((lin - it.stagger) / Math.max(0.05, 1 - it.stagger)) : lin;
        const p = easeOutQuint(pLin);
        const inv = 1 - p;
        it.obj.position.set(it.rest.x + it.offset[0] * inv, it.rest.y + it.offset[1] * inv, it.rest.z + it.offset[2] * inv);
        if (it.growY) {
          it.obj.scale.set(1, 0.01 + 0.99 * p, 1);
          it.obj.visible = true;
        } else if (it.phase === "corpus") {
          it.obj.visible = true;
        } else {
          it.obj.visible = pLin > 0.001;
          if (it.obj.isMesh) {
            it.obj.scale.setScalar(0.95 + 0.05 * smoothstep(0, 0.10, pLin));
          }
        }
      }
      hw.applyMotion(evalState);
      materials.shadowGap.opacity = evalState.shadowGapFade;
      materials.ao.opacity = evalState.aoFade;
      materials.aoFront.opacity = evalState.aoFrontFade;
      materials.ovenFace.emissiveIntensity = 0.22 + evalState.ledGlow * 0.72;
      materials.led.emissiveIntensity = evalState.ledGlow * 2.6;
      ledL.intensity = evalState.ledGlow * 1.15;
      ledR.intensity = evalState.ledGlow * 1.05;
      ledV.intensity = evalState.ledGlow * 1.65;
    },
    setThemeShadow(isDark) {
      shadowMat.opacity = isDark ? 0.40 : 0.28;
    },
    dispose() {
      geos.forEach((g) => g.dispose());
      shadowMat.dispose();
    }
  };
}
