function makeCanvas(w, h) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  return c;
}

export function parseHexRgb(hex, fallback = "#7B553A") {
  const s = /^#[0-9a-fA-F]{6}$/.test(hex || "") ? hex : fallback;
  return [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
}

function clampByte(v) { return v < 0 ? 0 : v > 255 ? 255 : Math.round(v); }

function makeRng(seed) {
  let s = seed >>> 0;
  return () => { s = (Math.imul(1664525, s) + 1013904223) >>> 0; return s / 4294967296; };
}

function prepRepeat(THREE, canvas, isColor, aniso, rx = 1, ry = 1) {
  const t = new THREE.CanvasTexture(canvas);
  if (isColor) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.anisotropy = aniso;
  return t;
}

// 1024px rich architectural wood veneer (staggered planks, fine seams, deep grain & subtle knots)
export function makeWoodPBR(THREE, baseHex, aniso) {
  const S = 1024;
  const cMap = makeCanvas(S, S), cBump = makeCanvas(S, S);
  const ctx = cMap.getContext("2d"), bctx = cBump.getContext("2d");
  const [r, g, b] = parseHexRgb(baseHex);
  ctx.fillStyle = `rgb(${r},${g},${b})`; ctx.fillRect(0, 0, S, S);
  bctx.fillStyle = "rgb(128,128,128)"; bctx.fillRect(0, 0, S, S);

  const planks = 8, pw = S / planks;
  for (let p = 0; p < planks; p++) {
    const shift = (p % 2 === 0 ? 1 : -1) * (8 + (p % 3) * 5);
    const col = shift > 0 ? "255,236,210" : "18,10,5";
    ctx.fillStyle = `rgba(${col},${Math.abs(shift) / 255})`;
    ctx.fillRect(p * pw, 0, pw + 1, S);
    if (p > 0) {
      ctx.fillStyle = "rgba(18,10,5,0.22)"; ctx.fillRect(p * pw - 1, 0, 2, S);
      bctx.fillStyle = "rgba(70,70,70,0.45)"; bctx.fillRect(p * pw - 1, 0, 2, S);
    }
  }
  for (let i = 0; i < 740; i++) {
    const x = (i / 740) * S;
    const wave = Math.sin(i * 0.13) * 24 + Math.cos(i * 0.039) * 16;
    const shade = (Math.sin(i * 0.33) * 0.5 + Math.cos(i * 0.11) * 0.35 + Math.sin(i * 0.71) * 0.15) * 44;
    const a = 0.09 + Math.abs(Math.sin(i * 0.25)) * 0.17;
    ctx.strokeStyle = `rgba(${clampByte(r + shade)},${clampByte(g + shade * 0.82)},${clampByte(b + shade * 0.64)},${a})`;
    ctx.lineWidth = 1.0 + (i % 4) * 0.72;
    ctx.beginPath(); ctx.moveTo(x, 0);
    ctx.bezierCurveTo(x + wave, S * 0.32, x - wave * 0.62, S * 0.68, x + wave * 0.18, S);
    ctx.stroke();

    const bv = clampByte(128 + shade * 1.9);
    bctx.strokeStyle = `rgba(${bv},${bv},${bv},0.46)`;
    bctx.lineWidth = 0.9 + (i % 3) * 0.55;
    bctx.beginPath(); bctx.moveTo(x, 0);
    bctx.bezierCurveTo(x + wave, S * 0.32, x - wave * 0.62, S * 0.68, x + wave * 0.18, S);
    bctx.stroke();
  }
  // 3 subtle organic wood knots
  [[210, 310, 14, 38], [670, 690, 12, 32], [860, 210, 10, 26]].forEach(([kx, ky, rx, ry]) => {
    ctx.save(); ctx.translate(kx, ky); ctx.scale(1, ry / rx);
    const kg = ctx.createRadialGradient(0, 0, 1, 0, 0, rx);
    kg.addColorStop(0, "rgba(22,12,6,0.42)"); kg.addColorStop(0.55, "rgba(38,22,12,0.18)"); kg.addColorStop(1, "rgba(38,22,12,0)");
    ctx.fillStyle = kg; ctx.beginPath(); ctx.arc(0, 0, rx, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  });
  return { map: prepRepeat(THREE, cMap, true, aniso), bump: prepRepeat(THREE, cBump, false, aniso) };
}

// 512px vertical fluted/slatted walnut texture (deep shadow grooves + sunlit rounded ribs)
export function makeFlutedWoodPBR(THREE, baseHex, aniso) {
  const S = 512, ribs = 22;
  const cMap = makeCanvas(S, S), cBump = makeCanvas(S, S);
  const ctx = cMap.getContext("2d"), bctx = cBump.getContext("2d");
  const [r, g, b] = parseHexRgb(baseHex);
  for (let x = 0; x < S; x++) {
    const phase = (x / S) * ribs * Math.PI * 2;
    const h = Math.pow(0.5 + 0.5 * Math.sin(phase), 0.72); // crisp flat-ish rounded slat ridge
    const shade = (h - 0.52) * 86;
    ctx.fillStyle = `rgb(${clampByte(r + shade)},${clampByte(g + shade * 0.84)},${clampByte(b + shade * 0.68)})`;
    ctx.fillRect(x, 0, 1, S);
    const bv = clampByte(26 + h * 218);
    bctx.fillStyle = `rgb(${bv},${bv},${bv})`;
    bctx.fillRect(x, 0, 1, S);
  }
  const rng = makeRng(7711);
  for (let i = 0; i < 180; i++) {
    const x = rng() * S;
    ctx.fillStyle = rng() > 0.5 ? "rgba(255,232,205,0.06)" : "rgba(18,10,5,0.10)";
    ctx.fillRect(x, 0, 1.2, S);
  }
  return { map: prepRepeat(THREE, cMap, true, aniso, 1.2, 1), bump: prepRepeat(THREE, cBump, false, aniso, 1.2, 1) };
}

// 1024px vein-cut warm travertine / Taj Mahal quartzite (layered bands + expressive taupe/amber veins + bump)
export function makeTravertinePBR(THREE, aniso) {
  const S = 1024;
  const c = makeCanvas(S, S), r = makeCanvas(S, S), b = makeCanvas(S, S);
  const ctx = c.getContext("2d"), rctx = r.getContext("2d"), bctx = b.getContext("2d");
  ctx.fillStyle = "#E7DED0"; ctx.fillRect(0, 0, S, S);
  rctx.fillStyle = "rgb(82,82,82)"; rctx.fillRect(0, 0, S, S);
  bctx.fillStyle = "rgb(128,128,128)"; bctx.fillRect(0, 0, S, S);

  // Horizontal sedimentary travertine strata
  const bands = [[90, 88, "196,180,158", 0.24], [240, 64, "218,204,184", 0.28], [410, 110, "186,169,146", 0.26], [620, 76, "210,194,172", 0.25], [810, 120, "180,162,138", 0.28]];
  for (const [by, bh, rgb, a] of bands) {
    const bg = ctx.createLinearGradient(0, by - bh / 2, 0, by + bh / 2);
    bg.addColorStop(0, `rgba(${rgb},0)`); bg.addColorStop(0.5, `rgba(${rgb},${a})`); bg.addColorStop(1, `rgba(${rgb},0)`);
    ctx.fillStyle = bg; ctx.fillRect(0, by - bh / 2, S, bh);
  }
  const rng = makeRng(4207);
  for (let i = 0; i < 42; i++) {
    const gx = rng() * S, gy = rng() * S, gr = 90 + rng() * 190;
    const g = ctx.createRadialGradient(gx, gy, 8, gx, gy, gr);
    g.addColorStop(0, i % 3 === 0 ? "rgba(255,250,242,0.26)" : "rgba(182,166,144,0.24)");
    g.addColorStop(1, "rgba(182,166,144,0)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, S, S);
  }
  // Dramatic natural marble/quartzite veins (espresso-taupe core + warm amber gold halo)
  const veins = [
    [0, 260, 290, 390, 640, 150, S, 360, 4.8, 0.56, "104,86,68"],
    [0, 710, 330, 585, 640, 830, S, 640, 5.4, 0.48, "118,98,76"],
    [80, 0, 350, 340, 510, 710, 840, S, 2.8, 0.40, "112,92,72"],
    [410, 0, 585, 310, 810, 520, S, 850, 3.2, 0.36, "148,120,86"],
    [0, 490, 260, 540, 560, 420, S, 550, 2.2, 0.44, "132,108,82"],
    [220, 360, 420, 485, 590, 575, 810, 455, 1.8, 0.36, "96,80,64"],
    [0, 130, 240, 220, 490, 95, 790, 245, 1.9, 0.32, "156,128,92"],
    [60, 840, 320, 890, 580, 950, 860, S, 2.0, 0.30, "120,100,80"]
  ];
  for (const [x0, y0, x1, y1, x2, y2, x3, y3, lw, a, rgb] of veins) {
    ctx.strokeStyle = `rgba(164,142,114,${a * 0.34})`; ctx.lineWidth = lw * 6.0;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.bezierCurveTo(x1, y1, x2, y2, x3, y3); ctx.stroke();
    ctx.strokeStyle = `rgba(${rgb},${a})`; ctx.lineWidth = lw;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.bezierCurveTo(x1, y1, x2, y2, x3, y3); ctx.stroke();
    rctx.strokeStyle = "rgba(136,136,136,0.6)"; rctx.lineWidth = lw * 2.6;
    rctx.beginPath(); rctx.moveTo(x0, y0); rctx.bezierCurveTo(x1, y1, x2, y2, x3, y3); rctx.stroke();
    bctx.strokeStyle = "rgba(92,92,92,0.5)"; bctx.lineWidth = lw * 1.6;
    bctx.beginPath(); bctx.moveTo(x0, y0); bctx.bezierCurveTo(x1, y1, x2, y2, x3, y3); bctx.stroke();
  }
  return {
    map: prepRepeat(THREE, c, true, aniso),
    rough: prepRepeat(THREE, r, false, aniso),
    bump: prepRepeat(THREE, b, false, aniso)
  };
}

// 1024px large-format honed limestone podium tiles (4x4 grid, tonal shift, crisp recessed grout)
export function makeLimestoneFloorPBR(THREE, aniso) {
  const S = 1024, grid = 4, step = S / grid;
  const c = makeCanvas(S, S), b = makeCanvas(S, S);
  const ctx = c.getContext("2d"), bctx = b.getContext("2d");
  const rng = makeRng(8841);
  for (let ty = 0; ty < grid; ty++) {
    for (let tx = 0; tx < grid; tx++) {
      const base = 228 + Math.round((rng() - 0.5) * 20);
      ctx.fillStyle = `rgb(${base},${base - 2},${base - 5})`;
      ctx.fillRect(tx * step, ty * step, step, step);
      bctx.fillStyle = "rgb(142,142,142)";
      bctx.fillRect(tx * step, ty * step, step, step);
      for (let i = 0; i < 6; i++) {
        const px = tx * step + rng() * step, py = ty * step + rng() * step, pr = 36 + rng() * 88;
        const g = ctx.createRadialGradient(px, py, 4, px, py, pr);
        g.addColorStop(0, rng() > 0.5 ? "rgba(255,252,248,0.12)" : "rgba(155,148,138,0.14)");
        g.addColorStop(1, "rgba(220,215,208,0)");
        ctx.fillStyle = g; ctx.fillRect(tx * step, ty * step, step, step);
      }
    }
  }
  ctx.strokeStyle = "rgba(110,104,96,0.52)"; ctx.lineWidth = 4;
  bctx.strokeStyle = "rgb(44,44,44)"; bctx.lineWidth = 5;
  for (let i = 0; i <= grid; i++) {
    const p = i * step;
    ctx.beginPath(); ctx.moveTo(p, 0); ctx.lineTo(p, S); ctx.moveTo(0, p); ctx.lineTo(S, p); ctx.stroke();
    bctx.beginPath(); bctx.moveTo(p, 0); bctx.lineTo(p, S); bctx.moveTo(0, p); bctx.lineTo(S, p); bctx.stroke();
  }
  return { map: prepRepeat(THREE, c, true, aniso, 1.5, 1.05), bump: prepRepeat(THREE, b, false, aniso, 1.5, 1.05) };
}

// 512px expressive architectural microcement / lime plaster (trowel clouds + sand stipple)
export function makePlasterPBR(THREE, aniso) {
  const S = 512;
  const cMap = makeCanvas(S, S), cBump = makeCanvas(S, S);
  const ctx = cMap.getContext("2d"), bctx = cBump.getContext("2d");
  ctx.fillStyle = "rgb(232,232,232)"; ctx.fillRect(0, 0, S, S);
  bctx.fillStyle = "rgb(128,128,128)"; bctx.fillRect(0, 0, S, S);
  const rng = makeRng(3319);
  for (let i = 0; i < 88; i++) {
    const x = rng() * S, y = rng() * S, rad = 36 + rng() * 110, up = rng() > 0.5;
    for (const ox of [-S, 0, S]) {
      if (ox === -S && x + rad < S) continue;
      if (ox === S && x - rad > 0) continue;
      for (const oy of [-S, 0, S]) {
        if (oy === -S && y + rad < S) continue;
        if (oy === S && y - rad > 0) continue;
        const cx = x + ox, cy = y + oy;
        const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, rad);
        g.addColorStop(0, up ? "rgba(255,255,255,0.16)" : "rgba(142,136,128,0.18)");
        g.addColorStop(1, "rgba(232,232,232,0)");
        ctx.fillStyle = g; ctx.fillRect(0, 0, S, S);
        const bg = bctx.createRadialGradient(cx, cy, 4, cx, cy, rad);
        bg.addColorStop(0, up ? "rgba(176,176,176,0.34)" : "rgba(80,80,80,0.34)");
        bg.addColorStop(1, "rgba(128,128,128,0)");
        bctx.fillStyle = bg; bctx.fillRect(0, 0, S, S);
      }
    }
  }
  return { map: prepRepeat(THREE, cMap, true, aniso, 2.2, 1.8), bump: prepRepeat(THREE, cBump, false, aniso, 2.2, 1.8) };
}

export function makeMicroGrainBump(THREE, aniso) {
  const S = 256, c = makeCanvas(S, S), ctx = c.getContext("2d");
  const img = ctx.createImageData(S, S), rng = makeRng(9103);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = clampByte(128 + (rng() - 0.5) * 64);
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  return prepRepeat(THREE, c, false, aniso, 7, 7);
}

export function makeGreaseFilterTexture(THREE, aniso) {
  const c = makeCanvas(256, 128), ctx = c.getContext("2d");
  ctx.fillStyle = "#8a8f95"; ctx.fillRect(0, 0, 256, 128);
  ctx.strokeStyle = "rgba(42,46,50,0.52)"; ctx.lineWidth = 1;
  for (let x = 0; x < 256; x += 6) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 128); ctx.stroke(); }
  for (let y = 0; y < 128; y += 6) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(256, y); ctx.stroke(); }
  ctx.strokeStyle = "rgba(220,224,228,0.55)"; ctx.lineWidth = 4; ctx.strokeRect(3, 3, 250, 122);
  ctx.fillStyle = "#484c50"; ctx.fillRect(114, 108, 28, 10);
  return prepRepeat(THREE, c, true, aniso);
}

