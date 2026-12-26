import * as THREE from 'three';

/**
 * High-Resolution Procedural PBR Material & Texture Bank
 * Calibrated directly to the owner's 6 real photographs of Flat A, 10/F, Block A, Kung Lok Building:
 *   - Glossy warm amber-honey teak wood strip floor (Master Bedroom)
 *   - Warm honey-teak chevron-grain timber doors (Bathroom & Master Bedroom)
 *   - Warm terracotta/dusty rose-brown 25x25cm bathroom floor & peach shower mosaic
 *   - Glossy white 25x25cm bathroom tiles with subtle grey-mosaic accent tiles
 *   - Glossy cream 30x30cm kitchen floor tiles & off-white marbled rectangular kitchen wall tiles
 *   - Jet-black galaxy granite kitchen countertop & glossy cream laminate cabinets
 *   - Authentic Siemens washer fascia, HK water heater panel, window AC grille, shower curtain & rice sack
 */

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function finalizeTex(canvas, repeatX = 1, repeatY = 1, isSRGB = true) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 8;
  if (isSRGB) tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** 1. Warm Natural Oak Floor (Living/Dining & Bed1/Bed2) */
function createOakFloorTextures() {
  const W = 1024, H = 1024;
  const diffC = makeCanvas(W, H), bumpC = makeCanvas(W, H), roughC = makeCanvas(W, H);
  const dCtx = diffC.getContext('2d'), bCtx = bumpC.getContext('2d'), rCtx = roughC.getContext('2d');
  const rng = mulberry32(197405);
  const cols = 6, plankW = W / cols, plankH = H / 2;

  dCtx.fillStyle = '#9c744c'; dCtx.fillRect(0, 0, W, H);
  bCtx.fillStyle = '#c8c8c8'; bCtx.fillRect(0, 0, W, H);
  rCtx.fillStyle = '#808080'; rCtx.fillRect(0, 0, W, H);

  for (let c = 0; c < cols; c++) {
    const offset = (c * 293) % plankH;
    for (let row = -1; row <= 2; row++) {
      const x = c * plankW, y = row * plankH + offset;
      const tone = (rng() - 0.5) * 24;
      dCtx.fillStyle = `rgb(${(162 + tone) | 0},${(120 + tone * 0.8) | 0},${(78 + tone * 0.6) | 0})`;
      dCtx.fillRect(x + 1, y + 1, plankW - 2, plankH - 2);
      const rv = (110 + (rng() - 0.5) * 28) | 0;
      rCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
      rCtx.fillRect(x + 1, y + 1, plankW - 2, plankH - 2);

      dCtx.save();
      dCtx.beginPath(); dCtx.rect(x + 1, y + 1, plankW - 2, plankH - 2); dCtx.clip();
      for (let i = 0; i < 55; i++) {
        const fx = x + rng() * plankW;
        const a = 0.04 + rng() * 0.08;
        dCtx.strokeStyle = rng() > 0.35 ? `rgba(68,42,18,${a})` : `rgba(225,195,152,${a * 0.7})`;
        dCtx.lineWidth = 0.8 + rng() * 2.0;
        dCtx.beginPath(); dCtx.moveTo(fx, y);
        dCtx.bezierCurveTo(fx + (rng() - 0.5) * 14, y + plankH * 0.33, fx - (rng() - 0.5) * 14, y + plankH * 0.66, fx, y + plankH);
        dCtx.stroke();
      }
      dCtx.restore();

      dCtx.strokeStyle = 'rgba(54,34,16,0.58)'; dCtx.lineWidth = 2; dCtx.strokeRect(x + 0.5, y + 0.5, plankW - 1, plankH - 1);
      bCtx.strokeStyle = '#303030'; bCtx.lineWidth = 3; bCtx.strokeRect(x, y, plankW, plankH);
    }
  }
  return {
    map: finalizeTex(diffC, 2.2, 2.2, true),
    bumpMap: finalizeTex(bumpC, 2.2, 2.2, false),
    roughnessMap: finalizeTex(roughC, 2.2, 2.2, false),
  };
}

/** 2. REAL PHOTO MATCH: Glossy Warm Amber-Honey Teak Wood Strip Flooring (Master Bedroom Photo 4) */
function createTeakStripFloorTextures() {
  const W = 1024, H = 1024;
  const diffC = makeCanvas(W, H), bumpC = makeCanvas(W, H), roughC = makeCanvas(W, H);
  const dCtx = diffC.getContext('2d'), bCtx = bumpC.getContext('2d'), rCtx = roughC.getContext('2d');
  const rng = mulberry32(441004);
  const cols = 10, plankW = W / cols, plankH = H / 2;

  dCtx.fillStyle = '#9a5a24'; dCtx.fillRect(0, 0, W, H);
  bCtx.fillStyle = '#d4d4d4'; bCtx.fillRect(0, 0, W, H);
  rCtx.fillStyle = '#484848'; rCtx.fillRect(0, 0, W, H); // Warm varnished satin-gloss

  for (let c = 0; c < cols; c++) {
    const offset = (c * 179) % plankH;
    for (let row = -1; row <= 2; row++) {
      const x = c * plankW, y = row * plankH + offset;
      const t = (rng() - 0.5) * 26;
      dCtx.fillStyle = `rgb(${(158 + t) | 0},${(96 + t * 0.72) | 0},${(40 + t * 0.45) | 0})`;
      dCtx.fillRect(x + 1, y + 1, plankW - 2, plankH - 2);

      dCtx.save();
      dCtx.beginPath(); dCtx.rect(x + 1, y + 1, plankW - 2, plankH - 2); dCtx.clip();
      for (let i = 0; i < 42; i++) {
        const fx = x + rng() * plankW;
        dCtx.strokeStyle = rng() > 0.3 ? `rgba(76,36,10,${0.08 + rng() * 0.14})` : `rgba(218,154,78,${0.08 + rng() * 0.10})`;
        dCtx.lineWidth = 0.8 + rng() * 2.2;
        dCtx.beginPath(); dCtx.moveTo(fx, y); dCtx.lineTo(fx + (rng() - 0.5) * 8, y + plankH); dCtx.stroke();
      }
      dCtx.restore();

      dCtx.strokeStyle = 'rgba(66,34,12,0.68)'; dCtx.lineWidth = 2; dCtx.strokeRect(x + 0.5, y + 0.5, plankW - 1, plankH - 1);
      bCtx.strokeStyle = '#383838'; bCtx.lineWidth = 2.5; bCtx.strokeRect(x, y, plankW, plankH);
      rCtx.strokeStyle = '#b0b0b0'; rCtx.lineWidth = 2.5; rCtx.strokeRect(x, y, plankW, plankH);
    }
  }
  return {
    map: finalizeTex(diffC, 1.8, 1.8, true),
    bumpMap: finalizeTex(bumpC, 1.8, 1.8, false),
    roughnessMap: finalizeTex(roughC, 1.8, 1.8, false),
  };
}

