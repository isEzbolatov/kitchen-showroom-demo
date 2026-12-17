import { RoundedBoxGeometry } from "./vendor/three.bundle.min.js";
import { clamp01 } from "./craft-timeline.js?v=2";
import { buildHardwareModules } from "./craft-hardware.js";

const G = 0.005;
const FT = 0.02;

export function buildKitchenAssembly(THREE, materials) {
  const root = new THREE.Group();
  const geos = [];
  const animated = [];

  const regGeo = (g) => { geos.push(g); return g; };

  const addBox = (parent, w, h, d, mat, x, y, z, shadow = true) => {
    const m = new THREE.Mesh(regGeo(new THREE.BoxGeometry(w, h, d)), mat);
    m.position.set(x, y, z);
    m.castShadow = shadow;
    m.receiveShadow = shadow;
    parent.add(m);
    return m;
  };

  const addRound = (parent, w, h, d, mat, x, y, z) => {
    const r = Math.min(0.0035, Math.min(w, h, d) * 0.25);
    const geo = regGeo(new RoundedBoxGeometry(w, h, d, 2, r));
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    // Subtle hairline outline keeps every facade seam razor-sharp in light mode
    if (mat === materials.facade || mat === materials.wood || mat === materials.countertop) {
      const eGeo = regGeo(new THREE.EdgesGeometry(regGeo(new THREE.BoxGeometry(w + 0.0008, h + 0.0008, d + 0.0008))));
      m.add(new THREE.LineSegments(eGeo, materials.seamLine));
    }
    parent.add(m);
    return m;
  };

  const trackPart = (obj, phase, offset, stagger = 0) => {
    animated.push({ obj, phase, rest: obj.position.clone(), offset, stagger });
    return obj;
  };

  // --- Ground shadow plane + baked soft L-shaped contact shadow ---
  const shadowMat = new THREE.ShadowMaterial({ opacity: 0.18 });
  const floor = new THREE.Mesh(regGeo(new THREE.PlaneGeometry(10, 10)), shadowMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.002;
  floor.receiveShadow = true;
  root.add(floor);

  const contact = new THREE.Mesh(regGeo(new THREE.PlaneGeometry(5.2, 4.4)), materials.contactShadow);
  contact.rotation.x = -Math.PI / 2;
  contact.position.set(0.0, 0.001, -0.05);
  root.add(contact);

  // --- Architectural cutaway L-wall frame (non-overlapping joins, zero Z-fighting) ---
  const wallG = new THREE.Group();
  addBox(wallG, 3.16, 2.28, 0.06, materials.wallShell, 0.04, 1.14, -1.01);
  addBox(wallG, 0.06, 2.28, 1.94, materials.wallShell, -1.51, 1.14, -0.01);
  addBox(wallG, 3.16, 0.05, 0.36, materials.wallShell, 0.04, 2.305, -0.86);
  addBox(wallG, 0.60, 0.05, 1.24, materials.wallShell, -1.24, 2.305, 0.34);
  root.add(trackPart(wallG, "corpus", [0, -0.22, -0.32], 0.0));

  // --- Recessed plinths ---
  const plinthG = new THREE.Group();
  addBox(plinthG, 0.54, 0.12, 1.80, materials.facade, -1.17, 0.06, 0.0);
  addBox(plinthG, 2.40, 0.12, 0.54, materials.facade, 0.32, 0.06, -0.67);
  root.add(trackPart(plinthG, "corpus", [0, -0.24, 0], 0.02));

  // --- Left wing: Tall fridge column (z: 0.32..0.92) + matching end panel & oven/microwave tower ---
  const fridgeBox = addBox(root, 0.6, 2.1, 0.6, materials.carcass, -1.18, 1.17, 0.62);
  trackPart(fridgeBox, "corpus", [-0.55, 0.1, 0.22], 0.04);
  trackPart(addRound(root, 0.60, 2.22, FT, materials.facade, -1.18, 1.11, 0.932), "fronts", [-0.25, 0, 0.32], 0.04);
  [[0.125, 0.72], [0.85, 0.96], [1.815, 0.4]].forEach(([y, h], i) => {
    trackPart(addRound(root, FT, h - G, 0.6 - G, materials.facade, -0.87, y + h / 2, 0.62), "fronts", [0.42, 0, 0.1], i * 0.08);
  });

  const ovenBox = addBox(root, 0.6, 2.1, 0.6, materials.carcass, -1.18, 1.17, 0.02);
  trackPart(ovenBox, "corpus", [-0.48, 0.12, 0.05], 0.08);
  [[0.125, 0.27], [0.4, 0.25], [1.66, 0.555]].forEach(([y, h], i) => {
    trackPart(addRound(root, FT, h - G, 0.6 - G, materials.facade, -0.87, y + h / 2, 0.02), "fronts", [0.42, 0, 0], 0.06 + i * 0.08);
  });
  // Oven & microwave dark reflective glass appliances
  const appG = new THREE.Group();
  addRound(appG, 0.026, 0.56, 0.585, materials.ovenGlass, -0.868, 0.94, 0.02);
  addBox(appG, 0.024, 0.018, 0.46, materials.darkMetal, -0.848, 1.16, 0.02);
  addBox(appG, 0.008, 0.012, 0.09, materials.led, -0.852, 1.2, 0.02, false);
  addRound(appG, 0.026, 0.37, 0.585, materials.ovenGlass, -0.868, 1.44, 0.02);
  addBox(appG, 0.02, 0.014, 0.42, materials.darkMetal, -0.85, 1.29, 0.02);
  root.add(trackPart(appG, "hardware", [0.55, 0, 0], 0.12));

  // Corner left walnut return (z: -0.98..-0.28; flush L-join, no gap or drawer intersection)
  trackPart(addBox(root, 0.60, 0.74, 0.70, materials.carcass, -1.18, 0.49, -0.63), "corpus", [-0.35, -0.1, -0.25], 0.06);
  trackPart(addRound(root, FT, 0.71, 0.09, materials.wood, -0.892, 0.482, -0.328), "fronts", [0.28, 0, 0], 0.12);
  const cornerUpG = new THREE.Group();
  addBox(cornerUpG, 0.60, 0.74, 0.36, materials.wood, -1.18, 1.85, -0.80);
  addBox(cornerUpG, 0.36, 0.74, 0.34, materials.wood, -1.30, 1.85, -0.45);
  root.add(trackPart(cornerUpG, "fronts", [-0.24, 0.32, 0], 0.2));

  // --- Back run showcase hardware modules (3-drawer + hinged door with rails & hinges) ---
  const hw = buildHardwareModules(THREE, materials, addBox, addRound, trackPart, regGeo);
  root.add(hw.group);

  // --- Sink base (x: 0.46..1.10) & walnut end base (x: 1.10..1.56) ---
  trackPart(addBox(root, 1.1, 0.74, 0.6, materials.carcass, 1.01, 0.49, -0.68), "corpus", [0.48, -0.05, -0.18], 0.14);
  trackPart(addRound(root, 0.64 - G, 0.708, FT, materials.facade, 0.78, 0.482, -0.368), "fronts", [0, 0, 0.44], 0.26);
  trackPart(addBox(root, 0.63, 0.009, 0.012, materials.bronze, 0.78, 0.842, -0.371), "fronts", [0, 0, 0.44], 0.26);
  trackPart(addRound(root, 0.46 - G, 0.715, FT, materials.wood, 1.33, 0.485, -0.368), "fronts", [0.22, 0, 0.42], 0.32);
  trackPart(addRound(root, FT, 0.86, 0.60, materials.wood, 1.572, 0.43, -0.68), "fronts", [0.34, 0, 0], 0.28);

  // --- Veined quartz countertop, backsplash, induction cooktop, sink & faucet ---
  const topG = new THREE.Group();
  addRound(topG, 2.46, 0.04, 0.62, materials.countertop, 0.35, 0.88, -0.67);
  addRound(topG, 0.6, 0.04, 0.7, materials.countertop, -1.18, 0.88, -0.63);
  addBox(topG, 3.04, 0.58, 0.018, materials.countertop, 0.05, 1.19, -0.97);
  addBox(topG, 0.018, 0.58, 0.7, materials.countertop, -1.47, 1.19, -0.63);
  // Induction cooktop
  addRound(topG, 0.58, 0.008, 0.44, materials.ovenGlass, -0.49, 0.903, -0.66);
  [[-0.63, -0.56, 0.075], [-0.63, -0.76, 0.09], [-0.35, -0.56, 0.09], [-0.35, -0.76, 0.065]].forEach(([bx, bz, br]) => {
    const ring = new THREE.Mesh(regGeo(new THREE.RingGeometry(br, br + 0.006, 24)), materials.metal);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(bx, 0.909, bz);
    topG.add(ring);
  });
  // Matte black sink + gooseneck faucet
  addBox(topG, 0.52, 0.014, 0.38, materials.darkMetal, 0.78, 0.896, -0.66);
  const stem = new THREE.Mesh(regGeo(new THREE.CylinderGeometry(0.012, 0.015, 0.22, 12)), materials.darkMetal);
  stem.position.set(0.84, 1.01, -0.88);
  const arc = new THREE.Mesh(regGeo(new THREE.TorusGeometry(0.075, 0.011, 10, 20, Math.PI)), materials.darkMetal);
  arc.rotation.y = Math.PI / 2;
  arc.position.set(0.84, 1.12, -0.805);
  topG.add(stem, arc);
  root.add(trackPart(topG, "fronts", [0, 0.46, 0], 0.16));

  // --- Upper wall cabinets (x: -0.88 .. +0.56) ---
  trackPart(addBox(root, 1.44, 0.74, 0.36, materials.carcass, -0.16, 1.85, -0.8), "corpus", [0, 0.45, -0.25], 0.16);
  [-0.64, -0.16, 0.32].forEach((ux, i) => {
    trackPart(addRound(root, 0.48 - G, 0.74 - G, FT, materials.facade, ux, 1.85, -0.61), "fronts", [0, 0.28, 0.26], 0.1 + i * 0.08);
  });

  // --- Backlit dark-framed glass display vitrine (x: +0.56 .. +1.56) ---
  const vitG = new THREE.Group();
  const vCx = 1.06;
  addBox(vitG, 1.0, 0.74, 0.02, materials.wood, vCx, 1.85, -0.97);
  addBox(vitG, 0.024, 0.74, 0.36, materials.wood, 0.572, 1.85, -0.8);
  addBox(vitG, 0.024, 0.74, 0.36, materials.wood, 1.548, 1.85, -0.8);
  addBox(vitG, 1.0, 0.024, 0.36, materials.wood, vCx, 2.208, -0.8);
  addBox(vitG, 1.0, 0.024, 0.36, materials.wood, vCx, 1.492, -0.8);
  [1.72, 1.96].forEach((sy) => addBox(vitG, 0.94, 0.014, 0.31, materials.darkMetal, vCx, sy, -0.8));
  // Slim black aluminum frame & center mullion (butt-joined vertical bars, no Z-fighting)
  addBox(vitG, 1.0, 0.022, 0.02, materials.darkMetal, vCx, 2.208, -0.61);
  addBox(vitG, 1.0, 0.022, 0.02, materials.darkMetal, vCx, 1.492, -0.61);
  [0.572, vCx, 1.548].forEach((fx) => addBox(vitG, 0.022, 0.694, 0.02, materials.darkMetal, fx, 1.85, -0.61));
  // Ceramic cups & bowls inside (minimalist cylinders, strictly halal)
  [[0.74, 1.77, 0.04, 0.06], [0.88, 1.76, 0.048, 0.045], [1.24, 1.77, 0.042, 0.06], [0.78, 2.01, 0.045, 0.065], [1.34, 2.0, 0.052, 0.05], [0.84, 1.54, 0.07, 0.04], [1.3, 1.54, 0.065, 0.04]].forEach(([cx, cy, r, h]) => {
    const cup = new THREE.Mesh(regGeo(new THREE.CylinderGeometry(r, r * 0.82, h, 16)), materials.ceramic);
    cup.position.set(cx, cy, -0.78);
    vitG.add(cup);
  });
  addBox(vitG, 0.94, 0.69, 0.008, materials.vitrineGlass, vCx, 1.85, -0.612, false);
  // Warm 2700K LED strip inside vitrine + under-cabinet LED strip
  addBox(vitG, 0.92, 0.01, 0.016, materials.led, vCx, 2.188, -0.74, false);
  root.add(trackPart(vitG, "fronts", [0.45, 0.34, 0.16], 0.24));

  const ledStrip = addBox(root, 2.94, 0.012, 0.022, materials.led, 0.08, 1.474, -0.88, false);
  trackPart(ledStrip, "fronts", [0, 0.2, -0.15], 0.3);

  const ledLightBack = new THREE.PointLight(0xffb964, 0, 2.6, 1.7);
  ledLightBack.position.set(-0.2, 1.38, -0.74);
  const ledLightVit = new THREE.PointLight(0xffbd6b, 0, 2.0, 1.6);
  ledLightVit.position.set(1.06, 2.06, -0.76);
  root.add(ledLightBack, ledLightVit);

  return {
    root,
    applyState(evalState) {
      for (const item of animated) {
        const raw = evalState[item.phase];
        const p = item.stagger > 0 ? clamp01((raw - item.stagger) / (1 - item.stagger)) : raw;
        const inv = 1 - p;
        item.obj.position.set(
          item.rest.x + item.offset[0] * inv,
          item.rest.y + item.offset[1] * inv,
          item.rest.z + item.offset[2] * inv
        );
        item.obj.visible = item.phase === "corpus" || raw > 0.004;
      }
      hw.applyMotion(evalState);
      materials.led.emissiveIntensity = evalState.ledGlow * 2.5;
      ledLightBack.intensity = evalState.ledGlow * 1.9;
      ledLightVit.intensity = evalState.ledGlow * 1.45;
    },
    setThemeShadow(isDark) {
      shadowMat.opacity = isDark ? 0.38 : 0.26;
    },
    dispose() {
      geos.forEach((g) => g.dispose());
      shadowMat.dispose();
    }
  };
}
