const T = 0.018;
const FT = 0.02;
const G = 0.006;

function clamp01(v) { return v <= 0 ? 0 : v >= 1 ? 1 : v; }

function buildCutleryTray(THREE, parent, materials, addBox, regGeo, boxW, boxD, baseY) {
  const tray = new THREE.Group();
  const tw = boxW - 0.02, td = boxD - 0.02, th = 0.044;
  tray.position.set(0, baseY + th / 2, -boxD / 2 - 0.008);
  addBox(tray, tw, 0.008, td, materials.woodLight, 0, -th / 2 + 0.004, 0, false);
  // Outer slim oak rim
  addBox(tray, tw, th, 0.009, materials.woodLight, 0, 0, td / 2 - 0.0045, false);
  addBox(tray, tw, th, 0.009, materials.woodLight, 0, 0, -td / 2 + 0.0045, false);
  addBox(tray, 0.009, th, td - 0.018, materials.woodLight, -tw / 2 + 0.0045, 0, 0, false);
  addBox(tray, 0.009, th, td - 0.018, materials.woodLight, tw / 2 - 0.0045, 0, 0, false);
  // 4 longitudinal dividers + 1 rear horizontal knife slot
  const cols = 5;
  const colW = (tw - 0.018) / cols;
  for (let i = 1; i < cols; i++) {
    const dx = -tw / 2 + 0.009 + i * colW;
    addBox(tray, 0.008, th - 0.004, td - 0.143, materials.woodLight, dx, 0, 0.0625, false);
  }
  addBox(tray, tw - 0.018, th - 0.004, 0.008, materials.woodLight, 0, 0, -td / 2 + 0.13, false);
  // Minimalist brushed steel cutlery pieces sitting neatly in slots
  const slotXs = [-0.252, -0.126, 0.0, 0.126];
  slotXs.forEach((sx, si) => {
    for (let k = -1; k <= 1; k++) {
      const len = 0.21 + (si === 2 ? 0.02 : 0);
      addBox(tray, 0.007, 0.004, len, materials.metal, sx + k * 0.018, -th / 2 + 0.012, 0.06, false);
      if (si === 0) {
        const bowl = new THREE.Mesh(regGeo(new THREE.CylinderGeometry(0.012, 0.010, 0.004, 10)), materials.metal);
        bowl.position.set(sx + k * 0.018, -th / 2 + 0.012, -0.05);
        tray.add(bowl);
      }
    }
  });
  // Long chef utensil in rear slot
  addBox(tray, 0.28, 0.005, 0.018, materials.metal, 0.02, -th / 2 + 0.012, -td / 2 + 0.07, false);
  addBox(tray, 0.10, 0.012, 0.016, materials.darkMetal, -0.15, -th / 2 + 0.014, -td / 2 + 0.07, false);
  parent.add(tray);
}

