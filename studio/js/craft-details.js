import {
  CatmullRomCurve3,
  LatheGeometry,
  TorusGeometry,
  TubeGeometry,
  Vector2,
  Vector3
} from "./vendor/three.bundle.min.js?v=3";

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
  // Flush-mounted dark metallic trim + flat glass face (front glass at x = -0.858, clear of open drawer at -0.837)
  addBox(g, 0.03, 0.59, 0.595, materials.darkMetal, -0.886, 0.94, 0.02);
  addRound(g, 0.018, 0.56, 0.575, materials.darkMetal, -0.868, 0.94, 0.02);
  const ovenGlass = new THREE.Mesh(regGeo(new THREE.PlaneGeometry(0.565, 0.55)), materials.ovenFace);
  ovenGlass.rotation.y = Math.PI / 2; ovenGlass.position.set(-0.858, 0.94, 0.02); g.add(ovenGlass);
  [-0.14, 0.14].forEach((kz) => {
    const bezel = new THREE.Mesh(regGeo(new THREE.RingGeometry(0.017, 0.021, 18)), materials.bronze);
    bezel.rotation.y = Math.PI / 2; bezel.position.set(-0.8565, 1.158, 0.02 + kz); g.add(bezel);
    const knob = new THREE.Mesh(regGeo(new THREE.CylinderGeometry(0.016, 0.016, 0.016, 18)), materials.darkMetal);
    knob.rotation.z = Math.PI / 2; knob.position.set(-0.850, 1.158, 0.02 + kz); g.add(knob);
  });
  const bar = new THREE.Mesh(regGeo(new THREE.CylinderGeometry(0.008, 0.008, 0.44, 12)), materials.metal);
  bar.rotation.x = Math.PI / 2; bar.position.set(-0.832, 1.095, 0.02); g.add(bar);
  [-0.19, 0.19].forEach((sz) => {
    const st = new THREE.Mesh(regGeo(new THREE.CylinderGeometry(0.006, 0.007, 0.028, 10)), materials.darkMetal);
    st.rotation.z = Math.PI / 2; st.position.set(-0.846, 1.095, 0.02 + sz); g.add(st);
  });
  addBox(g, 0.03, 0.39, 0.595, materials.darkMetal, -0.886, 1.445, 0.02);
  addRound(g, 0.018, 0.36, 0.575, materials.darkMetal, -0.868, 1.445, 0.02);
  const microGlass = new THREE.Mesh(regGeo(new THREE.PlaneGeometry(0.565, 0.35)), materials.microFace);
  microGlass.rotation.y = Math.PI / 2; microGlass.position.set(-0.858, 1.445, 0.02); g.add(microGlass);
  addBox(g, 0.012, 0.012, 0.40, materials.metal, -0.854, 1.30, 0.02);
  return g;
}

