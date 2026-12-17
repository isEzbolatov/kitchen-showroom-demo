const T = 0.018;
const FT = 0.02;
const G = 0.006;

function clamp01(v) { return v <= 0 ? 0 : v >= 1 ? 1 : v; }

export function buildHardwareModules(THREE, materials, addBox, addRound, trackPart, regGeo) {
  const group = new THREE.Group();
  const baseY = 0.12;
  const baseH = 0.74;
  const depth = 0.6;
  const backZ = -0.98;
  const frontZ = backZ + depth; // -0.38
  const dMidY = baseY + baseH / 2;
  const dMidZ = backZ + depth / 2;

  // --- 1. Three-drawer showcase base (x: -0.88 .. -0.10, w = 0.78) ---
  const dW = 0.78;
  const dCx = -0.49;
  const innerW = dW - T * 2;
  trackPart(addBox(group, T, baseH, depth, materials.carcass, dCx - dW / 2 + T / 2, dMidY, dMidZ), "corpus", [-0.42, 0.08, 0.14], 0.05);
  trackPart(addBox(group, T, baseH, depth, materials.carcass, dCx + dW / 2 - T / 2, dMidY, dMidZ), "corpus", [0.38, 0.06, 0.12], 0.1);
  trackPart(addBox(group, innerW, T, depth, materials.carcass, dCx, baseY + T / 2, dMidZ), "corpus", [0, -0.18, 0.1], 0.0);
  trackPart(addBox(group, dW, baseH, T, materials.carcass, dCx, dMidY, backZ + T / 2), "corpus", [0, 0.1, -0.42], 0.08);
  trackPart(addBox(group, innerW, T, 0.08, materials.carcass, dCx, baseY + baseH - T / 2, frontZ - 0.05), "corpus", [0, 0.34, 0.16], 0.18);
  trackPart(addBox(group, innerW, T, 0.08, materials.carcass, dCx, baseY + baseH - T / 2, backZ + 0.06), "corpus", [0, 0.34, -0.16], 0.22);

  // 3 pairs of concealed undermount slide rails (fully tucked inside carcass when closed: max.z <= -0.39)
  const railYs = [0.22, 0.49, 0.72];
  const innerRails = [];
  railYs.forEach((ry, idx) => {
    [-1, 1].forEach((side) => {
      const rx = dCx + side * (innerW / 2 - 0.014);
      const railGrp = new THREE.Group();
      railGrp.position.set(rx, ry, -0.66); // outer rail d=0.50 -> z in [-0.91, -0.41]
      addBox(railGrp, 0.014, 0.022, 0.50, materials.darkMetal, 0, 0, 0);
      const runner = addBox(railGrp, 0.010, 0.014, 0.46, materials.metal, -side * 0.013, -0.002, 0.02); // max.z = -0.41
      const cyl = new THREE.Mesh(regGeo(new THREE.CylinderGeometry(0.0065, 0.0065, 0.11, 10)), materials.bronze);
      cyl.rotation.x = Math.PI / 2;
      cyl.position.set(-side * 0.016, -0.014, 0.04);
      railGrp.add(cyl);
      group.add(railGrp);
      trackPart(railGrp, "hardware", [0, 0, -0.28], idx * 0.14);
      innerRails.push({ mesh: runner, baseZ: 0.02, tier: idx });
    });
  });

  // 3 drawer boxes + beveled facades + recessed bronze Gola trim (sits inside gap, z < facade front)
  const drawerSpecs = [
    { y: 0.125, h: 0.270, boxH: 0.17, stag: 0.0 },
    { y: 0.408, h: 0.252, boxH: 0.16, stag: 0.14 },
    { y: 0.673, h: 0.162, boxH: 0.10, stag: 0.28 }
  ];
  let topDrawerSlide = null;

  drawerSpecs.forEach((sp, idx) => {
    const dr = new THREE.Group();
    const cy = sp.y + sp.h / 2;
    dr.position.set(dCx, cy, frontZ);
    const slide = new THREE.Group();
    dr.add(slide);
    const boxD = 0.47;
    const boxW = innerW - 0.042;
    addBox(slide, boxW, 0.014, boxD, materials.wood, 0, -sp.h / 2 + 0.022, -boxD / 2 - 0.008);
    addBox(slide, 0.014, sp.boxH, boxD, materials.wood, -boxW / 2 + 0.007, -sp.h / 2 + 0.022 + sp.boxH / 2, -boxD / 2 - 0.008);
    addBox(slide, 0.014, sp.boxH, boxD, materials.wood, boxW / 2 - 0.007, -sp.h / 2 + 0.022 + sp.boxH / 2, -boxD / 2 - 0.008);
    addBox(slide, boxW - 0.028, sp.boxH, 0.014, materials.wood, 0, -sp.h / 2 + 0.022 + sp.boxH / 2, -boxD - 0.001);
    addRound(slide, dW - G, sp.h - 0.004, FT, materials.facade, 0, 0, FT / 2 + 0.002);
    // Recessed bronze Gola finger-pull channel directly above facade (no Z-fighting)
    addBox(slide, dW - G - 0.006, 0.009, 0.012, materials.bronze, 0, sp.h / 2 + 0.003, 0.010);
    group.add(dr);
    trackPart(dr, "fronts", [0, 0.02, 0.46 + idx * 0.08], sp.stag);
    if (idx === 2) topDrawerSlide = slide;
  });

  // --- 2. Hinged-door showcase base (x: -0.10 .. +0.46, w = 0.56) ---
  const hW = 0.56;
  const hCx = 0.18;
  const hInnerW = hW - T * 2;
  trackPart(addBox(group, T, baseH, depth, materials.carcass, hCx - hW / 2 + T / 2, dMidY, dMidZ), "corpus", [-0.22, 0.05, 0.1], 0.12);
  trackPart(addBox(group, T, baseH, depth, materials.carcass, hCx + hW / 2 - T / 2, dMidY, dMidZ), "corpus", [0.34, 0.05, 0.1], 0.15);
  trackPart(addBox(group, hInnerW, T, depth, materials.carcass, hCx, baseY + T / 2, dMidZ), "corpus", [0, -0.18, 0.1], 0.06);
  trackPart(addBox(group, hW, baseH, T, materials.carcass, hCx, dMidY, backZ + T / 2), "corpus", [0, 0.1, -0.40], 0.12);
  trackPart(addBox(group, hInnerW - 0.004, T, depth - 0.08, materials.carcass, hCx, 0.49, dMidZ - 0.02), "fronts", [0, 0.16, 0.34], 0.05);

  // 2 concealed metallic cup hinges with soft-close piston on right inner wall (cup axis along Z)
  const hingeX = hCx + hW / 2 - T - 0.009;
  [0.27, 0.70].forEach((hy, idx) => {
    const hg = new THREE.Group();
    hg.position.set(hingeX, hy, frontZ - 0.055);
    addBox(hg, 0.016, 0.054, 0.026, materials.darkMetal, 0.002, 0, -0.022);
    addBox(hg, 0.014, 0.022, 0.062, materials.metal, -0.008, 0, 0.012);
    const cup = new THREE.Mesh(regGeo(new THREE.CylinderGeometry(0.018, 0.018, 0.012, 14)), materials.metal);
    cup.rotation.x = Math.PI / 2;
    cup.position.set(-0.010, 0, 0.044);
    hg.add(cup);
    const damper = new THREE.Mesh(regGeo(new THREE.CylinderGeometry(0.0055, 0.0055, 0.036, 10)), materials.bronze);
    damper.rotation.x = Math.PI / 2;
    damper.position.set(-0.018, 0, 0.016);
    hg.add(damper);
    group.add(hg);
    trackPart(hg, "hardware", [-0.14, 0, 0.22], 0.18 + idx * 0.16);
  });

  // Pivot group shifted slightly forward to front face corner (clean clearance when swinging open)
  const doorHolder = new THREE.Group();
  const doorStag = 0.34;
  doorHolder.position.set(hCx + hW / 2 - G / 2, dMidY - 0.006, frontZ + FT + 0.002);
  const doorPivot = new THREE.Group();
  addRound(doorPivot, hW - G, baseH - 0.032, FT, materials.facade, -(hW - G) / 2, 0, -FT / 2);
  addBox(doorPivot, hW - G - 0.006, 0.009, 0.012, materials.bronze, -(hW - G) / 2, (baseH - 0.032) / 2 + 0.005, -FT / 2 - 0.002);
  doorHolder.add(doorPivot);
  group.add(doorHolder);
  trackPart(doorHolder, "fronts", [0.16, 0.04, 0.48], doorStag);

  return {
    group,
    applyMotion(evalState) {
      // Extend inner rails dramatically ONLY during hardware phase (retract cleanly before fronts close!)
      const hwShowcase = evalState.hardware * (1 - clamp01(evalState.frontsLinear * 2.2));
      const topProg = clamp01((evalState.frontsLinear - 0.28) / 0.72);
      const topOpen = evalState.drawerOpen * topProg;
      for (const r of innerRails) {
        const ext = r.tier === 2 ? Math.max(hwShowcase * 0.26, topOpen * 0.85) : hwShowcase * 0.26;
        r.mesh.position.z = r.baseZ + ext;
      }
      if (topDrawerSlide) topDrawerSlide.position.z = topOpen;
      const doorProg = clamp01((evalState.frontsLinear - doorStag) / (1 - doorStag));
      doorPivot.rotation.y = evalState.doorAngle * doorProg;
    }
  };
}
