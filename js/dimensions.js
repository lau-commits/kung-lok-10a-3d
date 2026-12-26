import * as THREE from 'three';
import { CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';
import { ARCH, ROOMS } from './config.js';

/**
 * 1:1 Architectural Dimension Lines & Floating CSS2D Room Labels
 * Displays the exact calibrated imperial & metric dimensions from the 1982 Wah Kwong plan.
 */

export function buildDimensions() {
  const group = new THREE.Group();
  group.name = 'DimensionsAndLabels';

  const lineMat = new THREE.LineBasicMaterial({
    color: '#e5b769',
    transparent: true,
    opacity: 0.85,
  });

  function addDimLine(p1, p2, labelText, offset = 0.16) {
    const pts = [new THREE.Vector3(...p1), new THREE.Vector3(...p2)];
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    group.add(new THREE.Line(geo, lineMat));

    // End tick marks
    const dir = new THREE.Vector3().subVectors(pts[1], pts[0]).normalize();
    const perp = new THREE.Vector3(-dir.z, 0, dir.x).multiplyScalar(offset);
    for (const p of pts) {
      const tGeo = new THREE.BufferGeometry().setFromPoints([
        p.clone().add(perp),
        p.clone().sub(perp),
      ]);
      group.add(new THREE.Line(tGeo, lineMat));
    }

    const div = document.createElement('div');
    div.className = 'dim-label';
    div.textContent = labelText;
    const obj = new CSS2DObject(div);
    obj.position.set((p1[0] + p2[0]) / 2, p1[1] + 0.08, (p1[2] + p2[2]) / 2);
    group.add(obj);
  }

  const y = 0.05;
  // Overall Width: 27'-0" (8.23 m) cleanly above rear bump-out
  addDimLine([0, y, -1.78], [ARCH.W, y, -1.78], `27'-0" (8.23m)`);
  // Main Body Depth: 22'-11" (6.99 m) along left NW edge
  addDimLine([-0.92, y, 0], [-0.92, y, ARCH.D_MAIN], `22'-11" (6.99m)`);
  // Rear Bump-out Depth: 3'-0" (0.91 m)
  addDimLine([-0.92, y, -ARCH.D_REAR], [-0.92, y, 0], `3'-0" (0.91m)`);
  // Balcony Projection: 3'-2" (0.98 m) shifted cleanly clear of railing
  addDimLine([1.85, y, ARCH.D_MAIN], [1.85, y, ARCH.D_MAIN + ARCH.D_BALCONY], `3'-2" (0.98m)`);
  // Balcony Width: 7'-10" (2.39 m)
  addDimLine([ARCH.X_BED_WALL, y, ARCH.D_MAIN + ARCH.D_BALCONY + 0.56], [ARCH.X_BALC_R, y, ARCH.D_MAIN + ARCH.D_BALCONY + 0.56], `露台 7'-10"`);

  // Floating Room Badges (cleanly spaced to avoid overlapping dimension lines)
  const roomBadgePos = [
    { r: ROOMS.living, x: 4.35, y: 1.85, z: 4.35 },
    { r: ROOMS.dining, x: 6.95, y: 1.85, z: 4.88 },
    { r: ROOMS.master, x: 1.45, y: 1.85, z: 5.20 },
    { r: ROOMS.bed1, x: 1.45, y: 1.85, z: 1.85 },
    { r: ROOMS.bed2, x: 6.98, y: 1.85, z: 1.85 },
    { r: ROOMS.kitchen, x: 5.08, y: 1.85, z: 0.72 },
    { r: ROOMS.bath, x: 3.56, y: 1.85, z: 0.72 },
    { r: ROOMS.balcony, x: 4.05, y: 1.45, z: 7.48 },
  ];

  for (const item of roomBadgePos) {
    const div = document.createElement('div');
    div.className = 'room-label';
    div.innerHTML = `<div class="rl-name">${item.r.nameZh}</div><div class="rl-dim">${item.r.dimText}</div>`;
    const lbl = new CSS2DObject(div);
    lbl.position.set(item.x, item.y, item.z);
    group.add(lbl);
  }

  return group;
}
