function makeCanvas(w, h) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  return c;
}

function parseHexRgb(hex) {
  const s = /^#[0-9a-fA-F]{6}$/.test(hex || "") ? hex : "#7B553A";
  return [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
}

function makeWoodPBR(THREE, baseHex) {
  const cMap = makeCanvas(512, 512), cBump = makeCanvas(512, 512);
  const ctx = cMap.getContext("2d"), bctx = cBump.getContext("2d");
  const [r, g, b] = parseHexRgb(baseHex);
  ctx.fillStyle = `rgb(${r},${g},${b})`; ctx.fillRect(0, 0, 512, 512);
  bctx.fillStyle = "rgb(128,128,128)"; bctx.fillRect(0, 0, 512, 512);

  // Broad plank warmth bands
  for (let p = 0; p < 4; p++) {
    const shift = (p % 2 === 0 ? 1 : -1) * (5 + p * 2);
    ctx.fillStyle = `rgba(${shift > 0 ? 255 : 0},${shift > 0 ? 240 : 0},${shift > 0 ? 220 : 0},${Math.abs(shift) / 255})`;
    ctx.fillRect(p * 128, 0, 128, 512);
  }
  // Organic grain fibers & micro-pores
  for (let i = 0; i < 320; i++) {
    const x = (i / 320) * 512;
    const wave = Math.sin(i * 0.17) * 16 + Math.cos(i * 0.048) * 10;
    const shade = (Math.sin(i * 0.41) * 0.55 + Math.cos(i * 0.12) * 0.45) * 28;
    const a = 0.09 + Math.abs(Math.sin(i * 0.29)) * 0.14;
    ctx.strokeStyle = `rgba(${Math.max(0, Math.min(255, r + shade))},${Math.max(0, Math.min(255, g + shade * 0.86))},${Math.max(0, Math.min(255, b + shade * 0.7))},${a})`;
    ctx.lineWidth = 0.9 + (i % 4) * 0.55;
    ctx.beginPath(); ctx.moveTo(x, 0);
    ctx.bezierCurveTo(x + wave, 170, x - wave * 0.65, 340, x + wave * 0.25, 512);
    ctx.stroke();

    const bv = Math.round(128 + shade * 1.4);
    bctx.strokeStyle = `rgba(${bv},${bv},${bv},0.35)`;
    bctx.lineWidth = 0.8 + (i % 3) * 0.4;
    bctx.beginPath(); bctx.moveTo(x, 0);
    bctx.bezierCurveTo(x + wave, 170, x - wave * 0.65, 340, x + wave * 0.25, 512);
    bctx.stroke();
  }
  const map = new THREE.CanvasTexture(cMap);
  map.colorSpace = THREE.SRGBColorSpace;
  const bump = new THREE.CanvasTexture(cBump);
  [map, bump].forEach((t) => { t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.RepeatWrapping; });
  return { map, bump };
}

function makeQuartzPBR(THREE) {
  const c = makeCanvas(512, 512), r = makeCanvas(512, 512);
  const ctx = c.getContext("2d"), rctx = r.getContext("2d");
  ctx.fillStyle = "#F0EBE2"; ctx.fillRect(0, 0, 512, 512);
  rctx.fillStyle = "rgb(56,56,56)"; rctx.fillRect(0, 0, 512, 512);
  // Subtle mineral clouds
  for (let i = 0; i < 18; i++) {
    const gx = ((i * 137) % 512), gy = ((i * 193) % 512), gr = 60 + (i % 5) * 35;
    const grad = ctx.createRadialGradient(gx, gy, 5, gx, gy, gr);
    grad.addColorStop(0, "rgba(218,210,198,0.22)"); grad.addColorStop(1, "rgba(218,210,198,0)");
    ctx.fillStyle = grad; ctx.fillRect(0, 0, 512, 512);
  }
  const veins = [
    [0, 140, 140, 200, 320, 80, 512, 195, 2.2, 0.42],
    [0, 360, 170, 305, 315, 420, 512, 330, 2.8, 0.34],
    [50, 0, 180, 170, 250, 355, 410, 512, 1.4, 0.28],
    [210, 0, 295, 160, 405, 255, 512, 430, 1.6, 0.24],
    [0, 250, 130, 270, 275, 215, 512, 280, 1.0, 0.30],
    [120, 185, 210, 240, 290, 290, 390, 235, 0.8, 0.22],
    [40, 390, 150, 430, 260, 470, 370, 512, 0.9, 0.20]
  ];
  for (const [x0, y0, x1, y1, x2, y2, x3, y3, lw, a] of veins) {
    ctx.strokeStyle = `rgba(154,140,122,${a * 0.42})`; ctx.lineWidth = lw * 4.2;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.bezierCurveTo(x1, y1, x2, y2, x3, y3); ctx.stroke();
    ctx.strokeStyle = `rgba(128,114,98,${a})`; ctx.lineWidth = lw;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.bezierCurveTo(x1, y1, x2, y2, x3, y3); ctx.stroke();
    rctx.strokeStyle = "rgba(96,96,96,0.5)"; rctx.lineWidth = lw * 2;
    rctx.beginPath(); rctx.moveTo(x0, y0); rctx.bezierCurveTo(x1, y1, x2, y2, x3, y3); rctx.stroke();
  }
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace;
  const rough = new THREE.CanvasTexture(r);
  [map, rough].forEach((t) => { t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.RepeatWrapping; });
  return { map, rough };
}

function makeReededBump(THREE) {
  const c = makeCanvas(256, 32);
  const ctx = c.getContext("2d");
  for (let x = 0; x < 256; x++) {
    const v = Math.round(128 + Math.sin((x / 256) * Math.PI * 2 * 22) * 115);
    ctx.fillStyle = `rgb(${v},${v},${v})`; ctx.fillRect(x, 0, 1, 32);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.RepeatWrapping; t.repeat.set(2.5, 1);
  return t;
}

function makeOvenTexture(THREE, isMicro) {
  const c = makeCanvas(512, isMicro ? 320 : 512);
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#0e0f11"; ctx.fillRect(0, 0, c.width, c.height);
  // Subtle control fascia divider
  ctx.strokeStyle = "rgba(255,255,255,0.16)"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(22, 86); ctx.lineTo(490, 86); ctx.stroke();
  // Inner recessed dark oven viewing window
  const wy = 112, wh = isMicro ? 172 : 352;
  const grad = ctx.createRadialGradient(256, wy + wh * 0.45, 20, 256, wy + wh * 0.5, 230);
  grad.addColorStop(0, "rgba(72,56,42,0.52)"); grad.addColorStop(1, "rgba(10,11,13,0.96)");
  ctx.fillStyle = grad; ctx.fillRect(58, wy, 396, wh);
  ctx.strokeStyle = "rgba(200,192,182,0.22)"; ctx.lineWidth = 3; ctx.strokeRect(58, wy, 396, wh);
  if (!isMicro) {
    // Crisp digital clock & subtle inner wire racks
    ctx.fillStyle = "#f5d7ad"; ctx.font = "600 30px monospace"; ctx.textAlign = "center";
    ctx.fillText("12:45", 256, 56);
    ctx.strokeStyle = "rgba(255,230,200,0.18)"; ctx.lineWidth = 2;
    [225, 315, 405].forEach((ry) => { ctx.beginPath(); ctx.moveTo(74, ry); ctx.lineTo(438, ry); ctx.stroke(); });
  } else {
    ctx.fillStyle = "rgba(245,215,173,0.85)"; ctx.font = "500 22px monospace"; ctx.textAlign = "center";
    ctx.fillText("800W", 256, 52);
  }
  // Diagonal glass reflection sheen
  const sheen = ctx.createLinearGradient(0, 0, 512, c.height);
  sheen.addColorStop(0, "rgba(255,255,255,0.09)"); sheen.addColorStop(0.35, "rgba(255,255,255,0)");
  ctx.fillStyle = sheen; ctx.fillRect(0, 0, c.width, c.height);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makeCooktopTexture(THREE) {
  const c = makeCanvas(512, 384);
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#101113"; ctx.fillRect(0, 0, 512, 384);
  ctx.strokeStyle = "rgba(255,255,255,0.28)"; ctx.lineWidth = 2.5;
  [[135, 118, 62], [135, 258, 72], [375, 128, 74], [375, 260, 54]].forEach(([x, y, r]) => {
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, r * 0.62, 0, Math.PI * 2);
    ctx.setLineDash([6, 8]); ctx.stroke(); ctx.setLineDash([]);
    ctx.beginPath(); ctx.moveTo(x - 8, y); ctx.lineTo(x + 8, y); ctx.moveTo(x, y - 8); ctx.lineTo(x, y + 8); ctx.stroke();
  });
  // Minimalist front touch slider bar
  for (let i = 0; i < 9; i++) {
    ctx.fillStyle = i === 4 ? "rgba(255,190,110,0.85)" : "rgba(255,255,255,0.34)";
    ctx.fillRect(196 + i * 15, 348, 6, 4);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makeAoGradient(THREE) {
  const c = makeCanvas(16, 128);
  const ctx = c.getContext("2d");
  const g = ctx.createLinearGradient(0, 0, 0, 128);
  g.addColorStop(0, "rgba(20,16,12,0.44)");
  g.addColorStop(0.32, "rgba(20,16,12,0.16)");
  g.addColorStop(1, "rgba(20,16,12,0)");
  ctx.fillStyle = g; ctx.fillRect(0, 0, 16, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = THREE.ClampToEdgeWrapping; t.wrapT = THREE.ClampToEdgeWrapping;
  return t;
}

function makeContactShadow(THREE) {
  const c = makeCanvas(512, 512);
  const ctx = c.getContext("2d");
  const blob = (x, y, rx, ry, a) => {
    ctx.save(); ctx.translate(x, y); ctx.scale(rx, ry);
    const g = ctx.createRadialGradient(0, 0, 0.08, 0, 0, 1);
    g.addColorStop(0, `rgba(18,14,10,${a})`); g.addColorStop(0.55, `rgba(18,14,10,${a * 0.42})`); g.addColorStop(1, "rgba(18,14,10,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 1, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  };
  blob(155, 290, 112, 178, 0.56);
  blob(275, 165, 215, 102, 0.54);
  blob(240, 260, 225, 180, 0.18);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function createStudioEnv(THREE, renderer, isDark) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(isDark ? 0x0f0e0d : 0xdad3c8);
  const temp = [];
  const addSoftbox = (w, h, rgb, pos, rot) => {
    const geo = new THREE.PlaneGeometry(w, h);
    const col = new THREE.Color().setRGB(rgb[0], rgb[1], rgb[2]);
    const mat = new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide, toneMapped: false });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(...pos); mesh.rotation.set(...rot);
    envScene.add(mesh); temp.push(geo, mat);
  };
  // HDR (>1.0) studio softboxes produce crisp specular reflections on glass, steel & quartz
  addSoftbox(14, 4, isDark ? [2.2, 2.0, 1.8] : [3.2, 3.1, 2.9], [0, 8, 1], [Math.PI / 2, 0, 0]);
  addSoftbox(9, 6, isDark ? [3.6, 3.0, 2.3] : [3.4, 3.15, 2.8], [7, 4.5, 6], [0, -Math.PI / 3, 0]);
  addSoftbox(9, 6, isDark ? [1.2, 1.4, 1.8] : [1.8, 2.0, 2.3], [-8, 3.5, 4], [0, Math.PI / 2.5, 0]);
  addSoftbox(12, 3, isDark ? [2.8, 2.2, 1.5] : [2.4, 2.1, 1.7], [0, 3, -8], [0, 0, 0]);
  const envRT = pmrem.fromScene(envScene, 0.035);
  temp.forEach((r) => r.dispose());
  pmrem.dispose();
  return envRT;
}

export function createKitchenMaterials(THREE, toneHex, finish, isDark) {
  const walnut = makeWoodPBR(THREE, "#7C563B");
  const oakLight = makeWoodPBR(THREE, "#C7A680");
  const quartz = makeQuartzPBR(THREE);
  const reeded = makeReededBump(THREE);
  const ovenTex = makeOvenTexture(THREE, false);
  const microTex = makeOvenTexture(THREE, true);
  const cookTex = makeCooktopTexture(THREE);
  const aoTex = makeAoGradient(THREE);
  const shadowTex = makeContactShadow(THREE);
  const facadeCache = new Map();
  const textures = [walnut.map, walnut.bump, oakLight.map, oakLight.bump, quartz.map, quartz.rough, reeded, ovenTex, microTex, cookTex, aoTex, shadowTex];
  const envI = isDark ? 0.78 : 0.42;

  const facade = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(toneHex || "#D6CEC2"),
    roughness: 0.66, metalness: 0.02, clearcoat: 0.1, clearcoatRoughness: 0.58, envMapIntensity: envI
  });

  const materials = {
    THREE, facade,
    carcass: new THREE.MeshStandardMaterial({ color: isDark ? 0xe4ddd2 : 0xd8d0c3, roughness: 0.78, metalness: 0.02, envMapIntensity: envI }),
    shadowGap: new THREE.MeshBasicMaterial({ color: 0x1b1815 }),
    wallShell: new THREE.MeshStandardMaterial({ color: isDark ? 0x1c1a18 : 0xcbc2b4, roughness: 0.88, metalness: 0.02, envMapIntensity: envI }),
    wood: new THREE.MeshStandardMaterial({ map: walnut.map, bumpMap: walnut.bump, bumpScale: 0.008, roughness: 0.50, metalness: 0.04, envMapIntensity: envI }),
    woodLight: new THREE.MeshStandardMaterial({ map: oakLight.map, bumpMap: oakLight.bump, bumpScale: 0.006, roughness: 0.56, metalness: 0.02, envMapIntensity: envI }),
    countertop: new THREE.MeshPhysicalMaterial({ map: quartz.map, roughnessMap: quartz.rough, roughness: 1.0, metalness: 0.02, clearcoat: 0.34, clearcoatRoughness: 0.18, envMapIntensity: envI * 1.1 }),
    drawerSteel: new THREE.MeshStandardMaterial({ color: 0x3b3937, roughness: 0.38, metalness: 0.72, envMapIntensity: 0.9 }),
    metal: new THREE.MeshStandardMaterial({ color: 0xcbd0d6, roughness: 0.22, metalness: 0.92, envMapIntensity: 1.15 }),
    darkMetal: new THREE.MeshStandardMaterial({ color: 0x1f1e1d, roughness: 0.32, metalness: 0.80, envMapIntensity: 1.05 }),
    bronze: new THREE.MeshStandardMaterial({ color: 0x9b744c, roughness: 0.28, metalness: 0.86, envMapIntensity: 1.15 }),
    ovenFace: new THREE.MeshPhysicalMaterial({ map: ovenTex, roughness: 0.1, metalness: 0.12, clearcoat: 0.92, clearcoatRoughness: 0.08, envMapIntensity: 0.95 }),
    microFace: new THREE.MeshPhysicalMaterial({ map: microTex, roughness: 0.1, metalness: 0.12, clearcoat: 0.92, clearcoatRoughness: 0.08, envMapIntensity: 0.95 }),
    cookFace: new THREE.MeshPhysicalMaterial({ map: cookTex, roughness: 0.20, metalness: 0.08, clearcoat: 0.42, clearcoatRoughness: 0.18, envMapIntensity: 0.36 }),
    vitrineGlass: new THREE.MeshPhysicalMaterial({ color: 0x201d19, bumpMap: reeded, bumpScale: 0.014, roughness: 0.14, metalness: 0.05, transparent: true, opacity: 0.36, depthWrite: false, envMapIntensity: 1.0 }),
    ceramic: new THREE.MeshPhysicalMaterial({ color: 0xede7dd, roughness: 0.28, metalness: 0.02, clearcoat: 0.38, clearcoatRoughness: 0.2, envMapIntensity: 0.7 }),
    pot: new THREE.MeshStandardMaterial({ color: 0x6f685f, roughness: 0.84, metalness: 0.02 }),
    leaf: new THREE.MeshStandardMaterial({ color: 0x4c6e46, roughness: 0.52, metalness: 0.02, side: THREE.DoubleSide }),
    led: new THREE.MeshStandardMaterial({ color: 0xfff1d6, emissive: new THREE.Color(0xffb454), emissiveIntensity: 0, roughness: 0.2, toneMapped: false }),
    ao: new THREE.MeshBasicMaterial({ map: aoTex, transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 }),
    aoFront: new THREE.MeshBasicMaterial({ map: aoTex, transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 }),
    contactShadow: new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: isDark ? 0.72 : 0.66, depthWrite: false }),
    _facadeCache: facadeCache,
    setTheme(dark) {
      const ei = dark ? 0.78 : 0.42;
      [facade, materials.carcass, materials.wallShell, materials.wood, materials.woodLight].forEach((m) => { m.envMapIntensity = ei; });
      materials.countertop.envMapIntensity = ei * 1.1;
      materials.carcass.color.setHex(dark ? 0xe4ddd2 : 0xd8d0c3);
      materials.wallShell.color.setHex(dark ? 0x1c1a18 : 0xcbc2b4);
      materials.contactShadow.opacity = dark ? 0.72 : 0.66;
    },
    dispose() {
      textures.forEach((t) => t.dispose());
      facadeCache.forEach((v) => { v.map.dispose(); v.bump.dispose(); });
      Object.keys(materials).forEach((k) => { const m = materials[k]; if (m && m.isMaterial) m.dispose(); });
    }
  };
  updateFacadeTone(materials, toneHex, finish, "");
  return materials;
}

export function updateFacadeTone(materials, toneHex, finish, toneId) {
  if (!materials || !materials.facade) return;
  const isWood = finish === "wood" || (!finish && (toneId === "warm_wood" || toneId === "white_oak"));
  const hex = toneHex || "#D6CEC2";
  if (isWood) {
    let pair = materials._facadeCache.get(hex);
    if (!pair) { pair = makeWoodPBR(materials.THREE, hex); materials._facadeCache.set(hex, pair); }
    materials.facade.map = pair.map; materials.facade.bumpMap = pair.bump; materials.facade.bumpScale = 0.008;
    materials.facade.color.setHex(0xffffff); materials.facade.roughness = 0.48;
  } else {
    materials.facade.map = null; materials.facade.bumpMap = null;
    materials.facade.color.set(hex); materials.facade.roughness = 0.66;
  }
  materials.facade.needsUpdate = true;
}