export function buildCountertopAndSink(THREE, materials, helpers) {
  const { addBox, addAoStrip, regGeo } = helpers;
  const g = new THREE.Group();
  // Left return quartz slab + 4 flush segments around hollow sink (x: 0.52..1.04, z: -0.84..-0.48)
  addBox(g, 0.60, 0.04, 0.70, materials.countertop, -1.18, 0.88, -0.63);
  addBox(g, 1.40, 0.04, 0.62, materials.countertop, -0.18, 0.88, -0.67);
  addBox(g, 0.54, 0.04, 0.62, materials.countertop, 1.31, 0.88, -0.67);
  addBox(g, 0.52, 0.04, 0.14, materials.countertop, 0.78, 0.88, -0.91);
  addBox(g, 0.52, 0.04, 0.12, materials.countertop, 0.78, 0.88, -0.42);

  // Recessed 3D hollow undermount sink basin (non-overlapping corner walls)
  const sx = 0.78, sz = -0.66, sw = 0.52, sd = 0.36, wt = 0.012, wallH = 0.16;
  addBox(g, sw, wt, sd, materials.darkMetal, sx, 0.70, sz);
  addBox(g, wt, wallH, sd, materials.darkMetal, sx - sw / 2 + wt / 2, 0.786, sz);
  addBox(g, wt, wallH, sd, materials.darkMetal, sx + sw / 2 - wt / 2, 0.786, sz);
  addBox(g, sw - wt * 2, wallH, wt, materials.darkMetal, sx, 0.786, sz - sd / 2 + wt / 2);
  addBox(g, sw - wt * 2, wallH, wt, materials.darkMetal, sx, 0.786, sz + sd / 2 - wt / 2);
  const drainOuter = new THREE.Mesh(regGeo(new THREE.RingGeometry(0.022, 0.036, 20)), materials.metal);
  drainOuter.rotation.x = -Math.PI / 2; drainOuter.position.set(sx, 0.708, sz - 0.02); g.add(drainOuter);
  const drainInner = new THREE.Mesh(regGeo(new THREE.CircleGeometry(0.021, 16)), materials.darkRecess);
  drainInner.rotation.x = -Math.PI / 2; drainInner.position.set(sx, 0.707, sz - 0.02); g.add(drainInner);
  addBox(g, 0.04, 0.002, 0.005, materials.metal, sx, 0.709, sz - 0.02, false);
  addBox(g, 0.005, 0.0018, 0.04, materials.metal, sx, 0.709, sz - 0.02, false);
  addBox(g, 0.034, 0.010, 0.004, materials.metal, sx, 0.825, sz - sd / 2 + wt + 0.002, false);

  // Gooseneck faucet (peak y = 1.22 -> clears upper cabinet y = 1.48 during +0.24 drop)
  const esc = new THREE.Mesh(regGeo(new THREE.CylinderGeometry(0.024, 0.028, 0.014, 18)), materials.darkMetal);
  esc.position.set(0.84, 0.907, -0.89); g.add(esc);
  const curve = new CatmullRomCurve3([
    new Vector3(0.84, 0.91, -0.89), new Vector3(0.84, 1.12, -0.89),
    new Vector3(0.84, 1.22, -0.83), new Vector3(0.84, 1.19, -0.74), new Vector3(0.84, 1.11, -0.71)
  ]);
  const spout = new THREE.Mesh(regGeo(new TubeGeometry(curve, 24, 0.011, 12, false)), materials.darkMetal);
  spout.castShadow = true; g.add(spout);
  const aer = new THREE.Mesh(regGeo(new THREE.CylinderGeometry(0.013, 0.012, 0.016, 12)), materials.metal);
  aer.position.set(0.84, 1.102, -0.708); g.add(aer);
  const lever = new THREE.Mesh(regGeo(new THREE.CylinderGeometry(0.0045, 0.006, 0.068, 10)), materials.darkMetal);
  lever.rotation.z = -Math.PI / 3; lever.position.set(0.875, 0.965, -0.885); g.add(lever);

  // Induction cooktop centered over 0.74m drawer base (dCx = -0.47) + under-countertop AO band
  addBox(g, 0.59, 0.006, 0.45, materials.darkMetal, -0.47, 0.903, -0.66);
  const cTop = new THREE.Mesh(regGeo(new THREE.PlaneGeometry(0.57, 0.43)), materials.cookFace);
  cTop.rotation.x = -Math.PI / 2; cTop.position.set(-0.47, 0.907, -0.66); g.add(cTop);
  addAoStrip(g, 2.44, 0.055, 0.34, 0.832, -0.354, [0, 0, 0], materials.aoFront);
  return g;
}