/** 3. REAL PHOTO MATCH: Warm Honey-Teak Chevron-Veneer HK Wooden Doors (Photos 2 & 4) */
function createTeakDoorTextures() {
  const W = 512, H = 1024;
  const diffC = makeCanvas(W, H), bumpC = makeCanvas(W, H);
  const dCtx = diffC.getContext('2d'), bCtx = bumpC.getContext('2d');
  const rng = mulberry32(8831);

  dCtx.fillStyle = '#9f612a'; dCtx.fillRect(0, 0, W, H);
  bCtx.fillStyle = '#909090'; bCtx.fillRect(0, 0, W, H);

  // Subtle vertical stiles on left/right edges + diagonal chevron book-matched veneer in center
  const panelGrad = dCtx.createLinearGradient(0, 0, W, H);
  panelGrad.addColorStop(0, '#aa6b30');
  panelGrad.addColorStop(0.5, '#955823');
  panelGrad.addColorStop(1, '#a9672c');
  dCtx.fillStyle = panelGrad; dCtx.fillRect(0, 0, W, H);

  for (let i = 0; i < 240; i++) {
    const y = rng() * H;
    const isUpper = y < H * 0.5;
    dCtx.strokeStyle = rng() > 0.4 ? `rgba(74,38,12,${0.10 + rng() * 0.16})` : `rgba(210,148,78,${0.08 + rng() * 0.12})`;
    dCtx.lineWidth = 1.2 + rng() * 3.0;
    dCtx.beginPath();
    if (isUpper) {
      dCtx.moveTo(0, y); dCtx.lineTo(W, y + 180);
    } else {
      dCtx.moveTo(0, y + 180); dCtx.lineTo(W, y);
    }
    dCtx.stroke();
  }
  // Subtle geometric diamond inlay highlight (seen on Photo 2 & 4 doors!)
  dCtx.strokeStyle = 'rgba(72,38,14,0.34)';
  dCtx.lineWidth = 3;
  dCtx.strokeRect(24, 24, W - 48, H - 48);
  dCtx.beginPath();
  dCtx.moveTo(24, H * 0.5); dCtx.lineTo(W - 24, H * 0.5);
  dCtx.stroke();

  return {
    map: finalizeTex(diffC, 1, 1, true),
    bumpMap: finalizeTex(bumpC, 1, 1, false),
  };
}

/** 4. REAL PHOTO MATCH: Bathroom Terracotta / Rose-Brown 25x25cm Floor Tiles (Photos 2 & 3) */
function createTerracottaTileTextures(baseHex = '#9a6d61', groutHex = '#7c564c', grid = 4) {
  const W = 512, H = 512;
  const diffC = makeCanvas(W, H), bumpC = makeCanvas(W, H), roughC = makeCanvas(W, H);
  const dCtx = diffC.getContext('2d'), bCtx = bumpC.getContext('2d'), rCtx = roughC.getContext('2d');
  const rng = mulberry32(2209);

  dCtx.fillStyle = baseHex; dCtx.fillRect(0, 0, W, H);
  bCtx.fillStyle = '#dcdcdc'; bCtx.fillRect(0, 0, W, H);
  rCtx.fillStyle = '#4e4e4e'; rCtx.fillRect(0, 0, W, H); // Semi-gloss ceramic tile sheen

  const step = W / grid;
  for (let r = 0; r < grid; r++) {
    for (let c = 0; c < grid; c++) {
      const shade = (rng() - 0.5) * 14;
      const col = new THREE.Color(baseHex);
      const R = Math.min(255, Math.max(0, col.r * 255 + shade)) | 0;
      const G = Math.min(255, Math.max(0, col.g * 255 + shade * 0.85)) | 0;
      const B = Math.min(255, Math.max(0, col.b * 255 + shade * 0.85)) | 0;
      dCtx.fillStyle = `rgb(${R},${G},${B})`;
      dCtx.fillRect(c * step + 2, r * step + 2, step - 4, step - 4);
    }
  }
  for (let i = 0; i < 2400; i++) {
    const x = rng() * W, y = rng() * H;
    dCtx.fillStyle = rng() > 0.5 ? 'rgba(255,245,238,0.04)' : 'rgba(50,25,20,0.05)';
    dCtx.fillRect(x, y, 3, 3);
  }
  dCtx.strokeStyle = groutHex; dCtx.lineWidth = 4;
  bCtx.strokeStyle = '#303030'; bCtx.lineWidth = 5;
  rCtx.strokeStyle = '#d8d8d8'; rCtx.lineWidth = 5;
  for (let i = 0; i <= grid; i++) {
    const p = i * step;
    dCtx.beginPath(); dCtx.moveTo(p, 0); dCtx.lineTo(p, H); dCtx.stroke();
    dCtx.beginPath(); dCtx.moveTo(0, p); dCtx.lineTo(W, p); dCtx.stroke();
    bCtx.beginPath(); bCtx.moveTo(p, 0); bCtx.lineTo(p, H); bCtx.stroke();
    bCtx.beginPath(); bCtx.moveTo(0, p); bCtx.lineTo(W, p); bCtx.stroke();
    rCtx.beginPath(); rCtx.moveTo(p, 0); rCtx.lineTo(p, H); rCtx.stroke();
    rCtx.beginPath(); rCtx.moveTo(0, p); rCtx.lineTo(W, p); rCtx.stroke();
  }
  return {
    map: finalizeTex(diffC, 1, 1, true),
    bumpMap: finalizeTex(bumpC, 1, 1, false),
    roughnessMap: finalizeTex(roughC, 1, 1, false),
  };
}

/** 5. REAL PHOTO MATCH: Glossy White 25x25cm Bathroom Wall Tiles with Mosaic Accent Decals */
function createBathWhiteTileTextures() {
  const W = 1024, H = 1024;
  const diffC = makeCanvas(W, H), bumpC = makeCanvas(W, H), roughC = makeCanvas(W, H);
  const dCtx = diffC.getContext('2d'), bCtx = bumpC.getContext('2d'), rCtx = roughC.getContext('2d');
  const rng = mulberry32(3091);

  dCtx.fillStyle = '#ecebe8'; dCtx.fillRect(0, 0, W, H);
  bCtx.fillStyle = '#e8e8e8'; bCtx.fillRect(0, 0, W, H);
  rCtx.fillStyle = '#323232'; rCtx.fillRect(0, 0, W, H); // Glossy ceramic glaze

  // Very subtle grey clouding inside tiles (exact match to Photos 2 & 3!)
  for (let i = 0; i < 65; i++) {
    const cx = rng() * W, cy = rng() * H, rad = 40 + rng() * 110;
    const g = dCtx.createRadialGradient(cx, cy, 4, cx, cy, rad);
    g.addColorStop(0, 'rgba(182,180,176,0.08)');
    g.addColorStop(1, 'rgba(182,180,176,0)');
    dCtx.fillStyle = g;
    dCtx.fillRect(cx - rad, cy - rad, rad * 2, rad * 2);
  }

  const cols = 4, rows = 4;
  const tw = W / cols, th = H / rows;
  // Tiny decorative grey geometric square stamp on one tile (signature detail in Photo 3!)
  const ax = tw * 1.15, ay = th * 2.15;
  dCtx.strokeStyle = 'rgba(128,125,120,0.45)';
  dCtx.lineWidth = 3;
  dCtx.strokeRect(ax, ay, 34, 34);
  dCtx.strokeRect(ax + 12, ay + 12, 34, 34);

  dCtx.strokeStyle = 'rgba(165,162,158,0.82)'; dCtx.lineWidth = 4;
  bCtx.strokeStyle = '#303030'; bCtx.lineWidth = 5;
  rCtx.strokeStyle = '#dcdcdc'; rCtx.lineWidth = 5;
  for (let i = 0; i <= cols; i++) {
    const x = i * tw;
    dCtx.beginPath(); dCtx.moveTo(x, 0); dCtx.lineTo(x, H); dCtx.stroke();
    bCtx.beginPath(); bCtx.moveTo(x, 0); bCtx.lineTo(x, H); bCtx.stroke();
    rCtx.beginPath(); rCtx.moveTo(x, 0); rCtx.lineTo(x, H); rCtx.stroke();
  }
  for (let j = 0; j <= rows; j++) {
    const y = j * th;
    dCtx.beginPath(); dCtx.moveTo(0, y); dCtx.lineTo(W, y); dCtx.stroke();
    bCtx.beginPath(); bCtx.moveTo(0, y); bCtx.lineTo(W, y); bCtx.stroke();
    rCtx.beginPath(); rCtx.moveTo(0, y); rCtx.lineTo(W, y); rCtx.stroke();
  }
  return {
    map: finalizeTex(diffC, 2.0, 2.0, true),
    bumpMap: finalizeTex(bumpC, 2.0, 2.0, false),
    roughnessMap: finalizeTex(roughC, 2.0, 2.0, false),
  };
}

