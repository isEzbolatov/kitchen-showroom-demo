function makeCanvas(w, h) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  return c;
}

function parseHexRgb(hex) {
  const s = /^#[0-9a-fA-F]{6}$/.test(hex || "") ? hex : "#7B553A";
  return [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
}

function makeRng(seed) {
  let s = seed >>> 0;
  return () => { s = (Math.imul(1664525, s) + 1013904223) >>> 0; return s / 4294967296; };
}

function makeWoodPBR(THREE, baseHex, aniso) {
  const S = 1024;
  const cMap = makeCanvas(S, S), cBump = makeCanvas(S, S);
  const ctx = cMap.getContext("2d"), bctx = cBump.getContext("2d");
  const [r, g, b] = parseHexRgb(baseHex);
  ctx.fillStyle = `rgb(${r},${g},${b})`; ctx.fillRect(0, 0, S, S);
  bctx.fillStyle = "rgb(128,128,128)"; bctx.fillRect(0, 0, S, S);

  // Broad plank tonal shifts
  for (let p = 0; p < 6; p++) {
    const shift = (p % 2 === 0 ? 1 : -1) * (4 + (p % 3) * 2.5);
    const col = shift > 0 ? "255,242,224" : "24,14,8";
    ctx.fillStyle = `rgba(${col},${Math.abs(shift) / 255})`;
    ctx.fillRect((p / 6) * S, 0, S / 6 + 1, S);
  }
  // High-res organic wood grain fibers & pore bump
  for (let i = 0; i < 620; i++) {
    const x = (i / 620) * S;
    const wave = Math.sin(i * 0.14) * 26 + Math.cos(i * 0.041) * 18;
    const shade = (Math.sin(i * 0.37) * 0.55 + Math.cos(i * 0.11) * 0.45) * 30;
    const a = 0.075 + Math.abs(Math.sin(i * 0.27)) * 0.135;
    const cr = Math.max(0, Math.min(255, Math.round(r + shade)));
    const cg = Math.max(0, Math.min(255, Math.round(g + shade * 0.85)));
    const cb = Math.max(0, Math.min(255, Math.round(b + shade * 0.68)));
    ctx.strokeStyle = `rgba(${cr},${cg},${cb},${a})`;
    ctx.lineWidth = 1.1 + (i % 4) * 0.7;
    ctx.beginPath(); ctx.moveTo(x, 0);
    ctx.bezierCurveTo(x + wave, S * 0.33, x - wave * 0.65, S * 0.67, x + wave * 0.22, S);
    ctx.stroke();

    const bv = Math.max(0, Math.min(255, Math.round(128 + shade * 1.55)));
    bctx.strokeStyle = `rgba(${bv},${bv},${bv},0.34)`;
    bctx.lineWidth = 0.9 + (i % 3) * 0.5;
    bctx.beginPath(); bctx.moveTo(x, 0);
    bctx.bezierCurveTo(x + wave, S * 0.33, x - wave * 0.65, S * 0.67, x + wave * 0.22, S);
    bctx.stroke();
  }
  const map = new THREE.CanvasTexture(cMap); map.colorSpace = THREE.SRGBColorSpace;
  const bump = new THREE.CanvasTexture(cBump);
  [map, bump].forEach((t) => { t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.RepeatWrapping; t.anisotropy = aniso; });
  return { map, bump };
}

function makeQuartzPBR(THREE, aniso) {
  const S = 1024;
  const c = makeCanvas(S, S), r = makeCanvas(S, S);
  const ctx = c.getContext("2d"), rctx = r.getContext("2d");
  ctx.fillStyle = "#F0EBE2"; ctx.fillRect(0, 0, S, S);
  rctx.fillStyle = "rgb(54,54,54)"; rctx.fillRect(0, 0, S, S);

  // Soft mineral clouds
  for (let i = 0; i < 34; i++) {
    const gx = (i * 229) % S, gy = (i * 353) % S, gr = 110 + (i % 5) * 65;
    const grad = ctx.createRadialGradient(gx, gy, 8, gx, gy, gr);
    grad.addColorStop(0, i % 3 === 0 ? "rgba(255,252,246,0.22)" : "rgba(216,207,194,0.20)");
    grad.addColorStop(1, "rgba(216,207,194,0)");
    ctx.fillStyle = grad; ctx.fillRect(0, 0, S, S);
  }
  // Fine mineral flecks
  const rng = makeRng(4207);
  for (let i = 0; i < 320; i++) {
    const v = rng() > 0.5 ? 255 : 148;
    ctx.fillStyle = `rgba(${v},${v - 4},${v - 10},${0.06 + rng() * 0.08})`;
    ctx.fillRect(rng() * S, rng() * S, 1.5 + rng() * 2, 1.5 + rng() * 2);
  }
  // Layered primary & hairline Calacatta veins (scaled for 1024px)
  const veins = [
    [0, 280, 280, 400, 640, 160, S, 390, 3.6, 0.40],
    [0, 720, 340, 610, 630, 840, S, 660, 4.4, 0.34],
    [100, 0, 360, 340, 500, 710, 820, S, 2.2, 0.28],
    [420, 0, 590, 320, 810, 510, S, 860, 2.6, 0.24],
    [0, 500, 260, 540, 550, 430, S, 560, 1.6, 0.30],
    [240, 370, 420, 480, 580, 580, 780, 470, 1.3, 0.22],
    [80, 780, 300, 860, 520, 940, 740, S, 1.4, 0.20],
    [0, 120, 210, 210, 480, 90, 760, 240, 1.2, 0.18],
    [600, 140, 740, 360, 880, 440, S, 520, 1.0, 0.18]
  ];
  for (const [x0, y0, x1, y1, x2, y2, x3, y3, lw, a] of veins) {
    ctx.strokeStyle = `rgba(154,140,122,${a * 0.36})`; ctx.lineWidth = lw * 4.8;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.bezierCurveTo(x1, y1, x2, y2, x3, y3); ctx.stroke();
    ctx.strokeStyle = `rgba(126,112,96,${a})`; ctx.lineWidth = lw;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.bezierCurveTo(x1, y1, x2, y2, x3, y3); ctx.stroke();
    rctx.strokeStyle = "rgba(98,98,98,0.48)"; rctx.lineWidth = lw * 2.2;
    rctx.beginPath(); rctx.moveTo(x0, y0); rctx.bezierCurveTo(x1, y1, x2, y2, x3, y3); rctx.stroke();
  }
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace;
  const rough = new THREE.CanvasTexture(r);
  [map, rough].forEach((t) => { t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.RepeatWrapping; t.anisotropy = aniso; });
  return { map, rough };
}

function makeMicroGrainBump(THREE, aniso) {
  const S = 256;
  const c = makeCanvas(S, S);
  const ctx = c.getContext("2d");
  const img = ctx.createImageData(S, S);
  const rng = makeRng(9103);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = Math.round(128 + (rng() - 0.5) * 38);
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(6, 6); t.anisotropy = aniso;
  return t;
}

function makePlasterPBR(THREE, aniso) {
  const S = 512;
  const cMap = makeCanvas(S, S), cBump = makeCanvas(S, S);
  const ctx = cMap.getContext("2d"), bctx = cBump.getContext("2d");
  ctx.fillStyle = "rgb(242,242,242)"; ctx.fillRect(0, 0, S, S);
  bctx.fillStyle = "rgb(128,128,128)"; bctx.fillRect(0, 0, S, S);
  const rng = makeRng(3319);
  for (let i = 0; i < 48; i++) {
    const x = rng() * S, y = rng() * S, rad = 45 + rng() * 95;
    const up = rng() > 0.5;
    const g = ctx.createRadialGradient(x, y, 4, x, y, rad);
    g.addColorStop(0, up ? "rgba(255,255,255,0.08)" : "rgba(185,180,174,0.08)");
    g.addColorStop(1, "rgba(242,242,242,0)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, S, S);
    const bg = bctx.createRadialGradient(x, y, 4, x, y, rad);
    bg.addColorStop(0, up ? "rgba(154,154,154,0.22)" : "rgba(102,102,102,0.22)");
    bg.addColorStop(1, "rgba(128,128,128,0)");
    bctx.fillStyle = bg; bctx.fillRect(0, 0, S, S);
  }
  const map = new THREE.CanvasTexture(cMap); map.colorSpace = THREE.SRGBColorSpace;
  const bump = new THREE.CanvasTexture(cBump);
  [map, bump].forEach((t) => { t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 2); t.anisotropy = aniso; });
  return { map, bump };
}

function makeGreaseFilterTexture(THREE, aniso) {
  const c = makeCanvas(256, 128);
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#8a8f95"; ctx.fillRect(0, 0, 256, 128);
  ctx.strokeStyle = "rgba(42,46,50,0.48)"; ctx.lineWidth = 1;
  for (let x = 0; x < 256; x += 6) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 128); ctx.stroke(); }
  for (let y = 0; y < 128; y += 6) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(256, y); ctx.stroke(); }
  ctx.strokeStyle = "rgba(220,224,228,0.55)"; ctx.lineWidth = 4;
  ctx.strokeRect(3, 3, 250, 122);
  ctx.fillStyle = "#484c50"; ctx.fillRect(114, 108, 28, 10);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = aniso;
  return t;
}

