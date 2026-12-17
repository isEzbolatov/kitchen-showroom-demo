import { RoundedBoxGeometry } from "./vendor/three.bundle.min.js?v=3";
import { clamp01 } from "./craft-timeline.js?v=4";
import { buildHardwareModules } from "./craft-hardware.js?v=4";
import { buildCountertopAndSink, buildOvenAndMicro, buildVitrineAndProps } from "./craft-details.js?v=3";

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
    const r = Math.min(0.0045, Math.min(w, h, d) * 0.28);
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
  const trackPart = (obj, phase, offset, stagger = 0, rotOffset = null, popAtEnd = false) => {
    animated.push({
      obj, phase, rest: obj.position.clone(),
      restRot: obj.rotation.clone(), offset, stagger, rotOffset, popAtEnd
    });
    return obj;
  };

  // Builds a real 5-panel exploded cabinet box + optional internal shelves (supports +Z/+X facing & openTop)
  const addExplodedCabinet = (cx, yBot, cz, w, h, d, mat, baseStag, shelves = 0, opts = {}) => {
    const faceDir = typeof opts === "string" ? opts : (opts.faceDir || "z");
    const openTop = typeof opts === "object" && Boolean(opts.openTop);
    const midY = yBot + h / 2;
    if (faceDir === "x") {
      // Back on -X wall, sides on -Z/+Z, open front facing +X
      trackPart(addBox(root, T, h, d, mat, cx - w / 2 + T / 2, midY, cz), "corpus", [-0.34, 0.08, 0], baseStag);
      trackPart(addBox(root, w - T, h, T, mat, cx + T / 2, midY, cz - d / 2 + T / 2), "corpus", [0.08, 0.05, -0.36], baseStag + 0.03, [0, 0.06, 0]);
      trackPart(addBox(root, w - T, h, T, mat, cx + T / 2, midY, cz + d / 2 - T / 2), "corpus", [0.08, 0.05, 0.36], baseStag + 0.06, [0, -0.06, 0]);
      trackPart(addBox(root, w - T, T, d - T * 2, mat, cx + T / 2, yBot + T / 2, cz), "corpus", [0.06, -0.22, 0], baseStag + 0.01);
      trackPart(addBox(root, w - T, T, d - T * 2, mat, cx + T / 2, yBot + h - T / 2, cz), "corpus", [0.04, 0.30, 0], baseStag + 0.08);
    } else {
      trackPart(addBox(root, w, h, T, mat, cx, midY, cz - d / 2 + T / 2), "corpus", [0, 0.08, -0.34], baseStag);
      trackPart(addBox(root, T, h, d - T, mat, cx - w / 2 + T / 2, midY, cz + T / 2), "corpus", [-0.36, 0.05, 0.08], baseStag + 0.03, [0, -0.06, 0]);
      trackPart(addBox(root, T, h, d - T, mat, cx + w / 2 - T / 2, midY, cz + T / 2), "corpus", [0.36, 0.05, 0.08], baseStag + 0.06, [0, 0.06, 0]);
      trackPart(addBox(root, w - T * 2, T, d - T, mat, cx, yBot + T / 2, cz + T / 2), "corpus", [0, -0.22, 0.06], baseStag + 0.01);
      if (openTop) {
        // Two slim front/back stretchers so an undermount hollow sink basin sits unobstructed
        const stD = 0.06;
        trackPart(addBox(root, w - T * 2, T, stD, mat, cx, yBot + h - T / 2, cz - d / 2 + T + stD / 2), "corpus", [0, 0.30, -0.14], baseStag + 0.08);
        trackPart(addBox(root, w - T * 2, T, stD, mat, cx, yBot + h - T / 2, cz + d / 2 - stD / 2), "corpus", [0, 0.30, 0.14], baseStag + 0.09);
      } else {
        trackPart(addBox(root, w - T * 2, T, d - T, mat, cx, yBot + h - T / 2, cz + T / 2), "corpus", [0, 0.30, 0.04], baseStag + 0.08);
      }
    }
    const ys = Array.isArray(shelves)
      ? shelves
      : Array.from({ length: shelves }, (_, i) => yBot + (h / (shelves + 1)) * (i + 1));
    ys.forEach((sy, idx) => {
      if (faceDir === "x") {
        trackPart(addBox(root, w - 0.05, T, d - T * 2 - 0.004, mat, cx - 0.005, sy, cz), "hardware", [0.28, 0.06, 0], baseStag + 0.08 + (idx + 1) * 0.04);
      } else {
        trackPart(addBox(root, w - T * 2 - 0.004, T, d - 0.05, mat, cx, sy, cz - 0.005), "hardware", [0, 0.06, 0.28], baseStag + 0.08 + (idx + 1) * 0.04);
      }
    });
  };

  const helpers = { addBox, addRound, addAoStrip, trackPart, regGeo };

  // --- Ground shadow plane + baked soft L-shaped contact shadow ---
  const shadowMat = new THREE.ShadowMaterial({ opacity: 0.26 });
  const floor = new THREE.Mesh(regGeo(new THREE.PlaneGeometry(11, 11)), shadowMat);
  floor.rotation.x = -Math.PI / 2; floor.position.y = -0.002; floor.receiveShadow = true;
  root.add(floor);
  const contact = new THREE.Mesh(regGeo(new THREE.PlaneGeometry(5.3, 4.5)), materials.contactShadow);
  contact.rotation.x = -Math.PI / 2; contact.position.set(0.0, 0.001, -0.05);
  root.add(contact);

  // --- Architectural cutaway L-wall shell (non-overlapping joins) ---
  const wallG = new THREE.Group();
  addBox(wallG, 3.16, 2.28, 0.06, materials.wallShell, 0.04, 1.14, -1.01);
  addBox(wallG, 0.06, 2.28, 1.94, materials.wallShell, -1.51, 1.14, -0.01);
  addBox(wallG, 3.16, 0.05, 0.36, materials.wallShell, 0.04, 2.305, -0.86);
  addBox(wallG, 0.60, 0.05, 1.24, materials.wallShell, -1.24, 2.305, 0.34);
  root.add(trackPart(wallG, "corpus", [0, -0.18, -0.28], 0.0));

  // --- Visible adjustable black plinth legs (assemble FIRST in corpus!) ---
  const legGeo = regGeo(new THREE.CylinderGeometry(0.020, 0.022, 0.12, 12));
  const footGeo = regGeo(new THREE.CylinderGeometry(0.028, 0.028, 0.010, 12));
  [
    [-0.95, 0.84], [-0.95, 0.38], [-0.95, -0.22], [-1.38, 0.84],
    [-0.80, -0.46], [-0.14, -0.46], [0.42, -0.46], [1.06, -0.46], [1.48, -0.46]
  ].forEach(([lx, lz], i) => {
    const lg = new THREE.Group();
    lg.position.set(lx, 0.06, lz);
    lg.add(new THREE.Mesh(legGeo, materials.darkMetal));
    const ft = new THREE.Mesh(footGeo, materials.darkMetal); ft.position.y = -0.055; lg.add(ft);
    root.add(trackPart(lg, "corpus", [0, -0.24, 0], i * 0.012));
  });
  // Recessed plinth fascia snaps in front of legs during fronts phase
  trackPart(addBox(root, 0.018, 0.118, 1.33, materials.facade, -0.92, 0.06, 0.254), "fronts", [0.28, -0.04, 0], 0.02);
  trackPart(addBox(root, 2.48, 0.118, 0.018, materials.facade, 0.32, 0.06, -0.42), "fronts", [0, -0.04, 0.28], 0.04);

  // --- Left wing: Exploded tall fridge column & oven/microwave tower ---
  addExplodedCabinet(-1.18, 0.12, 0.62, 0.60, 2.10, 0.60, materials.carcass, 0.02, 4, "x");
  trackPart(addBox(root, 0.002, 2.09, 0.57, materials.shadowGap, -0.879, 1.17, 0.62, false), "fronts", [0, 0, 0], 0.4, null, true);
  trackPart(addRound(root, 0.60, 2.22, FT, materials.facade, -1.18, 1.11, 0.932), "fronts", [-0.25, 0, 0.32], 0.04);
  [[0.125, 0.72], [0.85, 0.96], [1.815, 0.40]].forEach(([y, h], i) => {
    trackPart(addRound(root, FT, h - G, 0.60 - G, materials.facade, -0.868, y + h / 2, 0.62), "fronts", [0.42, 0, 0.1], i * 0.07, [0, 0.08, 0]);
  });

  addExplodedCabinet(-1.18, 0.12, 0.02, 0.60, 2.10, 0.60, materials.carcass, 0.06, [0.645, 1.242, 1.645], "x");
  trackPart(addBox(root, 0.002, 2.09, 0.57, materials.shadowGap, -0.879, 1.17, 0.02, false), "fronts", [0, 0, 0], 0.4, null, true);
  [[0.125, 0.27], [0.40, 0.238], [1.655, 0.56]].forEach(([y, h], i) => {
    trackPart(addRound(root, FT, h - G, 0.60 - G, materials.facade, -0.868, y + h / 2, 0.02), "fronts", [0.42, 0, 0], 0.06 + i * 0.07);
  });
  root.add(trackPart(buildOvenAndMicro(THREE, materials, helpers), "hardware", [0.52, 0, 0], 0.14));

  // Matching top cap panels over tall towers & upper cabinets (hides pale carcass top in dark/wood themes)
  trackPart(addRound(root, 0.60, 0.018, 1.20, materials.facade, -1.18, 2.229, 0.32), "fronts", [0, 0.24, 0], 0.08);
  trackPart(addRound(root, 1.44, 0.018, 0.36, materials.facade, -0.16, 2.229, -0.80), "fronts", [0, 0.24, 0], 0.12);

  // Continuous vertical dark bronze Gola channel between fridge & oven towers
  trackPart(addBox(root, 0.016, 2.09, 0.014, materials.bronze, -0.876, 1.17, 0.32), "hardware", [0.22, 0, 0], 0.18);

  // Corner left walnut return (flush L-join)
  addExplodedCabinet(-1.18, 0.12, -0.63, 0.60, 0.74, 0.70, materials.carcass, 0.08, 0, "x");
  trackPart(addRound(root, FT, 0.71, 0.09, materials.wood, -0.892, 0.482, -0.328), "fronts", [0.28, 0, 0], 0.12);
  const cornerUpG = new THREE.Group();
  addBox(cornerUpG, 0.60, 0.74, 0.36, materials.wood, -1.18, 1.85, -0.80);
  addBox(cornerUpG, 0.36, 0.74, 0.34, materials.wood, -1.30, 1.85, -0.45);
  root.add(trackPart(cornerUpG, "fronts", [-0.24, 0.32, 0], 0.2));

  // --- Back run showcase hardware modules (3-drawer + cutlery tray + hinged door) ---
  const hw = buildHardwareModules(THREE, materials, helpers);
  root.add(hw.group);

  // --- Sink base (x: 0.46..1.10, openTop for hollow sink) & walnut end base (x: 1.10..1.56) ---
  addExplodedCabinet(0.78, 0.12, -0.68, 0.64, 0.74, 0.60, materials.carcass, 0.12, 0, { openTop: true });
  trackPart(addBox(root, 0.632, 0.712, 0.002, materials.shadowGap, 0.78, 0.482, -0.378, false), "fronts", [0, 0, 0], 0.45, null, true);
  trackPart(addRound(root, 0.64 - G, 0.708, FT, materials.facade, 0.78, 0.482, -0.366), "fronts", [0, 0, 0.44], 0.26, [0, -0.06, 0]);
  trackPart(addBox(root, 0.63, 0.008, 0.012, materials.bronze, 0.78, 0.842, -0.369), "fronts", [0, 0, 0.44], 0.26);

  addExplodedCabinet(1.33, 0.12, -0.68, 0.46, 0.74, 0.60, materials.carcass, 0.15, 1);
  trackPart(addRound(root, 0.46 - G, 0.715, FT, materials.wood, 1.33, 0.485, -0.366), "fronts", [0.22, 0, 0.42], 0.32);
  trackPart(addRound(root, FT, 0.86, 0.60, materials.wood, 1.572, 0.43, -0.68), "fronts", [0.34, 0, 0], 0.28);

  // --- Countertop with true hollow sink, gooseneck faucet, backsplash, outlet & cooktop ---
  root.add(trackPart(buildCountertopAndSink(THREE, materials, helpers), "fronts", [0, 0.42, 0], 0.14));

  // --- Exploded upper wall cabinets (x: -0.88 .. +0.56) ---
  addExplodedCabinet(-0.16, 1.48, -0.80, 1.44, 0.74, 0.36, materials.carcass, 0.14, 1);
  trackPart(addBox(root, 1.43, 0.73, 0.002, materials.shadowGap, -0.16, 1.85, -0.618, false), "fronts", [0, 0, 0], 0.42, null, true);
  [-0.64, -0.16, 0.32].forEach((ux, i) => {
    trackPart(addRound(root, 0.48 - G, 0.74 - G, FT, materials.facade, ux, 1.85, -0.606), "fronts", [0, 0.28, 0.28], 0.1 + i * 0.08, [0.06, 0, 0]);
  });

  // --- Backlit reeded-glass vitrine & living countertop props ---
  const { vit, props } = buildVitrineAndProps(THREE, materials, helpers);
  root.add(trackPart(vit, "fronts", [0.44, 0.32, 0.16], 0.24));
  root.add(trackPart(props, "fronts", [0, 0.28, 0.12], 0.56));

  // --- Warm 2700K LED strips + 3 evenly balanced warm point lights ---
  const ledStrip = addBox(root, 2.94, 0.010, 0.018, materials.led, 0.08, 1.474, -0.88, false);
  trackPart(ledStrip, "fronts", [0, 0.2, -0.15], 0.3);
  const ledL = new THREE.PointLight(0xffb860, 0, 2.5, 1.8); ledL.position.set(-0.72, 1.38, -0.74);
  const ledR = new THREE.PointLight(0xffb860, 0, 2.5, 1.8); ledR.position.set(0.45, 1.38, -0.74);
  const ledV = new THREE.PointLight(0xffbe6a, 0, 1.9, 1.6); ledV.position.set(1.06, 2.04, -0.78);
  root.add(ledL, ledR, ledV);

  return {
    root,
    applyState(evalState) {
      for (const it of animated) {
        const raw = evalState[it.phase];
        const p = it.stagger > 0 ? clamp01((raw - it.stagger) / (1 - it.stagger)) : raw;
        const inv = 1 - p;
        it.obj.position.set(it.rest.x + it.offset[0] * inv, it.rest.y + it.offset[1] * inv, it.rest.z + it.offset[2] * inv);
        if (it.rotOffset) {
          it.obj.rotation.set(it.restRot.x + it.rotOffset[0] * inv, it.restRot.y + it.rotOffset[1] * inv, it.restRot.z + it.rotOffset[2] * inv);
        }
        it.obj.visible = it.phase === "corpus" || (it.popAtEnd ? evalState.frontsLinear > 0.68 && p > 0.96 : raw > 0.004);
      }
      hw.applyMotion(evalState);
      materials.ao.opacity = evalState.aoFade;
      materials.aoFront.opacity = evalState.aoFrontFade;
      materials.led.emissiveIntensity = evalState.ledGlow * 2.6;
      ledL.intensity = evalState.ledGlow * 1.35;
      ledR.intensity = evalState.ledGlow * 1.25;
      ledV.intensity = evalState.ledGlow * 1.55;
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
