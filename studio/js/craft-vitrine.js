import {
  CatmullRomCurve3,
  LatheGeometry,
  TorusGeometry,
  TubeGeometry,
  Vector2,
  Vector3
} from "./vendor/three.bundle.min.js?v=3";

function makeLathe(pts, segs, regGeo) {
  return regGeo(new LatheGeometry(pts.map(([x, y]) => new Vector2(x, y)), segs));
}

function placeMesh(THREE, parent, geo, mat, x, y, z, shadow = true, renderOrder = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = shadow;
  m.receiveShadow = shadow;
  if (renderOrder) m.renderOrder = renderOrder;
  parent.add(m);
  return m;
}

function buildTeapot(THREE, parent, materials, regGeo, x, y, z, ry) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = ry;
  // Rounded ceramic body (outer bottom->top, inner top->bottom for outward normals)
  const bodyGeo = makeLathe([
    [0, 0], [0.044, 0], [0.064, 0.022], [0.068, 0.048], [0.060, 0.074],
    [0.040, 0.088], [0.036, 0.088], [0.054, 0.072], [0.060, 0.048], [0.040, 0.008], [0, 0.008]
  ], 22, regGeo);
  placeMesh(THREE, g, bodyGeo, materials.ceramicCharcoal, 0, 0, 0);
  // Lid + bronze finial knob
  const lidGeo = makeLathe([[0, 0.086], [0.037, 0.086], [0.034, 0.095], [0.014, 0.102], [0, 0.104]], 18, regGeo);
  placeMesh(THREE, g, lidGeo, materials.ceramicCharcoal, 0, 0, 0);
  placeMesh(THREE, g, regGeo(new THREE.SphereGeometry(0.008, 12, 10)), materials.bronze, 0, 0.110, 0);
  // Curved pouring spout (+X)
  const spoutCurve = new CatmullRomCurve3([
    new Vector3(0.056, 0.036, 0),
    new Vector3(0.082, 0.048, 0),
    new Vector3(0.096, 0.074, 0),
    new Vector3(0.104, 0.088, 0)
  ]);
  placeMesh(THREE, g, regGeo(new TubeGeometry(spoutCurve, 14, 0.0085, 10, false)), materials.ceramicCharcoal, 0, 0, 0);
  // Curved D-handle (-X), ends embedded inside teapot body wall
  const hGeo = regGeo(new TorusGeometry(0.029, 0.0055, 8, 18, Math.PI * 1.12));
  const handle = placeMesh(THREE, g, hGeo, materials.ceramicCharcoal, -0.054, 0.048, 0);
  handle.rotation.z = Math.PI * 0.44;
  parent.add(g);
}

function buildMug(THREE, parent, mugGeo, handleGeo, mat, x, y, z, ry, hx = 0.034, hy = 0.036) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = ry;
  placeMesh(THREE, g, mugGeo, mat, 0, 0, 0);
  const h = placeMesh(THREE, g, handleGeo, mat, hx, hy, 0);
  h.rotation.z = -Math.PI / 2;
  parent.add(g);
}