export function buildHardwareModules(THREE, materials, helpers) {
  const { addBox, addRound, addAoStrip, trackPart, regGeo } = helpers;
  const group = new THREE.Group();
  const baseY = 0.12, baseH = 0.74, depth = 0.6, backZ = -0.98, frontZ = backZ + depth;
  const dMidY = baseY + baseH / 2, dMidZ = backZ + depth / 2;

  // --- 1. Three-drawer showcase base (x: -0.88 .. -0.10, w = 0.78) ---
  const dW = 0.78, dCx = -0.49, innerW = dW - T * 2;
  trackPart(addBox(group, T, baseH, depth, materials.carcass, dCx - dW / 2 + T / 2, dMidY, dMidZ), "corpus", [-0.42, 0.08, 0.14], 0.05, [0, -0.08, 0]);
  trackPart(addBox(group, T, baseH, depth, materials.carcass, dCx + dW / 2 - T / 2, dMidY, dMidZ), "corpus", [0.38, 0.06, 0.12], 0.1, [0, 0.08, 0]);
  trackPart(addBox(group, innerW, T, depth, materials.carcass, dCx, baseY + T / 2, dMidZ), "corpus", [0, -0.22, 0.1], 0.0);
  trackPart(addBox(group, dW, baseH, T, materials.carcass, dCx, dMidY, backZ + T / 2), "corpus", [0, 0.1, -0.42], 0.08);
  trackPart(addBox(group, innerW, T, 0.08, materials.carcass, dCx, baseY + baseH - T / 2, frontZ - 0.05), "corpus", [0, 0.34, 0.16], 0.18);
  trackPart(addBox(group, innerW, T, 0.08, materials.carcass, dCx, baseY + baseH - T / 2, backZ + 0.06), "corpus", [0, 0.34, -0.16], 0.22);
  addAoStrip(group, innerW, 0.16, dCx, baseY + baseH - 0.08, backZ + T + 0.002, [0, 0, 0]);

  // 3 pairs of 3-stage telescopic rails + screw heads + bronze soft-close damper piston
  const railYs = [0.22, 0.48, 0.72];
  const innerRails = [];
  const midRails = [];
  const screwGeo = regGeo(new THREE.CylinderGeometry(0.004, 0.004, 0.004, 8));
  const pinGeo = regGeo(new THREE.CylinderGeometry(0.0045, 0.0045, 0.014, 8));
  railYs.forEach((ry, idx) => {
    [-1, 1].forEach((side) => {
      const rx = dCx + side * (innerW / 2 - 0.005);
      const rg = new THREE.Group();
      rg.position.set(rx, ry, -0.66); // outer d=0.50 -> max.z = -0.41 (tucked safely inside carcass)
      addBox(rg, 0.010, 0.028, 0.50, materials.darkMetal, 0, 0, 0);
      // 3 visible silver mounting screws along outer rail (above mid rail)
      [-0.18, 0.0, 0.18].forEach((sz) => {
        const sc = new THREE.Mesh(screwGeo, materials.metal);
        sc.rotation.z = Math.PI / 2;
        sc.position.set(-side * 0.006, 0.010, sz);
        rg.add(sc);
      });
      const mid = addBox(rg, 0.008, 0.016, 0.47, materials.metal, -side * 0.009, 0, 0.01);
      const inner = addBox(rg, 0.006, 0.012, 0.45, materials.metal, -side * 0.016, -0.001, 0.02);
      // Bronze soft-close hydraulic damper piston (sits cleanly outside drawer steel wall)
      const cyl = new THREE.Mesh(regGeo(new THREE.CylinderGeometry(0.006, 0.006, 0.12, 12)), materials.bronze);
      cyl.rotation.x = Math.PI / 2;
      cyl.position.set(-side * 0.015, -0.015, 0.03);
      rg.add(cyl);
      const rod = new THREE.Mesh(regGeo(new THREE.CylinderGeometry(0.0028, 0.0028, 0.09, 8)), materials.metal);
      rod.rotation.x = Math.PI / 2;
      rod.position.set(-side * 0.015, -0.015, 0.12);
      rg.add(rod);
      group.add(rg);
      trackPart(rg, "hardware", [-side * 0.10, 0, -0.26], idx * 0.14);
      midRails.push({ mesh: mid, baseZ: 0.01, tier: idx });
      innerRails.push({ mesh: inner, baseZ: 0.02, tier: idx });
    });
  });

  // 3 slim double-wall Legrabox/Tandembox steel drawer boxes + oak bottom + beveled facades
  const drawerSpecs = [
    { y: 0.125, h: 0.270, boxH: 0.165, stag: 0.0 },
    { y: 0.408, h: 0.252, boxH: 0.155, stag: 0.14 },
    { y: 0.673, h: 0.162, boxH: 0.095, stag: 0.28 }
  ];
  let topDrawerSlide = null;
  const boxD = 0.47, boxW = innerW - 0.052;
  drawerSpecs.forEach((sp, idx) => {
    const dr = new THREE.Group();
    dr.position.set(dCx, sp.y + sp.h / 2, frontZ);
    const slide = new THREE.Group();
    dr.add(slide);
    const botY = -sp.h / 2 + 0.022;
    addBox(slide, boxW, 0.014, boxD, materials.woodLight, 0, botY, -boxD / 2 - 0.008);
    // Slim matte anthracite steel double-wall sides + silver inner branding trim
    addBox(slide, 0.012, sp.boxH, boxD, materials.drawerSteel, -boxW / 2 + 0.006, botY + sp.boxH / 2, -boxD / 2 - 0.008);
    addBox(slide, 0.012, sp.boxH, boxD, materials.drawerSteel, boxW / 2 - 0.006, botY + sp.boxH / 2, -boxD / 2 - 0.008);
    addBox(slide, boxW - 0.024, sp.boxH, 0.014, materials.drawerSteel, 0, botY + sp.boxH / 2, -boxD - 0.001);
    if (idx === 2) {
      buildCutleryTray(THREE, slide, materials, addBox, regGeo, boxW - 0.024, boxD - 0.016, botY + 0.008);
      topDrawerSlide = slide;
    }
    // Dark recessed shadow-gap backing behind facade
    addBox(slide, dW - 0.002, sp.h + 0.004, 0.004, materials.shadowGap, 0, 0, 0.002, false);
    addRound(slide, dW - G, sp.h - 0.004, FT, materials.facade, 0, 0, FT / 2 + 0.004);
    addBox(slide, dW - G - 0.006, 0.008, 0.012, materials.bronze, 0, sp.h / 2 + 0.003, 0.011);
    group.add(dr);
    trackPart(dr, "fronts", [0, 0.03, 0.48 + idx * 0.08], sp.stag);
  });

  // --- 2. Hinged-door showcase base (x: -0.10 .. +0.46, w = 0.56) ---
  const hW = 0.56, hCx = 0.18, hInnerW = hW - T * 2;
  trackPart(addBox(group, T, baseH, depth, materials.carcass, hCx - hW / 2 + T / 2, dMidY, dMidZ), "corpus", [-0.22, 0.05, 0.1], 0.12);
  trackPart(addBox(group, T, baseH, depth, materials.carcass, hCx + hW / 2 - T / 2, dMidY, dMidZ), "corpus", [0.34, 0.05, 0.1], 0.15);
  trackPart(addBox(group, hInnerW, T, depth, materials.carcass, hCx, baseY + T / 2, dMidZ), "corpus", [0, -0.22, 0.1], 0.06);
  trackPart(addBox(group, hW, baseH, T, materials.carcass, hCx, dMidY, backZ + T / 2), "corpus", [0, 0.1, -0.40], 0.12);
  trackPart(addBox(group, hInnerW, T, 0.08, materials.carcass, hCx, baseY + baseH - T / 2, frontZ - 0.05), "corpus", [0, 0.34, 0.16], 0.2);
  trackPart(addBox(group, hInnerW, T, 0.08, materials.carcass, hCx, baseY + baseH - T / 2, backZ + 0.06), "corpus", [0, 0.34, -0.16], 0.24);
  addAoStrip(group, hInnerW, 0.16, hCx, baseY + baseH - 0.08, backZ + T + 0.002, [0, 0, 0]);
  // 2 internal shelves + 8 metallic shelf-support pins
  [0.38, 0.62].forEach((sy, si) => {
    trackPart(addBox(group, hInnerW - 0.004, T, depth - 0.08, materials.carcass, hCx, sy, dMidZ - 0.02), "fronts", [0, 0.18, 0.34], 0.05 + si * 0.08);
    [-1, 1].forEach((sx) => [-0.84, -0.49].forEach((sz) => {
      const pin = new THREE.Mesh(pinGeo, materials.metal);
      pin.rotation.z = Math.PI / 2;
      pin.position.set(hCx + sx * (hInnerW / 2 - 0.007), sy - T / 2 - 0.004, sz);
      group.add(trackPart(pin, "hardware", [-sx * 0.08, 0, 0.12], 0.12 + si * 0.1));
    }));
  });

  // 2 articulated concealed cup hinges (cruciform mounting plate + screws + arm + 35mm cup + bronze damper)
  const hingeX = hCx + hW / 2 - T - 0.008;
  [0.26, 0.72].forEach((hy, idx) => {
    const hg = new THREE.Group();
    hg.position.set(hingeX, hy, frontZ - 0.055);
    addBox(hg, 0.012, 0.062, 0.022, materials.darkMetal, 0.003, 0, -0.022);
    [-0.022, 0.022].forEach((sy) => {
      const sc = new THREE.Mesh(screwGeo, materials.metal);
      sc.rotation.z = Math.PI / 2; sc.position.set(-0.004, sy, -0.022); hg.add(sc);
    });
    addBox(hg, 0.014, 0.022, 0.066, materials.metal, -0.008, 0, 0.012);
    addBox(hg, 0.010, 0.014, 0.026, materials.darkMetal, -0.006, 0.012, -0.002);
    const cup = new THREE.Mesh(regGeo(new THREE.CylinderGeometry(0.019, 0.019, 0.012, 16)), materials.metal);
    cup.rotation.x = Math.PI / 2; cup.position.set(-0.010, 0, 0.044); hg.add(cup);
    const damper = new THREE.Mesh(regGeo(new THREE.CylinderGeometry(0.006, 0.006, 0.038, 10)), materials.bronze);
    damper.rotation.x = Math.PI / 2; damper.position.set(-0.018, 0, 0.016); hg.add(damper);
    group.add(hg);
    trackPart(hg, "hardware", [-0.14, 0, 0.22], 0.20 + idx * 0.16);
  });

  // Slim perimeter shadow-gap strips (visible only when door is nearly shut; clean carcass edge when open)
  const gapG = new THREE.Group();
  const gH = baseH - 0.026, gY = dMidY - 0.006, gZ = frontZ + 0.001, sw = 0.005;
  addBox(gapG, sw, gH, 0.002, materials.shadowGap, hCx - hW / 2 + sw / 2, gY, gZ, false);
  addBox(gapG, sw, gH, 0.002, materials.shadowGap, hCx + hW / 2 - sw / 2, gY, gZ, false);
  addBox(gapG, hW - sw * 2, sw, 0.002, materials.shadowGap, hCx, gY - gH / 2 + sw / 2, gZ, false);
  gapG.visible = false;
  group.add(gapG);
  const doorHolder = new THREE.Group();
  const doorStag = 0.34;
  doorHolder.position.set(hCx + hW / 2 - G / 2, dMidY - 0.006, frontZ + FT + 0.004);
  const doorPivot = new THREE.Group();
  addRound(doorPivot, hW - G, baseH - 0.032, FT, materials.facade, -(hW - G) / 2, 0, -FT / 2);
  addBox(doorPivot, hW - G - 0.006, 0.008, 0.012, materials.bronze, -(hW - G) / 2, (baseH - 0.032) / 2 + 0.005, -FT / 2 - 0.003);
  doorHolder.add(doorPivot);
  group.add(doorHolder);
  trackPart(doorHolder, "fronts", [0.16, 0.04, 0.48], doorStag);

  return {
    group,
    applyMotion(evalState) {
      const hwShow = evalState.hardware * (1 - clamp01(evalState.frontsLinear * 2.2));
      const topProg = clamp01((evalState.frontsLinear - 0.28) / 0.72);
      const topOpen = evalState.drawerOpen * topProg;
      for (const r of midRails) {
        const ext = r.tier === 2 ? Math.max(hwShow * 0.14, topOpen * 0.45) : hwShow * 0.14;
        r.mesh.position.z = r.baseZ + ext;
      }
      for (const r of innerRails) {
        const ext = r.tier === 2 ? Math.max(hwShow * 0.28, topOpen * 0.88) : hwShow * 0.28;
        r.mesh.position.z = r.baseZ + ext;
      }
      if (topDrawerSlide) topDrawerSlide.position.z = topOpen;
      const doorProg = clamp01((evalState.frontsLinear - doorStag) / (1 - doorStag));
      doorPivot.rotation.y = evalState.doorAngle * doorProg;
      gapG.visible = evalState.frontsLinear > 0.92 && evalState.doorAngle < 0.06;
    }
  };
}
