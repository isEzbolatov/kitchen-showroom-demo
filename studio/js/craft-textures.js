function makeCanvas(w, h) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}

function parseHexRgb(hex) {
  const s = /^#[0-9a-fA-F]{6}$/.test(hex || "") ? hex : "#7B553A";
  return [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
}

function makeWoodTexture(THREE, baseHex, vertical = true) {
  const c = makeCanvas(512, 512);
  const ctx = c.getContext("2d");
  // Read direct sRGB bytes (Three.js Color converts hex to linear, which would double-darken with SRGBColorSpace)
  const [r, g, b] = parseHexRgb(baseHex);
  ctx.fillStyle = `rgb(${r},${g},${b})`;
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 240; i++) {
    const pos = (i / 240) * 512;
    const wave = Math.sin(i * 0.19) * 14 + Math.cos(i * 0.055) * 9;
    const shade = (Math.sin(i * 0.43) * 0.5 + Math.cos(i * 0.13) * 0.5) * 22;
    const alpha = 0.08 + Math.abs(Math.sin(i * 0.31)) * 0.11;
    ctx.strokeStyle = `rgba(${Math.max(0, r + shade)},${Math.max(0, g + shade * 0.88)},${Math.max(0, b + shade * 0.72)},${alpha})`;
    ctx.lineWidth = 1.2 + (i % 3) * 0.8;
    ctx.beginPath();
    if (vertical) {
      ctx.moveTo(pos, 0);
      ctx.bezierCurveTo(pos + wave, 170, pos - wave * 0.7, 340, pos + wave * 0.3, 512);
    } else {
      ctx.moveTo(0, pos);
      ctx.bezierCurveTo(170, pos + wave, 340, pos - wave * 0.7, 512, pos + wave * 0.3);
    }
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function makeQuartzTexture(THREE) {
  const c = makeCanvas(512, 512);
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#F2EDE5";
  ctx.fillRect(0, 0, 512, 512);
  const veins = [
    [0, 120, 180, 190, 340, 90, 512, 210, 2.6, 0.22],
    [0, 340, 160, 290, 310, 410, 512, 330, 3.2, 0.18],
    [60, 0, 190, 180, 260, 360, 420, 512, 1.5, 0.14],
    [220, 0, 290, 150, 410, 250, 512, 420, 1.8, 0.12],
    [0, 240, 140, 260, 280, 210, 512, 270, 1.1, 0.16]
  ];
  for (const [x0, y0, x1, y1, x2, y2, x3, y3, lw, a] of veins) {
    ctx.strokeStyle = `rgba(148,136,120,${a})`;
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.bezierCurveTo(x1, y1, x2, y2, x3, y3);
    ctx.stroke();
    ctx.strokeStyle = `rgba(176,164,148,${a * 0.5})`;
    ctx.lineWidth = lw * 3.5;
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function makeSatinRoughness(THREE) {
  const c = makeCanvas(128, 128);
  const ctx = c.getContext("2d");
  const img = ctx.createImageData(128, 128);
  for (let i = 0; i < img.data.length; i += 4) {
    const n = 178 + ((Math.sin(i * 12.9898) * 43758.5453) % 1) * 18;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = Math.round(n);
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

function makeContactShadowTexture(THREE) {
  const c = makeCanvas(512, 512);
  const ctx = c.getContext("2d");
  const drawBlob = (x, y, rx, ry, alpha) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(rx, ry);
    const g = ctx.createRadialGradient(0, 0, 0.1, 0, 0, 1);
    g.addColorStop(0, `rgba(18,16,14,${alpha})`);
    g.addColorStop(0.55, `rgba(18,16,14,${alpha * 0.45})`);
    g.addColorStop(1, "rgba(18,16,14,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, 1, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };
  drawBlob(155, 290, 110, 175, 0.42); // left tall columns wing
  drawBlob(275, 165, 210, 100, 0.40); // back working run
  drawBlob(240, 260, 210, 170, 0.14); // soft ambient bounce
  return new THREE.CanvasTexture(c);
}

export function createStudioEnv(THREE, renderer, isDark) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(isDark ? 0x121110 : 0xebe6de);
  const temp = [];
  const addPanel = (w, h, color, pos, rot) => {
    const geo = new THREE.PlaneGeometry(w, h);
    const mat = new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(...pos);
    mesh.rotation.set(...rot);
    envScene.add(mesh);
    temp.push(geo, mat);
  };
  addPanel(14, 14, isDark ? 0x3b352e : 0xffffff, [0, 8, 0], [Math.PI / 2, 0, 0]);
  addPanel(10, 7, isDark ? 0xffe2be : 0xfff6ea, [8, 4, 6], [0, -Math.PI / 3, 0]);
  addPanel(10, 7, isDark ? 0x4b5563 : 0xeef3fa, [-8, 3, 4], [0, Math.PI / 2.5, 0]);
  addPanel(12, 5, isDark ? 0xd4b58f : 0xfff1dc, [0, 2.5, -8], [0, 0, 0]);
  const envRT = pmrem.fromScene(envScene, 0.04);
  temp.forEach((r) => r.dispose());
  pmrem.dispose();
  return envRT;
}

export function createKitchenMaterials(THREE, toneHex, finish, isDark) {
  const walnutMap = makeWoodTexture(THREE, "#7B553A", true);
  const quartzMap = makeQuartzTexture(THREE);
  const satinRough = makeSatinRoughness(THREE);
  const shadowMap = makeContactShadowTexture(THREE);
  const facadeWoodCache = new Map();
  const textures = [walnutMap, quartzMap, satinRough, shadowMap];

  const facade = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(toneHex || "#D6CEC2"),
    roughness: 0.68,
    roughnessMap: satinRough,
    metalness: 0.02,
    clearcoat: 0.06,
    clearcoatRoughness: 0.72
  });

  const materials = {
    THREE,
    facade,
    carcass: new THREE.MeshStandardMaterial({ color: 0xf4f0e9, roughness: 0.74, metalness: 0.02 }),
    wallShell: new THREE.MeshStandardMaterial({ color: isDark ? 0x201e1c : 0xe5dfd5, roughness: 0.88, metalness: 0.02 }),
    wood: new THREE.MeshStandardMaterial({ map: walnutMap, roughness: 0.56, metalness: 0.04 }),
    countertop: new THREE.MeshPhysicalMaterial({ map: quartzMap, roughness: 0.24, metalness: 0.02, clearcoat: 0.28, clearcoatRoughness: 0.22 }),
    metal: new THREE.MeshStandardMaterial({ color: 0xc2c5ca, roughness: 0.28, metalness: 0.88 }),
    darkMetal: new THREE.MeshStandardMaterial({ color: 0x252423, roughness: 0.36, metalness: 0.76 }),
    bronze: new THREE.MeshStandardMaterial({ color: 0x8f6b46, roughness: 0.34, metalness: 0.82 }),
    ovenGlass: new THREE.MeshPhysicalMaterial({ color: 0x101113, roughness: 0.08, metalness: 0.15, clearcoat: 0.9, clearcoatRoughness: 0.08 }),
    vitrineGlass: new THREE.MeshPhysicalMaterial({ color: 0x1d1b18, roughness: 0.1, metalness: 0.05, transparent: true, opacity: 0.34, depthWrite: false }),
    ceramic: new THREE.MeshStandardMaterial({ color: 0xe8e2d8, roughness: 0.38, metalness: 0.02 }),
    led: new THREE.MeshStandardMaterial({ color: 0xfff0d4, emissive: new THREE.Color(0xffbe6b), emissiveIntensity: 0, roughness: 0.2, toneMapped: false }),
    contactShadow: new THREE.MeshBasicMaterial({ map: shadowMap, transparent: true, opacity: isDark ? 0.58 : 0.42, depthWrite: false }),
    _satinRough: satinRough,
    _facadeWoodCache: facadeWoodCache,
    setTheme(dark) {
      materials.wallShell.color.setHex(dark ? 0x201e1c : 0xe5dfd5);
      materials.contactShadow.opacity = dark ? 0.62 : 0.42;
    },
    dispose() {
      textures.forEach((t) => t.dispose());
      facadeWoodCache.forEach((t) => t.dispose());
      Object.keys(materials).forEach((k) => {
        const m = materials[k];
        if (m && m.isMaterial) m.dispose();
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
    let tex = materials._facadeWoodCache.get(hex);
    if (!tex) {
      tex = makeWoodTexture(materials.THREE, hex, true);
      materials._facadeWoodCache.set(hex, tex);
    }
    materials.facade.map = tex;
    materials.facade.color.setHex(0xffffff);
    materials.facade.roughnessMap = null;
    materials.facade.roughness = 0.54;
    materials.facade.clearcoat = 0.1;
  } else {
    materials.facade.map = null;
    materials.facade.color.set(hex);
    materials.facade.roughnessMap = materials._satinRough;
    materials.facade.roughness = 0.70;
    materials.facade.clearcoat = 0.06;
  }
  materials.facade.needsUpdate = true;
}