export function makeReededBump(THREE, flutes = 22, repX = 2.5) {
  const c = makeCanvas(256, 32), ctx = c.getContext("2d");
  for (let x = 0; x < 256; x++) {
    const v = clampByte(128 + Math.sin((x / 256) * Math.PI * 2 * flutes) * 115);
    ctx.fillStyle = `rgb(${v},${v},${v})`; ctx.fillRect(x, 0, 1, 32);
  }
  return prepRepeat(THREE, c, false, 1, repX, 1);
}

export function makeOvenTexture(THREE, isMicro) {
  const c = makeCanvas(512, isMicro ? 320 : 512), ctx = c.getContext("2d");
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

export function makeOvenEmissive(THREE) {
  const c = makeCanvas(512, 512), ctx = c.getContext("2d");
  ctx.fillStyle = "#000000"; ctx.fillRect(0, 0, 512, 512);
  const g = ctx.createRadialGradient(256, 252, 16, 256, 288, 220);
  g.addColorStop(0, "rgba(255,174,82,0.72)"); g.addColorStop(0.55, "rgba(210,118,38,0.26)"); g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g; ctx.fillRect(62, 116, 388, 344);
  ctx.strokeStyle = "rgba(18,12,8,0.85)"; ctx.lineWidth = 4;
  [225, 315, 405].forEach((ry) => { ctx.beginPath(); ctx.moveTo(70, ry); ctx.lineTo(442, ry); ctx.stroke(); });
  ctx.fillStyle = "#f5d7ad"; ctx.font = "600 30px monospace"; ctx.textAlign = "center";
  ctx.fillText("12:45", 256, 56);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function makeCooktopTexture(THREE, aniso) {
  const c = makeCanvas(512, 384), ctx = c.getContext("2d");
  ctx.fillStyle = "#0d0e10"; ctx.fillRect(0, 0, 512, 384);
  ctx.strokeStyle = "rgba(255,255,255,0.48)"; ctx.lineWidth = 2.8;
  [[135, 118, 62], [135, 258, 72], [375, 128, 74], [375, 260, 54]].forEach(([x, y, r]) => {
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, r * 0.62, 0, Math.PI * 2);
    ctx.setLineDash([6, 8]); ctx.stroke(); ctx.setLineDash([]);
    ctx.beginPath(); ctx.moveTo(x - 8, y); ctx.lineTo(x + 8, y); ctx.moveTo(x, y - 8); ctx.lineTo(x, y + 8); ctx.stroke();
  });
  for (let i = 0; i < 9; i++) {
    ctx.fillStyle = i === 4 ? "rgba(255,190,110,0.92)" : "rgba(255,255,255,0.40)";
    ctx.fillRect(196 + i * 15, 348, 6, 4);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso;
  return t;
}

export function makeAoGradient(THREE) {
  const c = makeCanvas(16, 128), ctx = c.getContext("2d");
  const g = ctx.createLinearGradient(0, 0, 0, 128);
  g.addColorStop(0, "rgba(18,14,10,0.48)"); g.addColorStop(0.32, "rgba(18,14,10,0.18)"); g.addColorStop(1, "rgba(18,14,10,0)");
  ctx.fillStyle = g; ctx.fillRect(0, 0, 16, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = THREE.ClampToEdgeWrapping; t.wrapT = THREE.ClampToEdgeWrapping;
  return t;
}

export function makeContactShadow(THREE) {
  const c = makeCanvas(512, 512), ctx = c.getContext("2d");
  const blob = (x, y, rx, ry, a) => {
    ctx.save(); ctx.translate(x, y); ctx.scale(rx, ry);
    const g = ctx.createRadialGradient(0, 0, 0.08, 0, 0, 1);
    g.addColorStop(0, `rgba(14,11,8,${a})`); g.addColorStop(0.55, `rgba(14,11,8,${a * 0.42})`); g.addColorStop(1, "rgba(14,11,8,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 1, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  };
  // Aligned to podium rectangle (x: -1.53..1.73, z: -1.03..1.13)
  blob(56, 237, 86, 208, 0.58);
  blob(295, 87, 205, 82, 0.56);
  blob(220, 205, 195, 155, 0.15);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
