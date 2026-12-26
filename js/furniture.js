import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { ARCH, ROOMS } from './config.js';
import { createArtworkTexture, createTVScreenTexture } from './textures.js';

/**
 * Hyper-Realistic Interior Fixtures & Furnishing
 * Kitchen (Photo 1), Bathroom (Photos 2 & 3), and Master Bedroom (Photo 4) are rebuilt 1:1
 * from the owner's real photographs — down to the Siemens washer, black granite L-counter,
 * flexible silver range-hood duct, gas meter, rice sacks, tote bags, walk-in shower curb,
 * wall water heater, grey/white/blue shower curtain, shampoo bottles, dark fabric bed,
 * navy suitcase with graduation teddy bear, ergonomic chair, white desk & panel heater!
 * Also exports furnitureColliders[] for realistic 1:1 human walkthrough collision physics!
 */

export function buildFurniture(mats) {
  const root = new THREE.Group();
  root.name = 'FurnitureRoot';

  const builtInsGroup = new THREE.Group();
  builtInsGroup.name = 'BuiltInsGroup';
  root.add(builtInsGroup);

  const looseFurnitureGroup = new THREE.Group();
  looseFurnitureGroup.name = 'LooseFurnitureGroup';
  root.add(looseFurnitureGroup);

  const curtainsBySide = { NW: [], NE: [], SW: [], SE: [] };
  const furnitureColliders = []; // { x0, x1, z0, z1, isLoose? }

  function addCol(x0, x1, z0, z1, isLoose = true) {
    furnitureColliders.push({ x0, x1, z0, z1, isLoose });
  }

  function addBox(parent, w, h, d, x, y, z, mat, cast = true, recv = true) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.castShadow = cast; m.receiveShadow = recv;
    parent.add(m);
    return m;
  }

  function addRBox(parent, w, h, d, r, x, y, z, mat, cast = true, recv = true) {
    const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 4, r), mat);
    m.position.set(x, y, z);
    m.castShadow = cast; m.receiveShadow = recv;
    parent.add(m);
    return m;
  }

  function addCyl(parent, rt, rb, h, x, y, z, mat, segs = 20, cast = true, recv = true) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, segs), mat);
    m.position.set(x, y, z);
    m.castShadow = cast; m.receiveShadow = recv;
    parent.add(m);
    return m;
  }

  function addPlant(parent, x, y, z, scale = 1.0, potMat = mats.porcelainWhite) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    addCyl(g, 0.17 * scale, 0.13 * scale, 0.30 * scale, 0, 0.15 * scale, 0, potMat, 20);
    addCyl(g, 0.155 * scale, 0.155 * scale, 0.02 * scale, 0, 0.29 * scale, 0, mats.soil, 16, false, true);
    for (let s = 0; s < 5; s++) {
      const ang = (s / 5) * Math.PI * 2 + 0.4;
      const stemH = (0.50 + (s % 3) * 0.16) * scale;
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.008 * scale, 0.013 * scale, stemH, 8), mats.walnut);
      stem.position.set(Math.cos(ang) * 0.05 * scale, 0.28 * scale + stemH / 2, Math.sin(ang) * 0.05 * scale);
      stem.rotation.z = Math.cos(ang) * 0.18;
      stem.rotation.x = Math.sin(ang) * 0.18;
      g.add(stem);
      for (let l = 0; l < 4; l++) {
        const lAng = ang + (l - 1.5) * 0.85;
        const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.105 * scale, 10, 8), l % 2 === 0 ? mats.foliageDeep : mats.foliageLight);
        leaf.scale.set(1.35, 0.12, 0.82);
        leaf.position.set(Math.cos(lAng) * (0.13 + l * 0.03) * scale, 0.40 * scale + (l / 3.5) * stemH * 0.85, Math.sin(lAng) * (0.13 + l * 0.03) * scale);
        leaf.rotation.y = -lAng; leaf.rotation.z = -0.25 - l * 0.08;
        leaf.castShadow = true;
        g.add(leaf);
      }
    }
    parent.add(g);
  }

  function addSplitAC(parent, x, y, z, rotY = 0) {
    const g = new THREE.Group();
    g.position.set(x, y, z); g.rotation.y = rotY;
    addRBox(g, 0.84, 0.27, 0.20, 0.025, 0, 0, 0.10, mats.acPlastic);
    addBox(g, 0.78, 0.035, 0.03, 0, -0.09, 0.195, mats.aluminumDark, false, false);
    parent.add(g);
  }

  function addCurtains(parent, x, yTop, z, width, height, rotY = 0, side = null) {
    const g = new THREE.Group();
    g.position.set(x, yTop, z); g.rotation.y = rotY;
    addCyl(g, 0.012, 0.012, width + 0.24, 0, -0.02, 0, mats.aluminumDark, 10, false, false).rotation.z = Math.PI / 2;
    const sheer = new THREE.Mesh(new THREE.PlaneGeometry(width, height), mats.curtainSheer);
    sheer.position.set(0, -height / 2 - 0.03, 0.01);
    g.add(sheer);
    const panelW = Math.min(0.42, width * 0.22);
    for (const s of [-1, 1]) {
      const startX = s * (width / 2 - panelW / 2 + 0.06);
      for (let f = 0; f < 5; f++) {
        const fold = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.044, height, 10), mats.curtainLinen);
        fold.scale.set(0.85, 1, 0.55);
        fold.position.set(startX + (f - 2) * (panelW / 5), -height / 2 - 0.03, 0.035 + (f % 2) * 0.015);
        fold.castShadow = true; fold.receiveShadow = true;
        g.add(fold);
      }
    }
    parent.add(g);
    if (side && curtainsBySide[side]) curtainsBySide[side].push(g);
  }

  function addFramedArt(parent, x, y, z, w, h, rotY, style = 'kwuntong') {
    const g = new THREE.Group();
    g.position.set(x, y, z); g.rotation.y = rotY;
    addBox(g, w + 0.045, h + 0.045, 0.028, 0, 0, 0.014, mats.walnut);
    addBox(g, w + 0.01, h + 0.01, 0.015, 0, 0, 0.024, mats.ceilingWhite, false, true);
    const artMesh = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.06, h - 0.06), new THREE.MeshStandardMaterial({ map: createArtworkTexture(style), roughness: 0.55 }));
    artMesh.position.z = 0.033;
    g.add(artMesh);
    parent.add(g);
  }

  function addWallSwitch(parent, x, y, z, rotY = 0) {
    const g = new THREE.Group();
    g.position.set(x, y, z); g.rotation.y = rotY;
    addBox(g, 0.086, 0.086, 0.012, 0, 0, 0.006, mats.porcelainWhite, false, true);
    addBox(g, 0.022, 0.034, 0.014, -0.016, 0, 0.010, mats.skirtingWhite, false, false);
    addBox(g, 0.022, 0.034, 0.014, 0.016, 0, 0.010, mats.skirtingWhite, false, false);
    parent.add(g);
  }

  // =========================================================================
  // A. REAL PHOTO 1:1 BATHROOM / 洗手間 (EXACT MATCH TO PHOTOS 2 & 3!)
  // =========================================================================
  const bath = ROOMS.bath; // x: 2.87 -> 4.25 (1.38m wide), z: -0.734 -> 1.64 (2.37m deep)
  {
    const bg = new THREE.Group();
    const bgLoose = new THREE.Group();

    // 1. RIGHT-BACK WALK-IN SHOWER ENCLOSURE (企缸 — x: 3.52 -> 4.24, z: -0.73 -> 0.14)
    const shX0 = 3.52, shX1 = bath.x1, shZ0 = bath.z0, shZ1 = 0.16;
    const shW = shX1 - shX0, shD = shZ1 - shZ0;
    const shCX = (shX0 + shX1) / 2, shCZ = (shZ0 + shZ1) / 2;
    // Small pale-peach anti-slip square mosaic shower floor (+3cm base)
    const shFloorGeo = new THREE.PlaneGeometry(shW - 0.06, shD - 0.06);
    const shUv = shFloorGeo.attributes.uv;
    for (let i = 0; i < shUv.count; i++) shUv.setXY(i, shUv.getX(i) * 1.15, shUv.getY(i) * 1.3);
    const shFloor = new THREE.Mesh(shFloorGeo, mats.showerMosaicFloor);
    shFloor.rotation.x = -Math.PI / 2;
    shFloor.position.set(shCX + 0.02, 0.032, shCZ - 0.02);
    shFloor.receiveShadow = true;
    bg.add(shFloor);
    // Stainless square floor drain at rear-center of shower
    addBox(bg, 0.09, 0.008, 0.09, shCX, 0.034, shZ0 + 0.14, mats.aluminumSilver, false, true);
    // Raised White Marble Waterproof Curb (企缸雲石門檻 ~10cm tall!)
    addRBox(bg, 0.09, 0.11, shD, 0.015, shX0 + 0.045, 0.055, shCZ, mats.marbleWall);
    addRBox(bg, shW, 0.11, 0.09, 0.015, shCX, 0.055, shZ1 - 0.045, mats.marbleWall);
    addCol(shX0, shX1, shZ0, shZ1, false);

    // 2. WALL-MOUNTED STORAGE WATER HEATER (熱水爐 — top-right rear wall, Photos 2 & 3!)
    const whMats = [
      mats.cabinetGlossWhite, mats.cabinetGlossWhite, mats.cabinetGlossWhite, mats.cabinetGlossWhite,
      mats.waterHeaterFront, mats.cabinetGlossWhite,
    ];
    const wh = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.72, 0.24), whMats);
    wh.position.set(shCX + 0.06, 2.02, shZ0 + 0.13);
    wh.castShadow = true;
    bg.add(wh);
    // Exposed copper/steel inlet & outlet water pipes below water heater (exact Photo 3 detail!)
    for (const px of [-0.08, 0.02, 0.10]) {
      addCyl(bg, 0.011, 0.011, 0.42, shCX + 0.06 + px, 1.48, shZ0 + 0.08, mats.aluminumSilver, 10);
    }

    // 3. SHOWER MIXER VALVE, CURVED HOSE & WHITE SHAMPOO SHELF PACKED WITH BOTTLES!
    addBox(bg, 0.16, 0.045, 0.10, shCX - 0.02, 0.88, shZ0 + 0.05, mats.chrome);
    // Curved flexible metallic shower hose draping cleanly down to left corner
    const hoseCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(shCX - 0.02, 0.86, shZ0 + 0.08),
      new THREE.Vector3(shCX - 0.12, 0.62, shZ0 + 0.14),
      new THREE.Vector3(shX0 - 0.05, 0.44, shZ0 + 0.16),
    ]);
    bg.add(new THREE.Mesh(new THREE.TubeGeometry(hoseCurve, 18, 0.008, 8, false), mats.aluminumSilver));

    // White plastic shower caddy shelf + 7 colorful shampoo/bodywash bottles (Photos 2 & 3!)
    addBox(bg, 0.48, 0.025, 0.12, shCX - 0.04, 1.24, shZ0 + 0.065, mats.porcelainWhite);
    addBox(bg, 0.48, 0.045, 0.012, shCX - 0.04, 1.26, shZ0 + 0.125, mats.porcelainWhite, false, false);
    const bottles = [
      [-0.20, 0.18, 0.026, '#c8b8d8'], [-0.14, 0.21, 0.022, '#f2f2f0'], [-0.08, 0.16, 0.020, '#d8c88c'],
      [-0.02, 0.20, 0.025, '#3b9b58'], [0.05, 0.22, 0.024, '#2d76b8'], [0.12, 0.18, 0.021, '#f4f2ec'],
      [0.18, 0.14, 0.020, '#5a3a26'],
    ];
    for (const [bx, bh, br, bcol] of bottles) {
      addCyl(bgLoose, br, br, bh, shCX - 0.04 + bx, 1.255 + bh / 2, shZ0 + 0.068, new THREE.MeshStandardMaterial({ color: bcol, roughness: 0.3 }), 12);
    }

    // 4. CURVED L-SHAPED STAINLESS SHOWER CURTAIN RAIL & TWO-TONE GREY/WHITE/BLUE SHOWER CURTAIN!
    const rodCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(shX0 + 0.02, 2.18, shZ0 + 0.02),
      new THREE.Vector3(shX0 + 0.02, 2.18, shZ1 - 0.16),
      new THREE.Vector3(shX0 + 0.18, 2.18, shZ1 - 0.02),
      new THREE.Vector3(shX1 - 0.02, 2.18, shZ1 - 0.02),
    ]);
    bg.add(new THREE.Mesh(new THREE.TubeGeometry(rodCurve, 24, 0.013, 10, false), mats.chrome));

    // Draped pleated grey/white/slate-blue shower curtain gathered toward the right wall (Photos 2 & 3!)
    const curG = new THREE.Group();
    const curH = 1.98;
    for (let p = 0; p < 7; p++) {
      const px = shX1 - 0.07 - p * 0.052;
      const pz = shZ1 - 0.03 + (p % 2 === 0 ? 0.022 : -0.022);
      const fold = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.042, curH, 10, 1, true), mats.showerCurtain);
      fold.position.set(px, 2.15 - curH / 2, pz);
      fold.castShadow = true;
      curG.add(fold);
    }
    // White hand towel draped over hanger along left side of curved rod (clear of water heater dial panel!)
    addRBox(curG, 0.18, 0.38, 0.032, 0.012, shX0 + 0.02, 1.84, shZ1 - 0.22, mats.beddingWhite);
    bgLoose.add(curG);

    // Folded rust-orange bath mat on terracotta floor outside marble curb (Photos 2 & 3!)
    addRBox(bgLoose, 0.34, 0.022, 0.24, 0.01, shCX - 0.04, 0.013, shZ1 + 0.14, mats.towelRust);

    // 5. LEFT-BACK WHITE TWO-PIECE CERAMIC TOILET (座廁 — x: 2.88 -> 3.44, z: -0.72 -> -0.02)
    const wcX = 3.16, wcZ = bath.z0 + 0.38;
    addRBox(bg, 0.37, 0.38, 0.18, 0.03, wcX, 0.58, bath.z0 + 0.10, mats.porcelainWhite);
    // Two pastel pump bottles + pink soap bar on top of toilet cistern (Photo 3!)
    addCyl(bgLoose, 0.028, 0.028, 0.13, wcX - 0.08, 0.84, bath.z0 + 0.10, new THREE.MeshStandardMaterial({ color: '#b9a6d4', roughness: 0.35 }), 12);
    addCyl(bgLoose, 0.028, 0.028, 0.13, wcX + 0.01, 0.84, bath.z0 + 0.10, new THREE.MeshStandardMaterial({ color: '#8ebde2', roughness: 0.35 }), 12);
    addRBox(bgLoose, 0.08, 0.035, 0.06, 0.01, wcX + 0.11, 0.79, bath.z0 + 0.10, mats.towelPink);
    // Toilet bowl & raised seat lid (matching Photos 2 & 3!)
    addCyl(bg, 0.15, 0.12, 0.38, wcX, 0.19, wcZ, mats.porcelainWhite, 22);
    addRBox(bg, 0.35, 0.09, 0.45, 0.04, wcX, 0.38, wcZ + 0.04, mats.porcelainWhite);
    // Slight oval bowl shadow recess
    const bowlIn = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.08, 0.02, 20), mats.marbleWall);
    bowlIn.scale.set(1, 1, 1.25); bowlIn.position.set(wcX, 0.422, wcZ + 0.05); bg.add(bowlIn);
    // Open upright toilet lid resting against cistern
    const lid = addRBox(bg, 0.33, 0.40, 0.026, 0.012, wcX, 0.61, wcZ - 0.15, mats.porcelainWhite);
    lid.rotation.x = -0.14;
    addCol(bath.x0, 3.46, bath.z0, wcZ + 0.30, false);

    // Vertical Chrome Safety Grab Bar between Toilet & Shower + Chrome Towel Rail above Toilet (Photo 3!)
    addCyl(bg, 0.014, 0.014, 0.42, 3.45, 1.06, bath.z0 + 0.055, mats.chrome, 12);
    addCyl(bg, 0.012, 0.012, 0.48, wcX - 0.02, 1.66, bath.z0 + 0.08, mats.chrome, 12).rotation.z = Math.PI / 2;
    // Left-wall grab bar + TP roll + colorful pink/white towels (Photos 2 & 3!)
    addCyl(bg, 0.013, 0.013, 0.28, bath.x0 + 0.05, 0.88, 0.22, mats.chrome, 12).rotation.x = Math.PI / 2;
    addCyl(bgLoose, 0.052, 0.052, 0.10, bath.x0 + 0.06, 0.84, 0.18, mats.beddingWhite, 16).rotation.x = Math.PI / 2;
    addRBox(bgLoose, 0.035, 0.32, 0.14, 0.01, bath.x0 + 0.05, 0.72, 0.32, mats.towelPink);
    addRBox(bgLoose, 0.035, 0.28, 0.12, 0.01, bath.x0 + 0.055, 0.74, 0.24, mats.beddingWhite);

    // 6. RIGHT-FRONT WALL-MOUNTED CURVED WHITE PORCELAIN SINK, MIRROR & HOTEL RACK (Photo 2!)
    const snkX = bath.x1 - 0.24, snkZ = 0.98;
    // Curved semi-elliptical wall-mounted white porcelain basin (no bulky oak cabinet — real HK pedestal-less sink!)
    const basinOuter = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.17, 28), mats.porcelainWhite);
    basinOuter.scale.set(0.95, 1, 1.28);
    basinOuter.position.set(snkX, 0.78, snkZ);
    basinOuter.castShadow = true;
    bg.add(basinOuter);
    // Flat back apron flush against right wall
    addBox(bg, 0.22, 0.16, 0.56, bath.x1 - 0.11, 0.79, snkZ, mats.porcelainWhite);
    // Chrome drain stopper & modern stainless single-lever faucet
    addCyl(bg, 0.028, 0.028, 0.01, snkX - 0.02, 0.868, snkZ, mats.chrome, 16, false, false);
    addCyl(bg, 0.019, 0.022, 0.15, bath.x1 - 0.08, 0.94, snkZ, mats.chrome, 14);
    addBox(bg, 0.13, 0.018, 0.026, bath.x1 - 0.14, 0.99, snkZ, mats.chrome, false, false);
    // Exposed siphon waste pipe + green plastic basin under sink (exact Photo 2 detail!)
    addCyl(bg, 0.018, 0.018, 0.28, snkX + 0.02, 0.58, snkZ, mats.aluminumSilver, 12);
    addCyl(bgLoose, 0.14, 0.10, 0.12, bath.x1 - 0.18, 0.06, snkZ + 0.12, new THREE.MeshStandardMaterial({ color: '#2b8234', roughness: 0.4 }), 20);
    // Foaming soap pumps on sink rim
    addCyl(bgLoose, 0.032, 0.036, 0.14, bath.x1 - 0.09, 0.94, snkZ + 0.18, mats.porcelainWhite, 14);
    addCyl(bgLoose, 0.034, 0.034, 0.13, bath.x1 - 0.11, 0.935, snkZ + 0.26, mats.towelPink, 14);
    addCol(bath.x1 - 0.50, bath.x1, snkZ - 0.34, snkZ + 0.34, false);

    // Beveled Rectangular Wall Mirror + Chrome Hotel Towel Rack above sink (Photo 2!)
    addBox(bg, 0.014, 0.68, 0.52, bath.x1 - 0.012, 1.48, snkZ, mats.mirrorGlass, false, false);
    addBox(bg, 0.24, 0.035, 0.58, bath.x1 - 0.13, 1.98, snkZ, mats.chrome);

    // Right-wall hanging beige/blue towels + magenta & white hanging plastic baskets + side toiletries shelf!
    addBox(bgLoose, 0.02, 0.04, 0.42, bath.x1 - 0.015, 1.62, 0.52, mats.chrome, false, false);
    addRBox(bgLoose, 0.04, 0.26, 0.18, 0.01, bath.x1 - 0.04, 1.44, 0.56, mats.towelBeige);
    addRBox(bgLoose, 0.10, 0.13, 0.16, 0.02, bath.x1 - 0.07, 1.15, 0.54, mats.basketMagenta);
    addRBox(bgLoose, 0.09, 0.11, 0.18, 0.02, bath.x1 - 0.065, 1.15, 0.36, mats.porcelainWhite);
    // Narrow toiletries shelf between sink & shower curtain
    addBox(bgLoose, 0.18, 0.72, 0.30, bath.x1 - 0.10, 0.36, 0.48, mats.porcelainWhite);
    addCyl(bgLoose, 0.032, 0.030, 0.09, bath.x1 - 0.11, 0.78, 0.42, new THREE.MeshStandardMaterial({ color: '#e6ca3b', roughness: 0.3 }), 14); // Yellow mug!
    addCyl(bgLoose, 0.022, 0.022, 0.15, bath.x1 - 0.09, 0.81, 0.52, mats.flagRed, 12); // Colgate tube!

    builtInsGroup.add(bg);
    looseFurnitureGroup.add(bgLoose);
  }

  // =========================================================================
  // B. REAL PHOTO 1:1 KITCHEN / 廚房 (EXACT MATCH TO PHOTO 1!)
  // =========================================================================
  const kit = ROOMS.kitchen; // x: 4.37 -> 5.81 (1.44m wide), z: -0.734 -> 1.64 (2.37m deep)
  {
    const kg = new THREE.Group();
    const kgLoose = new THREE.Group();

    const cDepth = 0.58;
    const cX = kit.x0 + cDepth / 2 + 0.004;
    const leftLen = 1.88; // Leaves 0.48m at rear for lowered L-shaped cooking counter!
    const leftZ = 1.62 - leftLen / 2;

    // 1. LEFT COUNTER: POLISHED JET-BLACK GALAXY GRANITE + SIEMENS WASHER + CREAM CABINETS!
    // Foreground under counter (z: 0.88 -> 1.50): Built-in White SIEMENS Front-Loading Washing Machine!
    const wmW = 0.56, wmH = 0.82, wmD = 0.60;
    const wmMats = [
      mats.siemensFront, mats.cabinetGlossWhite, mats.cabinetGlossWhite,
      mats.cabinetGlossWhite, mats.cabinetGlossWhite, mats.cabinetGlossWhite,
    ];
    const wm = new THREE.Mesh(new THREE.BoxGeometry(wmW, wmH, wmD), wmMats);
    wm.position.set(cX, wmH / 2 + 0.005, 1.18);
    wm.castShadow = true;
    kg.add(wm);

    // Cream glossy lower cabinets beside washer toward rear (z: -0.26 -> 0.86)
    addBox(kg, cDepth, 0.82, 1.12, cX, 0.415, 0.30, mats.creamCabinet);
    // Cabinet seam & curved silver D-handles
    addBox(kg, 0.012, 0.80, 0.008, cX + cDepth / 2 + 0.004, 0.415, 0.30, mats.aluminumDark, false, false);
    addBox(kg, 0.024, 0.016, 0.11, cX + cDepth / 2 + 0.014, 0.72, 0.42, mats.chrome, false, false);
    addBox(kg, 0.024, 0.016, 0.11, cX + cDepth / 2 + 0.014, 0.72, 0.18, mats.chrome, false, false);

    // Polished Jet-Black Galaxy Granite Countertop along left wall (z: -0.26 -> 1.60)
    addBox(kg, cDepth + 0.02, 0.042, leftLen, cX + 0.005, 0.848, leftZ, mats.blackGranite);
    // Low black granite backsplash upstand
    addBox(kg, 0.025, 0.09, leftLen, kit.x0 + 0.014, 0.91, leftZ, mats.blackGranite, false, true);
    addCol(kit.x0, kit.x0 + cDepth + 0.04, -0.28, 1.62, false);

    // Undermount Kitchen Sink + Arched Chrome Gooseneck Tap (mid-left counter, Photo 1!)
    const sinkZ = 0.58;
    addBox(kg, 0.42, 0.016, 0.56, cX + 0.02, 0.872, sinkZ, mats.aluminumDark, false, true);
    addCyl(kg, 0.014, 0.018, 0.25, kit.x0 + 0.09, 0.99, sinkZ, mats.chrome, 12);
    addBox(kg, 0.16, 0.016, 0.016, kit.x0 + 0.17, 1.11, sinkZ, mats.chrome, false, false);

    // Countertop Everyday Props from Photo 1 (dish soap, bowls, dish drying rack, white rice cooker + foil grease guard!)
    addCyl(kgLoose, 0.038, 0.042, 0.18, kit.x0 + 0.12, 0.96, 1.18, new THREE.MeshStandardMaterial({ color: '#e6eaf0', roughness: 0.3 }), 14); // Dish soap
    addCyl(kgLoose, 0.085, 0.055, 0.065, cX + 0.05, 0.90, 0.92, mats.porcelainWhite, 18); // Bowl
    addCyl(kgLoose, 0.075, 0.050, 0.060, cX + 0.08, 0.90, 0.74, mats.creamCabinet, 18);   // Bowl 2
    // Stainless Dish Drying Rack stacked with plates & bowls (z: 0.05 -> 0.34)
    addBox(kgLoose, 0.32, 0.02, 0.34, cX, 0.88, 0.18, mats.chrome);
    for (let p = 0; p < 5; p++) {
      const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.10, 0.012, 18), p === 0 ? mats.towelPink : mats.porcelainWhite);
      plate.rotation.x = Math.PI / 2;
      plate.position.set(cX - 0.02, 0.98, 0.06 + p * 0.05);
      kgLoose.add(plate);
    }
    // Electric White Rice Cooker + Shiny Foil Grease Guard at far left corner (z: -0.18)
    addCyl(kgLoose, 0.12, 0.13, 0.20, cX - 0.04, 0.97, -0.14, mats.cabinetGlossWhite, 20);
    addBox(kgLoose, 0.38, 0.34, 0.012, cX - 0.06, 1.04, -0.27, mats.foilSilver); // Shiny foil splatter shield!
    // Hanging utensil rail + round wooden chopping board on left wall (Photo 1!)
    addCyl(kgLoose, 0.008, 0.008, 1.15, kit.x0 + 0.03, 1.38, 0.65, mats.chrome, 10).rotation.x = Math.PI / 2;
    const board = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.018, 20), mats.warmOakCabinet);
    board.rotation.z = Math.PI / 2;
    board.position.set(kit.x0 + 0.02, 1.34, -0.02);
    kgLoose.add(board);

    // 2. UPPER WALL CABINET WITH FROSTED SLIDING GLASS BOTTOM COMPARTMENT & RED DECAL (Photo 1!)
    const ucX = kit.x0 + 0.19, ucZ = 0.84, ucL = 1.48;
    // Upper cream cabinet doors (y: 1.88 -> 2.66)
    addBox(kg, 0.36, 0.78, ucL, ucX, 2.27, ucZ, mats.creamCabinet);
    // Curved silver D-handles on upper doors
    for (const hz of [0.36, 0.74, 1.32]) {
      addBox(kg, 0.022, 0.014, 0.11, ucX + 0.19, 1.98, hz, mats.chrome, false, false);
    }
    // Lower frosted sliding glass display compartment (y: 1.54 -> 1.88)
    addBox(kg, 0.35, 0.34, ucL, ucX, 1.71, ucZ, mats.creamCabinet);
    addBox(kg, 0.016, 0.28, ucL - 0.08, ucX + 0.18, 1.71, ucZ, mats.frostedGlass, false, false);
    // Cute round red Chinese New Year medallion decal on upper cabinet door (exact Photo 1 detail!)
    const decal = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.008, 24), mats.flagRed);
    decal.rotation.z = Math.PI / 2;
    decal.position.set(ucX + 0.185, 2.34, 1.05);
    kgLoose.add(decal);

    // 3. REAR (NE) LOWERED COOKING COUNTER + 2-BURNER GAS STOVE + WOK + RANGE HOOD + FLEX DUCT!
    const cookZ = kit.z0 + 0.27; // z = -0.46
    const cookW = 1.36, cookCX = kit.x0 + cookW / 2 + 0.02;
    // Lowered cream cabinets & black granite top (height 0.72m — classic HK lowered wok-cooking counter!)
    addBox(kg, cookW, 0.68, 0.50, cookCX, 0.34, cookZ, mats.creamCabinet);
    addBox(kg, cookW + 0.02, 0.04, 0.52, cookCX, 0.70, cookZ, mats.blackGranite);
    addCol(kit.x0, kit.x1, kit.z0, cookZ + 0.28, false);

    // Countertop 2-Burner Stainless/White Gas Stove (right-center under window, Photo 1!)
    const stX = 5.26, stZ = cookZ + 0.02;
    addRBox(kg, 0.70, 0.13, 0.40, 0.015, stX, 0.785, stZ, mats.cabinetGlossWhite);
    addBox(kg, 0.68, 0.015, 0.38, stX, 0.855, stZ, mats.aluminumSilver);
    // 2 rotary front burner knobs
    addCyl(kg, 0.022, 0.022, 0.025, stX - 0.16, 0.78, stZ + 0.205, mats.matteBlackMetal, 14).rotation.x = Math.PI / 2;
    addCyl(kg, 0.022, 0.022, 0.025, stX + 0.16, 0.78, stZ + 0.205, mats.matteBlackMetal, 14).rotation.x = Math.PI / 2;
    // Small stainless soup pot on LEFT burner + Black Chinese Wok on RIGHT burner (exact Photo 1!)
    addCyl(kgLoose, 0.095, 0.095, 0.13, stX - 0.17, 0.93, stZ, mats.chrome, 20);
    const wok = new THREE.Mesh(new THREE.SphereGeometry(0.16, 20, 12, 0, Math.PI * 2, Math.PI * 0.55, Math.PI * 0.45), mats.matteBlackMetal);
    wok.position.set(stX + 0.16, 1.01, stZ);
    kgLoose.add(wok);

    // White Hong Kong Range Hood mounted across right window + Curved Shiny Silver Accordion Exhaust Duct!
    const hoodX = 5.26, hoodY = 1.66, hoodZ = kit.z0 + 0.22;
    addBox(kg, 0.74, 0.11, 0.44, hoodX, hoodY, hoodZ, mats.cabinetGlossWhite);
    addBox(kg, 0.24, 0.032, 0.015, hoodX + 0.18, hoodY, hoodZ + 0.225, mats.matteBlackMetal, false, false); // 4 front control buttons
    // Iconic shiny curved silver flexible aluminum exhaust duct arching up & out the upper window (Photo 1!)
    const ductCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(hoodX, hoodY + 0.05, hoodZ),
      new THREE.Vector3(hoodX, 1.98, hoodZ - 0.02),
      new THREE.Vector3(hoodX + 0.06, 2.15, kit.z0 + 0.08),
      new THREE.Vector3(hoodX + 0.10, 2.08, kit.z0 - 0.08),
    ]);
    kg.add(new THREE.Mesh(new THREE.TubeGeometry(ductCurve, 26, 0.072, 16, false), mats.foilSilver));

    // Authentic HK Town Gas Meter (煤氣錶) & Pipes at Top-Right Corner near Ceiling (Photo 1!)
    addRBox(kg, 0.16, 0.22, 0.14, 0.015, kit.x1 - 0.14, 2.16, kit.z0 + 0.10, mats.exhaustFanPlastic);
    addCyl(kg, 0.015, 0.015, 0.35, kit.x1 - 0.10, 2.38, kit.z0 + 0.10, mats.aluminumDark, 10);

    // 4. RIGHT WALL: HANGING RAIL WITH TOTE BAGS + UPPER STAINLESS SHELF + RICE SACKS ON FLOOR (Photo 1!)
    // Horizontal stainless hanging rail along right wall (x = 5.79, y = 1.50, z: -0.10 -> 1.25)
    addCyl(kgLoose, 0.012, 0.012, 1.38, kit.x1 - 0.035, 1.52, 0.56, mats.chrome, 10).rotation.x = Math.PI / 2;
    // Upper stainless dish/pot wall shelf
    addBox(kgLoose, 0.22, 0.035, 0.65, kit.x1 - 0.11, 2.06, 0.85, mats.aluminumSilver);
    // Hanging Tote Bags (cream canvas tote, maroon tote, orange/yellow shopping bag — exact Photo 1!)
    addRBox(kgLoose, 0.14, 0.42, 0.34, 0.03, kit.x1 - 0.09, 1.18, 0.68, mats.toteCream);
    addRBox(kgLoose, 0.12, 0.40, 0.30, 0.03, kit.x1 - 0.09, 1.20, 0.36, mats.toteMaroon);
    addRBox(kgLoose, 0.11, 0.34, 0.26, 0.03, kit.x1 - 0.09, 1.24, 0.08, mats.toteOrange);

    // Floor Rice Sacks & Groceries along right wall (exact Photo 1!)
    // Large foreground red-and-white Chinese Rice Sack (谷悅香農家米)
    const rice1 = addRBox(kgLoose, 0.22, 0.46, 0.34, 0.05, kit.x1 - 0.15, 0.23, 0.92, mats.riceSack);
    rice1.rotation.y = -0.18;
    // Smaller standing rice bag near stove
    addRBox(kgLoose, 0.18, 0.32, 0.22, 0.04, 5.18, 0.16, -0.05, mats.riceSack);
    // Stainless steel mixing bowl & veggie bags between rice sacks
    addCyl(kgLoose, 0.12, 0.08, 0.08, kit.x1 - 0.22, 0.04, 0.48, mats.chrome, 18);

    builtInsGroup.add(kg);
    looseFurnitureGroup.add(kgLoose);
  }

  // =========================================================================
  // C. SPLIT-TYPE INDOOR AC UNITS (LIVING, BED 1, BED 2 — Master Bed uses real Window AC!)
  // =========================================================================
  addSplitAC(builtInsGroup, 4.45, 2.34, ROOMS.living.z0 + 0.01, 0);
  addSplitAC(builtInsGroup, ROOMS.bed1.x1 - 0.01, 2.34, 1.05, -Math.PI / 2);
  addSplitAC(builtInsGroup, ROOMS.bed2.x1 - 0.01, 2.34, 1.85, -Math.PI / 2);

  // =========================================================================
  // D. LIVING ROOM, DINING AREA & ENTRANCE FOYER
  // =========================================================================
  {
    const lg = new THREE.Group();
    addRBox(lg, 2.15, 0.018, 2.22, 0.006, 4.48, 0.010, 4.55, mats.rug, false, true);

    // L-Shaped Cream Sofa
    const sMat = mats.sofaFabric;
    addBox(lg, 0.88, 0.09, 2.00, 5.16, 0.12, 4.55, mats.walnut);
    addBox(lg, 0.65, 0.09, 0.72, 4.42, 0.12, 5.19, mats.walnut);
    addRBox(lg, 0.22, 0.56, 2.04, 0.04, 5.52, 0.46, 4.55, sMat);
    addRBox(lg, 0.90, 0.42, 0.18, 0.04, 5.18, 0.38, 3.60, sMat);
    addRBox(lg, 1.50, 0.42, 0.18, 0.04, 4.88, 0.38, 5.50, sMat);
    addRBox(lg, 0.74, 0.19, 0.60, 0.045, 5.06, 0.27, 4.00, sMat);
    addRBox(lg, 0.74, 0.19, 0.60, 0.045, 5.06, 0.27, 4.61, sMat);
    addRBox(lg, 1.32, 0.19, 0.62, 0.045, 4.77, 0.27, 5.21, sMat);
    for (const cz of [4.00, 4.61, 5.18]) addRBox(lg, 0.18, 0.38, 0.57, 0.05, 5.34, 0.53, cz, sMat).rotation.z = -0.14;
    for (const [px, py, pz, pw, ph, pd, pm, ry, rz] of [
      [5.20, 0.50, 3.82, 0.32, 0.32, 0.11, mats.pillowBrown, 0.25, -0.22],
      [5.18, 0.49, 4.18, 0.28, 0.28, 0.10, mats.pillowCream, -0.15, -0.28],
      [5.20, 0.50, 5.05, 0.34, 0.34, 0.11, mats.pillowBrown, -0.22, -0.24],
      [4.55, 0.46, 5.32, 0.30, 0.28, 0.10, mats.pillowSage, 0.55, 0.12],
    ]) addRBox(lg, pd, ph, pw, 0.04, px, py, pz, pm).rotation.set(0, ry, rz);
    addCol(4.65, 5.65, 3.52, 5.58, true);
    addCol(4.10, 4.75, 4.88, 5.58, true);

    // Walnut Coffee Table
    addRBox(lg, 0.56, 0.32, 0.96, 0.015, 4.10, 0.20, 4.25, mats.walnut);
    addRBox(lg, 0.24, 0.022, 0.30, 0.008, 4.10, 0.372, 4.11, mats.beddingWhite);
    addCyl(lg, 0.032, 0.026, 0.065, 4.07, 0.415, 4.07, mats.porcelainWhite, 16);
    addCyl(lg, 0.032, 0.026, 0.065, 4.14, 0.415, 4.17, mats.terracotta, 16);
    addBox(lg, 0.22, 0.028, 0.28, 4.12, 0.374, 4.47, mats.pillowSage);
    addCol(3.82, 4.38, 3.77, 4.73, true);

    // TV Console + 55" OLED TV + Oak Acoustic Slats
    addRBox(lg, 0.38, 0.34, 1.92, 0.012, 3.08, 0.27, 4.28, mats.walnut);
    addRBox(lg, 0.08, 0.055, 0.92, 0.015, 3.12, 0.468, 4.28, mats.matteBlackMetal);
    addCyl(lg, 0.042, 0.068, 0.22, 3.08, 0.55, 3.55, mats.porcelainWhite, 18);
    addBox(lg, 0.032, 0.72, 1.24, 2.94, 1.18, 4.28, mats.matteBlackMetal);
    const tvScreen = new THREE.Mesh(new THREE.PlaneGeometry(1.20, 0.68), new THREE.MeshStandardMaterial({ map: createTVScreenTexture(), roughness: 0.12, metalness: 0.25 }));
    tvScreen.rotation.y = Math.PI / 2; tvScreen.position.set(2.958, 1.18, 4.28); lg.add(tvScreen);
    for (let sl = 0; sl < 9; sl++) addBox(lg, 0.022, 2.34, 0.032, 2.885, 1.22, 2.78 + sl * 0.056, mats.warmOakCabinet);
    addCol(2.87, 3.30, 3.30, 5.25, true);

    addWallSwitch(builtInsGroup, 2.875, 1.30, 5.52, Math.PI / 2);
    addWallSwitch(builtInsGroup, 2.875, 1.30, 2.68, Math.PI / 2);
    addWallSwitch(builtInsGroup, 4.90, 1.30, ROOMS.living.z0 + 0.005, 0);
    addPlant(lg, 3.16, 0.002, 5.42, 1.08, mats.porcelainWhite);
    addCurtains(lg, 4.05, 2.48, ARCH.D_MAIN - 0.24, 2.24, 2.44, Math.PI, 'SW');

    // Signature Multi-Globe Brass Chandelier
    const chanG = new THREE.Group();
    chanG.position.set(4.35, ARCH.H_CEIL, 4.35);
    addCyl(chanG, 0.08, 0.08, 0.03, 0, -0.015, 0, mats.brass, 20, false, false);
    addCyl(chanG, 0.012, 0.012, 0.34, 0, -0.18, 0, mats.brass, 12, false, false);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2, armLen = i % 2 === 0 ? 0.34 : 0.24;
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, armLen, 8), mats.brass);
      arm.position.set(Math.cos(a) * armLen * 0.5, -0.36 - (i % 2) * 0.05, Math.sin(a) * armLen * 0.5);
      arm.rotation.z = Math.PI / 2; arm.rotation.y = -a; chanG.add(arm);
      const globe = new THREE.Mesh(new THREE.SphereGeometry(0.068, 16, 14), mats.lampGlobe);
      globe.position.set(Math.cos(a) * armLen, -0.36 - (i % 2) * 0.05, Math.sin(a) * armLen); chanG.add(globe);
    }
    lg.add(chanG);

    // Dining Table & Chairs
    const dtX = 6.95, dtZ = 4.68;
    addRBox(lg, 1.32, 0.048, 0.78, 0.012, dtX, 0.74, dtZ, mats.walnut);
    for (const [lx, lz] of [[-0.58, -0.32], [0.58, -0.32], [-0.58, 0.32], [0.58, 0.32]]) addCyl(lg, 0.026, 0.018, 0.72, dtX + lx, 0.36, dtZ + lz, mats.walnut, 12);
    addCyl(lg, 0.13, 0.07, 0.06, dtX, 0.79, dtZ, mats.porcelainWhite, 20);
    for (const ox of [-0.36, 0.36]) for (const oz of [-0.22, 0.22]) addBox(lg, 0.34, 0.006, 0.24, dtX + ox, 0.768, dtZ + oz, mats.beddingLinen, false, true);
    for (const [cx, cz, ry] of [[dtX - 0.34, dtZ - 0.48, 0], [dtX + 0.34, dtZ - 0.48, 0], [dtX - 0.34, dtZ + 0.48, Math.PI], [dtX + 0.34, dtZ + 0.48, Math.PI]]) {
      const ch = new THREE.Group(); ch.position.set(cx, 0, cz); ch.rotation.y = ry;
      for (const [lx, lz] of [[-0.19, -0.18], [0.19, -0.18], [-0.19, 0.18], [0.19, 0.18]]) addCyl(ch, 0.018, 0.014, 0.45, lx, 0.225, lz, mats.walnut, 10);
      addRBox(ch, 0.44, 0.055, 0.42, 0.02, 0, 0.46, 0, mats.leatherTan);
      addCyl(ch, 0.016, 0.016, 0.38, -0.18, 0.64, -0.19, mats.walnut, 10);
      addCyl(ch, 0.016, 0.016, 0.38, 0.18, 0.64, -0.19, mats.walnut, 10);
      addRBox(ch, 0.44, 0.18, 0.036, 0.015, 0, 0.74, -0.20, mats.walnut);
      lg.add(ch);
    }
    addCol(dtX - 0.70, dtX + 0.70, dtZ - 0.56, dtZ + 0.56, true);

    // Dining Pendant + Sideboard + Shoe Cabinet + Mirror
    const penG = new THREE.Group(); penG.position.set(dtX, ARCH.H_CEIL, dtZ);
    addCyl(penG, 0.005, 0.005, 0.68, 0, -0.34, 0, mats.brass, 8, false, false);
    addCyl(penG, 0.20, 0.22, 0.14, 0, -0.72, 0, mats.lampGlobe, 24, false, false);
    lg.add(penG);
    addRBox(lg, 1.48, 0.76, 0.30, 0.012, 7.02, 0.42, ROOMS.dining.z0 + 0.17, mats.walnut);
    addFramedArt(lg, 7.02, 1.54, ROOMS.dining.z0 + 0.01, 0.96, 0.66, 0, 'kwuntong');
    addBox(lg, 1.48, 0.88, 0.33, 6.22, 0.44, ARCH.D_MAIN - ARCH.T_EXT - 0.175, mats.cabinetMatteCream);
    addBox(lg, 1.50, 0.032, 0.35, 6.22, 0.896, ARCH.D_MAIN - ARCH.T_EXT - 0.175, mats.warmOakCabinet);
    addBox(lg, 1.48, 0.82, 0.30, 6.22, 2.02, ARCH.D_MAIN - ARCH.T_EXT - 0.16, mats.cabinetMatteCream);
    addCol(5.48, 6.96, ARCH.D_MAIN - ARCH.T_EXT - 0.36, ARCH.D_MAIN - ARCH.T_EXT, true);

    const mirG = new THREE.Group(); mirG.position.set(ROOMS.dining.x1 - 0.10, 0, 5.28); mirG.rotation.y = -Math.PI / 2; mirG.rotation.x = -0.07;
    addBox(mirG, 0.56, 1.72, 0.04, 0, 0.86, 0, mats.walnut);
    addBox(mirG, 0.46, 1.62, 0.01, 0, 0.86, 0.022, mats.mirrorGlass, false, false);
    lg.add(mirG);

    looseFurnitureGroup.add(lg);
  }

  // =========================================================================
  // E. REAL PHOTO 1:1 MASTER BEDROOM / 1號主人房 (CLUTTER-FREE HIGH-DETAIL 1:1!)
  // =========================================================================
  {
    const mg = new THREE.Group();
    const mb = ROOMS.master; // x: 0.18 -> 2.75 (2.57m), z: 3.57 -> 6.805 (3.235m)

    // 1. SINGLE UPHOLSTERED BED against West & North walls (x: 0.20 -> 1.20, z: 3.62 -> 5.58)
    // Leaves a true 0.95m clear teak walkway between bed (x=1.20) and desk (x=2.15)!
    {
      const bx = 0.70, bz = 4.60, fw = 1.00, fl = 1.96;
      // Upholstered charcoal side/foot rail base (height 0.22, top at y=0.36)
      addRBox(mg, fw, 0.22, fl, 0.02, bx, 0.25, bz, mats.bedFrameDark);
      // 6 slim black cylindrical legs (4 corners + center support pair, h=0.14)
      for (const [lx, lz] of [
        [0.25, 3.68], [1.15, 3.68],
        [0.25, 4.60], [1.15, 4.60],
        [0.25, 5.52], [1.15, 5.52],
      ]) {
        addCyl(mg, 0.018, 0.015, 0.14, lx, 0.07, lz, mats.matteBlackMetal, 10);
      }
      // Rounded charcoal upholstered headboard against North wall (z: 3.60 -> 3.68, h=0.86)
      addRBox(mg, 1.00, 0.86, 0.08, 0.03, bx, 0.43, 3.64, mats.bedFrameDark);
      addRBox(mg, 0.90, 0.66, 0.028, 0.025, bx, 0.48, 3.676, mats.pillowCharcoal, false, true);
      // Crisp white fitted mattress (0.92 x 0.20 x 1.86, top at y=0.56)
      addRBox(mg, 0.92, 0.20, 1.86, 0.032, bx, 0.46, 4.62, mats.beddingWhite);
      // Single neat cream pillow at head
      addRBox(mg, 0.56, 0.13, 0.34, 0.055, bx, 0.615, 3.90, mats.pillowCream);
      // Neatly folded olive throw across foot of bed (0.92 x 0.04 x 0.40) + tidy side drape
      addRBox(mg, 0.92, 0.04, 0.40, 0.016, bx, 0.578, 5.26, mats.oliveThrow);
      addRBox(mg, 0.035, 0.20, 0.39, 0.014, 1.168, 0.48, 5.26, mats.oliveThrow);
      addCol(0.18, 1.22, 3.57, 5.60, true);
    }

    // 2. WHITE A-FRAME STUDY DESK against East wall (x: 2.15 -> 2.75, z: 4.30 -> 5.50, top y=0.74)
    {
      const dkX = 2.45, dkZ = 4.90;
      addRBox(mg, 0.60, 0.035, 1.20, 0.008, dkX, 0.7225, dkZ, mats.cabinetGlossWhite);
      // Two A-frame end leg assemblies (z=4.38 and z=5.42) in X-Y plane
      const legLen = Math.hypot(0.27, 0.705);
      const legAng = Math.atan2(0.27, 0.705);
      for (const endZ of [4.38, 5.42]) {
        // Under-top mounting bar
        addBox(mg, 0.52, 0.025, 0.032, dkX, 0.695, endZ, mats.porcelainWhite);
        // Splayed left & right square metal legs (top center x=2.45 -> floor x=2.18 & 2.72)
        const legL = addBox(mg, 0.035, legLen, 0.035, 2.315, 0.3525, endZ, mats.porcelainWhite);
        legL.rotation.z = -legAng;
        const legR = addBox(mg, 0.035, legLen, 0.035, 2.585, 0.3525, endZ, mats.porcelainWhite);
        legR.rotation.z = legAng;
        // Horizontal A-frame crossbar at y=0.22
        addBox(mg, 0.38, 0.028, 0.028, dkX, 0.22, endZ, mats.porcelainWhite);
      }
      // Longitudinal tie rail along Z at y=0.22
      addBox(mg, 0.028, 0.028, 1.04, dkX, 0.22, dkZ, mats.porcelainWhite);

      // Black ThinkPad Laptop (lid at 108 deg, subtle emissive screen) + grey wireless mouse
      const lap = new THREE.Group();
      lap.position.set(2.42, 0.74, 4.96);
      lap.rotation.y = -Math.PI / 2; // local +Z faces -X (toward ergonomic chair)
      addRBox(lap, 0.32, 0.018, 0.22, 0.004, 0, 0.009, 0, mats.printerBlack);
      addBox(lap, 0.27, 0.004, 0.10, 0, 0.019, -0.02, mats.matteBlackMetal, false, false);
      // Signature red TrackPoint dot
      addCyl(lap, 0.004, 0.004, 0.005, 0, 0.022, -0.02, mats.flagRed, 8, false, false);
      // Hinged 108-deg screen lid
      const lid = new THREE.Group();
      lid.position.set(0, 0.018, -0.108);
      lid.rotation.x = -THREE.MathUtils.degToRad(18);
      addRBox(lid, 0.32, 0.21, 0.008, 0.003, 0, 0.105, 0, mats.printerBlack);
      const scrMat = new THREE.MeshStandardMaterial({
        color: '#232e3f', emissive: '#385275', emissiveIntensity: 0.75, roughness: 0.25,
      });
      const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.294, 0.182), scrMat);
      scr.position.set(0, 0.105, 0.005);
      lid.add(scr);
      lap.add(lid);
      mg.add(lap);

      // Grey wireless mouse
      addRBox(mg, 0.095, 0.028, 0.058, 0.012, 2.34, 0.754, 5.22, mats.pillowCharcoal);
      addCol(2.13, 2.75, 4.28, 5.52, true);
    }

    // 3. CREAM ERGONOMIC SWIVEL CHAIR in walkway (1.72, 0, 4.90) facing +X toward desk (no clothes!)
    {
      const oc = new THREE.Group();
      oc.position.set(1.72, 0, 4.90);
      oc.rotation.y = Math.PI / 2 - 0.14; // Seat faces +X toward desk
      // Silver gas lift column + 5-spoke white base (r=0.27) + black casters
      addCyl(oc, 0.024, 0.026, 0.34, 0, 0.23, 0, mats.aluminumSilver, 14);
      addCyl(oc, 0.042, 0.046, 0.06, 0, 0.075, 0, mats.porcelainWhite, 14);
      for (let leg = 0; leg < 5; leg++) {
        const a = (leg / 5) * Math.PI * 2;
        const spoke = addBox(oc, 0.27, 0.026, 0.032, Math.cos(a) * 0.135, 0.068, Math.sin(a) * 0.135, mats.porcelainWhite);
        spoke.rotation.y = -a;
        addCyl(oc, 0.022, 0.022, 0.036, Math.cos(a) * 0.255, 0.026, Math.sin(a) * 0.255, mats.matteBlackMetal, 10);
      }
      // Cream woven cushion seat (0.48 x 0.07 x 0.46 at y=0.45)
      addRBox(oc, 0.48, 0.07, 0.46, 0.024, 0, 0.45, 0, mats.chairFabric);
      // Curved / slightly tilted breathable mesh backrest (top ~0.98)
      const backGrp = new THREE.Group();
      backGrp.position.set(0, 0.48, -0.22);
      backGrp.rotation.x = -0.14;
      // Outer sculpted white/beige frame + inner cream mesh
      addRBox(backGrp, 0.46, 0.52, 0.038, 0.018, 0, 0.26, 0, mats.porcelainWhite);
      addRBox(backGrp, 0.40, 0.46, 0.044, 0.015, 0, 0.26, 0.004, mats.chairFabric);
      oc.add(backGrp);
      // Cylindrical grey lumbar support pillow
      const lum = addCyl(oc, 0.055, 0.055, 0.32, 0, 0.56, -0.15, mats.pillowCharcoal, 16);
      lum.rotation.z = Math.PI / 2;
      // Beige T-shaped armrests at y=0.66
      for (const sx of [-0.265, 0.265]) {
        addBox(oc, 0.028, 0.21, 0.034, sx, 0.555, -0.02, mats.porcelainWhite);
        addRBox(oc, 0.068, 0.026, 0.24, 0.01, sx, 0.66, 0.01, mats.towelBeige);
      }
      mg.add(oc);
    }

    // 4. OAK ROUND SIDE TABLE against North wall (1.62, 0, 3.82)
    {
      const st = new THREE.Group();
      st.position.set(1.62, 0, 3.82);
      addCyl(st, 0.18, 0.18, 0.025, 0, 0.55, 0, mats.warmOakCabinet, 24);
      const legH = 0.555;
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI * 2 + 0.35;
        const leg = addCyl(st, 0.009, 0.008, legH, Math.cos(a) * 0.115, 0.27, Math.sin(a) * 0.115, mats.matteBlackMetal, 10);
        leg.rotation.z = Math.cos(a) * 0.11;
        leg.rotation.x = -Math.sin(a) * 0.11;
      }
      mg.add(st);
    }

    // 5. NE CORNER CHARCOAL PRINTER STAND & BLACK ALL-IN-ONE PRINTER (x: 2.25 -> 2.73, z: 3.62 -> 4.16)
    {
      const px = 2.49, pz = 3.89;
      addRBox(mg, 0.48, 0.62, 0.54, 0.012, px, 0.31, pz, mats.bedFrameDark);
      // Subtle cabinet door recess detail facing -X
      addBox(mg, 0.006, 0.54, 0.48, 2.248, 0.31, pz, mats.matteBlackMetal, false, false);
      // Black all-in-one printer body (0.40 x 0.20 x 0.34) sitting atop stand (y=0.62)
      addRBox(mg, 0.40, 0.18, 0.34, 0.014, px, 0.71, pz, mats.printerBlack);
      // Slanted top scanner lid
      const scanLid = addRBox(mg, 0.39, 0.028, 0.33, 0.008, px, 0.812, pz, mats.matteBlackMetal);
      scanLid.rotation.z = 0.04;
      // Front angled control-panel strip facing -X
      const ctrl = addBox(mg, 0.045, 0.048, 0.26, px - 0.195, 0.77, pz, mats.matteBlackMetal, false, false);
      ctrl.rotation.z = 0.55;
      addBox(mg, 0.008, 0.012, 0.04, px - 0.214, 0.778, pz - 0.05, mats.aluminumSilver, false, false);
      // Upright white A4 paper sheet in rear input feed tray
      const a4 = addBox(mg, 0.006, 0.20, 0.21, px + 0.16, 0.89, pz, mats.porcelainWhite, false, false);
      a4.rotation.z = -0.16;
      addCol(2.22, 2.75, 3.57, 4.18, true);
    }

    // 6. 4-TIER WHITE WIRE ROLLING TROLLEY at bed foot by West wall (0.40, 0, 5.78, empty!)
    {
      const tx = 0.40, tz = 5.78, tw = 0.38, td = 0.24;
      for (let t = 0; t < 4; t++) {
        const ty = 0.12 + t * 0.205;
        // Shallow tray bottom + 4 thin wire perimeter rims
        addBox(mg, tw - 0.02, 0.010, td - 0.02, tx, ty, tz, mats.porcelainWhite);
        addBox(mg, tw, 0.042, 0.010, tx, ty + 0.022, tz - td / 2, mats.porcelainWhite);
        addBox(mg, tw, 0.042, 0.010, tx, ty + 0.022, tz + td / 2, mats.porcelainWhite);
        addBox(mg, 0.010, 0.042, td, tx - tw / 2, ty + 0.022, tz, mats.porcelainWhite);
        addBox(mg, 0.010, 0.042, td, tx + tw / 2, ty + 0.022, tz, mats.porcelainWhite);
      }
      // 4 slim vertical posts + small swivel wheels + top handle loops
      for (const [dx, dz] of [[-tw / 2, -td / 2], [tw / 2, -td / 2], [-tw / 2, td / 2], [tw / 2, td / 2]]) {
        addCyl(mg, 0.007, 0.007, 0.78, tx + dx, 0.43, tz + dz, mats.porcelainWhite, 8);
        addCyl(mg, 0.016, 0.016, 0.022, tx + dx, 0.02, tz + dz, mats.matteBlackMetal, 8);
      }
      // Top handle bars across narrow ends
      for (const dx of [-tw / 2, tw / 2]) {
        const bar = addCyl(mg, 0.007, 0.007, td, tx + dx, 0.82, tz, mats.porcelainWhite, 8);
        bar.rotation.x = Math.PI / 2;
      }
    }

    // 7. WHITE 4-DRAWER CHEST flush against SW corner column (x: 0.365 -> 0.785, z: 6.12 -> 6.74, h=0.88)
    // Positioned cleanly in front of Col 3 (x <= 0.36) so there is zero column clipping; drawers face +X!
    {
      const cx = 0.575, cz = 6.43, cw = 0.42, ch = 0.88, cd = 0.62;
      addBox(mg, cw - 0.02, ch, cd, cx - 0.01, ch / 2, cz, mats.cabinetGlossWhite);
      // 4 individual drawer front panels facing +X with 4mm shadow gaps & brushed silver bar handles
      const dH = (ch - 0.06) / 4;
      for (let d = 0; d < 4; d++) {
        const dy = 0.045 + d * dH + dH / 2;
        addRBox(mg, 0.020, dH - 0.006, cd - 0.012, 0.003, cx + cw / 2 - 0.01, dy, cz, mats.cabinetGlossWhite);
        // Silver bar handle (0.30m along Z) + 2 tiny standoffs
        addBox(mg, 0.012, 0.012, 0.30, cx + cw / 2 + 0.016, dy + 0.025, cz, mats.aluminumSilver, false, false);
        for (const hz of [-0.12, 0.12]) {
          addBox(mg, 0.018, 0.010, 0.010, cx + cw / 2 + 0.006, dy + 0.025, cz + hz, mats.aluminumSilver, false, false);
        }
      }
      addCol(0.18, 0.80, 5.66, 6.80, true);
    }

    // 8. LIGHT-BIRCH 3-TIER OPEN BOOKSHELF under SW window (x: 0.82 -> 1.42, z: 6.50 -> 6.80, h=0.78)
    {
      const sx = 1.12, sz = 6.65, sw = 0.60, sh = 0.78, sd = 0.30;
      for (const [dx, dz] of [[-sw / 2 + 0.015, -sd / 2 + 0.015], [sw / 2 - 0.015, -sd / 2 + 0.015], [-sw / 2 + 0.015, sd / 2 - 0.015], [sw / 2 - 0.015, sd / 2 - 0.015]]) {
        addBox(mg, 0.026, sh, 0.026, sx + dx, sh / 2, sz + dz, mats.birchLight);
      }
      for (const sy of [0.08, 0.42, 0.76]) {
        addBox(mg, sw, 0.022, sd, sx, sy, sz, mats.birchLight);
      }
      // A tidy small row of upright books on the middle shelf only (clutter-free)
      const spineMats = [mats.navySuitcase, mats.pillowSage, mats.towelBeige, mats.pillowCharcoal, mats.terracotta, mats.beddingLinen];
      for (let b = 0; b < 6; b++) {
        const bh = 0.21 + (b % 3) * 0.025;
        addBox(mg, 0.032, bh, 0.18, sx - 0.20 + b * 0.038, 0.431 + bh / 2, sz + 0.01, spineMats[b], false, true);
      }
      addCol(0.80, 1.44, 6.48, 6.80, true);
    }

    // 9. WALNUT TREE COAT RACK in SE window corner (2.46, 0, 6.60, uncluttered)
    {
      const rx = 2.46, rz = 6.60;
      // 3-foot tripod walnut base
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI * 2 + 0.4;
        const foot = addCyl(mg, 0.016, 0.014, 0.24, rx + Math.cos(a) * 0.09, 0.06, rz + Math.sin(a) * 0.09, mats.walnut, 10);
        foot.rotation.z = Math.cos(a) * 1.15;
        foot.rotation.x = -Math.sin(a) * 1.15;
      }
      // Tapered vertical walnut pole (h=1.70)
      addCyl(mg, 0.016, 0.024, 1.66, rx, 0.87, rz, mats.walnut, 14);
      // 6 angled peg branches at 3 heights
      const pegs = [
        [1.16, 0.2], [1.24, 2.3], [1.38, 4.4],
        [1.46, 1.1], [1.56, 3.2], [1.62, 5.4],
      ];
      for (const [py, ang] of pegs) {
        const peg = addCyl(mg, 0.009, 0.011, 0.17, rx + Math.cos(ang) * 0.06, py + 0.04, rz + Math.sin(ang) * 0.06, mats.walnut, 10);
        peg.rotation.z = -Math.cos(ang) * 0.85;
        peg.rotation.x = Math.sin(ang) * 0.85;
      }
      addCol(2.28, 2.64, 6.42, 6.78, true);
    }

    // 10. FIXED WALL ITEMS (North HK Map, East Calendar, Quartz Clock, Small Red Frame, Light Switch)
    {
      // North wall Hong Kong SAR Map poster (0.90 x 0.64 at (1.55, 1.62, 3.578))
      const hkMap = new THREE.Mesh(new THREE.PlaneGeometry(0.90, 0.64), mats.hkMapPoster);
      hkMap.position.set(1.55, 1.62, 3.578);
      mg.add(hkMap);

      // East wall Red & Gold "福" December Calendar (0.40 x 0.62 at (2.744, 1.32, 4.95), facing -X)
      const cal = new THREE.Mesh(new THREE.PlaneGeometry(0.40, 0.62), mats.cnyCalendar);
      cal.rotation.y = -Math.PI / 2;
      cal.position.set(2.744, 1.32, 4.95);
      mg.add(cal);

      // White Round Quartz Wall Clock above calendar at (2.735, 1.90, 4.95), facing -X
      const clkBody = addCyl(mg, 0.15, 0.15, 0.03, 2.735, 1.90, 4.95, mats.porcelainWhite, 28, false, true);
      clkBody.rotation.z = Math.PI / 2;
      const clkFace = new THREE.Mesh(new THREE.CircleGeometry(0.138, 28), mats.clockFace);
      clkFace.rotation.y = -Math.PI / 2;
      clkFace.position.set(2.719, 1.90, 4.95);
      mg.add(clkFace);

      // Small red-framed picture on East wall at (2.744, 1.95, 4.55)
      addBox(mg, 0.012, 0.26, 0.22, 2.744, 1.95, 4.55, mats.flagRed, false, false);
      addBox(mg, 0.014, 0.20, 0.16, 2.742, 1.95, 4.55, mats.pillowCream, false, false);
      addBox(mg, 0.015, 0.11, 0.09, 2.741, 1.95, 4.55, mats.brass, false, false);

      // White 2-gang wall light switch plate with 2 tiny glowing orange indicators at (2.742, 1.22, 5.50)
      addBox(mg, 0.012, 0.086, 0.086, 2.742, 1.22, 5.50, mats.porcelainWhite, false, true);
      const orangeDotMat = new THREE.MeshStandardMaterial({
        color: '#ff6a1a', emissive: '#ff5500', emissiveIntensity: 2.2, roughness: 0.3,
      });
      for (const dz of [-0.016, 0.016]) {
        addBox(mg, 0.015, 0.026, 0.018, 2.739, 1.22, 5.50 + dz, mats.acPlastic, false, false);
        addBox(mg, 0.016, 0.005, 0.005, 2.738, 1.236, 5.50 + dz, orangeDotMat, false, false);
      }
    }

    // Master bedroom warm ceiling flush lamp
    addCyl(mg, 0.22, 0.22, 0.09, 1.45, ARCH.H_CEIL - 0.05, 5.20, mats.lampGlobe, 24, false, false);

    looseFurnitureGroup.add(mg);
  }

  // =========================================================================
  // F. BEDROOM 1 (睡房 1 — Top-Left)
  // =========================================================================
  {
    const b1g = new THREE.Group();
    const b1 = ROOMS.bed1;
    const bedW = 1.18, bedL = 1.90, bx = 0.99, bz = b1.z1 - bedL / 2 - 0.02;
    addRBox(b1g, bedW + 0.06, 0.92, 0.09, 0.02, bx, 0.46, b1.z1 - 0.06, mats.warmOakCabinet);
    addRBox(b1g, bedW + 0.04, 0.24, bedL, 0.02, bx, 0.16, bz, mats.warmOakCabinet);
    addRBox(b1g, bedW - 0.02, 0.20, bedL - 0.06, 0.035, bx, 0.36, bz - 0.02, mats.beddingWhite);
    addRBox(b1g, bedW + 0.04, 0.08, bedL * 0.68, 0.03, bx, 0.46, bz - 0.24, mats.pillowSage);
    for (const px of [bx - 0.28, bx + 0.28]) addRBox(b1g, 0.46, 0.28, 0.15, 0.045, px, 0.56, b1.z1 - 0.24, mats.beddingWhite).rotation.x = 0.25;
    addCol(0.38, 1.60, 1.50, b1.z1, true);

    addBox(b1g, 1.07, 2.38, 0.56, 2.195, 1.19, b1.z1 - 0.29, mats.cabinetMatteCream);
    addCol(1.65, b1.x1, b1.z1 - 0.58, b1.z1, true);

    const dx = 1.18, dz = b1.z0 + 0.30;
    addRBox(b1g, 1.38, 0.04, 0.56, 0.01, dx, 0.74, dz, mats.warmOakCabinet);
    addBox(b1g, 0.05, 0.72, 0.52, dx - 0.64, 0.36, dz, mats.warmOakCabinet);
    addBox(b1g, 0.36, 0.72, 0.52, dx + 0.48, 0.36, dz, mats.cabinetMatteCream);
    addBox(b1g, 0.34, 0.012, 0.23, dx - 0.14, 0.768, dz + 0.02, mats.aluminumSilver);
    addBox(b1g, 0.34, 0.22, 0.010, dx - 0.14, 0.87, dz - 0.09, mats.matteBlackMetal).rotation.x = -0.18;
    addCol(0.46, 1.90, b1.z0, b1.z0 + 0.60, true);

    addCurtains(b1g, 1.53, 2.36, b1.z0 + 0.08, 2.12, 1.52, 0, 'NE');
    addCurtains(b1g, b1.x0 + 0.08, 2.36, 2.07, 1.38, 1.52, Math.PI / 2, 'NW');
    addFramedArt(b1g, 0.99, 1.60, b1.z1 - 0.01, 0.78, 0.56, Math.PI, 'abstract');
    addCyl(b1g, 0.22, 0.22, 0.09, 1.45, ARCH.H_CEIL - 0.05, 1.80, mats.lampGlobe, 24, false, false);
    looseFurnitureGroup.add(b1g);
  }

  // =========================================================================
  // G. BEDROOM 2 (睡房 2 — Top-Right)
  // =========================================================================
  {
    const b2g = new THREE.Group();
    const b2 = ROOMS.bed2;
    const pbW = 1.83, pbD = 0.94, pbx = 6.18 + pbW / 2, pbz = b2.z0 + pbD / 2 + 0.02;
    addBox(b2g, pbW, 0.40, pbD, pbx, 0.20, pbz, mats.warmOakCabinet);
    for (let d = 0; d < 3; d++) addBox(b2g, 0.56, 0.28, 0.018, 6.48 + d * 0.60, 0.20, pbz + pbD / 2 + 0.008, mats.cabinetMatteCream, false, true);
    addRBox(b2g, pbW - 0.04, 0.18, pbD - 0.06, 0.035, pbx, 0.49, pbz, mats.beddingWhite);
    addRBox(b2g, pbW * 0.68, 0.07, pbD, 0.03, pbx - 0.24, 0.58, pbz, mats.beddingLinen);
    addRBox(b2g, 0.36, 0.22, 0.54, 0.045, b2.x1 - 0.26, 0.64, pbz, mats.pillowCream);
    addCol(6.16, b2.x1, b2.z0, b2.z0 + pbD + 0.04, true);

    addBox(b2g, 1.12, 2.38, 0.54, 6.78, 1.19, b2.z1 - 0.28, mats.cabinetMatteCream);
    addCol(6.22, 7.36, b2.z1 - 0.56, b2.z1, true);

    const sdX = b2.x1 - 0.28, sdZ = 2.11;
    addRBox(b2g, 0.54, 0.04, 1.28, 0.01, sdX, 0.74, sdZ, mats.warmOakCabinet);
    addBox(b2g, 0.50, 0.72, 0.05, sdX, 0.36, sdZ - 0.60, mats.warmOakCabinet);
    addBox(b2g, 0.50, 0.72, 0.05, sdX, 0.36, sdZ + 0.60, mats.warmOakCabinet);
    addBox(b2g, 0.025, 0.34, 0.58, b2.x1 - 0.12, 1.06, sdZ, mats.matteBlackMetal);
    addCol(b2.x1 - 0.56, b2.x1, 1.46, 2.76, true);

    addCurtains(b2g, 7.07, 2.36, b2.z0 + 0.08, 1.66, 1.48, 0, 'NE');
    addCyl(b2g, 0.20, 0.20, 0.09, 7.00, ARCH.H_CEIL - 0.05, 1.85, mats.lampGlobe, 24, false, false);
    looseFurnitureGroup.add(b2g);
  }

  // =========================================================================
  // H. RECESSED BALCONY (露台)
  // =========================================================================
  {
    const balg = new THREE.Group();
    addPlant(balg, 3.22, ARCH.BALCONY_DROP, 7.46, 0.88, mats.terracotta);
    addRBox(balg, 0.38, 0.04, 0.38, 0.01, 4.78, ARCH.BALCONY_DROP + 0.42, 7.48, mats.walnut);
    for (const [lx, lz] of [[-0.14, -0.14], [0.14, -0.14], [-0.14, 0.14], [0.14, 0.14]]) addCyl(balg, 0.018, 0.014, 0.40, 4.78 + lx, ARCH.BALCONY_DROP + 0.20, 7.48 + lz, mats.walnut, 10);
    for (const rz of [7.34, 7.56]) addCyl(balg, 0.010, 0.010, 1.75, 4.05, ARCH.H_CEIL - 0.22, rz, mats.chrome, 10, false, false).rotation.z = Math.PI / 2;
    looseFurnitureGroup.add(balg);
  }

  // =========================================================================
  // I. 1:1 ARCHITECTURAL HUMAN SCALE REFERENCE FIGURE (172cm adult!)
  // =========================================================================
  const humanScaleFigure = new THREE.Group();
  humanScaleFigure.name = 'HumanScale172cm';
  {
    // Refined architectural brass/wood mannequin standing exactly 1.72m tall!
    const hm = mats.humanMannequin;
    // Standing platform ring (44cm shoulder-width footprint circle on floor!)
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.20, 0.225, 28), mats.brass);
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.006; humanScaleFigure.add(ring);
    // Legs (0.0 -> 0.84m)
    addCyl(humanScaleFigure, 0.058, 0.042, 0.84, -0.095, 0.42, 0, hm, 14);
    addCyl(humanScaleFigure, 0.058, 0.042, 0.84, 0.095, 0.42, 0, hm, 14);
    // Pelvis & Torso (0.84 -> 1.44m, shoulder width ~0.42m)
    addRBox(humanScaleFigure, 0.34, 0.56, 0.19, 0.06, 0, 1.13, 0, hm);
    // Arms (hanging naturally at sides)
    addCyl(humanScaleFigure, 0.042, 0.032, 0.60, -0.21, 1.08, 0, hm, 12);
    addCyl(humanScaleFigure, 0.042, 0.032, 0.60, 0.21, 1.08, 0, hm, 12);
    // Neck & Head (top of head = EXACTLY 1.72m!)
    addCyl(humanScaleFigure, 0.044, 0.048, 0.08, 0, 1.45, 0, hm, 12);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.11, 18, 16), hm);
    head.scale.set(0.88, 1.08, 0.94);
    head.position.set(0, 1.60, 0);
    head.castShadow = true;
    humanScaleFigure.add(head);
    // Subtle eye-level visor mark at y = 1.60m!
    addBox(humanScaleFigure, 0.14, 0.022, 0.04, 0, 1.60, 0.09, mats.matteBlackMetal, false, false);
  }
  humanScaleFigure.position.set(4.15, 0, 2.75); // Standing cleanly in Living Room corridor facing TV/Master Bed!
  humanScaleFigure.rotation.y = -0.35;
  root.add(humanScaleFigure);

  return {
    root,
    builtInsGroup,
    looseFurnitureGroup,
    curtainsBySide,
    furnitureColliders,
    humanScaleFigure,
  };
}