/** 6. REAL PHOTO MATCH: Kitchen Off-White Marbled Rectangular Wall Tiles & Cream Floor Tiles (Photo 1) */
function createKitchenTileTextures(cols = 5, rows = 4, baseHex = '#e9e7e0', groutHex = '#bab7ae') {
  const W = 1024, H = 1024;
  const diffC = makeCanvas(W, H), bumpC = makeCanvas(W, H), roughC = makeCanvas(W, H);
  const dCtx = diffC.getContext('2d'), bCtx = bumpC.getContext('2d'), rCtx = roughC.getContext('2d');
  const rng = mulberry32(1914);

  dCtx.fillStyle = baseHex; dCtx.fillRect(0, 0, W, H);
  bCtx.fillStyle = '#e2e2e2'; bCtx.fillRect(0, 0, W, H);
  rCtx.fillStyle = '#363636'; rCtx.fillRect(0, 0, W, H);

  for (let i = 0; i < 40; i++) {
    let vx = rng() * W, vy = rng() * H;
    dCtx.strokeStyle = `rgba(155,152,144,${0.09 + rng() * 0.14})`;
    dCtx.lineWidth = 1.0 + rng() * 2.5;
    dCtx.beginPath(); dCtx.moveTo(vx, vy);
    for (let s = 0; s < 10; s++) { vx += (rng() - 0.4) * 70; vy += (rng() - 0.3) * 60; dCtx.lineTo(vx, vy); }
    dCtx.stroke();
  }
  const tw = W / cols, th = H / rows;
  dCtx.strokeStyle = groutHex; dCtx.lineWidth = 4;
  bCtx.strokeStyle = '#353535'; bCtx.lineWidth = 5;
  rCtx.strokeStyle = '#dcdcdc'; rCtx.lineWidth = 5;
  for (let c = 0; c <= cols; c++) {
    const x = c * tw;
    dCtx.beginPath(); dCtx.moveTo(x, 0); dCtx.lineTo(x, H); dCtx.stroke();
    bCtx.beginPath(); bCtx.moveTo(x, 0); bCtx.lineTo(x, H); bCtx.stroke();
    rCtx.beginPath(); rCtx.moveTo(x, 0); rCtx.lineTo(x, H); rCtx.stroke();
  }
  for (let r = 0; r <= rows; r++) {
    const y = r * th;
    dCtx.beginPath(); dCtx.moveTo(0, y); dCtx.lineTo(W, y); dCtx.stroke();
    bCtx.beginPath(); bCtx.moveTo(0, y); bCtx.lineTo(W, y); bCtx.stroke();
    rCtx.beginPath(); rCtx.moveTo(0, y); rCtx.lineTo(W, y); rCtx.stroke();
  }
  return {
    map: finalizeTex(diffC, 1.6, 1.6, true),
    bumpMap: finalizeTex(bumpC, 1.6, 1.6, false),
    roughnessMap: finalizeTex(roughC, 1.6, 1.6, false),
  };
}

/** 7. REAL PHOTO MATCH: Polished Jet-Black Galaxy Granite Kitchen Countertop (Photo 1) */
function createBlackGraniteTexture() {
  const W = 512, H = 512;
  const c = makeCanvas(W, H), ctx = c.getContext('2d');
  const rng = mulberry32(5050);
  ctx.fillStyle = '#151719'; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 4200; i++) {
    const x = rng() * W, y = rng() * H;
    const bright = rng() > 0.88;
    ctx.fillStyle = bright ? `rgba(210,205,190,${0.18 + rng() * 0.35})` : `rgba(55,60,66,${0.15 + rng() * 0.25})`;
    ctx.fillRect(x, y, bright ? 1.6 : 2.5, bright ? 1.6 : 2.5);
  }
  return finalizeTex(c, 2, 2, true);
}

/** 8. REAL PHOTO MATCH: Two-Tone Grey/White/Slate-Blue Printed Shower Curtain (Photos 2 & 3) */
function createShowerCurtainTexture() {
  const W = 512, H = 512;
  const c = makeCanvas(W, H), ctx = c.getContext('2d');
  // Top third: cool medium grey
  ctx.fillStyle = '#8b939b'; ctx.fillRect(0, 0, W, H * 0.36);
  // Middle: crisp off-white with minimal hanging pendant-lamp silhouettes (visible in Photo 3!)
  ctx.fillStyle = '#edeef0'; ctx.fillRect(0, H * 0.36, W, H * 0.44);
  ctx.strokeStyle = '#6c737c'; ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    const lx = 52 + i * 100;
    const ly = H * (0.48 + (i % 2) * 0.09);
    ctx.beginPath(); ctx.moveTo(lx, H * 0.36); ctx.lineTo(lx, ly); ctx.stroke();
    ctx.fillStyle = '#79818b';
    ctx.beginPath(); ctx.arc(lx, ly + 10, 14, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#e3d598';
    ctx.beginPath(); ctx.arc(lx, ly + 13, 5, 0, Math.PI * 2); ctx.fill();
  }
  // Bottom strip: muted slate-blue
  ctx.fillStyle = '#536c82'; ctx.fillRect(0, H * 0.80, W, H * 0.20);
  // Vertical subtle fabric pleat shading
  for (let x = 0; x < W; x += 28) {
    const g = ctx.createLinearGradient(x, 0, x + 28, 0);
    g.addColorStop(0, 'rgba(0,0,0,0.08)');
    g.addColorStop(0.5, 'rgba(255,255,255,0.06)');
    g.addColorStop(1, 'rgba(0,0,0,0.08)');
    ctx.fillStyle = g; ctx.fillRect(x, 0, 28, H);
  }
  return finalizeTex(c, 1, 1, true);
}