export function buildBacksplash(THREE, materials, helpers) {
  const { addBox, addRound, addAoStrip, regGeo } = helpers;
  const back = new THREE.Group();
  addBox(back, 3.04, 0.58, 0.018, materials.countertop, 0.05, 1.19, -0.97);
  addAoStrip(back, 3.02, 0.09, 0.05, 0.945, -0.958, [0, 0, Math.PI]);
  addAoStrip(back, 3.02, 0.14, 0.05, 1.41, -0.958, [0, 0, 0]);
  addAoStrip(back, 0.58, 0.12, -1.40, 1.19, -0.957, [0, 0, Math.PI / 2]);
  const outG = new THREE.Group();
  outG.position.set(0.18, 1.07, -0.958);
  addRound(outG, 0.145, 0.076, 0.008, materials.darkMetal, 0, 0, 0);
  [-0.034, 0.034].forEach((ox) => {
    const sck = new THREE.Mesh(regGeo(new THREE.CylinderGeometry(0.020, 0.020, 0.006, 16)), materials.darkRecess);
    sck.rotation.x = Math.PI / 2; sck.position.set(ox, 0, 0.003); outG.add(sck);
  });
  back.add(outG);

  const left = new THREE.Group();
  // Butt-joined cleanly against ovenCladding at z = -0.290 (z: -0.961..-0.290)
  addBox(left, 0.018, 0.58, 0.671, materials.countertop, -1.47, 1.19, -0.6255);
  // Euler XYZ [0, PI/2, PI] -> normal [+1, 0, 0], top UV pointing down toward countertop
  addAoStrip(left, 0.68, 0.09, -1.458, 0.945, -0.63, [0, Math.PI / 2, Math.PI]);
  return { back, left };
}

// Recessed concealed range hood under upper cabinet strictly above induction (-0.47, 1.479, -0.76)
export function buildConcealedHood(THREE, materials, helpers) {
  const { addBox, regGeo } = helpers;
  const g = new THREE.Group();
  addBox(g, 0.54, 0.008, 0.25, materials.darkMetal, -0.47, 1.479, -0.76, false);
  addBox(g, 0.48, 0.002, 0.20, materials.darkRecess, -0.47, 1.4742, -0.77, false);
  [-0.588, -0.352].forEach((fx) => {
    const flt = new THREE.Mesh(regGeo(new THREE.PlaneGeometry(0.228, 0.188)), materials.hoodFilter);
    flt.rotation.x = Math.PI / 2;
    flt.position.set(fx, 1.4720, -0.772);
    g.add(flt);
  });
  const spotGeo = regGeo(new THREE.CylinderGeometry(0.011, 0.011, 0.002, 14));
  const ringGeo = regGeo(new THREE.RingGeometry(0.011, 0.015, 14));
  [-0.66, -0.28].forEach((lx) => {
    const sp = new THREE.Mesh(spotGeo, materials.led);
    sp.position.set(lx, 1.4738, -0.655); g.add(sp);
    const rg = new THREE.Mesh(ringGeo, materials.darkMetal);
    rg.rotation.x = Math.PI / 2; rg.position.set(lx, 1.4726, -0.655); g.add(rg);
  });
  return g;
}

