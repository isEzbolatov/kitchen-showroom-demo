import { CatmullRomCurve3, LatheGeometry, TubeGeometry, Vector2, Vector3 } from "./vendor/three.bundle.min.js?v=3";

function addLathed(THREE, parent, pts, mat, regGeo, x, y, z, segs = 20) {
  const vecs = pts.map(([px, py]) => new Vector2(px, py));
  const m = new THREE.Mesh(regGeo(new LatheGeometry(vecs, segs)), mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

export function buildOvenAndMicro(THREE, materials, helpers) {
  const { addBox, addRound, regGeo } = helpers;
  const g = new THREE.Group();
  // Recessed dark metallic trim + flat glass face (clean 1:1 UV orientation for clock & racks)
  addBox(g, 0.04, 0.59, 0.595, materials.darkMetal, -0.88, 0.94, 0.02);
  addRound(g, 0.02, 0.56, 0.575, materials.darkMetal, -0.858, 0.94, 0.02);
  const ovenGlass = new THREE.Mesh(regGeo(new THREE.PlaneGeometry(0.565, 0.55)), materials.ovenFace);
  ovenGlass.rotation.y = Math.PI / 2; ovenGlass.position.set(-0.8475, 0.94, 0.02); g.add(ovenGlass);
  // 2 machined rotary control knobs with bronze/silver bezel rings
  [-0.14, 0.14].forEach((kz) => {
    const bezel = new THREE.Mesh(regGeo(new THREE.RingGeometry(0.017, 0.021, 18)), materials.bronze);
    bezel.rotation.y = Math.PI / 2; bezel.position.set(-0.846, 1.158, 0.02 + kz); g.add(bezel);
    const knob = new THREE.Mesh(regGeo(new THREE.CylinderGeometry(0.016, 0.016, 0.018, 18)), materials.darkMetal);
    knob.rotation.z = Math.PI / 2; knob.position.set(-0.839, 1.158, 0.02 + kz); g.add(knob);
  });
  // Tubular brushed-metal oven handle with 2 side standoffs
  const bar = new THREE.Mesh(regGeo(new THREE.CylinderGeometry(0.008, 0.008, 0.44, 12)), materials.metal);
  bar.rotation.x = Math.PI / 2; bar.position.set(-0.818, 1.095, 0.02); g.add(bar);
  [-0.19, 0.19].forEach((sz) => {
    const st = new THREE.Mesh(regGeo(new THREE.CylinderGeometry(0.006, 0.007, 0.032, 10)), materials.darkMetal);
    st.rotation.z = Math.PI / 2; st.position.set(-0.834, 1.095, 0.02 + sz); g.add(st);
  });
  // Built-in microwave above
  addBox(g, 0.04, 0.39, 0.595, materials.darkMetal, -0.88, 1.445, 0.02);
  addRound(g, 0.02, 0.36, 0.575, materials.darkMetal, -0.858, 1.445, 0.02);
  const microGlass = new THREE.Mesh(regGeo(new THREE.PlaneGeometry(0.565, 0.35)), materials.microFace);
  microGlass.rotation.y = Math.PI / 2; microGlass.position.set(-0.8475, 1.445, 0.02); g.add(microGlass);
  addBox(g, 0.012, 0.012, 0.40, materials.metal, -0.844, 1.30, 0.02);
  return g;
}

export function buildCountertopAndSink(THREE, materials, helpers) {
  const { addBox, addRound, addAoStrip, regGeo } = helpers;
  const g = new THREE.Group();
  // Left return quartz slab
  addBox(g, 0.60, 0.04, 0.70, materials.countertop, -1.18, 0.88, -0.63);
  // Main back-run quartz slab split flush around a TRUE hollow sink cutout (x: 0.52..1.04, z: -0.84..-0.48)
  addBox(g, 1.40, 0.04, 0.62, materials.countertop, -0.18, 0.88, -0.67);   // left of sink (-0.88..0.52)
  addBox(g, 0.54, 0.04, 0.62, materials.countertop, 1.31, 0.88, -0.67);    // right of sink (1.04..1.58)
  addBox(g, 0.52, 0.04, 0.14, materials.countertop, 0.78, 0.88, -0.91);    // behind sink (-0.98..-0.84)
  addBox(g, 0.52, 0.04, 0.12, materials.countertop, 0.78, 0.88, -0.42);    // front of sink (-0.48..-0.36)

  // True recessed 3D hollow undermount sink basin (non-overlapping corner walls, tucked under 0.86 slab)
  const sx = 0.78, sz = -0.66, sw = 0.52, sd = 0.36, wt = 0.012, wallH = 0.16;
  addBox(g, sw, wt, sd, materials.darkMetal, sx, 0.70, sz);
  addBox(g, wt, wallH, sd, materials.darkMetal, sx - sw / 2 + wt / 2, 0.786, sz);
  addBox(g, wt, wallH, sd, materials.darkMetal, sx + sw / 2 - wt / 2, 0.786, sz);
  addBox(g, sw - wt * 2, wallH, wt, materials.darkMetal, sx, 0.786, sz - sd / 2 + wt / 2);
  addBox(g, sw - wt * 2, wallH, wt, materials.darkMetal, sx, 0.786, sz + sd / 2 - wt / 2);
  // Brushed steel drain basket strainer + overflow slot
  const drainOuter = new THREE.Mesh(regGeo(new THREE.RingGeometry(0.022, 0.036, 20)), materials.metal);
  drainOuter.rotation.x = -Math.PI / 2; drainOuter.position.set(sx, 0.708, sz - 0.02); g.add(drainOuter);
  const drainInner = new THREE.Mesh(regGeo(new THREE.CircleGeometry(0.021, 16)), materials.shadowGap);
  drainInner.rotation.x = -Math.PI / 2; drainInner.position.set(sx, 0.707, sz - 0.02); g.add(drainInner);
  addBox(g, 0.04, 0.002, 0.005, materials.metal, sx, 0.709, sz - 0.02, false);
  addBox(g, 0.005, 0.0018, 0.04, materials.metal, sx, 0.709, sz - 0.02, false);
  addBox(g, 0.034, 0.010, 0.004, materials.metal, sx, 0.825, sz - sd / 2 + wt + 0.002, false);

  // Smooth TubeGeometry gooseneck faucet with base escutcheon, aerator & angled mixer lever
  const esc = new THREE.Mesh(regGeo(new THREE.CylinderGeometry(0.024, 0.028, 0.014, 18)), materials.darkMetal);
  esc.position.set(0.84, 0.907, -0.89); g.add(esc);
  const curve = new CatmullRomCurve3([
    new Vector3(0.84, 0.91, -0.89),
    new Vector3(0.84, 1.12, -0.89),
    new Vector3(0.84, 1.22, -0.83),
    new Vector3(0.84, 1.19, -0.74),
    new Vector3(0.84, 1.11, -0.71)
  ]);
  const spout = new THREE.Mesh(regGeo(new TubeGeometry(curve, 24, 0.011, 12, false)), materials.darkMetal);
  spout.castShadow = true; g.add(spout);
  const aer = new THREE.Mesh(regGeo(new THREE.CylinderGeometry(0.013, 0.012, 0.016, 12)), materials.metal);
  aer.position.set(0.84, 1.102, -0.708); g.add(aer);
  const lever = new THREE.Mesh(regGeo(new THREE.CylinderGeometry(0.0045, 0.006, 0.068, 10)), materials.darkMetal);
  lever.rotation.z = -Math.PI / 3; lever.position.set(0.875, 0.965, -0.885); g.add(lever);

  // Veined quartz backsplash + corner/crease AO shadow strips
  addBox(g, 3.04, 0.58, 0.018, materials.countertop, 0.05, 1.19, -0.97);
  addBox(g, 0.018, 0.58, 0.681, materials.countertop, -1.47, 1.19, -0.6205);
  addAoStrip(g, 3.02, 0.09, 0.05, 0.945, -0.958, [0, 0, Math.PI]);
  addAoStrip(g, 3.02, 0.14, 0.05, 1.41, -0.958, [0, 0, 0]);
  addAoStrip(g, 0.68, 0.09, -1.458, 0.945, -0.63, [0, Math.PI / 2, Math.PI]);
  addAoStrip(g, 0.58, 0.12, -1.40, 1.19, -0.957, [0, 0, Math.PI / 2]);

  // Matte-black double recessed power outlet on backsplash
  const outG = new THREE.Group();
  outG.position.set(0.18, 1.07, -0.958);
  addRound(outG, 0.145, 0.076, 0.008, materials.darkMetal, 0, 0, 0);
  [-0.034, 0.034].forEach((ox) => {
    const sck = new THREE.Mesh(regGeo(new THREE.CylinderGeometry(0.020, 0.020, 0.006, 16)), materials.shadowGap);
    sck.rotation.x = Math.PI / 2; sck.position.set(ox, 0, 0.003); outG.add(sck);
  });
  g.add(outG);

  // Induction cooktop with crisp graphic CanvasTexture
  addBox(g, 0.59, 0.006, 0.45, materials.darkMetal, -0.49, 0.903, -0.66);
  const cTop = new THREE.Mesh(regGeo(new THREE.PlaneGeometry(0.57, 0.43)), materials.cookFace);
  cTop.rotation.x = -Math.PI / 2; cTop.position.set(-0.49, 0.907, -0.66); g.add(cTop);

  // Under-countertop subtle AO drop-shadow band (fades in only after drawer & door cushion shut)
  addAoStrip(g, 2.44, 0.055, 0.34, 0.832, -0.354, [0, 0, 0], materials.aoFront);
  return g;
}

export function buildVitrineAndProps(THREE, materials, helpers) {
  const { addBox, addRound, regGeo } = helpers;
  // 1. Backlit reeded-glass vitrine (x: 0.56..1.56)
  const vit = new THREE.Group();
  const vCx = 1.06;
  addBox(vit, 1.0, 0.74, 0.02, materials.wood, vCx, 1.85, -0.97);
  addBox(vit, 0.024, 0.74, 0.34, materials.wood, 0.572, 1.85, -0.79);
  addBox(vit, 0.024, 0.74, 0.34, materials.wood, 1.548, 1.85, -0.79);
  addBox(vit, 0.952, 0.024, 0.34, materials.wood, vCx, 2.208, -0.79);
  addBox(vit, 0.952, 0.024, 0.34, materials.wood, vCx, 1.492, -0.79);
  [1.72, 1.96].forEach((sy) => addBox(vit, 0.94, 0.014, 0.31, materials.darkMetal, vCx, sy, -0.80));
  // Slim butt-joined aluminum frame
  addBox(vit, 1.0, 0.022, 0.02, materials.darkMetal, vCx, 2.208, -0.61);
  addBox(vit, 1.0, 0.022, 0.02, materials.darkMetal, vCx, 1.492, -0.61);
  [0.572, vCx, 1.548].forEach((fx) => addBox(vit, 0.022, 0.694, 0.02, materials.darkMetal, fx, 1.85, -0.61));
  // Lathed ceramic bowls, stacked plates & mugs (strictly halal)
  const bowlPts = [[0, 0], [0.036, 0], [0.056, 0.032], [0.060, 0.052], [0.055, 0.052], [0.034, 0.008], [0, 0.008]];
  const mugPts = [[0, 0], [0.034, 0], [0.038, 0.068], [0.034, 0.068], [0.030, 0.008], [0, 0.008]];
  const platePts = [[0, 0], [0.06, 0], [0.095, 0.012], [0.095, 0.016], [0.058, 0.005], [0, 0.005]];
  addLathed(THREE, vit, mugPts, materials.ceramic, regGeo, 0.72, 1.968, -0.78);
  addLathed(THREE, vit, mugPts, materials.ceramic, regGeo, 0.85, 1.968, -0.79);
  addLathed(THREE, vit, mugPts, materials.ceramic, regGeo, 1.24, 1.968, -0.78);
  addLathed(THREE, vit, bowlPts, materials.ceramic, regGeo, 0.76, 1.728, -0.78);
  addLathed(THREE, vit, bowlPts, materials.ceramic, regGeo, 0.90, 1.728, -0.79);
  addLathed(THREE, vit, bowlPts, materials.ceramic, regGeo, 1.28, 1.728, -0.78);
  [0, 0.014, 0.028].forEach((dy) => {
    addLathed(THREE, vit, platePts, materials.ceramic, regGeo, 0.80, 1.505 + dy, -0.78);
    addLathed(THREE, vit, platePts, materials.ceramic, regGeo, 1.32, 1.505 + dy, -0.78);
  });
  // Reeded glass panes + top & vertical 2700K LED strips
  const vgL = addBox(vit, 0.466, 0.694, 0.008, materials.vitrineGlass, 0.816, 1.85, -0.612, false);
  const vgR = addBox(vit, 0.466, 0.694, 0.008, materials.vitrineGlass, 1.304, 1.85, -0.612, false);
  vgL.renderOrder = 2; vgR.renderOrder = 2;
  addBox(vit, 0.92, 0.010, 0.014, materials.led, vCx, 2.188, -0.76, false);
  [0.59, 1.53].forEach((lx) => addBox(vit, 0.008, 0.67, 0.010, materials.led, lx, 1.85, -0.94, false));

  // 2. Countertop living props (corner cutting board, ceramic jar with oak lid, matte herb planter)
  const props = new THREE.Group();
  const board = addRound(props, 0.22, 0.30, 0.018, materials.wood, -1.14, 1.051, -0.922);
  board.rotation.x = -0.14; board.rotation.y = 0.08;
  addLathed(THREE, props, [[0, 0], [0.048, 0], [0.052, 0.105], [0.046, 0.112], [0, 0.112]], materials.ceramic, regGeo, -1.28, 0.90, -0.79);
  const lid = new THREE.Mesh(regGeo(new THREE.CylinderGeometry(0.049, 0.049, 0.016, 18)), materials.woodLight);
  lid.position.set(-1.28, 1.018, -0.79); props.add(lid);
  // Herb pot with soil disc + organic curved leaves
  addLathed(THREE, props, [[0, 0], [0.044, 0], [0.056, 0.088], [0.051, 0.088], [0.040, 0.01], [0, 0.01]], materials.pot, regGeo, -1.04, 0.90, -0.76);
  const soil = new THREE.Mesh(regGeo(new THREE.CircleGeometry(0.049, 16)), materials.shadowGap);
  soil.rotation.x = -Math.PI / 2; soil.position.set(-1.04, 0.976, -0.76); props.add(soil);
  const leafGeo = regGeo(new THREE.SphereGeometry(0.022, 8, 6));
  for (let i = 0; i < 11; i++) {
    const ang = (i / 11) * Math.PI * 2;
    const rad = 0.018 + (i % 3) * 0.015;
    const lf = new THREE.Mesh(leafGeo, materials.leaf);
    lf.scale.set(0.55, 1.4, 0.32);
    lf.position.set(-1.04 + Math.cos(ang) * rad, 0.992 + (i % 3) * 0.018, -0.76 + Math.sin(ang) * rad);
    lf.rotation.set(0.42 * Math.sin(ang), -ang, -0.5 * Math.cos(ang));
    props.add(lf);
  }
  return { vit, props };
}
