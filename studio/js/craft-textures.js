import {
  makeAoGradient,
  makeContactShadow,
  makeCooktopTexture,
  makeFlutedWoodPBR,
  makeGreaseFilterTexture,
  makeLimestoneFloorPBR,
  makeMicroGrainBump,
  makeOvenEmissive,
  makeOvenTexture,
  makePlasterPBR,
  makeReededBump,
  makeTravertinePBR,
  makeWoodPBR
} from "./craft-canvas-maps.js?v=6";

const HEX_RE = /^#[0-9a-fA-F]{6}$/;

export function createStudioEnv(THREE, renderer, isDark) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(isDark ? 0x0f0e0d : 0xd6cfc3);
  const temp = [];
  const addSoftbox = (w, h, rgb, pos, rot) => {
    const geo = new THREE.PlaneGeometry(w, h);
    const col = new THREE.Color().setRGB(rgb[0], rgb[1], rgb[2]);
    const mat = new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide, toneMapped: false });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(...pos); mesh.rotation.set(...rot);
    envScene.add(mesh); temp.push(geo, mat);
  };
  addSoftbox(14, 4, isDark ? [1.9, 1.75, 1.6] : [2.5, 2.4, 2.25], [0, 8.2, 1.5], [Math.PI / 2, 0, 0]);
  addSoftbox(9, 6, isDark ? [3.5, 2.9, 2.2] : [3.2, 2.95, 2.6], [7, 4.2, 6], [0, -Math.PI / 3, 0]);
  addSoftbox(9, 6, isDark ? [1.2, 1.4, 1.8] : [1.7, 1.9, 2.2], [-8, 3.4, 4], [0, Math.PI / 2.5, 0]);
  addSoftbox(12, 3, isDark ? [2.6, 2.05, 1.45] : [2.2, 1.95, 1.6], [0, 3, -8], [0, 0, 0]);
  const envRT = pmrem.fromScene(envScene, 0.036);
  temp.forEach((r) => r.dispose());
  pmrem.dispose();
  return envRT;
}

function applySurface(mat, materials, hex, finish, fallbackId) {
  const safeHex = HEX_RE.test(hex || "") ? hex : "#C8BCAF";
  const isWood = finish === "wood" || (!finish && (fallbackId === "warm_wood" || fallbackId === "white_oak"));
  if (isWood) {
    const key = safeHex.toLowerCase();
    let pair = materials._facadeCache.get(key);
    if (!pair) { pair = makeWoodPBR(materials.THREE, safeHex, materials._aniso || 1); materials._facadeCache.set(key, pair); }
    mat.map = pair.map; mat.bumpMap = pair.bump; mat.bumpScale = 0.015;
    mat.color.setHex(0xffffff); mat.roughness = 0.46;
  } else {
    mat.map = null; mat.bumpMap = materials._microGrain; mat.bumpScale = 0.0028;
    mat.color.set(safeHex); mat.roughness = 0.72;
  }
  mat.needsUpdate = true;
}