/** 9. REAL PHOTO MATCH: SIEMENS Front-Loading Washing Machine Front Panel (Photo 1) */
function createSiemensFrontTexture() {
  const W = 512, H = 680;
  const c = makeCanvas(W, H), ctx = c.getContext('2d');
  ctx.fillStyle = '#f2f3f5'; ctx.fillRect(0, 0, W, H);
  // Top control fascia bar
  ctx.fillStyle = '#e7e9ec'; ctx.fillRect(0, 0, W, 138);
  ctx.strokeStyle = '#c4c8ce'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, 138); ctx.lineTo(W, 138); ctx.stroke();
  // Detergent drawer left
  ctx.strokeRect(18, 16, 155, 102);
  ctx.fillStyle = '#4c525a'; ctx.font = 'bold 20px sans-serif';
  ctx.fillText('SIEMENS', 44, 72);
  // Center rotary program dial
  ctx.fillStyle = '#d8dce2';
  ctx.beginPath(); ctx.arc(256, 68, 34, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#8b919a'; ctx.lineWidth = 4; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(256, 38); ctx.lineTo(256, 68); ctx.stroke();
  // Right digital LED display
  ctx.fillStyle = '#1b1f26'; ctx.fillRect(326, 28, 158, 76);
  ctx.fillStyle = '#e0633c'; ctx.font = 'bold 28px monospace'; ctx.fillText('0:45', 368, 74);

  // Large iconic black-rimmed circular drum door
  ctx.fillStyle = '#17191d';
  ctx.beginPath(); ctx.arc(256, 405, 198, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#cfd4da';
  ctx.beginPath(); ctx.arc(256, 405, 166, 0, Math.PI * 2); ctx.fill();
  const drumG = ctx.createRadialGradient(236, 385, 25, 256, 405, 155);
  drumG.addColorStop(0, '#505964');
  drumG.addColorStop(0.7, '#272d35');
  drumG.addColorStop(1, '#12151a');
  ctx.fillStyle = drumG;
  ctx.beginPath(); ctx.arc(256, 405, 152, 0, Math.PI * 2); ctx.fill();
  // Glass specular highlight arc
  ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.arc(256, 405, 128, -2.5, -1.2); ctx.stroke();
  return finalizeTex(c, 1, 1, true);
}

/** 10. REAL PHOTO MATCH: HK Storage Electric/Gas Water Heater Panel (Photos 2 & 3) */
function createWaterHeaterTexture() {
  const W = 384, H = 640;
  const c = makeCanvas(W, H), ctx = c.getContext('2d');
  ctx.fillStyle = '#f0eee8'; ctx.fillRect(0, 0, W, H);
  // Subtle rounded bevel outline
  ctx.strokeStyle = '#d3d0c8'; ctx.lineWidth = 8; ctx.strokeRect(6, 6, W - 12, H - 12);
  // Signature light-blue control panel at bottom-center (exact match to Photo 3!)
  ctx.fillStyle = '#c8dae8';
  ctx.beginPath();
  ctx.roundRect(42, 420, 300, 156, 22);
  ctx.fill();
  ctx.strokeStyle = '#9bb6cc'; ctx.lineWidth = 4; ctx.stroke();
  // Two rotary blue/white control knobs
  for (const kx of [132, 252]) {
    ctx.fillStyle = '#eef4f8';
    ctx.beginPath(); ctx.arc(kx, 492, 34, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#5c84a6'; ctx.lineWidth = 5; ctx.stroke();
    ctx.fillStyle = '#4e7699';
    ctx.fillRect(kx - 4, 466, 8, 28);
  }
  // Small red/green indicator dot
  ctx.fillStyle = '#2d4659'; ctx.fillRect(102, 548, 180, 10);
  return finalizeTex(c, 1, 1, true);
}

/** 11. REAL PHOTO MATCH: Classic Aged Beige HK Window-Type Air Conditioner Front (Photo 4) */
function createWindowACTexture() {
  const W = 512, H = 384;
  const c = makeCanvas(W, H), ctx = c.getContext('2d');
  ctx.fillStyle = '#dcd2b4'; ctx.fillRect(0, 0, W, H); // Classic sun-warmed beige plastic
  // Outer housing border
  ctx.strokeStyle = '#9b9176'; ctx.lineWidth = 10; ctx.strokeRect(8, 8, W - 16, H - 16);
  // Left intake horizontal louvers
  ctx.fillStyle = '#3c372b'; ctx.fillRect(30, 34, 280, 228);
  for (let y = 44; y < 256; y += 14) {
    ctx.fillStyle = '#cfc3a2'; ctx.fillRect(34, y, 272, 6);
  }
  // Right supply air discharge vents (vertical louvers)
  ctx.fillStyle = '#2e2a22'; ctx.fillRect(334, 34, 146, 228);
  for (let x = 342; x < 474; x += 16) {
    ctx.fillStyle = '#b9ad8c'; ctx.fillRect(x, 38, 6, 220);
  }
  // Bottom white control bar with switches/knobs
  ctx.fillStyle = '#ece9df'; ctx.fillRect(26, 282, 460, 74);
  ctx.strokeStyle = '#aba38d'; ctx.lineWidth = 3; ctx.strokeRect(26, 282, 460, 74);
  for (const bx of [120, 220, 320, 410]) {
    ctx.fillStyle = '#8b8575';
    ctx.beginPath(); ctx.arc(bx, 319, 14, 0, Math.PI * 2); ctx.fill();
  }
  return finalizeTex(c, 1, 1, true);
}

/** 12. REAL PHOTO MATCH: Chinese Rice Sack Texture (Photo 1 — 谷悅香農家米) */
function createRiceSackTexture() {
  const W = 256, H = 384;
  const c = makeCanvas(W, H), ctx = c.getContext('2d');
  ctx.fillStyle = '#e7dfd0'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#9f2622'; ctx.fillRect(0, 0, W, 64);
  ctx.fillStyle = '#9f2622'; ctx.fillRect(0, 0, 24, H);
  ctx.fillStyle = '#9f2622'; ctx.fillRect(W - 24, 0, 24, H);
  ctx.fillStyle = '#6e1e18'; ctx.font = 'bold 26px serif';
  ctx.fillText('谷悅香農家米', 44, 148);
  ctx.fillStyle = '#8a6b42'; ctx.fillRect(46, 174, 164, 6);
  ctx.fillStyle = '#5a5044'; ctx.font = '16px sans-serif';
  ctx.fillText('優質絲苗香米 8KG', 54, 214);
  return finalizeTex(c, 1, 1, true);
}

/** Matte Plaster, Exterior Concrete, Walnut, Fabric, Stone, Art, TV */
function createPlasterTextures() {
  const W = 512, H = 512;
  const diffC = makeCanvas(W, H), bumpC = makeCanvas(W, H);
  const dCtx = diffC.getContext('2d'), bCtx = bumpC.getContext('2d');
  const rng = mulberry32(7711);
  dCtx.fillStyle = '#f5f2ec'; dCtx.fillRect(0, 0, W, H);
  bCtx.fillStyle = '#808080'; bCtx.fillRect(0, 0, W, H);
  for (let i = 0; i < 6000; i++) {
    const x = rng() * W, y = rng() * H, v = 236 + (rng() - 0.5) * 14;
    dCtx.fillStyle = `rgb(${v | 0},${(v - 2) | 0},${(v - 6) | 0})`; dCtx.fillRect(x, y, 2, 2);
    const bv = 128 + (rng() - 0.5) * 32;
    bCtx.fillStyle = `rgb(${bv | 0},${bv | 0},${bv | 0})`; bCtx.fillRect(x, y, 2, 2);
  }
  return { map: finalizeTex(diffC, 3, 3, true), bumpMap: finalizeTex(bumpC, 3, 3, false) };
}

function createExteriorConcreteTextures(tint = '#d8dcd9') {
  const W = 512, H = 512;
  const diffC = makeCanvas(W, H), bumpC = makeCanvas(W, H);
  const dCtx = diffC.getContext('2d'), bCtx = bumpC.getContext('2d');
  const rng = mulberry32(1974);
  dCtx.fillStyle = tint; dCtx.fillRect(0, 0, W, H);
  bCtx.fillStyle = '#808080'; bCtx.fillRect(0, 0, W, H);
  for (let i = 0; i < 110; i++) {
    const x = rng() * W, y = rng() * H, r = 18 + rng() * 65;
    const g = dCtx.createRadialGradient(x, y, 2, x, y, r);
    g.addColorStop(0, rng() > 0.45 ? 'rgba(90,98,96,0.08)' : 'rgba(255,255,255,0.08)');
    g.addColorStop(1, 'rgba(128,128,128,0)');
    dCtx.fillStyle = g; dCtx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  for (let i = 0; i < 3200; i++) {
    const x = rng() * W, y = rng() * H, bv = 128 + (rng() - 0.5) * 60;
    bCtx.fillStyle = `rgb(${bv | 0},${bv | 0},${bv | 0})`; bCtx.fillRect(x, y, 2, 2);
  }
  return { map: finalizeTex(diffC, 2, 2, true), bumpMap: finalizeTex(bumpC, 2, 2, false) };
}

function createWalnutTextures() {
  const W = 512, H = 512;
  const diffC = makeCanvas(W, H), bumpC = makeCanvas(W, H);
  const dCtx = diffC.getContext('2d'), bCtx = bumpC.getContext('2d');
  const rng = mulberry32(9021);
  dCtx.fillStyle = '#4c3220'; dCtx.fillRect(0, 0, W, H);
  bCtx.fillStyle = '#909090'; bCtx.fillRect(0, 0, W, H);
  for (let i = 0; i < 160; i++) {
    const y = rng() * H;
    dCtx.strokeStyle = rng() > 0.35 ? `rgba(28,16,8,${0.14 + rng() * 0.24})` : `rgba(116,78,46,${0.12 + rng() * 0.18})`;
    dCtx.lineWidth = 1 + rng() * 3.5;
    dCtx.beginPath(); dCtx.moveTo(0, y);
    dCtx.bezierCurveTo(W * 0.33, y + (rng() - 0.5) * 14, W * 0.66, y + (rng() - 0.5) * 14, W, y);
    dCtx.stroke();
  }
  return { map: finalizeTex(diffC, 1, 1, true), bumpMap: finalizeTex(bumpC, 1, 1, false) };
}

function createFabricTextures(baseHex = '#ddd3c5', repeat = 6) {
  const W = 256, H = 256;
  const diffC = makeCanvas(W, H), bumpC = makeCanvas(W, H);
  const dCtx = diffC.getContext('2d'), bCtx = bumpC.getContext('2d');
  dCtx.fillStyle = baseHex; dCtx.fillRect(0, 0, W, H);
  bCtx.fillStyle = '#808080'; bCtx.fillRect(0, 0, W, H);
  for (let y = 0; y < H; y += 4) {
    dCtx.fillStyle = y % 8 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(60,48,36,0.06)';
    dCtx.fillRect(0, y, W, 2);
    bCtx.fillStyle = y % 8 === 0 ? '#a6a6a6' : '#646464';
    bCtx.fillRect(0, y, W, 2);
  }
  for (let x = 0; x < W; x += 4) {
    dCtx.fillStyle = x % 8 === 0 ? 'rgba(255,255,255,0.05)' : 'rgba(60,48,36,0.05)';
    dCtx.fillRect(x, 0, 2, H);
  }
  return { map: finalizeTex(diffC, repeat, repeat, true), bumpMap: finalizeTex(bumpC, repeat, repeat, false) };
}

function createStoneTileTextures(baseHex = '#72767b', groutHex = '#4d5055', grid = 4) {
  const W = 512, H = 512;
  const diffC = makeCanvas(W, H), bumpC = makeCanvas(W, H);
  const dCtx = diffC.getContext('2d'), bCtx = bumpC.getContext('2d');
  const rng = mulberry32(5521);
  dCtx.fillStyle = baseHex; dCtx.fillRect(0, 0, W, H);
  bCtx.fillStyle = '#b4b4b4'; bCtx.fillRect(0, 0, W, H);
  for (let i = 0; i < 3500; i++) {
    const x = rng() * W, y = rng() * H, a = rng() * 0.08;
    dCtx.fillStyle = rng() > 0.5 ? `rgba(255,255,255,${a})` : `rgba(0,0,0,${a})`;
    dCtx.fillRect(x, y, 2.5, 2.5);
  }
  const step = W / grid;
  dCtx.strokeStyle = groutHex; dCtx.lineWidth = 4;
  bCtx.strokeStyle = '#303030'; bCtx.lineWidth = 5;
  for (let i = 0; i <= grid; i++) {
    const p = i * step;
    dCtx.beginPath(); dCtx.moveTo(p, 0); dCtx.lineTo(p, H); dCtx.stroke();
    dCtx.beginPath(); dCtx.moveTo(0, p); dCtx.lineTo(W, p); dCtx.stroke();
    bCtx.beginPath(); bCtx.moveTo(p, 0); bCtx.lineTo(p, H); bCtx.stroke();
    bCtx.beginPath(); bCtx.moveTo(0, p); bCtx.lineTo(W, p); bCtx.stroke();
  }
  return { map: finalizeTex(diffC, 2, 2, true), bumpMap: finalizeTex(bumpC, 2, 2, false) };
}

export function createArtworkTexture(style = 'kwuntong') {
  const c = makeCanvas(512, 384), ctx = c.getContext('2d');
  if (style === 'kwuntong') {
    const g = ctx.createLinearGradient(0, 0, 0, 384);
    g.addColorStop(0, '#e8dfd1'); g.addColorStop(0.55, '#c7b8a3'); g.addColorStop(1, '#586862');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 512, 384);
    ctx.fillStyle = '#d4955a'; ctx.beginPath(); ctx.arc(365, 118, 48, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3c4c47';
    ctx.beginPath(); ctx.moveTo(0, 290); ctx.quadraticCurveTo(150, 175, 310, 265); ctx.quadraticCurveTo(420, 210, 512, 245); ctx.lineTo(512, 384); ctx.lineTo(0, 384); ctx.fill();
  } else {
    ctx.fillStyle = '#ece6db'; ctx.fillRect(0, 0, 512, 384);
    ctx.fillStyle = '#c89b6e'; ctx.beginPath(); ctx.arc(210, 195, 108, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#2d3538'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(290, 175, 92, 0, Math.PI * 1.45); ctx.stroke();
    ctx.fillStyle = '#536863'; ctx.fillRect(280, 225, 130, 80);
  }
  return finalizeTex(c, 1, 1, true);
}

export function createTVScreenTexture() {
  const c = makeCanvas(512, 288), ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 512, 288);
  g.addColorStop(0, '#102138'); g.addColorStop(0.5, '#1d3c56'); g.addColorStop(0.75, '#b06d4f'); g.addColorStop(1, '#202632');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 512, 288);
  ctx.fillStyle = 'rgba(12,18,28,0.78)';
  const towers = [[20, 120, 28], [56, 92, 24], [88, 135, 34], [134, 70, 26], [170, 110, 32], [220, 55, 30], [260, 105, 28], [300, 82, 36], [350, 115, 28], [392, 95, 32], [438, 125, 48]];
  for (const [x, y, w] of towers) ctx.fillRect(x, y, w, 210 - y);
  ctx.fillStyle = 'rgba(245,200,135,0.25)';
  for (let i = 0; i < 40; i++) ctx.fillRect(30 + ((i * 53) % 440), 216 + (i % 6) * 11, 18 + (i % 4) * 10, 2);
  return finalizeTex(c, 1, 1, true);
}

/** Master Bedroom SW Window Zebra Roller Blind Texture (Opaque Beige-Brown + Sheer Bands) */
function createZebraBlindTexture() {
  const W = 512, H = 512;
  const c = makeCanvas(W, H), ctx = c.getContext('2d');
  ctx.clearRect(0, 0, W, H);
  const opaqueH = 40, sheerH = 30, period = opaqueH + sheerH;
  for (let y = 0; y < H; y += period) {
    // Opaque beige-brown woven fabric band
    const g = ctx.createLinearGradient(0, y, 0, y + opaqueH);
    g.addColorStop(0, '#c2ae95');
    g.addColorStop(0.5, '#b9a48a');
    g.addColorStop(1, '#a99379');
    ctx.fillStyle = g;
    ctx.fillRect(0, y, W, opaqueH);
    // Fine horizontal weave texture inside opaque band
    ctx.fillStyle = 'rgba(85,68,48,0.12)';
    for (let ly = 3; ly < opaqueH; ly += 4) ctx.fillRect(0, y + ly, W, 1);
    ctx.fillStyle = 'rgba(70,54,38,0.22)';
    ctx.fillRect(0, y + opaqueH - 2, W, 2);
    // Sheer translucent voile band
    ctx.fillStyle = 'rgba(232,220,203,0.55)';
    ctx.fillRect(0, y + opaqueH, W, sheerH);
    ctx.fillStyle = 'rgba(255,248,238,0.25)';
    for (let ly = 2; ly < sheerH; ly += 3) ctx.fillRect(0, y + opaqueH + ly, W, 1);
  }
  return finalizeTex(c, 2, 1, true);
}

/** Master Bedroom North Wall Hong Kong SAR Map Poster */
function createHKMapPosterTexture() {
  const W = 512, H = 360;
  const c = makeCanvas(W, H), ctx = c.getContext('2d');
  // White poster border
  ctx.fillStyle = '#f5f4ef';
  ctx.fillRect(0, 0, W, H);
  // Top header with red accent rule & title
  ctx.fillStyle = '#b92a24';
  ctx.fillRect(22, 34, W - 44, 3);
  ctx.fillStyle = '#232c38';
  ctx.font = 'bold 17px "Microsoft JhengHei", "PingFang TC", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('香港特別行政區地圖', W / 2, 26);

  // Sea background
  const mx = 22, my = 42, mw = W - 44, mh = H - 62;
  ctx.fillStyle = '#9fcbe8';
  ctx.fillRect(mx, my, mw, mh);

  // Subtle coordinate grid
  ctx.strokeStyle = 'rgba(55,105,145,0.22)';
  ctx.lineWidth = 1;
  for (let gx = mx + 50; gx < mx + mw; gx += 55) {
    ctx.beginPath(); ctx.moveTo(gx, my); ctx.lineTo(gx, my + mh); ctx.stroke();
  }
  for (let gy = my + 45; gy < my + mh; gy += 45) {
    ctx.beginPath(); ctx.moveTo(mx, gy); ctx.lineTo(mx + mw, gy); ctx.stroke();
  }

  // Stylized HK landmasses (New Territories, Kowloon, HK Island, Lantau, Outlying Islands)
  const drawBlob = (pts, fill, stroke = '#5a7d48') => {
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath();
    ctx.fillStyle = fill; ctx.fill();
    ctx.strokeStyle = stroke; ctx.lineWidth = 1.2; ctx.stroke();
  };
  // Shenzhen / North border subtle tint
  drawBlob([[22, 42], [490, 42], [490, 92], [390, 82], [290, 74], [190, 88], [105, 118], [22, 108]], '#e4dfce', '#b5ad96');
  // New Territories + Kowloon Peninsula
  drawBlob([
    [135, 116], [195, 92], [278, 78], [358, 86], [422, 108], [412, 148],
    [372, 162], [355, 198], [326, 206], [295, 188], [270, 214], [244, 206],
    [224, 178], [176, 186], [134, 174], [118, 144]
  ], '#8eb96e');
  // Highland relief peaks (Tai Mo Shan / Kowloon Ridge / Sai Kung)
  drawBlob([[208, 116], [268, 106], [308, 128], [286, 162], [222, 158]], '#d6c170', 'rgba(130,105,50,0.35)');
  drawBlob([[335, 116], [388, 114], [396, 144], [344, 152]], '#c5ba6b', 'rgba(130,105,50,0.35)');
  // Hong Kong Island
  drawBlob([[238, 224], [285, 216], [328, 228], [334, 252], [296, 266], [250, 256], [234, 240]], '#82b063');
  drawBlob([[256, 232], [304, 228], [312, 246], [262, 248]], '#d3b868', 'rgba(130,105,50,0.3)');
  // Lantau Island
  drawBlob([[98, 224], [156, 204], [202, 202], [208, 222], [172, 248], [122, 266], [88, 252]], '#89b468');
  drawBlob([[126, 224], [176, 216], [172, 238], [122, 246]], '#d5bf70', 'rgba(130,105,50,0.3)');
  // Lamma & small islands
  drawBlob([[236, 268], [252, 264], [256, 286], [240, 284]], '#8cb66a');
  drawBlob([[192, 260], [206, 258], [204, 272], [190, 270]], '#8cb66a');

  // SAR marine boundary polygon
  ctx.strokeStyle = '#3d638c';
  ctx.lineWidth = 1.4;
  ctx.setLineDash([6, 4]);
  ctx.strokeRect(mx + 22, my + 24, mw - 44, mh - 36);
  ctx.setLineDash([]);

  // Small legend box bottom-right
  ctx.fillStyle = 'rgba(248,248,244,0.92)';
  ctx.fillRect(W - 102, H - 78, 72, 50);
  ctx.strokeStyle = '#708496';
  ctx.lineWidth = 1;
  ctx.strokeRect(W - 102, H - 78, 72, 50);
  ctx.fillStyle = '#334455';
  ctx.fillRect(W - 94, H - 68, 56, 3);
  ctx.fillRect(W - 94, H - 56, 44, 3);
  ctx.fillRect(W - 94, H - 44, 50, 3);

  ctx.strokeStyle = '#607d96';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(mx, my, mw, mh);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

/** Master Bedroom East Wall Red & Gold "福" December Wall Calendar */
function createCNYCalendarTexture() {
  const W = 256, H = 384;
  const c = makeCanvas(W, H), ctx = c.getContext('2d');
  // Deep festive crimson background
  ctx.fillStyle = '#c0161c';
  ctx.fillRect(0, 0, W, H);
  // Subtle top gold accent strip
  ctx.fillStyle = '#a41016';
  ctx.fillRect(0, 0, W, 14);
  // Ornate gold "福" character on upper half
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 124px "KaiTi", "DFKai-SB", "SimSun", serif';
  ctx.fillStyle = '#801012';
  ctx.fillText('福', W / 2 + 3, 98);
  ctx.fillStyle = '#e8c456';
  ctx.fillText('福', W / 2, 95);

  // Lower white December calendar pad
  const px = 12, py = 172, pw = W - 24, ph = 152;
  ctx.fillStyle = '#fbfaf6';
  ctx.fillRect(px, py, pw, ph);
  ctx.strokeStyle = '#d4cbc0';
  ctx.lineWidth = 1;
  ctx.strokeRect(px, py, pw, ph);

  // Month header: "12 DECEMBER"
  ctx.fillStyle = '#c0161c';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('12', W / 2, py + 15);
  ctx.fillStyle = '#444';
  ctx.font = 'bold 9px sans-serif';
  ctx.fillText('DECEMBER', W / 2, py + 29);

  // 7x5 Calendar Grid (1-31)
  const gx = px + 6, gy = py + 38, gw = pw - 12, gh = ph - 44;
  const cw = gw / 7, ch = gh / 5;
  ctx.font = 'bold 10px sans-serif';
  let day = 1;
  for (let r = 0; r < 5; r++) {
    for (let col = 0; col < 7; col++) {
      const cx = gx + col * cw, cy = gy + r * ch;
      ctx.strokeStyle = '#e0dbd2';
      ctx.strokeRect(cx, cy, cw, ch);
      if ((r === 0 && col < 2) || day > 31) continue;
      ctx.fillStyle = (col === 0 || col === 6) ? '#c0161c' : '#262b33';
      ctx.fillText(String(day), cx + cw / 2, cy + ch / 2 + 1);
      day++;
    }
  }

  // Dark maroon bottom publisher footer
  ctx.fillStyle = '#8b1e24';
  ctx.fillRect(px, py + ph + 6, pw, 44);
  ctx.fillStyle = '#e8d8c0';
  ctx.font = '10px sans-serif';
  ctx.fillText('香港保險有限公司', W / 2, py + ph + 28);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

/** Master Bedroom White Round Quartz Wall Clock Face (hands at ~10:50) */
function createClockFaceTexture() {
  const W = 256, H = 256, cx = 128, cy = 128, R = 114;
  const c = makeCanvas(W, H), ctx = c.getContext('2d');
  ctx.fillStyle = '#f8f8f6';
  ctx.fillRect(0, 0, W, H);
  // Outer black ring
  ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff'; ctx.fill();
  ctx.lineWidth = 6; ctx.strokeStyle = '#25282c'; ctx.stroke();

  // 60 minute ticks & 12 hour markers
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2 - Math.PI / 2;
    const isHour = i % 5 === 0;
    const r0 = isHour ? R - 16 : R - 10;
    const r1 = R - 5;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
    ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
    ctx.lineWidth = isHour ? 3.2 : 1.3;
    ctx.strokeStyle = '#22262b';
    ctx.stroke();
  }

  // Numbers 1-12
  ctx.fillStyle = '#1b1e23';
  ctx.font = 'bold 24px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let n = 1; n <= 12; n++) {
    const a = (n / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.fillText(String(n), cx + Math.cos(a) * (R - 34), cy + Math.sin(a) * (R - 34));
  }
  ctx.fillStyle = '#666c75';
  ctx.font = '10px sans-serif';
  ctx.fillText('QUARTZ', cx, cy + 44);

  // Hands at ~10:50 (hour hand at 10.83, minute hand at 50)
  const hrAng = ((10 + 50 / 60) / 12) * Math.PI * 2 - Math.PI / 2;
  const minAng = (50 / 60) * Math.PI * 2 - Math.PI / 2;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(hrAng) * 56, cy + Math.sin(hrAng) * 56);
  ctx.lineWidth = 6.5; ctx.strokeStyle = '#1d2024'; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(minAng) * 82, cy + Math.sin(minAng) * 82);
  ctx.lineWidth = 4.2; ctx.strokeStyle = '#1d2024'; ctx.stroke();
  // Thin second hand
  const secAng = (22 / 60) * Math.PI * 2 - Math.PI / 2;
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(secAng) * 86, cy + Math.sin(secAng) * 86);
  ctx.lineWidth = 1.6; ctx.strokeStyle = '#555b62'; ctx.stroke();

  ctx.beginPath(); ctx.arc(cx, cy, 6, 0, Math.PI * 2);
  ctx.fillStyle = '#1d2024'; ctx.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

export function createMaterials() {
  const oak = createOakFloorTextures();
  const teakFloor = createTeakStripFloorTextures();
  const teakDoor = createTeakDoorTextures();
  const bathFloor = createTerracottaTileTextures('#9a6d61', '#785249', 4);
  const showerFloor = createTerracottaTileTextures('#b98c7e', '#946e62', 6);
  const bathWall = createBathWhiteTileTextures();
  const kitWall = createKitchenTileTextures(4, 5, '#eceae2', '#b9b6ac');
  const kitFloor = createKitchenTileTextures(4, 4, '#e6e1d3', '#b8b1a0');
  const plaster = createPlasterTextures();
  const extWhite = createExteriorConcreteTextures('#d8ddd9');
  const extGrey = createExteriorConcreteTextures('#8e9599');
  const walnut = createWalnutTextures();
  const sofaFab = createFabricTextures('#ddd2c2', 7);
  const rugFab = createFabricTextures('#d2c8b8', 12);
  const curtainFab = createFabricTextures('#e9e2d5', 5);
  const chairFab = createFabricTextures('#e2dccf', 8);
  const balconyTile = createStoneTileTextures('#7e8388', '#565a5f', 4);

  return {
    // Floors
    oakFloor: new THREE.MeshStandardMaterial({
      map: oak.map, bumpMap: oak.bumpMap, bumpScale: 0.008,
      roughnessMap: oak.roughnessMap, roughness: 0.54, metalness: 0.04,
    }),
    teakStripFloor: new THREE.MeshStandardMaterial({
      map: teakFloor.map, bumpMap: teakFloor.bumpMap, bumpScale: 0.007,
      roughnessMap: teakFloor.roughnessMap, roughness: 0.34, metalness: 0.05,
    }),
    bathTerracottaFloor: new THREE.MeshStandardMaterial({
      map: bathFloor.map, bumpMap: bathFloor.bumpMap, bumpScale: 0.008,
      roughnessMap: bathFloor.roughnessMap, roughness: 0.32, metalness: 0.06,
    }),
    showerMosaicFloor: new THREE.MeshStandardMaterial({
      map: showerFloor.map, bumpMap: showerFloor.bumpMap, bumpScale: 0.010,
      roughnessMap: showerFloor.roughnessMap, roughness: 0.44, metalness: 0.04,
    }),
    kitchenFloor: new THREE.MeshStandardMaterial({
      map: kitFloor.map, bumpMap: kitFloor.bumpMap, bumpScale: 0.007,
      roughnessMap: kitFloor.roughnessMap, roughness: 0.28, metalness: 0.05,
    }),
    balconyFloor: new THREE.MeshStandardMaterial({
      map: balconyTile.map, bumpMap: balconyTile.bumpMap, bumpScale: 0.012,
      roughness: 0.78, metalness: 0.04,
    }),

    // Walls & Structure
    plasterWall: new THREE.MeshStandardMaterial({
      map: plaster.map, bumpMap: plaster.bumpMap, bumpScale: 0.004,
      color: '#f8f5ef', roughness: 0.88, metalness: 0.0,
    }),
    bathWhiteWall: new THREE.MeshStandardMaterial({
      map: bathWall.map, bumpMap: bathWall.bumpMap, bumpScale: 0.005,
      roughnessMap: bathWall.roughnessMap, roughness: 0.22, metalness: 0.06,
    }),
    kitchenWallTile: new THREE.MeshStandardMaterial({
      map: kitWall.map, bumpMap: kitWall.bumpMap, bumpScale: 0.005,
      roughnessMap: kitWall.roughnessMap, roughness: 0.24, metalness: 0.05,
    }),
    marbleWall: new THREE.MeshStandardMaterial({
      color: '#e6e4de', roughness: 0.24, metalness: 0.05,
    }),
    ceilingWhite: new THREE.MeshStandardMaterial({ color: '#fbfaf7', roughness: 0.92 }),
    skirtingWhite: new THREE.MeshStandardMaterial({ color: '#f2efe8', roughness: 0.45 }),
    extConcrete: new THREE.MeshStandardMaterial({
      map: extWhite.map, bumpMap: extWhite.bumpMap, bumpScale: 0.014, roughness: 0.90,
    }),
    extSpandrelGrey: new THREE.MeshStandardMaterial({
      map: extGrey.map, bumpMap: extGrey.bumpMap, bumpScale: 0.014, roughness: 0.86,
    }),
    slabEdge: new THREE.MeshStandardMaterial({ color: '#464d56', roughness: 0.85 }),
    cutawayCap: new THREE.MeshStandardMaterial({ color: '#2c333d', roughness: 0.75 }),

    // Authentic HK Doors & Wood
    teakChevronDoor: new THREE.MeshStandardMaterial({
      map: teakDoor.map, bumpMap: teakDoor.bumpMap, bumpScale: 0.006,
      roughness: 0.36, metalness: 0.04,
    }),
    teakFrame: new THREE.MeshStandardMaterial({ color: '#7d4a1e', roughness: 0.42 }),
    walnut: new THREE.MeshStandardMaterial({
      map: walnut.map, bumpMap: walnut.bumpMap, bumpScale: 0.006, roughness: 0.44,
    }),
    warmOakCabinet: new THREE.MeshStandardMaterial({ color: '#c7a47c', roughness: 0.50 }),
    doorWhite: new THREE.MeshStandardMaterial({ color: '#f0ece4', roughness: 0.42 }),

    // Kitchen & Bathroom Real Materials
    blackGranite: new THREE.MeshStandardMaterial({
      map: createBlackGraniteTexture(), roughness: 0.14, metalness: 0.16,
    }),
    creamCabinet: new THREE.MeshStandardMaterial({
      color: '#e5dfc8', roughness: 0.24, metalness: 0.04,
    }),
    cabinetGlossWhite: new THREE.MeshStandardMaterial({ color: '#f5f6f7', roughness: 0.22, metalness: 0.04 }),
    cabinetMatteCream: new THREE.MeshStandardMaterial({ color: '#ebe4d8', roughness: 0.55 }),
    quartzCounter: new THREE.MeshStandardMaterial({ color: '#f4f2ee', roughness: 0.18, metalness: 0.05 }),
    porcelainWhite: new THREE.MeshStandardMaterial({ color: '#fbfcfd', roughness: 0.12, metalness: 0.06 }),
    siemensFront: new THREE.MeshStandardMaterial({ map: createSiemensFrontTexture(), roughness: 0.28, metalness: 0.08 }),
    waterHeaterFront: new THREE.MeshStandardMaterial({ map: createWaterHeaterTexture(), roughness: 0.30, metalness: 0.05 }),
    windowACFront: new THREE.MeshStandardMaterial({ map: createWindowACTexture(), roughness: 0.48, metalness: 0.08 }),
    riceSack: new THREE.MeshStandardMaterial({ map: createRiceSackTexture(), roughness: 0.72 }),
    showerCurtain: new THREE.MeshStandardMaterial({
      map: createShowerCurtainTexture(), roughness: 0.72, side: THREE.DoubleSide,
    }),
    exhaustFanPlastic: new THREE.MeshStandardMaterial({ color: '#e6e2d5', roughness: 0.45 }),
    foilSilver: new THREE.MeshStandardMaterial({ color: '#d7dce0', roughness: 0.22, metalness: 0.92 }),

    // Metals & Glass
    aluminumSilver: new THREE.MeshStandardMaterial({ color: '#c5cbd1', roughness: 0.30, metalness: 0.82 }),
    aluminumDark: new THREE.MeshStandardMaterial({ color: '#343940', roughness: 0.36, metalness: 0.78 }),
    chrome: new THREE.MeshStandardMaterial({ color: '#e8edf2', roughness: 0.14, metalness: 0.94 }),
    brass: new THREE.MeshStandardMaterial({ color: '#d4af68', roughness: 0.22, metalness: 0.88 }),
    matteBlackMetal: new THREE.MeshStandardMaterial({ color: '#202328', roughness: 0.42, metalness: 0.72 }),
    clearGlass: new THREE.MeshPhysicalMaterial({
      color: '#eef6fa', transparent: true, opacity: 0.05,
      roughness: 0.04, metalness: 0.05, reflectivity: 0.85, depthWrite: false, side: THREE.DoubleSide,
    }),
    frostedGlass: new THREE.MeshPhysicalMaterial({
      color: '#e4eef0', transparent: true, opacity: 0.65,
      roughness: 0.42, metalness: 0.02, side: THREE.DoubleSide,
    }),
    mirrorGlass: new THREE.MeshStandardMaterial({ color: '#dce5eb', roughness: 0.04, metalness: 0.96 }),

    // Fabrics, Bedding, Clutter & Real Life Accents
    sofaFabric: new THREE.MeshStandardMaterial({
      map: sofaFab.map, bumpMap: sofaFab.bumpMap, bumpScale: 0.012, roughness: 0.92,
    }),
    chairFabric: new THREE.MeshStandardMaterial({
      map: chairFab.map, bumpMap: chairFab.bumpMap, bumpScale: 0.010, roughness: 0.88,
    }),
    bedFrameDark: new THREE.MeshStandardMaterial({ color: '#262930', roughness: 0.86 }),
    oliveThrow: new THREE.MeshStandardMaterial({ color: '#7b994c', roughness: 0.90 }),
    navySuitcase: new THREE.MeshStandardMaterial({ color: '#212d54', roughness: 0.32, metalness: 0.18 }),
    teddyBrown: new THREE.MeshStandardMaterial({ color: '#8f5d38', roughness: 0.95 }),
    flagRed: new THREE.MeshStandardMaterial({ color: '#cf2522', roughness: 0.78, side: THREE.DoubleSide }),
    toteCream: new THREE.MeshStandardMaterial({ color: '#e6deb8', roughness: 0.88, side: THREE.DoubleSide }),
    toteMaroon: new THREE.MeshStandardMaterial({ color: '#6b1d2f', roughness: 0.85, side: THREE.DoubleSide }),
    toteOrange: new THREE.MeshStandardMaterial({ color: '#df7b24', roughness: 0.65, side: THREE.DoubleSide }),
    towelPink: new THREE.MeshStandardMaterial({ color: '#d44d6c', roughness: 0.92 }),
    towelBeige: new THREE.MeshStandardMaterial({ color: '#d7be9e', roughness: 0.92 }),
    towelRust: new THREE.MeshStandardMaterial({ color: '#9c4328', roughness: 0.95 }),
    basketMagenta: new THREE.MeshStandardMaterial({ color: '#b52866', roughness: 0.45 }),
    pillowBrown: new THREE.MeshStandardMaterial({ color: '#4f3a2d', roughness: 0.90 }),
    pillowCream: new THREE.MeshStandardMaterial({ color: '#f4efe6', roughness: 0.88 }),
    pillowSage: new THREE.MeshStandardMaterial({ color: '#7f8f82', roughness: 0.90 }),
    pillowCharcoal: new THREE.MeshStandardMaterial({ color: '#464a50', roughness: 0.90 }),
    rug: new THREE.MeshStandardMaterial({ map: rugFab.map, bumpMap: rugFab.bumpMap, bumpScale: 0.015, roughness: 0.96 }),
    curtainLinen: new THREE.MeshStandardMaterial({
      map: curtainFab.map, bumpMap: curtainFab.bumpMap, bumpScale: 0.008, color: '#dcd2c2', roughness: 0.90, side: THREE.DoubleSide,
    }),
    curtainSheer: new THREE.MeshStandardMaterial({
      color: '#fbfaf6', transparent: true, opacity: 0.44, roughness: 0.85, side: THREE.DoubleSide, depthWrite: false,
    }),
    leatherTan: new THREE.MeshStandardMaterial({ color: '#8f603e', roughness: 0.48, metalness: 0.05 }),
    beddingWhite: new THREE.MeshStandardMaterial({ color: '#f6f4ef', roughness: 0.88 }),
    beddingLinen: new THREE.MeshStandardMaterial({ color: '#c9beb0', roughness: 0.92 }),

    // Plants & Emissives
    foliageDeep: new THREE.MeshStandardMaterial({ color: '#2e5735', roughness: 0.56, side: THREE.DoubleSide }),
    foliageLight: new THREE.MeshStandardMaterial({ color: '#477648', roughness: 0.52, side: THREE.DoubleSide }),
    terracotta: new THREE.MeshStandardMaterial({ color: '#b76c4e', roughness: 0.78 }),
    soil: new THREE.MeshStandardMaterial({ color: '#3a2b20', roughness: 0.95 }),
    lampGlobe: new THREE.MeshStandardMaterial({
      color: '#fff6e2', emissive: '#ffcf86', emissiveIntensity: 1.4, roughness: 0.25, transparent: true, opacity: 0.92,
    }),
    downlightEmissive: new THREE.MeshStandardMaterial({
      color: '#fff9ed', emissive: '#ffe0aa', emissiveIntensity: 1.8, roughness: 0.2,
    }),
    fluorescentTube: new THREE.MeshStandardMaterial({
      color: '#ffffff', emissive: '#f4f9ff', emissiveIntensity: 2.2, roughness: 0.15,
    }),
    coveLedEmissive: new THREE.MeshStandardMaterial({
      color: '#ffefcf', emissive: '#ffcf82', emissiveIntensity: 1.3, roughness: 0.3,
    }),
    acPlastic: new THREE.MeshStandardMaterial({ color: '#f2f3f5', roughness: 0.32, metalness: 0.04 }),
    acExteriorMetal: new THREE.MeshStandardMaterial({ color: '#cfd4d8', roughness: 0.58, metalness: 0.38 }),
    humanMannequin: new THREE.MeshStandardMaterial({ color: '#d4a66a', roughness: 0.45, metalness: 0.15 }),

    // Master Bedroom Detailed Materials (Zebra Blind, Birch, Printer, Map, Calendar, Clock)
    zebraBlind: new THREE.MeshStandardMaterial({
      map: createZebraBlindTexture(), transparent: true, side: THREE.DoubleSide, roughness: 0.90,
    }),
    hkMapPoster: new THREE.MeshStandardMaterial({
      map: createHKMapPosterTexture(), roughness: 0.52, metalness: 0.02,
    }),
    cnyCalendar: new THREE.MeshStandardMaterial({
      map: createCNYCalendarTexture(), roughness: 0.58, metalness: 0.04,
    }),
    clockFace: new THREE.MeshStandardMaterial({
      map: createClockFaceTexture(), roughness: 0.32, metalness: 0.04,
    }),
    birchLight: new THREE.MeshStandardMaterial({ color: '#e2c9a0', roughness: 0.60 }),
    printerBlack: new THREE.MeshStandardMaterial({ color: '#1e1f22', roughness: 0.45 }),
  };
}