function makeReededBump(THREE, flutes = 22, repX = 2.5) {
  const c = makeCanvas(256, 32);
  const ctx = c.getContext("2d");
  for (let x = 0; x < 256; x++) {
    const v = Math.round(128 + Math.sin((x / 256) * Math.PI * 2 * flutes) * 115);
    ctx.fillStyle = `rgb(${v},${v},${v})`; ctx.fillRect(x, 0, 1, 32);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.RepeatWrapping; t.repeat.set(repX, 1);
  return t;
}

function makeOvenTexture(THREE, isMicro) {
  const c = makeCanvas(512, isMicro ? 320 : 512);
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#0e0f11"; ctx.fillRect(0, 0, c.width, c.height);
  ctx.strokeStyle = "rgba(255,255,255,0.16)"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(22, 86); ctx.lineTo(490, 86); ctx.stroke();
  const wy = 112, wh = isMicro ? 172 : 352;
  const grad = ctx.createRadialGradient(256, wy + wh * 0.42, 20, 256, wy + wh * 0.5, 230);
  grad.addColorStop(0, "rgba(74,56,40,0.48)"); grad.addColorStop(1, "rgba(10,11,13,0.96)");
  ctx.fillStyle = grad; ctx.fillRect(58, wy, 396, wh);
  ctx.strokeStyle = "rgba(200,192,182,0.22)"; ctx.lineWidth = 3; ctx.strokeRect(58, wy, 396, wh);
  ctx.fillStyle = isMicro ? "rgba(245,215,173,0.85)" : "#f5d7ad";
  ctx.font = isMicro ? "500 22px monospace" : "600 30px monospace"; ctx.textAlign = "center";
  ctx.fillText(isMicro ? "800W" : "12:45", 256, isMicro ? 52 : 56);
  if (!isMicro) {
    ctx.strokeStyle = "rgba(255,230,200,0.20)"; ctx.lineWidth = 2;
    [225, 315, 405].forEach((ry) => { ctx.beginPath(); ctx.moveTo(74, ry); ctx.lineTo(438, ry); ctx.stroke(); });
  }
  const sheen = ctx.createLinearGradient(0, 0, 512, c.height);
  sheen.addColorStop(0, "rgba(255,255,255,0.08)"); sheen.addColorStop(0.35, "rgba(255,255,255,0)");
  ctx.fillStyle = sheen; ctx.fillRect(0, 0, c.width, c.height);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makeOvenEmissive(THREE) {
  const c = makeCanvas(512, 512);
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#000000"; ctx.fillRect(0, 0, 512, 512);
  const g = ctx.createRadialGradient(256, 252, 16, 256, 288, 220);
  g.addColorStop(0, "rgba(255,174,82,0.72)");
  g.addColorStop(0.55, "rgba(210,118,38,0.26)");
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g; ctx.fillRect(62, 116, 388, 344);
  ctx.strokeStyle = "rgba(18,12,8,0.85)"; ctx.lineWidth = 4;
  [225, 315, 405].forEach((ry) => { ctx.beginPath(); ctx.moveTo(70, ry); ctx.lineTo(442, ry); ctx.stroke(); });
  ctx.fillStyle = "#f5d7ad"; ctx.font = "600 30px monospace"; ctx.textAlign = "center";
  ctx.fillText("12:45", 256, 56);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makeCooktopTexture(THREE, aniso) {
  const c = makeCanvas(512, 384);
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#101113"; ctx.fillRect(0, 0, 512, 384);
  ctx.strokeStyle = "rgba(255,255,255,0.48)"; ctx.lineWidth = 2.8;
  [[135, 118, 62], [135, 258, 72], [375, 128, 74], [375, 260, 54]].forEach(([x, y, r]) => {
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, r * 0.62, 0, Math.PI * 2);
    ctx.setLineDash([6, 8]); ctx.stroke(); ctx.setLineDash([]);
    ctx.beginPath(); ctx.moveTo(x - 8, y); ctx.lineTo(x + 8, y); ctx.moveTo(x, y - 8); ctx.lineTo(x, y + 8); ctx.stroke();
  });
  for (let i = 0; i < 9; i++) {
    ctx.fillStyle = i === 4 ? "rgba(255,190,110,0.9)" : "rgba(255,255,255,0.36)";
    ctx.fillRect(196 + i * 15, 348, 6, 4);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = aniso;
  return t;
}

function makeAoGradient(THREE) {
  const c = makeCanvas(16, 128);
  const ctx = c.getContext("2d");
  const g = ctx.createLinearGradient(0, 0, 0, 128);
  g.addColorStop(0, "rgba(20,16,12,0.44)"); g.addColorStop(0.32, "rgba(20,16,12,0.16)"); g.addColorStop(1, "rgba(20,16,12,0)");
  ctx.fillStyle = g; ctx.fillRect(0, 0, 16, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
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
  blob(155, 290, 112, 178, 0.56); blob(275, 165, 215, 102, 0.54); blob(240, 260, 225, 180, 0.18);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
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
  addSoftbox(14, 4, isDark ? [1.9, 1.75, 1.6] : [2.6, 2.5, 2.35], [0, 8.2, 1.5], [Math.PI / 2, 0, 0]);
  addSoftbox(9, 6, isDark ? [3.4, 2.85, 2.2] : [3.2, 2.95, 2.65], [7, 4.2, 6], [0, -Math.PI / 3, 0]);
  addSoftbox(9, 6, isDark ? [1.2, 1.4, 1.8] : [1.75, 1.95, 2.25], [-8, 3.4, 4], [0, Math.PI / 2.5, 0]);
  addSoftbox(12, 3, isDark ? [2.6, 2.05, 1.45] : [2.2, 1.95, 1.6], [0, 3, -8], [0, 0, 0]);
  const envRT = pmrem.fromScene(envScene, 0.036);
  temp.forEach((r) => r.dispose());
  pmrem.dispose();
  return envRT;
}

export function createKitchenMaterials(THREE, toneHex, finish, isDark, maxAniso = 1) {
  const aniso = Math.max(1, Math.min(4, maxAniso | 0));
  const walnut = makeWoodPBR(THREE, "#7C563B", aniso);
  const oakLight = makeWoodPBR(THREE, "#C7A680", aniso);
  const quartz = makeQuartzPBR(THREE, aniso);
  const microGrain = makeMicroGrainBump(THREE, aniso);
  const plaster = makePlasterPBR(THREE, aniso);
  const filterTex = makeGreaseFilterTexture(THREE, aniso);
  const reeded = makeReededBump(THREE, 22, 2.5);
  const reededCup = makeReededBump(THREE, 18, 1.4);
  const ovenTex = makeOvenTexture(THREE, false);
  const ovenEmit = makeOvenEmissive(THREE);
  const microTex = makeOvenTexture(THREE, true);
  const cookTex = makeCooktopTexture(THREE, aniso);
  const aoTex = makeAoGradient(THREE);
  const shadowTex = makeContactShadow(THREE);
  const facadeCache = new Map();
  const textures = [
    walnut.map, walnut.bump, oakLight.map, oakLight.bump, quartz.map, quartz.rough,
    microGrain, plaster.map, plaster.bump, filterTex, reeded, reededCup,
    ovenTex, ovenEmit, microTex, cookTex, aoTex, shadowTex
  ];
  const envI = isDark ? 0.78 : 0.42;

  // Lighter MeshStandardMaterial for velvety matte & wood facades (no clearcoat shader overhead)
  const facade = new THREE.MeshStandardMaterial({
    color: new THREE.Color(toneHex || "#D6CEC2"),
    bumpMap: microGrain, bumpScale: 0.0015,
    roughness: 0.72, metalness: 0.02, envMapIntensity: envI * 0.9
  });

  const materials = {
    THREE, facade, _aniso: aniso, _microGrain: microGrain, _facadeCache: facadeCache,
    carcass: new THREE.MeshStandardMaterial({ color: isDark ? 0xe4ddd2 : 0xd8d0c3, roughness: 0.78, metalness: 0.02, envMapIntensity: envI }),
    shadowGap: new THREE.MeshBasicMaterial({ color: 0x1d1a16, transparent: true, opacity: 0, depthWrite: false }),
    doorGap: new THREE.MeshBasicMaterial({ color: 0x1d1a16, transparent: true, opacity: 0, depthWrite: false }),
    darkRecess: new THREE.MeshBasicMaterial({ color: 0x181512 }),
    wallShell: new THREE.MeshStandardMaterial({ color: isDark ? 0x201e1c : 0xd2c9bb, map: plaster.map, bumpMap: plaster.bump, bumpScale: 0.002, roughness: 0.90, metalness: 0.01, envMapIntensity: envI * 0.85 }),
    wood: new THREE.MeshStandardMaterial({ map: walnut.map, bumpMap: walnut.bump, bumpScale: 0.008, roughness: 0.50, metalness: 0.04, envMapIntensity: envI }),
    woodLight: new THREE.MeshStandardMaterial({ map: oakLight.map, bumpMap: oakLight.bump, bumpScale: 0.006, roughness: 0.56, metalness: 0.02, envMapIntensity: envI }),
    countertop: new THREE.MeshPhysicalMaterial({ map: quartz.map, roughnessMap: quartz.rough, roughness: 1.0, metalness: 0.02, clearcoat: 0.24, clearcoatRoughness: 0.38, envMapIntensity: envI }),
    drawerSteel: new THREE.MeshStandardMaterial({ color: 0x3b3937, roughness: 0.38, metalness: 0.72, envMapIntensity: 0.9 }),
    metal: new THREE.MeshStandardMaterial({ color: 0xcbd0d6, roughness: 0.22, metalness: 0.92, envMapIntensity: 1.15 }),
    darkMetal: new THREE.MeshStandardMaterial({ color: 0x1f1e1d, roughness: 0.32, metalness: 0.80, envMapIntensity: 1.02 }),
    bronze: new THREE.MeshStandardMaterial({ color: 0x9b744c, roughness: 0.28, metalness: 0.86, envMapIntensity: 1.15 }),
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
    leaf: new THREE.MeshStandardMaterial({ color: 0x4c6e46, roughness: 0.52, metalness: 0.02, side: THREE.DoubleSide }),
    led: new THREE.MeshStandardMaterial({ color: 0xfff1d6, emissive: new THREE.Color(0xffb454), emissiveIntensity: 0, roughness: 0.2, toneMapped: false }),
    ao: new THREE.MeshBasicMaterial({ map: aoTex, transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 }),
    aoFront: new THREE.MeshBasicMaterial({ map: aoTex, transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 }),
    contactShadow: new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: isDark ? 0.72 : 0.66, depthWrite: false }),
    setTheme(dark) {
      const ei = dark ? 0.78 : 0.42;
      [materials.carcass, materials.wood, materials.woodLight, materials.countertop].forEach((m) => { m.envMapIntensity = ei; });
      facade.envMapIntensity = ei * 0.9;
      materials.wallShell.envMapIntensity = ei * 0.85;
      materials.carcass.color.setHex(dark ? 0xe4ddd2 : 0xd8d0c3);
      materials.wallShell.color.setHex(dark ? 0x201e1c : 0xd2c9bb);
      materials.contactShadow.opacity = dark ? 0.72 : 0.66;
    },
    dispose() {
      textures.forEach((t) => t.dispose());
      facadeCache.forEach((v) => { v.map.dispose(); v.bump.dispose(); });
      const seen = new Set();
      Object.keys(materials).forEach((k) => {
        const m = materials[k];
        if (m && m.isMaterial && !seen.has(m)) { seen.add(m); m.dispose(); }
      });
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
    if (!pair) { pair = makeWoodPBR(materials.THREE, hex, materials._aniso || 1); materials._facadeCache.set(hex, pair); }
    materials.facade.map = pair.map; materials.facade.bumpMap = pair.bump; materials.facade.bumpScale = 0.008;
    materials.facade.color.setHex(0xffffff); materials.facade.roughness = 0.48;
  } else {
    materials.facade.map = null; materials.facade.bumpMap = materials._microGrain; materials.facade.bumpScale = 0.0015;
    materials.facade.color.set(hex); materials.facade.roughness = 0.72;
  }
  materials.facade.needsUpdate = true;
}