// Backlit smoked-glass vitrine (x: 0.56..1.56, inner x: 0.584..1.536, y: 1.504..2.196, z: -0.96..-0.62)
// Strictly halal dishware: ceramic plates, bowls, mugs, teapot, vase & ribbed water tumblers/carafe.
export function buildVitrine(THREE, materials, helpers) {
  const { addBox, trackPart, regGeo } = helpers;
  const root = new THREE.Group();
  const vCx = 1.06;

  // 1. Walnut carcass + top & vertical 2700K LED channels (corpus phase, glides from +Z below soffit)
  const carcass = new THREE.Group();
  addBox(carcass, 1.0, 0.74, 0.02, materials.wood, vCx, 1.85, -0.97);
  addBox(carcass, 0.024, 0.74, 0.34, materials.wood, 0.572, 1.85, -0.79);
  addBox(carcass, 0.024, 0.74, 0.34, materials.wood, 1.548, 1.85, -0.79);
  addBox(carcass, 0.952, 0.024, 0.34, materials.wood, vCx, 2.208, -0.79);
  addBox(carcass, 0.952, 0.024, 0.34, materials.wood, vCx, 1.492, -0.79);
  addBox(carcass, 0.92, 0.010, 0.014, materials.led, vCx, 2.188, -0.76, false);
  [0.59, 1.53].forEach((lx) => addBox(carcass, 0.008, 0.67, 0.010, materials.led, lx, 1.85, -0.94, false));
  root.add(trackPart(carcass, "corpus", [0, 0.04, 0.36], 0.34));

  // 2. Two tempered smoked-glass shelves with glowing warm LED front edge & dark support clips
  const clipGeo = regGeo(new THREE.BoxGeometry(0.006, 0.006, 0.014));
  [1.72, 1.96].forEach((sy, idx) => {
    const sg = new THREE.Group();
    const pane = addBox(sg, 0.946, 0.008, 0.285, materials.vitrineShelfGlass, vCx, sy, -0.79, false);
    pane.renderOrder = 1;
    addBox(sg, 0.944, 0.004, 0.005, materials.led, vCx, sy, -0.645, false);
    [0.588, 1.532].forEach((cx) => [-0.90, -0.70].forEach((cz) => {
      placeMesh(THREE, sg, clipGeo, materials.darkMetal, cx, sy - 0.006, cz, false);
    }));
    root.add(trackPart(sg, "fronts", [0, 0, 0.22], 0.12 + idx * 0.06));
  });

  // Shared Lathe geometries for crisp curated dishware
  const bigPlate = makeLathe([[0, 0], [0.068, 0], [0.105, 0.012], [0.105, 0.015], [0.066, 0.004], [0, 0.004]], 24, regGeo);
  const midPlate = makeLathe([[0, 0], [0.062, 0], [0.098, 0.012], [0.098, 0.015], [0.060, 0.004], [0, 0.004]], 24, regGeo);
  const smlPlate = makeLathe([[0, 0], [0.048, 0], [0.078, 0.010], [0.078, 0.013], [0.046, 0.004], [0, 0.004]], 22, regGeo);
  const bowlGeo = makeLathe([[0, 0], [0.036, 0], [0.062, 0.030], [0.068, 0.052], [0.063, 0.052], [0.034, 0.008], [0, 0.008]], 22, regGeo);
  const tumblerGeo = makeLathe([[0, 0], [0.031, 0], [0.036, 0.078], [0.033, 0.078], [0.028, 0.007], [0, 0.007]], 20, regGeo);
  const carafeGeo = makeLathe([
    [0, 0], [0.048, 0], [0.056, 0.036], [0.050, 0.088], [0.024, 0.132], [0.028, 0.162],
    [0.025, 0.162], [0.021, 0.132], [0.045, 0.086], [0.042, 0.008], [0, 0.008]
  ], 22, regGeo);
  const mugGeo = makeLathe([[0, 0], [0.033, 0], [0.038, 0.070], [0.034, 0.070], [0.029, 0.008], [0, 0.008]], 20, regGeo);
  const mugHandle = regGeo(new TorusGeometry(0.018, 0.004, 8, 14, Math.PI));
  const vaseGeo = makeLathe([
    [0, 0], [0.034, 0], [0.052, 0.048], [0.046, 0.102], [0.021, 0.136], [0.026, 0.155],
    [0.022, 0.155], [0.018, 0.134], [0.040, 0.098], [0.030, 0.008], [0, 0.008]
  ], 22, regGeo);
  const saucerGeo = makeLathe([[0, 0], [0.032, 0], [0.058, 0.009], [0.058, 0.012], [0.030, 0.004], [0, 0.004]], 20, regGeo);
  const cupGeo = makeLathe([[0, 0], [0.024, 0], [0.032, 0.046], [0.029, 0.046], [0.021, 0.006], [0, 0.006]], 18, regGeo);
  const cupHandle = regGeo(new TorusGeometry(0.013, 0.0032, 8, 12, Math.PI));

  // 3a. Bottom tier (y = 1.505): stacked dinner/dessert plates, charcoal plates & nested bowls
  const tier0 = new THREE.Group();
  for (let i = 0; i < 4; i++) placeMesh(THREE, tier0, bigPlate, materials.ceramicIvory, 0.77, 1.505 + i * 0.012, -0.78);
  for (let i = 0; i < 2; i++) placeMesh(THREE, tier0, smlPlate, materials.ceramicSand, 0.77, 1.553 + i * 0.011, -0.78);
  for (let i = 0; i < 3; i++) placeMesh(THREE, tier0, midPlate, materials.ceramicCharcoal, 1.12, 1.505 + i * 0.012, -0.79);
  placeMesh(THREE, tier0, bowlGeo, materials.ceramicIvory, 1.37, 1.505, -0.78);
  placeMesh(THREE, tier0, bowlGeo, materials.ceramicSand, 1.37, 1.527, -0.78);
  root.add(trackPart(tier0, "fronts", [0, 0.05, 0.16], 0.24));

  // 3b. Middle glass shelf (y = 1.725): bowls + 4 ribbed water tumblers + water carafe with oak lid
  const tier1 = new THREE.Group();
  placeMesh(THREE, tier1, bowlGeo, materials.ceramicIvory, 0.74, 1.725, -0.78);
  placeMesh(THREE, tier1, bowlGeo, materials.ceramicCharcoal, 0.74, 1.747, -0.78);
  placeMesh(THREE, tier1, bowlGeo, materials.ceramicSand, 0.90, 1.725, -0.76);
  [[1.12, -0.76], [1.21, -0.82], [1.21, -0.72], [1.30, -0.73]].forEach(([tx, tz]) => {
    placeMesh(THREE, tier1, tumblerGeo, materials.glassRibbed, tx, 1.725, tz, false, 2);
  });
  placeMesh(THREE, tier1, carafeGeo, materials.glassRibbed, 1.38, 1.725, -0.82, false, 2);
  placeMesh(THREE, tier1, regGeo(new THREE.SphereGeometry(0.026, 14, 12)), materials.woodLight, 1.38, 1.894, -0.82);
  root.add(trackPart(tier1, "fronts", [0, 0.025, 0.16], 0.30));

  // 3c. Top glass shelf (y = 1.965): teapot + 3 mugs with handles + cup/saucer stack + ceramic vase
  const tier2 = new THREE.Group();
  buildTeapot(THREE, tier2, materials, regGeo, 0.76, 1.965, -0.79, 0.25);
  buildMug(THREE, tier2, mugGeo, mugHandle, materials.ceramicIvory, 0.94, 1.965, -0.76, -0.5);
  buildMug(THREE, tier2, mugGeo, mugHandle, materials.ceramicSand, 1.03, 1.965, -0.83, 0.9);
  buildMug(THREE, tier2, mugGeo, mugHandle, materials.ceramicIvory, 1.10, 1.965, -0.74, 2.1);
  placeMesh(THREE, tier2, saucerGeo, materials.ceramicIvory, 1.25, 1.965, -0.77);
  placeMesh(THREE, tier2, saucerGeo, materials.ceramicSand, 1.25, 1.974, -0.77);
  buildMug(THREE, tier2, cupGeo, cupHandle, materials.ceramicCharcoal, 1.25, 1.979, -0.77, -0.6, 0.0245, 0.024);
  placeMesh(THREE, tier2, vaseGeo, materials.ceramicSand, 1.40, 1.965, -0.81);
  root.add(trackPart(tier2, "fronts", [0, 0.05, 0.16], 0.36));

  // 4. Slim butt-joined aluminum frame + clearer reeded-glass doors (arrives last after dishware)
  const doors = new THREE.Group();
  addBox(doors, 1.0, 0.022, 0.02, materials.darkMetal, vCx, 2.208, -0.61);
  addBox(doors, 1.0, 0.022, 0.02, materials.darkMetal, vCx, 1.492, -0.61);
  [0.572, vCx, 1.548].forEach((fx) => addBox(doors, 0.022, 0.694, 0.02, materials.darkMetal, fx, 1.85, -0.61));
  const vgL = addBox(doors, 0.466, 0.694, 0.008, materials.vitrineGlass, 0.816, 1.85, -0.612, false);
  const vgR = addBox(doors, 0.466, 0.694, 0.008, materials.vitrineGlass, 1.304, 1.85, -0.612, false);
  vgL.renderOrder = 3; vgR.renderOrder = 3;
  root.add(trackPart(doors, "fronts", [0, 0, 0.24], 0.44));

  return root;
}
