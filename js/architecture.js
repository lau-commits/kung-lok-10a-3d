import * as THREE from 'three';
import { ARCH, ROOMS, COLUMNS } from './config.js';

/**
 * 1:1 Architectural Shell of Flat A, 10/F, Block A, Kung Lok Building.
 * Upgraded with real structural details directly verified from the owner's 6 photographs:
 *   - Real Bathroom left-wall vertical window + top exhaust fan & solid white-tiled rear wall
 *   - Real Kitchen rear window with upper-left exhaust fan + silver diamond window grilles (窗花)
 *   - Real Master Bedroom high NW window with built-in HK window-type AC unit + concrete beam
 *   - Authentic HK honey-teak chevron interior doors with classic round brass doorknobs
 *   - Accurate 2D wall/door collider export for true 1:1 human walkthrough physics
 */

export function buildArchitecture(mats) {
  const root = new THREE.Group();
  root.name = 'ArchitectureRoot';

  const cutawayGroups = { NW: new THREE.Group(), NE: new THREE.Group(), SW: new THREE.Group(), SE: new THREE.Group() };
  const cutawayStubs = { NW: new THREE.Group(), NE: new THREE.Group(), SW: new THREE.Group(), SE: new THREE.Group() };
  for (const k of ['NW', 'NE', 'SW', 'SE']) {
    cutawayGroups[k].name = `Cutaway_${k}`;
    cutawayStubs[k].name = `Stub_${k}`;
    cutawayStubs[k].visible = false;
    root.add(cutawayGroups[k]);
    root.add(cutawayStubs[k]);
  }

  const interiorGroup = new THREE.Group();
  interiorGroup.name = 'InteriorStructure';
  root.add(interiorGroup);

  const ceilingGroup = new THREE.Group();
  ceilingGroup.name = 'CeilingSystem';
  root.add(ceilingGroup);

  const interactiveDoors = [];
  // 2D static wall collision boxes: { x0, x1, z0, z1, doorRef? }
  const wallColliders = [];

  function addBox(parent, w, h, d, x, y, z, mat, castShadow = true, receiveShadow = true) {
    if (w <= 0.001 || h <= 0.001 || d <= 0.001) return null;
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = castShadow;
    mesh.receiveShadow = receiveShadow;
    parent.add(mesh);
    return mesh;
  }

  function addExtWallBox(parent, w, h, d, x, y, z, faceExt, intMat = mats.plasterWall, extMat = mats.extConcrete) {
    if (w <= 0.001 || h <= 0.001 || d <= 0.001) return null;
    const mArr = [
      faceExt === 'E' ? extMat : intMat,
      faceExt === 'W' ? extMat : intMat,
      mats.cutawayCap,
      mats.slabEdge,
      faceExt === 'S' ? extMat : intMat,
      faceExt === 'N' ? extMat : intMat,
    ];
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mArr);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  // =========================================================================
  // 1. STRUCTURAL FLOOR SLABS & REAL PER-ROOM FLOORING
  // =========================================================================
  const slabH = ARCH.H_SLAB;
  addBox(interiorGroup, ARCH.W, slabH, ARCH.D_MAIN, ARCH.W / 2, -slabH / 2 - 0.002, ARCH.D_MAIN / 2, mats.slabEdge);
  const rearW = (ARCH.X_BED2_WALL + ARCH.T_INT / 2) - (ARCH.X_BED_WALL - ARCH.T_INT / 2);
  const rearCX = (ARCH.X_BED_WALL - ARCH.T_INT / 2) + rearW / 2;
  addBox(interiorGroup, rearW, slabH, ARCH.D_REAR, rearCX, -slabH / 2 - 0.002, -ARCH.D_REAR / 2, mats.slabEdge);
  const balcW = ARCH.X_BALC_R - (ARCH.X_BED_WALL - ARCH.T_INT / 2);
  const balcCX = (ARCH.X_BED_WALL - ARCH.T_INT / 2) + balcW / 2;
  addBox(
    interiorGroup, balcW, slabH - 0.035, ARCH.D_BALCONY, balcCX,
    ARCH.BALCONY_DROP - (slabH - 0.035) / 2 - 0.002, ARCH.D_MAIN + ARCH.D_BALCONY / 2, mats.extConcrete
  );

  function addFloorFinish(x0, x1, z0, z1, y, mat, repScale = 0.5) {
    const w = x1 - x0, d = z1 - z0;
    const geo = new THREE.PlaneGeometry(w, d);
    const uv = geo.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w * repScale, uv.getY(i) * d * repScale);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set((x0 + x1) / 2, y, (z0 + z1) / 2);
    mesh.receiveShadow = true;
    interiorGroup.add(mesh);
    return mesh;
  }

  // Living, Dining, Bed 1, Bed 2: Warm Natural Oak
  addFloorFinish(ROOMS.bed1.x0 - 0.02, ROOMS.bed1.x1 + 0.06, ROOMS.bed1.z0 - 0.02, ROOMS.bed1.z1 + 0.02, 0.001, mats.oakFloor, 0.38);
  addFloorFinish(ROOMS.bed2.x0 - 0.06, ROOMS.bed2.x1 + 0.02, ROOMS.bed2.z0 - 0.02, ROOMS.bed2.z1 + 0.02, 0.001, mats.oakFloor, 0.38);
  addFloorFinish(ROOMS.living.x0 - 0.04, ROOMS.living.x1 + 0.04, ROOMS.living.z0 - 0.02, ROOMS.living.z1 + 0.02, 0.001, mats.oakFloor, 0.38);
  addFloorFinish(ROOMS.dining.x0 - 0.02, ROOMS.dining.x1 + 0.02, ROOMS.dining.z0 - 0.02, ROOMS.dining.z1 + 0.02, 0.001, mats.oakFloor, 0.38);

  // REAL PHOTO 4 MATCH: Master Bedroom glossy warm amber-honey teak wood strip floor!
  addFloorFinish(ROOMS.master.x0 - 0.02, ROOMS.master.x1 + 0.06, ROOMS.master.z0 - 0.02, ROOMS.master.z1 + 0.02, 0.0015, mats.teakStripFloor, 0.55);

  // REAL PHOTOS 2 & 3 MATCH: Bathroom warm terracotta 25x25cm ceramic tiles!
  addFloorFinish(ROOMS.bath.x0 - 0.02, ROOMS.bath.x1 + 0.02, ROOMS.bath.z0 - 0.02, ROOMS.bath.z1 + 0.05, 0.002, mats.bathTerracottaFloor, 0.96);
  addBox(interiorGroup, 0.76, 0.015, 0.12, 3.29, 0.007, ARCH.Z_KIT_BOT, mats.marbleWall, false, true);

  // REAL PHOTO 1 MATCH: Kitchen glossy cream/off-white 30x30cm ceramic tiles!
  addFloorFinish(ROOMS.kitchen.x0 - 0.02, ROOMS.kitchen.x1 + 0.02, ROOMS.kitchen.z0 - 0.02, ROOMS.kitchen.z1 + 0.05, 0.002, mats.kitchenFloor, 0.84);
  addBox(interiorGroup, 0.78, 0.015, 0.12, 5.38, 0.007, ARCH.Z_KIT_BOT, mats.marbleWall, false, true);

  // Balcony Anti-Slip Outdoor Stone Tiles
  addFloorFinish(ROOMS.balcony.x0 - 0.02, ROOMS.balcony.x1 + 0.04, ROOMS.balcony.z0 - 0.04, ROOMS.balcony.z1 - 0.04, ARCH.BALCONY_DROP + 0.002, mats.balconyFloor, 0.85);
  addBox(interiorGroup, 2.34, 0.026, 0.14, 4.05, 0.006, ARCH.D_MAIN - 0.07, mats.aluminumDark, true, true);

  // =========================================================================
  // 2. WINDOW BUILDERS (Standard HK + Real Photo Kitchen/Bath/Master Windows!)
  // =========================================================================
  function buildHKWindow(parent, {
    axis, fixedCoord, start, end, sillY, headY, panels = 3,
    frosted = false, withHood = false, withSpandrel = true, withWindowAC = false,
    outSign = 1, customType = null
  }) {
    const span = end - start;
    const h = headY - sillY;
    const mid = (start + end) / 2;
    const midY = (sillY + headY) / 2;
    const frameT = 0.042;
    const frameD = 0.085;

    const grp = new THREE.Group();
    if (axis === 'X') {
      grp.position.set(mid, midY, fixedCoord);
    } else {
      grp.position.set(fixedCoord, midY, mid);
      grp.rotation.y = Math.PI / 2;
    }

    // Outer perimeter aluminum frame
    addBox(grp, span, frameT, frameD, 0, h / 2 - frameT / 2, 0, mats.aluminumSilver);
    addBox(grp, span, frameT, frameD, 0, -h / 2 + frameT / 2, 0, mats.aluminumSilver);
    addBox(grp, frameT, h, frameD, -span / 2 + frameT / 2, 0, 0, mats.aluminumSilver);
    addBox(grp, frameT, h, frameD, span / 2 - frameT / 2, 0, 0, mats.aluminumSilver);

    const innerW = span - frameT * 2;
    const innerH = h - frameT * 2;

    if (customType === 'masterNW') {
      // REAL PHOTO 4 MATCH: High compact Master Bedroom NW window with built-in beige Window AC on right!
      // Center vertical mullion splitting left glass pane & right AC bay
      addBox(grp, 0.036, innerH, frameD * 0.9, 0.02, 0, 0, mats.aluminumSilver);
      // Left half (note axis='Z' rotated +90° around Y: local +X maps to -Z, local -X maps to +Z!)
      // Looking toward -X from inside Master Bed, RIGHT on screen is -Z (local +X), LEFT is +Z (local -X)!
      // Left glass pane (local x: -innerW/2 -> 0.02)
      const leftW = innerW / 2 + 0.02;
      const gl = new THREE.Mesh(new THREE.PlaneGeometry(leftW, innerH), mats.clearGlass);
      gl.position.set(-innerW / 2 + leftW / 2, 0, 0);
      grp.add(gl);
      // Cute green star-shaped hanging charm at bottom-center latch (inside face of NW wall!)
      addBox(grp, 0.008, 0.16, 0.008, -0.06, -h / 2 - 0.08, 0.105, mats.towelBeige, false, false);
      const star = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.012, 8), mats.oliveThrow);
      star.rotation.x = Math.PI / 2;
      star.position.set(-0.06, -h / 2 - 0.19, 0.105);
      grp.add(star);
      addBox(grp, 0.022, 0.07, 0.015, -0.06, -h / 2 - 0.27, 0.105, mats.flagRed, false, false);

      // Right half (local x: 0.04 -> innerW/2): Authentic Beige HK Window-Type Air Conditioner!
      const acW = innerW / 2 - 0.05;
      const acH = innerH * 0.72;
      const acX = innerW / 2 - acW / 2 - 0.01;
      const acY = -innerH / 2 + acH / 2 + 0.01;
      // Upper small ventilation glass transom above window AC
      const topGl = new THREE.Mesh(new THREE.PlaneGeometry(acW, innerH - acH), mats.clearGlass);
      topGl.position.set(acX, innerH / 2 - (innerH - acH) / 2, 0);
      grp.add(topGl);
      addBox(grp, acW, 0.028, frameD * 0.8, acX, acY + acH / 2 + 0.014, 0, mats.aluminumSilver);
      // Window AC chassis (extends both slightly inward & outward!)
      const acMats = [
        mats.exhaustFanPlastic, mats.exhaustFanPlastic, mats.exhaustFanPlastic, mats.exhaustFanPlastic,
        mats.windowACFront, mats.acExteriorMetal, // +Z faces inward (+X world) because rotated +90 deg!
      ];
      const acBox = new THREE.Mesh(new THREE.BoxGeometry(acW, acH, 0.48), acMats);
      acBox.position.set(acX, acY, -0.14);
      acBox.castShadow = true;
      grp.add(acBox);
      // 3D Window AC fascia relief (local +Z >= 0.105 faces into Master Bedroom)
      const fZ = 0.106;
      // Outer raised beige bezel
      addBox(grp, acW, 0.022, 0.014, acX, acY + acH / 2 - 0.011, fZ, mats.exhaustFanPlastic, false, false);
      addBox(grp, acW, 0.026, 0.014, acX, acY - acH / 2 + 0.013, fZ, mats.exhaustFanPlastic, false, false);
      addBox(grp, 0.022, acH, 0.014, acX - acW / 2 + 0.011, acY, fZ, mats.exhaustFanPlastic, false, false);
      addBox(grp, 0.022, acH, 0.014, acX + acW / 2 - 0.011, acY, fZ, mats.exhaustFanPlastic, false, false);
      // Left 10 horizontal intake louver slats
      const louvW = acW * 0.62, louvX = acX - acW * 0.14;
      for (let s = 0; s < 10; s++) {
        const sy = acY - acH * 0.24 + (s / 9) * (acH * 0.64);
        addBox(grp, louvW, 0.008, 0.012, louvX, sy, fZ + 0.004, mats.exhaustFanPlastic, false, false);
      }
      // Right 5 vertical outlet vanes
      const vaneH = acH * 0.66, vaneY = acY + acH * 0.08;
      for (let v = 0; v < 5; v++) {
        const vx = acX + acW * 0.22 + (v / 4) * (acW * 0.20);
        addBox(grp, 0.007, vaneH, 0.012, vx, vaneY, fZ + 0.004, mats.exhaustFanPlastic, false, false);
      }
      // Bottom control strip with 3 rotary knobs
      addBox(grp, acW - 0.04, 0.055, 0.012, acX, acY - acH / 2 + 0.042, fZ + 0.002, mats.porcelainWhite, false, false);
      for (let k = 0; k < 3; k++) {
        const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.012, 0.014, 12), mats.aluminumDark);
        knob.rotation.x = Math.PI / 2;
        knob.position.set(acX - 0.08 + k * 0.08, acY - acH / 2 + 0.042, fZ + 0.012);
        grp.add(knob);
      }
      // AC Power cord looping to white UK 3-pin socket on right of window!
      addBox(grp, 0.09, 0.09, 0.02, span / 2 + 0.14, -h / 2 + 0.08, 0.09, mats.porcelainWhite, false, true);
      const cord = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.005, 8, 16, Math.PI), mats.porcelainWhite);
      cord.position.set(span / 2 + 0.04, -h / 2 + 0.08, 0.095);
      cord.rotation.z = Math.PI;
      grp.add(cord);

    } else if (customType === 'kitchenNE') {
      // REAL PHOTO 1 MATCH: Kitchen rear window with upper-left circular Exhaust Fan + HK silver diamond grilles!
      // Looking -Z from inside kitchen: LEFT is -X (local -X), RIGHT is +X (local +X).
      // Upper-left square exhaust fan housing (local x: -innerW/2 -> -0.18, y: 0.12 -> innerH/2)
      const fanS = 0.40;
      const fanX = -innerW / 2 + fanS / 2 + 0.01;
      const fanY = innerH / 2 - fanS / 2 - 0.01;
      addBox(grp, fanS, fanS, 0.09, fanX, fanY, 0.03, mats.exhaustFanPlastic);
      // Circular recessed fan blade shroud
      const fanShroud = new THREE.Mesh(new THREE.RingGeometry(0.14, 0.18, 24), mats.aluminumSilver);
      fanShroud.position.set(fanX, fanY, 0.078);
      grp.add(fanShroud);
      const fanHub = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.03, 18), mats.exhaustFanPlastic);
      fanHub.rotation.x = Math.PI / 2;
      fanHub.position.set(fanX, fanY, 0.072);
      grp.add(fanHub);
      for (let b = 0; b < 5; b++) {
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.045, 0.01), mats.exhaustFanPlastic);
        const ang = (b / 5) * Math.PI * 2;
        blade.position.set(fanX + Math.cos(ang) * 0.08, fanY + Math.sin(ang) * 0.08, 0.068);
        blade.rotation.z = ang;
        grp.add(blade);
      }

      // Main mullions + clear glazing
      addBox(grp, 0.034, innerH, frameD * 0.85, -innerW / 2 + fanS + 0.03, 0, 0, mats.aluminumSilver);
      addBox(grp, innerW, 0.032, frameD * 0.85, 0, innerH / 2 - fanS - 0.02, 0, mats.aluminumSilver);
      const gl = new THREE.Mesh(new THREE.PlaneGeometry(innerW, innerH), mats.clearGlass);
      grp.add(gl);

      // Authentic HK silver aluminum vertical & diamond security grilles (窗花) across lower window panes!
      const grilleY0 = -innerH / 2 + 0.02, grilleY1 = innerH / 2 - fanS - 0.04;
      const grilleH = grilleY1 - grilleY0, grilleYM = (grilleY0 + grilleY1) / 2;
      for (let i = 0; i < 8; i++) {
        const gx = -innerW / 2 + 0.08 + (i / 7) * (innerW - 0.16);
        addBox(grp, 0.012, grilleH, 0.012, gx, grilleYM, 0.035, mats.aluminumSilver, false, false);
      }
      // Subtle horizontal & diagonal diamond accent bars (exact match to Photo 1!)
      addBox(grp, innerW - 0.06, 0.012, 0.012, 0, grilleYM, 0.035, mats.aluminumSilver, false, false);
      for (const dx of [-0.36, 0.04, 0.34]) {
        const d1 = addBox(grp, 0.010, 0.24, 0.010, dx, grilleYM, 0.038, mats.aluminumSilver, false, false);
        d1.rotation.z = 0.55;
        const d2 = addBox(grp, 0.010, 0.24, 0.010, dx, grilleYM, 0.038, mats.aluminumSilver, false, false);
        d2.rotation.z = -0.55;
      }

    } else if (customType === 'bathNW') {
      // REAL PHOTOS 2 & 3 MATCH: Tall vertical Bathroom window on LEFT exterior wall with top circular Exhaust Fan!
      const fanH = 0.42;
      const fanY = innerH / 2 - fanH / 2;
      addBox(grp, innerW, fanH, 0.10, 0, fanY, 0.02, mats.exhaustFanPlastic);
      const fanRing = new THREE.Mesh(new THREE.RingGeometry(0.14, 0.18, 24), mats.aluminumDark);
      fanRing.position.set(0, fanY, 0.072);
      grp.add(fanRing);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.03, 16), mats.exhaustFanPlastic);
      hub.rotation.x = Math.PI / 2;
      hub.position.set(0, fanY, 0.068);
      grp.add(hub);
      // Lower frosted/clear casement glass
      addBox(grp, innerW, 0.034, frameD * 0.85, 0, innerH / 2 - fanH - 0.02, 0, mats.aluminumSilver);
      const lowH = innerH - fanH - 0.04;
      const gl = new THREE.Mesh(new THREE.PlaneGeometry(innerW, lowH), mats.frostedGlass);
      gl.position.set(0, -innerH / 2 + lowH / 2, 0);
      grp.add(gl);
      // Window sill ledge
      addBox(grp, span + 0.02, 0.03, 0.18, 0, -h / 2 - 0.012, 0.02, mats.bathWhiteWall, false, true);

    } else {
      // Standard HK Aluminum Casement/Sliding Window (Bed 1, Bed 2, Master SW)
      const transomY = h / 2 - 0.34;
      addBox(grp, innerW, 0.032, frameD * 0.85, 0, transomY, 0, mats.aluminumSilver);
      const panelW = innerW / panels;
      for (let i = 1; i < panels; i++) {
        addBox(grp, 0.036, innerH, frameD * 0.85, -innerW / 2 + i * panelW, 0, 0, mats.aluminumSilver);
      }
      for (let i = 0; i < panels; i++) {
        const px = -innerW / 2 + (i + 0.5) * panelW;
        addBox(grp, panelW - 0.04, 0.022, 0.04, px, -h / 2 + 0.07, 0.01 * outSign, mats.aluminumSilver, false, false);
        if (!frosted) {
          addBox(grp, 0.016, 0.075, 0.035, px + panelW * 0.36, -0.14, -0.045 * outSign, mats.chrome, false, false);
        }
      }
      const gl = new THREE.Mesh(new THREE.PlaneGeometry(innerW, innerH), frosted ? mats.frostedGlass : mats.clearGlass);
      grp.add(gl);
      // Interior stone window sill
      addBox(grp, span + 0.06, 0.032, 0.22, 0, -h / 2 - 0.014, -0.02 * outSign, mats.marbleWall);
    }

    // Exterior grey spandrel band below window (Signature Kung Lok Building facade)
    if (withSpandrel && sillY > 0.2 && !customType) {
      addBox(grp, span + 0.04, sillY - 0.06, 0.025, 0, -h / 2 - (sillY - 0.06) / 2 - 0.02, 0.095 * outSign, mats.extSpandrelGrey, false, true);
    }
    if (withHood) {
      const hoodD = 0.30, zOut = (0.09 + hoodD / 2) * outSign;
      addBox(grp, span + 0.14, 0.08, hoodD, 0, h / 2 + 0.04, zOut, mats.extConcrete);
      addBox(grp, span + 0.14, 0.08, hoodD, 0, -h / 2 - 0.04, zOut, mats.extConcrete);
      addBox(grp, 0.08, h + 0.16, hoodD, -span / 2 - 0.04, 0, zOut, mats.extConcrete);
      addBox(grp, 0.08, h + 0.16, hoodD, span / 2 + 0.04, 0, zOut, mats.extConcrete);
    }
    if (withWindowAC) {
      const acX = -span / 2 + 0.38, acY = -h / 2 - 0.24, acZ = 0.24 * outSign;
      addBox(grp, 0.62, 0.38, 0.38, acX, acY, acZ, mats.acExteriorMetal);
      addBox(grp, 0.56, 0.30, 0.02, acX, acY, acZ + 0.195 * outSign, mats.matteBlackMetal, false, false);
    }

    parent.add(grp);
  }

  // Segmented Exterior Wall Builder (also registers static wallColliders!)
  function buildExteriorWall({ side, axis, fixedMin, fixedMax, spanStart, spanEnd, openings = [], intMat = mats.plasterWall, extMat = mats.extConcrete, faceExt }) {
    const parent = cutawayGroups[side];
    const stubParent = cutawayStubs[side];
    const thick = fixedMax - fixedMin;
    const fixedMid = (fixedMin + fixedMax) / 2;
    const H = ARCH.H_CEIL;
    const sorted = [...openings].sort((a, b) => a.start - b.start);

    // Register 2D physical collision segments (skipping full-height doorways like balcony/entrance)
    let colCur = spanStart;
    for (const op of sorted) {
      if (op.sillY <= 0.05) {
        if (op.start > colCur) {
          wallColliders.push(axis === 'X'
            ? { x0: colCur, x1: op.start, z0: fixedMin, z1: fixedMax }
            : { x0: fixedMin, x1: fixedMax, z0: colCur, z1: op.start });
        }
        colCur = op.end;
      }
    }
    if (spanEnd > colCur) {
      wallColliders.push(axis === 'X'
        ? { x0: colCur, x1: spanEnd, z0: fixedMin, z1: fixedMax }
        : { x0: fixedMin, x1: fixedMax, z0: colCur, z1: spanEnd });
    }

    // Cutaway stubs
    let stubCursor = spanStart;
    for (const op of sorted) {
      if (op.sillY <= 0.05) {
        if (op.start > stubCursor) {
          const segL = op.start - stubCursor, segM = (stubCursor + op.start) / 2;
          if (axis === 'X') addExtWallBox(stubParent, segL, ARCH.H_CUTAWAY, thick, segM, ARCH.H_CUTAWAY / 2, fixedMid, faceExt, intMat, extMat);
          else addExtWallBox(stubParent, thick, ARCH.H_CUTAWAY, segL, fixedMid, ARCH.H_CUTAWAY / 2, segM, faceExt, intMat, extMat);
        }
        stubCursor = op.end;
      }
    }
    if (spanEnd > stubCursor) {
      const segL = spanEnd - stubCursor, segM = (stubCursor + spanEnd) / 2;
      if (axis === 'X') addExtWallBox(stubParent, segL, ARCH.H_CUTAWAY, thick, segM, ARCH.H_CUTAWAY / 2, fixedMid, faceExt, intMat, extMat);
      else addExtWallBox(stubParent, thick, ARCH.H_CUTAWAY, segL, fixedMid, ARCH.H_CUTAWAY / 2, segM, faceExt, intMat, extMat);
    }

    let cursor = spanStart;
    for (const op of sorted) {
      if (op.start > cursor) {
        const segL = op.start - cursor, segM = (cursor + op.start) / 2;
        if (axis === 'X') addExtWallBox(parent, segL, H, thick, segM, H / 2, fixedMid, faceExt, intMat, extMat);
        else addExtWallBox(parent, thick, H, segL, fixedMid, H / 2, segM, faceExt, intMat, extMat);
      }
      const opL = op.end - op.start, opM = (op.start + op.end) / 2;
      if (op.sillY > 0.001) {
        if (axis === 'X') addExtWallBox(parent, opL, op.sillY, thick, opM, op.sillY / 2, fixedMid, faceExt, intMat, extMat);
        else addExtWallBox(parent, thick, op.sillY, opL, fixedMid, op.sillY / 2, opM, faceExt, intMat, extMat);
      }
      if (op.headY < H - 0.001) {
        const lintelH = H - op.headY;
        if (axis === 'X') addExtWallBox(parent, opL, lintelH, thick, opM, op.headY + lintelH / 2, fixedMid, faceExt, intMat, extMat);
        else addExtWallBox(parent, thick, lintelH, opL, fixedMid, op.headY + lintelH / 2, opM, faceExt, intMat, extMat);
      }
      if (op.isWindow) {
        buildHKWindow(parent, {
          axis, fixedCoord: fixedMid, start: op.start, end: op.end,
          sillY: op.sillY, headY: op.headY, panels: op.panels || 3,
          frosted: !!op.frosted, withHood: !!op.withHood,
          withSpandrel: op.withSpandrel !== false, withWindowAC: !!op.withWindowAC,
          outSign: (faceExt === 'S' || faceExt === 'E') ? 1 : -1,
          customType: op.customType || null,
        });
      }
      cursor = op.end;
    }
    if (spanEnd > cursor) {
      const segL = spanEnd - cursor, segM = (cursor + spanEnd) / 2;
      if (axis === 'X') addExtWallBox(parent, segL, H, thick, segM, H / 2, fixedMid, faceExt, intMat, extMat);
      else addExtWallBox(parent, thick, H, segL, fixedMid, H / 2, segM, faceExt, intMat, extMat);
    }
  }

  // =========================================================================
  // 3. ALL EXTERIOR & PARTY WALLS (EXACT 1982 BLUEPRINT + REAL PHOTO WINDOWS)
  // =========================================================================
  const T = ARCH.T_EXT, TP = ARCH.T_PARTY;

  // 3A. NW Exterior Wall (Bed 1 window + REAL PHOTO 4 high Master Bed NW window with built-in Window AC!)
  buildExteriorWall({
    side: 'NW', axis: 'Z', fixedMin: 0, fixedMax: T, spanStart: 0, spanEnd: ARCH.D_MAIN, faceExt: 'W',
    openings: [
      { start: 1.38, end: 2.76, sillY: 0.90, headY: 2.20, isWindow: true, panels: 3, withHood: true },
      { start: 4.38, end: 5.64, sillY: 1.54, headY: 2.24, isWindow: true, customType: 'masterNW', withHood: true, withSpandrel: false },
    ],
  });
  // Master Bedroom horizontal concrete beam along upper NW wall (visible right above window in Photo 4!)
  addBox(cutawayGroups.NW, 0.14, 0.34, 3.24, T + 0.06, ARCH.H_CEIL - 0.17, 5.19, mats.plasterWall, true, true);

  // 3B. NE Exterior Wall — Bedroom 1
  buildExteriorWall({
    side: 'NE', axis: 'X', fixedMin: 0, fixedMax: T, spanStart: T, spanEnd: ARCH.X_BED_WALL - ARCH.T_INT / 2, faceExt: 'N',
    openings: [{ start: 0.46, end: 2.60, sillY: 0.90, headY: 2.20, isWindow: true, panels: 4, withWindowAC: true }],
  });
  addBox(cutawayGroups.NE, 2.55, 0.14, 0.36, 1.48, 0.07, -0.18, mats.extConcrete);

  // 3C. NE Rear Bump-out — REAL PHOTO BATHROOM & KITCHEN!
  // Bathroom LEFT exterior cheek (contains REAL tall bathroom window + top circular exhaust fan!)
  buildExteriorWall({
    side: 'NE', axis: 'Z',
    fixedMin: ARCH.X_BED_WALL - ARCH.T_INT / 2, fixedMax: ARCH.X_BED_WALL + ARCH.T_INT / 2 + 0.04,
    spanStart: -ARCH.D_REAR, spanEnd: T, faceExt: 'W', intMat: mats.bathWhiteWall,
    openings: [
      { start: -0.68, end: -0.02, sillY: 1.05, headY: 2.26, isWindow: true, customType: 'bathNW', withSpandrel: false },
    ],
  });
  // Kitchen RIGHT exterior cheek
  buildExteriorWall({
    side: 'NE', axis: 'Z',
    fixedMin: ARCH.X_BED2_WALL - ARCH.T_INT / 2 - 0.04, fixedMax: ARCH.X_BED2_WALL + ARCH.T_INT / 2,
    spanStart: -ARCH.D_REAR, spanEnd: T, faceExt: 'E', intMat: mats.kitchenWallTile,
  });
  // REAL PHOTOS 2 & 3 MATCH: Bathroom REAR wall is SOLID white-tiled wall (holds water heater & towel rail!)
  buildExteriorWall({
    side: 'NE', axis: 'X', fixedMin: -ARCH.D_REAR, fixedMax: -ARCH.D_REAR + T,
    spanStart: ARCH.X_BED_WALL - ARCH.T_INT / 2, spanEnd: ARCH.X_BATH_KIT, faceExt: 'N', intMat: mats.bathWhiteWall,
  });
  // REAL PHOTO 1 MATCH: Kitchen REAR window with upper-left Exhaust Fan + silver HK window grilles (窗花)!
  buildExteriorWall({
    side: 'NE', axis: 'X', fixedMin: -ARCH.D_REAR, fixedMax: -ARCH.D_REAR + T,
    spanStart: ARCH.X_BATH_KIT, spanEnd: ARCH.X_BED2_WALL + ARCH.T_INT / 2, faceExt: 'N', intMat: mats.kitchenWallTile,
    openings: [
      { start: 4.46, end: 5.72, sillY: 1.18, headY: 2.24, isWindow: true, customType: 'kitchenNE', withSpandrel: false },
    ],
  });
  addBox(cutawayGroups.NE, 1.56, 0.12, 0.28, 5.10, 0.06, -ARCH.D_REAR - 0.14, mats.extConcrete);

  // 3D. NE Exterior Wall — Bedroom 2
  buildExteriorWall({
    side: 'NE', axis: 'X', fixedMin: 0, fixedMax: T, spanStart: ARCH.X_BED2_WALL + ARCH.T_INT / 2, spanEnd: ARCH.W, faceExt: 'N',
    openings: [{ start: 6.26, end: 7.88, sillY: 0.90, headY: 2.20, isWindow: true, panels: 3, withWindowAC: true }],
  });
  addBox(cutawayGroups.NE, 1.95, 0.14, 0.34, 7.12, 0.07, -0.17, mats.extConcrete);

  // 3E. SE Party Wall (Main Entrance Doorway)
  buildExteriorWall({
    side: 'SE', axis: 'Z', fixedMin: ARCH.W - TP, fixedMax: ARCH.W, spanStart: T, spanEnd: ARCH.D_MAIN, faceExt: 'E',
    extMat: mats.extSpandrelGrey,
    openings: [{ start: 5.73, end: 6.67, sillY: 0, headY: ARCH.H_ENTRY_DOOR, isWindow: false }],
  });

  // 3F. SW Exterior Wall — Master Bedroom (3-panel window so center pane is completely mullion-free!)
  buildExteriorWall({
    side: 'SW', axis: 'X', fixedMin: ARCH.D_MAIN - T, fixedMax: ARCH.D_MAIN, spanStart: T, spanEnd: ARCH.X_BED_WALL + ARCH.T_INT / 2, faceExt: 'S',
    openings: [{ start: 0.46, end: 2.62, sillY: 0.88, headY: 2.22, isWindow: true, panels: 3, withWindowAC: false }],
  });

  // Master Bedroom SW Window Zebra Roller Blind (in cutawayGroups.SW, raised above eye level y=1.80 so view is unobstructed!)
  {
    const zbZ = ARCH.D_MAIN - 0.21;
    // White curved/boxed headrail cassette
    addBox(cutawayGroups.SW, 2.24, 0.10, 0.10, 1.54, 2.27, ARCH.D_MAIN - 0.23, mats.porcelainWhite, true, true);
    // Half-lowered zebra fabric plane (y: 1.80 -> 2.22)
    const zbFabric = new THREE.Mesh(new THREE.PlaneGeometry(2.18, 0.42), mats.zebraBlind);
    zbFabric.position.set(1.54, 2.01, zbZ);
    cutawayGroups.SW.add(zbFabric);
    // Silver bottom weight bar
    addBox(cutawayGroups.SW, 2.18, 0.03, 0.03, 1.54, 1.795, zbZ, mats.aluminumSilver, false, false);
    // Left-end pull bead chain hanging to y=1.20 (at x=0.47, right edge of window when looking from inside)
    const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 1.02, 8), mats.porcelainWhite);
    chain.position.set(0.47, 1.71, zbZ);
    cutawayGroups.SW.add(chain);
  }

  // Master Bedroom structural concrete beam along upper East wall (visible above door & calendar in real photo)
  addBox(interiorGroup, 0.20, 0.32, 3.235, ROOMS.master.x1 - 0.09, ARCH.H_CEIL - 0.16, 5.188, mats.plasterWall, true, true);

  // 3G. SW Balcony Sliding Glass Opening
  buildExteriorWall({
    side: 'SW', axis: 'X', fixedMin: ARCH.D_MAIN - T, fixedMax: ARCH.D_MAIN, spanStart: ARCH.X_BED_WALL + ARCH.T_INT / 2, spanEnd: ARCH.X_BALC_R, faceExt: 'S',
    openings: [{ start: 2.91, end: 5.20, sillY: 0, headY: ARCH.H_BALCONY_DOOR, isWindow: false }],
  });

  // 3H. SW Party Wall — Dining / Entrance
  buildExteriorWall({
    side: 'SW', axis: 'X', fixedMin: ARCH.D_MAIN - T, fixedMax: ARCH.D_MAIN, spanStart: ARCH.X_BALC_R, spanEnd: ARCH.W - TP, faceExt: 'S',
    extMat: mats.extSpandrelGrey,
  });

  // =========================================================================
  // 4. RECESSED BALCONY (露台) & RAILING COLLIDERS
  // =========================================================================
  const balcGrp = cutawayGroups.SW;
  const balcZ0 = ARCH.D_MAIN, balcZ1 = ARCH.D_MAIN + ARCH.D_BALCONY;
  const doorSpan = 5.20 - 2.91, bDoorH = ARCH.H_BALCONY_DOOR, bDoorZ = ARCH.D_MAIN - 0.08;

  addBox(balcGrp, doorSpan, 0.055, 0.12, 4.055, bDoorH - 0.027, bDoorZ, mats.aluminumDark);
  addBox(balcGrp, 0.055, bDoorH, 0.12, 2.937, bDoorH / 2, bDoorZ, mats.aluminumDark);
  addBox(balcGrp, 0.055, bDoorH, 0.12, 5.173, bDoorH / 2, bDoorZ, mats.aluminumDark);

  const leafW = (doorSpan - 0.11) / 3;
  // Left & right fixed glass leaves + center leaf slid open so you can literally walk onto the balcony!
  for (const lf of [
    { cx: 2.965 + leafW * 0.5, zOff: -0.025 },
    { cx: 2.965 + leafW * 0.85, zOff: 0.025 }, // Slid wide open to the left!
    { cx: 2.965 + leafW * 2.5, zOff: -0.025 },
  ]) {
    const lg = new THREE.Group();
    lg.position.set(lf.cx, bDoorH / 2, bDoorZ + lf.zOff);
    addBox(lg, leafW + 0.02, 0.045, 0.036, 0, bDoorH / 2 - 0.04, 0, mats.aluminumDark);
    addBox(lg, leafW + 0.02, 0.055, 0.036, 0, -bDoorH / 2 + 0.04, 0, mats.aluminumDark);
    addBox(lg, 0.042, bDoorH - 0.08, 0.036, -leafW / 2 + 0.02, 0, 0, mats.aluminumDark);
    addBox(lg, 0.042, bDoorH - 0.08, 0.036, leafW / 2 - 0.02, 0, 0, mats.aluminumDark);
    lg.add(new THREE.Mesh(new THREE.PlaneGeometry(leafW - 0.06, bDoorH - 0.14), mats.clearGlass));
    addBox(lg, 0.016, 0.28, 0.055, leafW / 2 - 0.06, -0.1, 0, mats.chrome, false, false);
    balcGrp.add(lg);
  }
  // Colliders for the closed left/right balcony glass panes (leaving wide 1.1m walk-through opening in center!)
  wallColliders.push({ x0: 2.85, x1: 3.65, z0: ARCH.D_MAIN - 0.14, z1: ARCH.D_MAIN + 0.02 });
  wallColliders.push({ x0: 4.60, x1: 5.28, z0: ARCH.D_MAIN - 0.14, z1: ARCH.D_MAIN + 0.02 });

  // Balcony Parapet & Balustrade
  addExtWallBox(balcGrp, 0.14, ARCH.H_CEIL, ARCH.D_BALCONY, ARCH.X_BALC_R - 0.03, ARCH.H_CEIL / 2 - 0.02, (balcZ0 + balcZ1) / 2, 'W', mats.extConcrete, mats.extConcrete);
  addBox(interiorGroup, 0.10, 0.26, ARCH.D_BALCONY, ARCH.X_BED_WALL, ARCH.BALCONY_DROP + 0.13, (balcZ0 + balcZ1) / 2, mats.extConcrete);
  addBox(interiorGroup, balcW, 0.26, 0.12, balcCX, ARCH.BALCONY_DROP + 0.13, balcZ1 - 0.06, mats.extConcrete);
  addBox(interiorGroup, balcW + 0.02, 0.34, 0.025, balcCX, ARCH.BALCONY_DROP + 0.04, balcZ1 + 0.01, mats.extSpandrelGrey, false, true);

  const railTopY = 1.10;
  addBox(interiorGroup, balcW - 0.04, 0.045, 0.065, balcCX, railTopY, balcZ1 - 0.06, mats.aluminumDark);
  addBox(interiorGroup, 0.065, 0.045, ARCH.D_BALCONY - 0.06, ARCH.X_BED_WALL, railTopY, (balcZ0 + balcZ1) / 2, mats.aluminumDark);
  addBox(interiorGroup, balcW - 0.08, 0.022, 0.03, balcCX, 0.30, balcZ1 - 0.06, mats.aluminumDark);
  for (let i = 0; i <= 14; i++) {
    const bx = ARCH.X_BED_WALL + 0.06 + (i / 14) * (balcW - 0.16);
    const isPost = (i === 0 || i === 14 || i === 7);
    addBox(interiorGroup, isPost ? 0.038 : 0.016, railTopY - 0.22, isPost ? 0.038 : 0.016, bx, (railTopY + 0.22) / 2, balcZ1 - 0.06, mats.aluminumDark);
  }
  for (let i = 1; i <= 5; i++) {
    const bz = balcZ0 + (i / 6) * (ARCH.D_BALCONY - 0.06);
    addBox(interiorGroup, 0.016, railTopY - 0.22, 0.016, ARCH.X_BED_WALL, (railTopY + 0.22) / 2, bz, mats.aluminumDark);
  }
  const balcGlass = new THREE.Mesh(new THREE.PlaneGeometry(balcW - 0.14, railTopY - 0.30), mats.clearGlass);
  balcGlass.position.set(balcCX, (railTopY + 0.30) / 2, balcZ1 - 0.085);
  interiorGroup.add(balcGlass);

  // Balcony physical perimeter colliders
  wallColliders.push({ x0: ARCH.X_BED_WALL - 0.08, x1: ARCH.X_BALC_R + 0.08, z0: balcZ1 - 0.12, z1: balcZ1 + 0.10 });
  wallColliders.push({ x0: ARCH.X_BED_WALL - 0.08, x1: ARCH.X_BED_WALL + 0.08, z0: balcZ0, z1: balcZ1 });
  wallColliders.push({ x0: ARCH.X_BALC_R - 0.10, x1: ARCH.X_BALC_R + 0.10, z0: balcZ0, z1: balcZ1 });

  // =========================================================================
  // 5. INTERIOR PARTITION WALLS & PHYSICAL COLLIDERS
  // =========================================================================
  const TI = ARCH.T_INT;

  function buildInteriorWall({ axis, fixedCoord, spanStart, spanEnd, doors = [], matA = mats.plasterWall, matB = mats.plasterWall }) {
    const H = ARCH.H_CEIL;
    const sorted = [...doors].sort((a, b) => a.start - b.start);

    function addPart(segStart, segEnd, y0, y1, addCol = false) {
      const len = segEnd - segStart, mid = (segStart + segEnd) / 2;
      const h = y1 - y0, my = (y0 + y1) / 2;
      if (len <= 0.001 || h <= 0.001) return;
      if (axis === 'X') {
        const mArr = [mats.plasterWall, mats.plasterWall, mats.cutawayCap, mats.cutawayCap, matB, matA];
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(len, h, TI), mArr);
        mesh.position.set(mid, my, fixedCoord);
        mesh.castShadow = true; mesh.receiveShadow = true;
        interiorGroup.add(mesh);
        if (addCol) wallColliders.push({ x0: segStart, x1: segEnd, z0: fixedCoord - TI / 2, z1: fixedCoord + TI / 2 });
      } else {
        const mArr = [matB, matA, mats.cutawayCap, mats.cutawayCap, mats.plasterWall, mats.plasterWall];
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(TI, h, len), mArr);
        mesh.position.set(fixedCoord, my, mid);
        mesh.castShadow = true; mesh.receiveShadow = true;
        interiorGroup.add(mesh);
        if (addCol) wallColliders.push({ x0: fixedCoord - TI / 2, x1: fixedCoord + TI / 2, z0: segStart, z1: segEnd });
      }
    }

    let cursor = spanStart;
    for (const d of sorted) {
      addPart(cursor, d.start, 0, H, true);
      addPart(d.start, d.end, d.height || ARCH.H_DOOR, H, false);
      cursor = d.end;
    }
    addPart(cursor, spanEnd, 0, H, true);
  }

  // 5A. Vertical Wall X = 2.81
  buildInteriorWall({
    axis: 'Z', fixedCoord: ARCH.X_BED_WALL, spanStart: ARCH.Z_KIT_BOT, spanEnd: ARCH.D_MAIN - T,
    doors: [
      { start: 1.78, end: 2.60, height: ARCH.H_DOOR },
      { start: 5.63, end: 6.45, height: ARCH.H_DOOR },
    ],
  });
  buildInteriorWall({
    axis: 'Z', fixedCoord: ARCH.X_BED_WALL, spanStart: T, spanEnd: ARCH.Z_KIT_BOT,
    matA: mats.plasterWall, matB: mats.bathWhiteWall,
  });

  // 5B. Vertical Wall X = 4.31 (Bathroom left = bathWhiteWall, Kitchen right = kitchenWallTile!)
  buildInteriorWall({
    axis: 'Z', fixedCoord: ARCH.X_BATH_KIT, spanStart: -ARCH.D_REAR + T, spanEnd: ARCH.Z_KIT_BOT,
    matA: mats.bathWhiteWall, matB: mats.kitchenWallTile,
  });

  // 5C. Vertical Wall X = 5.87 (Kitchen left = kitchenWallTile, Bed 2 right = plasterWall)
  buildInteriorWall({
    axis: 'Z', fixedCoord: ARCH.X_BED2_WALL, spanStart: T, spanEnd: ARCH.Z_KIT_BOT,
    matA: mats.kitchenWallTile, matB: mats.plasterWall,
  });
  buildInteriorWall({
    axis: 'Z', fixedCoord: ARCH.X_BED2_WALL, spanStart: ARCH.Z_KIT_BOT, spanEnd: ARCH.Z_MID,
    doors: [{ start: 1.78, end: 2.60, height: ARCH.H_DOOR }],
  });

  // 5D. Horizontal Wall Z = 1.70 (Bathroom & Kitchen doorways)
  buildInteriorWall({
    axis: 'X', fixedCoord: ARCH.Z_KIT_BOT, spanStart: ARCH.X_BED_WALL, spanEnd: ARCH.X_BATH_KIT,
    matA: mats.bathWhiteWall, matB: mats.plasterWall,
    doors: [{ start: 2.93, end: 3.65, height: ARCH.H_DOOR }],
  });
  buildInteriorWall({
    axis: 'X', fixedCoord: ARCH.Z_KIT_BOT, spanStart: ARCH.X_BATH_KIT, spanEnd: ARCH.X_BED2_WALL,
    matA: mats.kitchenWallTile, matB: mats.plasterWall,
    doors: [{ start: 5.01, end: 5.75, height: ARCH.H_DOOR }],
  });

  // 5E. Horizontal Wall Z = 3.51
  buildInteriorWall({ axis: 'X', fixedCoord: ARCH.Z_MID, spanStart: T, spanEnd: ARCH.X_BED_WALL });
  buildInteriorWall({ axis: 'X', fixedCoord: ARCH.Z_MID, spanStart: ARCH.X_BED2_WALL, spanEnd: ARCH.W - TP });

  // =========================================================================
  // 6. ALL 6 EXACT RC STRUCTURAL COLUMNS
  // =========================================================================
  for (const col of COLUMNS) {
    const w = col.x1 - col.x0, d = col.z1 - col.z0;
    const cx = (col.x0 + col.x1) / 2, cz = (col.z0 + col.z1) / 2;
    const targetParent = col.side === 'INT' ? interiorGroup : cutawayGroups[col.side];
    addBox(targetParent, w, ARCH.H_CEIL, d, cx, ARCH.H_CEIL / 2, cz, mats.plasterWall);
    if (col.side !== 'INT') addBox(cutawayStubs[col.side], w, ARCH.H_CUTAWAY, d, cx, ARCH.H_CUTAWAY / 2, cz, mats.plasterWall);
    wallColliders.push({ x0: col.x0, x1: col.x1, z0: col.z0, z1: col.z1 });
  }

  // =========================================================================
  // 7. TIMBER SKIRTING BOARDS
  // =========================================================================
  const skH = 0.09, skT = 0.016;
  addBox(interiorGroup, skT, skH, 2.98, ROOMS.living.x0 + skT / 2, skH / 2, 4.11, mats.skirtingWhite, false, true);
  addBox(interiorGroup, 1.84, skH, skT, 7.11, skH / 2, ROOMS.dining.z0 + skT / 2, mats.skirtingWhite, false, true);
  addBox(cutawayGroups.SE, skT, skH, 2.12, ROOMS.dining.x1 - skT / 2, skH / 2, 4.65, mats.skirtingWhite, false, true);
  addBox(interiorGroup, 2.38, skH, skT, 1.56, skH / 2, ROOMS.bed1.z1 - skT / 2, mats.skirtingWhite, false, true);
  addBox(interiorGroup, 2.38, skH, skT, 1.56, skH / 2, ROOMS.master.z0 + skT / 2, mats.teakFrame, false, true);
  // Master Bedroom teak skirting along W (x0), SW (z1) and E (x1, skipping door z: 5.60-6.48) walls
  const mSkH = 0.08, mSkT = 0.012;
  addBox(cutawayGroups.NW, mSkT, mSkH, 2.81, ROOMS.master.x0 + mSkT / 2, mSkH / 2, 4.975, mats.teakFrame, false, true);
  addBox(cutawayGroups.NW, mSkT, mSkH, 0.425, 0.36 + mSkT / 2, mSkH / 2, 6.5925, mats.teakFrame, false, true);
  addBox(cutawayGroups.SW, 2.39, mSkH, mSkT, 1.555, mSkH / 2, ROOMS.master.z1 - mSkT / 2, mats.teakFrame, false, true);
  addBox(interiorGroup, mSkT, mSkH, 2.03, ROOMS.master.x1 - mSkT / 2, mSkH / 2, 4.585, mats.teakFrame, false, true);
  addBox(interiorGroup, mSkT, mSkH, 0.325, ROOMS.master.x1 - mSkT / 2, mSkH / 2, 6.6425, mats.teakFrame, false, true);
  addBox(interiorGroup, 1.84, skH, skT, 7.11, skH / 2, ROOMS.bed2.z1 - skT / 2, mats.skirtingWhite, false, true);

  // =========================================================================
  // 8. AUTHENTIC HK HONEY-TEAK CHEVRON DOORS WITH CLASSIC ROUND BRASS KNOBS!
  // =========================================================================
  function buildDoor({ name, parent, axis, hingeX, hingeZ, width, height, swingDir, isEntry = false, initialOpenDeg = 86 }) {
    const frameThick = isEntry ? 0.22 : 0.145;
    const frameMat = isEntry ? mats.walnut : mats.teakFrame;
    const doorMat = isEntry ? mats.walnut : mats.teakChevronDoor;

    const frameGrp = new THREE.Group();
    const dirSign = swingDir.spanSign;
    const cx = axis === 'X' ? hingeX + dirSign * (width / 2) : hingeX;
    const cz = axis === 'Z' ? hingeZ + dirSign * (width / 2) : hingeZ;
    if (axis === 'X') {
      addBox(frameGrp, width + 0.08, 0.055, frameThick, cx, height + 0.02, cz, frameMat);
      addBox(frameGrp, 0.045, height, frameThick, hingeX - dirSign * 0.015, height / 2, cz, frameMat);
      addBox(frameGrp, 0.045, height, frameThick, hingeX + dirSign * (width + 0.015), height / 2, cz, frameMat);
    } else {
      addBox(frameGrp, frameThick, 0.055, width + 0.08, cx, height + 0.02, cz, frameMat);
      addBox(frameGrp, frameThick, height, 0.045, cx, height / 2, hingeZ - dirSign * 0.015, frameMat);
      addBox(frameGrp, frameThick, height, 0.045, cx, height / 2, hingeZ + dirSign * (width + 0.015), frameMat);
    }
    parent.add(frameGrp);

    const pivot = new THREE.Group();
    pivot.position.set(hingeX, 0, hingeZ);

    const leafThick = isEntry ? 0.052 : 0.042;
    const leafW = width - 0.01, leafH = height - 0.012;
    const leaf = new THREE.Group();

    addBox(
      leaf,
      axis === 'X' ? leafW : leafThick, leafH, axis === 'Z' ? leafW : leafThick,
      axis === 'X' ? dirSign * (leafW / 2) : 0, leafH / 2 + 0.006, axis === 'Z' ? dirSign * (leafW / 2) : 0,
      doorMat
    );

    // Classic HK Round Brass Doorknob (exact match to Photos 2 & 4!) or Smart Lock on Main Entrance
    const handleDist = leafW - 0.095;
    const hx = axis === 'X' ? dirSign * handleDist : 0;
    const hz = axis === 'Z' ? dirSign * handleDist : 0;
    if (isEntry) {
      for (const s of [-1, 1]) {
        const ox = axis === 'Z' ? s * (leafThick / 2 + 0.018) : 0;
        const oz = axis === 'X' ? s * (leafThick / 2 + 0.018) : 0;
        addBox(leaf, axis === 'Z' ? 0.024 : 0.068, 0.30, axis === 'X' ? 0.024 : 0.068, hx + ox, 1.02, hz + oz, mats.matteBlackMetal, false, false);
      }
      addBox(leaf, 0.062, 0.022, 0.022, 0, 1.54, dirSign * (leafW / 2), mats.brass, false, false);
    } else {
      for (const s of [-1, 1]) {
        const ox = axis === 'Z' ? s * (leafThick / 2 + 0.045) : 0;
        const oz = axis === 'X' ? s * (leafThick / 2 + 0.045) : 0;
        // Brass escutcheon rose plate
        const rose = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.012, 18), mats.brass);
        rose.position.set(hx + ox * 0.48, 0.98, hz + oz * 0.48);
        if (axis === 'Z') rose.rotation.z = Math.PI / 2;
        else rose.rotation.x = Math.PI / 2;
        leaf.add(rose);
        // Classic round brass doorknob sphere!
        const knob = new THREE.Mesh(new THREE.SphereGeometry(0.028, 16, 14), mats.brass);
        knob.position.set(hx + ox, 0.98, hz + oz);
        leaf.add(knob);
      }
      // Master Bedroom interior door back: brass 6-hook coat hanger rail at y=1.48
      if (name === '1號主人房門') {
        const railX = -(leafThick / 2) - 0.006;
        const railZ = dirSign * (leafW / 2);
        addBox(leaf, 0.012, 0.035, 0.42, railX, 1.48, railZ, mats.brass, false, false);
        for (let h = 0; h < 6; h++) {
          const hkZ = railZ - 0.175 + (h / 5) * 0.35;
          const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.028, 8), mats.brass);
          stem.rotation.z = Math.PI / 2;
          stem.position.set(railX - 0.016, 1.474, hkZ);
          leaf.add(stem);
          const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.004, 0.022, 8), mats.brass);
          tip.position.set(railX - 0.028, 1.484, hkZ);
          leaf.add(tip);
        }
      }
    }

    pivot.add(leaf);
    parent.add(pivot);

    const openRad = THREE.MathUtils.degToRad(swingDir.openAngleDeg);
    const initRad = THREE.MathUtils.degToRad(Math.sign(swingDir.openAngleDeg) * initialOpenDeg);
    pivot.rotation.y = initRad;

    const closedBox = axis === 'X'
      ? { x0: Math.min(hingeX, hingeX + dirSign * width), x1: Math.max(hingeX, hingeX + dirSign * width), z0: hingeZ - 0.08, z1: hingeZ + 0.08 }
      : { x0: hingeX - 0.08, x1: hingeX + 0.08, z0: Math.min(hingeZ, hingeZ + dirSign * width), z1: Math.max(hingeZ, hingeZ + dirSign * width) };

    const ctrl = {
      name, pivot,
      isOpen: initialOpenDeg > 25,
      closedAngle: 0, openAngle: openRad, targetAngle: initRad,
      closedBox,
      toggle() {
        this.isOpen = !this.isOpen;
        this.targetAngle = this.isOpen ? this.openAngle : this.closedAngle;
      },
    };
    leaf.traverse((obj) => { if (obj.isMesh) obj.userData.doorControl = ctrl; });
    interactiveDoors.push(ctrl);
  }

  buildDoor({ name: '玄關大門', parent: cutawayGroups.SE, axis: 'Z', hingeX: ARCH.W - TP + 0.04, hingeZ: 6.67, width: 0.94, height: ARCH.H_ENTRY_DOOR, swingDir: { spanSign: -1, openAngleDeg: 82 }, isEntry: true, initialOpenDeg: 0 });
  buildDoor({ name: '睡房1房門', parent: interiorGroup, axis: 'Z', hingeX: ARCH.X_BED_WALL - 0.03, hingeZ: 1.78, width: 0.82, height: ARCH.H_DOOR, swingDir: { spanSign: 1, openAngleDeg: -88 }, initialOpenDeg: 86 });
  buildDoor({ name: '1號主人房門', parent: interiorGroup, axis: 'Z', hingeX: ARCH.X_BED_WALL - 0.03, hingeZ: 6.45, width: 0.82, height: ARCH.H_DOOR, swingDir: { spanSign: -1, openAngleDeg: 86 }, initialOpenDeg: 82 });
  buildDoor({ name: '浴室門', parent: interiorGroup, axis: 'X', hingeX: 2.93, hingeZ: ARCH.Z_KIT_BOT - 0.03, width: 0.72, height: ARCH.H_DOOR, swingDir: { spanSign: 1, openAngleDeg: 86 }, initialOpenDeg: 84 });
  buildDoor({ name: '廚房門', parent: interiorGroup, axis: 'X', hingeX: 5.75, hingeZ: ARCH.Z_KIT_BOT - 0.03, width: 0.74, height: ARCH.H_DOOR, swingDir: { spanSign: -1, openAngleDeg: -88 }, initialOpenDeg: 86 });
  buildDoor({ name: '睡房2房門', parent: interiorGroup, axis: 'Z', hingeX: ARCH.X_BED2_WALL + 0.03, hingeZ: 1.78, width: 0.82, height: ARCH.H_DOOR, swingDir: { spanSign: 1, openAngleDeg: 88 }, initialOpenDeg: 86 });

  // =========================================================================
  // 9. CEILING SLAB + REAL PHOTO KITCHEN FLUORESCENT TUBE & BATH BULKHEAD!
  // =========================================================================
  const HC = ARCH.H_CEIL;
  addBox(ceilingGroup, ARCH.W, 0.14, ARCH.D_MAIN, ARCH.W / 2, HC + 0.07, ARCH.D_MAIN / 2, mats.ceilingWhite, false, true);
  addBox(ceilingGroup, rearW, 0.14, ARCH.D_REAR, rearCX, HC + 0.07, -ARCH.D_REAR / 2, mats.ceilingWhite, false, true);
  addBox(ceilingGroup, balcW, 0.14, ARCH.D_BALCONY, balcCX, HC - 0.02, ARCH.D_MAIN + ARCH.D_BALCONY / 2, mats.extConcrete);

  // REAL PHOTO 1 MATCH: Kitchen Bright Linear T8/LED Fluorescent Batten Tube parallel to rear window!
  addBox(ceilingGroup, 1.18, 0.045, 0.09, 5.09, HC - 0.025, -0.22, mats.porcelainWhite, false, false);
  addBox(ceilingGroup, 1.12, 0.032, 0.045, 5.09, HC - 0.052, -0.22, mats.fluorescentTube, false, false);

  // REAL PHOTO 2 MATCH: Bathroom Front Ceiling Bulkhead Beam + Bright Round LED + Wall-to-Wall Curved Drying Rod!
  addBox(ceilingGroup, 1.38, 0.28, 0.72, 3.56, HC - 0.14, 1.24, mats.ceilingWhite, false, true);
  const bathLed = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.025, 22), mats.fluorescentTube);
  bathLed.position.set(3.56, HC - 0.015, 0.15);
  ceilingGroup.add(bathLed);
  // Dark curved overhead drying pole across Bathroom (Photo 2!)
  const dryPole = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 1.38, 10), mats.matteBlackMetal);
  dryPole.rotation.z = Math.PI / 2;
  dryPole.position.set(3.56, HC - 0.30, 0.86);
  ceilingGroup.add(dryPole);

  // Living/Dining dropped structural beam & modern cove pelmet
  const coveH = 0.18, coveY = HC - coveH / 2;
  addBox(ceilingGroup, 0.28, 0.24, 3.24, 5.95, HC - 0.12, 5.18, mats.ceilingWhite);
  addBox(ceilingGroup, 0.32, coveH, 5.05, ROOMS.living.x0 + 0.16, coveY, 4.28, mats.ceilingWhite, false, true);
  addBox(ceilingGroup, 2.95, coveH, 0.30, 4.35, coveY, ROOMS.living.z0 + 0.15, mats.ceilingWhite, false, true);
  addBox(ceilingGroup, 2.50, coveH, 0.28, 4.10, coveY, ROOMS.living.z1 - 0.14, mats.ceilingWhite, false, true);
  addBox(ceilingGroup, 0.025, 0.025, 4.4, ROOMS.living.x0 + 0.32, HC - 0.15, 4.28, mats.coveLedEmissive, false, false);
  addBox(ceilingGroup, 2.05, coveH, 0.28, 7.00, coveY, ROOMS.dining.z0 + 0.14, mats.ceilingWhite, false, true);
  addBox(ceilingGroup, 0.28, coveH, 3.24, ROOMS.dining.x1 - 0.14, coveY, 5.18, mats.ceilingWhite, false, true);

  const bezelGeo = new THREE.CylinderGeometry(0.055, 0.055, 0.015, 18);
  const bulbGeo = new THREE.CylinderGeometry(0.040, 0.040, 0.018, 18);
  for (const [dx, dz] of [
    [3.04, 2.55], [3.04, 3.75], [3.04, 4.95], [3.04, 6.05],
    [4.25, 1.92], [5.35, 1.92], [4.05, 6.64],
    [6.55, 3.72], [7.55, 3.72], [7.88, 5.35], [7.45, 6.20],
    [4.05, 7.42], [1.48, 1.80], [1.48, 5.20], [7.00, 1.82],
  ]) {
    const isPelmet = (dx < 3.2 && dz > 2.2) || (dz > 1.75 && dz < 2.1 && dx > 3.5 && dx < 5.6) || (dx > 6.2 && dz > 3.58 && dz < 3.9);
    const dy = dz > 7.0 ? HC - 0.095 : (isPelmet ? HC - coveH - 0.005 : HC - 0.005);
    const bezel = new THREE.Mesh(bezelGeo, mats.skirtingWhite); bezel.position.set(dx, dy, dz); ceilingGroup.add(bezel);
    const bulb = new THREE.Mesh(bulbGeo, mats.downlightEmissive); bulb.position.set(dx, dy - 0.004, dz); ceilingGroup.add(bulb);
  }

  // =========================================================================
  // 10. CALIBRATED 1982 DEVELOPER BLUEPRINT OVERLAY
  // =========================================================================
  const bpTex = new THREE.TextureLoader().load('./assets/flat_a_blueprint_crop.png');
  bpTex.colorSpace = THREE.SRGBColorSpace;
  const bpPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(8.230, 8.874),
    new THREE.MeshBasicMaterial({ map: bpTex, transparent: true, opacity: 0.88, depthWrite: false })
  );
  bpPlane.rotation.x = -Math.PI / 2;
  bpPlane.position.set(4.115, 0.018, 3.522);
  bpPlane.visible = false;
  root.add(bpPlane);

  return {
    root,
    cutawayGroups,
    cutawayStubs,
    ceilingGroup,
    blueprintOverlay: bpPlane,
    interactiveDoors,
    wallColliders,
  };
}