export function createKitchenMaterials(THREE, initialTone, isDark, maxAniso = 1) {
  const aniso = Math.max(1, Math.min(4, maxAniso | 0));
  const walnut = makeWoodPBR(THREE, "#64422C", aniso);
  const walnutFluted = makeFlutedWoodPBR(THREE, "#5B3B27", aniso);
  const oakLight = makeWoodPBR(THREE, "#C29C72", aniso);
  const travertine = makeTravertinePBR(THREE, aniso);
  const floorTex = makeLimestoneFloorPBR(THREE, aniso);
  const plaster = makePlasterPBR(THREE, aniso);
  const microGrain = makeMicroGrainBump(THREE, aniso);
  const filterTex = makeGreaseFilterTexture(THREE, aniso);
  const reeded = makeReededBump(THREE, 22, 2.5);
  const reededCup = makeReededBump(THREE, 18, 1.4);
  const ovenTex = makeOvenTexture(THREE, false);
  const ovenEmit = makeOvenEmissive(THREE);
  const microTex = makeOvenTexture(THREE, true);
  const cookTex = makeCooktopTexture(THREE, aniso);
  const aoTex = makeAoGradient(THREE);
  const shadowTex = makeContactShadow(THREE);
  const facadeCache = new Map([["#64422c", walnut]]);
  const textures = [
    walnut.map, walnut.bump, walnutFluted.map, walnutFluted.bump, oakLight.map, oakLight.bump,
    travertine.map, travertine.rough, travertine.bump, floorTex.map, floorTex.bump,
    plaster.map, plaster.bump, microGrain, filterTex, reeded, reededCup,
    ovenTex, ovenEmit, microTex, cookTex, aoTex, shadowTex
  ];
  const envI = isDark ? 0.78 : 0.44;

  const facade = new THREE.MeshStandardMaterial({ color: 0xc8bcaf, bumpMap: microGrain, bumpScale: 0.0028, roughness: 0.72, metalness: 0.02, envMapIntensity: envI * 0.9 });
  const facadeLower = new THREE.MeshStandardMaterial({ color: 0x68462f, bumpMap: microGrain, bumpScale: 0.0028, roughness: 0.48, metalness: 0.02, envMapIntensity: envI * 0.9 });

  const materials = {
    THREE, facade, facadeLower, _aniso: aniso, _microGrain: microGrain, _facadeCache: facadeCache,
    carcass: new THREE.MeshStandardMaterial({ color: isDark ? 0xd9d0c3 : 0xd0c6b7, roughness: 0.78, metalness: 0.02, envMapIntensity: envI }),
    plinth: new THREE.MeshStandardMaterial({ color: 0x252321, roughness: 0.62, metalness: 0.24, envMapIntensity: 0.75 }),
    shadowGap: new THREE.MeshBasicMaterial({ color: 0x1a1714, transparent: true, opacity: 0, depthWrite: false }),
    doorGap: new THREE.MeshBasicMaterial({ color: 0x1a1714, transparent: true, opacity: 0, depthWrite: false }),
    darkRecess: new THREE.MeshBasicMaterial({ color: 0x161411 }),
    wallShell: new THREE.MeshStandardMaterial({ color: isDark ? 0x2b2724 : 0xa89e90, map: plaster.map, bumpMap: plaster.bump, bumpScale: 0.008, roughness: 0.92, metalness: 0.01, envMapIntensity: envI * 0.8 }),
    floorPodium: new THREE.MeshStandardMaterial({ color: isDark ? 0x262422 : 0xb8afa0, map: floorTex.map, bumpMap: floorTex.bump, bumpScale: 0.006, roughness: 0.82, metalness: 0.02, envMapIntensity: envI * 0.85 }),
    wood: new THREE.MeshStandardMaterial({ map: walnut.map, bumpMap: walnut.bump, bumpScale: 0.015, roughness: 0.48, metalness: 0.04, envMapIntensity: envI }),
    woodFluted: new THREE.MeshStandardMaterial({ map: walnutFluted.map, bumpMap: walnutFluted.bump, bumpScale: 0.032, roughness: 0.50, metalness: 0.04, envMapIntensity: envI }),
    woodLight: new THREE.MeshStandardMaterial({ map: oakLight.map, bumpMap: oakLight.bump, bumpScale: 0.010, roughness: 0.54, metalness: 0.02, envMapIntensity: envI }),
    countertop: new THREE.MeshPhysicalMaterial({ map: travertine.map, roughnessMap: travertine.rough, bumpMap: travertine.bump, bumpScale: 0.004, roughness: 1.0, metalness: 0.02, clearcoat: 0.22, clearcoatRoughness: 0.36, envMapIntensity: envI }),
    drawerSteel: new THREE.MeshStandardMaterial({ color: 0x353331, roughness: 0.36, metalness: 0.74, envMapIntensity: 0.92 }),
    metal: new THREE.MeshStandardMaterial({ color: 0xcbd0d6, roughness: 0.22, metalness: 0.92, envMapIntensity: 1.15 }),
    darkMetal: new THREE.MeshStandardMaterial({ color: 0x1a1918, roughness: 0.28, metalness: 0.84, envMapIntensity: 1.05 }),
    bronze: new THREE.MeshStandardMaterial({ color: 0xa87c4f, roughness: 0.26, metalness: 0.88, envMapIntensity: 1.18 }),
    hoodFilter: new THREE.MeshStandardMaterial({ map: filterTex, roughness: 0.34, metalness: 0.78, envMapIntensity: 0.9 }),
    ovenFace: new THREE.MeshPhysicalMaterial({ map: ovenTex, emissive: new THREE.Color(0xffb45c), emissiveMap: ovenEmit, emissiveIntensity: 0.22, roughness: 0.1, metalness: 0.12, clearcoat: 0.88, clearcoatRoughness: 0.08, envMapIntensity: 0.88 }),
    microFace: new THREE.MeshPhysicalMaterial({ map: microTex, roughness: 0.1, metalness: 0.12, clearcoat: 0.88, clearcoatRoughness: 0.08, envMapIntensity: 0.88 }),
    cookFace: new THREE.MeshPhysicalMaterial({ map: cookTex, roughness: 0.28, metalness: 0.08, clearcoat: 0.14, clearcoatRoughness: 0.24, envMapIntensity: 0.16 }),
    vitrineGlass: new THREE.MeshPhysicalMaterial({ color: 0x221f1b, bumpMap: reeded, bumpScale: 0.010, roughness: 0.12, metalness: 0.04, transparent: true, opacity: 0.28, depthWrite: false, envMapIntensity: 0.95 }),
    vitrineShelfGlass: new THREE.MeshPhysicalMaterial({ color: 0x2a2622, roughness: 0.08, metalness: 0.05, clearcoat: 0.9, clearcoatRoughness: 0.06, transparent: true, opacity: 0.34, depthWrite: false, envMapIntensity: 1.05 }),
    glassRibbed: new THREE.MeshPhysicalMaterial({ color: 0xbcc6ca, bumpMap: reededCup, bumpScale: 0.008, roughness: 0.06, metalness: 0.02, clearcoat: 0.88, clearcoatRoughness: 0.05, transparent: true, opacity: 0.26, depthWrite: false, envMapIntensity: 1.15 }),
    ceramicIvory: new THREE.MeshPhysicalMaterial({ color: 0xefeae1, roughness: 0.26, metalness: 0.02, clearcoat: 0.35, clearcoatRoughness: 0.20, envMapIntensity: 0.68 }),
    ceramicSand: new THREE.MeshPhysicalMaterial({ color: 0xd2c2ae, roughness: 0.32, metalness: 0.02, clearcoat: 0.25, clearcoatRoughness: 0.24, envMapIntensity: 0.62 }),
    ceramicCharcoal: new THREE.MeshPhysicalMaterial({ color: 0x433f3b, roughness: 0.34, metalness: 0.03, clearcoat: 0.22, clearcoatRoughness: 0.26, envMapIntensity: 0.66 }),
    pot: new THREE.MeshStandardMaterial({ color: 0x6f685f, roughness: 0.84, metalness: 0.02 }),
    leaf: new THREE.MeshStandardMaterial({ color: 0x476a40, roughness: 0.50, metalness: 0.02, side: THREE.DoubleSide }),
    led: new THREE.MeshStandardMaterial({ color: 0xfff1d6, emissive: new THREE.Color(0xffb454), emissiveIntensity: 0, roughness: 0.2, toneMapped: false }),
    ao: new THREE.MeshBasicMaterial({ map: aoTex, transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 }),
    aoFront: new THREE.MeshBasicMaterial({ map: aoTex, transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 }),
    contactShadow: new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: isDark ? 0.72 : 0.64, depthWrite: false }),
    setTheme(dark) {
      const ei = dark ? 0.78 : 0.44;
      [materials.carcass, materials.wood, materials.woodFluted, materials.woodLight, materials.countertop].forEach((m) => { m.envMapIntensity = ei; });
      facade.envMapIntensity = ei * 0.9;
      facadeLower.envMapIntensity = ei * 0.9;
      materials.wallShell.envMapIntensity = ei * 0.8;
      materials.floorPodium.envMapIntensity = ei * 0.85;
      materials.carcass.color.setHex(dark ? 0xd9d0c3 : 0xd0c6b7);
      materials.wallShell.color.setHex(dark ? 0x2b2724 : 0xa89e90);
      materials.floorPodium.color.setHex(dark ? 0x262422 : 0xb8afa0);
      materials.contactShadow.opacity = dark ? 0.72 : 0.64;
    },
    dispose() {
      const seenTex = new Set();
      textures.forEach((t) => { if (!seenTex.has(t)) { seenTex.add(t); t.dispose(); } });
      facadeCache.forEach((v) => {
        if (!seenTex.has(v.map)) { seenTex.add(v.map); v.map.dispose(); }
        if (!seenTex.has(v.bump)) { seenTex.add(v.bump); v.bump.dispose(); }
      });
      facadeCache.clear();
      const seen = new Set();
      Object.keys(materials).forEach((k) => {
        const m = materials[k];
        if (m && m.isMaterial && !seen.has(m)) { seen.add(m); m.dispose(); }
      });
    }
  };
  updateFacadeTone(materials, initialTone || {});
  return materials;
}

export function updateFacadeTone(materials, tone) {
  if (!materials || !materials.facade || !tone) return;
  applySurface(materials.facade, materials, tone.hex, tone.finish, tone.id);
  const lowHex = HEX_RE.test(tone.lowerHex || "") ? tone.lowerHex : tone.hex;
  const lowFin = tone.lowerFinish || tone.finish;
  applySurface(materials.facadeLower, materials, lowHex, lowFin, tone.id);
}