// Living countertop accents (strictly halal: cutting boards, jar, herbs, coffee/tea tray pair)
export function buildCountertopProps(THREE, materials, helpers) {
  const { addRound, regGeo } = helpers;
  const props = new THREE.Group();
  // Two varied-height cutting boards leaning against backsplash (clear of z = -0.961)
  const tallBoard = addRound(props, 0.22, 0.34, 0.018, materials.wood, -1.14, 1.071, -0.916);
  tallBoard.rotation.set(-0.13, 0.06, 0);
  const shortBoard = addRound(props, 0.17, 0.25, 0.016, materials.woodLight, -1.21, 1.026, -0.878);
  shortBoard.rotation.set(-0.16, -0.05, 0);
  const hole = new THREE.Mesh(regGeo(new THREE.CircleGeometry(0.011, 14)), materials.darkRecess);
  hole.position.set(0, 0.095, 0.0085); shortBoard.add(hole);

  // Ceramic storage jar with light-oak lid
  addLathed(THREE, props, [[0, 0], [0.048, 0], [0.052, 0.105], [0.046, 0.112], [0, 0.112]], materials.ceramicIvory, regGeo, -1.32, 0.90, -0.76);
  const lid = new THREE.Mesh(regGeo(new THREE.CylinderGeometry(0.049, 0.049, 0.016, 18)), materials.woodLight);
  lid.position.set(-1.32, 1.018, -0.76); props.add(lid);

  // Matte herb planter with opaque soil disc & 12 organic leaves
  addLathed(THREE, props, [[0, 0], [0.044, 0], [0.056, 0.088], [0.051, 0.088], [0.040, 0.01], [0, 0.01]], materials.pot, regGeo, -1.01, 0.90, -0.77);
  const soil = new THREE.Mesh(regGeo(new THREE.CircleGeometry(0.049, 16)), materials.darkRecess);
  soil.rotation.x = -Math.PI / 2; soil.position.set(-1.01, 0.976, -0.77); props.add(soil);
  const leafGeo = regGeo(new THREE.SphereGeometry(0.022, 8, 6));
  for (let i = 0; i < 12; i++) {
    const ang = (i / 12) * Math.PI * 2;
    const rad = 0.018 + (i % 3) * 0.015;
    const lf = new THREE.Mesh(leafGeo, materials.leaf);
    lf.scale.set(0.55, 1.4, 0.32);
    lf.position.set(-1.01 + Math.cos(ang) * rad, 0.992 + (i % 3) * 0.018, -0.77 + Math.sin(ang) * rad);
    lf.rotation.set(0.42 * Math.sin(ang), -ang, -0.5 * Math.cos(ang));
    props.add(lf);
  }

  // Round oak trivet + ceramic coffee pot & cup/saucer pair between cooktop and sink
  const trivet = new THREE.Mesh(regGeo(new THREE.CylinderGeometry(0.11, 0.11, 0.010, 24)), materials.woodLight);
  trivet.position.set(0.18, 0.905, -0.68); trivet.castShadow = true; trivet.receiveShadow = true; props.add(trivet);
  const potPts = [[0, 0], [0.036, 0], [0.044, 0.030], [0.038, 0.072], [0.028, 0.086], [0, 0.086]];
  addLathed(THREE, props, potPts, materials.ceramicCharcoal, regGeo, 0.14, 0.910, -0.70, 20);
  const knob = new THREE.Mesh(regGeo(new THREE.SphereGeometry(0.007, 10, 8)), materials.bronze);
  knob.position.set(0.14, 1.000, -0.70); props.add(knob);
  const pHandle = new THREE.Mesh(regGeo(new TorusGeometry(0.020, 0.004, 8, 14, Math.PI)), materials.ceramicCharcoal);
  pHandle.position.set(0.102, 0.954, -0.70); pHandle.rotation.z = Math.PI / 2; props.add(pHandle);
  const saucerPts = [[0, 0], [0.024, 0], [0.042, 0.007], [0.042, 0.010], [0.022, 0.003], [0, 0.003]];
  addLathed(THREE, props, saucerPts, materials.ceramicSand, regGeo, 0.225, 0.910, -0.64, 18);
  const cupPts = [[0, 0], [0.020, 0], [0.027, 0.042], [0.024, 0.042], [0.018, 0.005], [0, 0.005]];
  const cupG = new THREE.Group();
  cupG.position.set(0.225, 0.913, -0.64);
  cupG.rotation.y = -0.4;
  addLathed(THREE, cupG, cupPts, materials.ceramicIvory, regGeo, 0, 0, 0, 18);
  const cHandle = new THREE.Mesh(regGeo(new TorusGeometry(0.012, 0.003, 8, 12, Math.PI)), materials.ceramicIvory);
  cHandle.position.set(0.019, 0.021, 0); cHandle.rotation.z = -Math.PI / 2; cupG.add(cHandle);
  props.add(cupG);
  return props;
}
