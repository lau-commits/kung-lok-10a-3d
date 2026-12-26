import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CSS2DRenderer } from 'three/addons/renderers/CSS2DRenderer.js';
import { ARCH, ROOMS, HUMAN_SCALE, CAMERA_PRESETS } from './config.js';
import { createMaterials } from './textures.js';
import { buildArchitecture } from './architecture.js';
import { buildFurniture } from './furniture.js';
import { setupEnvironment } from './environment.js';
import { buildDimensions } from './dimensions.js';

/**
 * Main Engine for 1:1 Photorealistic 3D Unit Viewer
 * Features true 1:1 human-scale walkthrough physics:
 *   - 47 deg natural human eye FOV (zero fisheye room stretching)
 *   - Real 2D cylindrical body collider (44cm shoulder width) against walls, closed doors & furniture
 *   - Authentic adult indoor walking speed (1.05 m/s walk / 1.65 m/s brisk) + 0.64m step cadence head-bob
 *   - Adjustable real human height (155cm - 188cm) synced with 3D 1:1 scale mannequin
 *   - Live 1:1 floorplan radar minimap showing exact body footprint, view cone, room name & distance walked
 */

const container = document.getElementById('canvas-container');
const scene = new THREE.Scene();

const isMobileViewport = () => window.innerWidth <= 768 || /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  powerPreference: 'high-performance',
  preserveDrawingBuffer: true,
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobileViewport() ? 1.5 : 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.04;
renderer.outputColorSpace = THREE.SRGBColorSpace;
container.appendChild(renderer.domElement);

// Auto-collapse right inspector on mobile screens so the 3D scene stays clean & unobstructed
if (window.innerWidth <= 768) {
  document.getElementById('inspector').classList.add('collapsed');
}

const labelRenderer = new CSS2DRenderer();
labelRenderer.setSize(window.innerWidth, window.innerHeight);
labelRenderer.domElement.style.position = 'fixed';
labelRenderer.domElement.style.inset = '0';
labelRenderer.domElement.style.pointerEvents = 'none';
labelRenderer.domElement.style.zIndex = '10';
document.body.appendChild(labelRenderer.domElement);

// Camera & OrbitControls
const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.06, 360);
camera.position.set(...CAMERA_PRESETS.dollhouse.pos);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.07;
controls.target.set(...CAMERA_PRESETS.dollhouse.target);
controls.maxPolarAngle = Math.PI * 0.495;
controls.minDistance = 0.4;
controls.maxDistance = 32;
controls.update();

// Build Subsystems
const mats = createMaterials();
const env = setupEnvironment(scene, renderer, mats);
const arch = buildArchitecture(mats);
const furn = buildFurniture(mats);
const dims = buildDimensions();

scene.add(arch.root);
scene.add(furn.root);
scene.add(dims);

// Application State
const state = {
  displayMode: 'furnished',
  lightingMode: 'day',
  smartCutaway: true,
  showCeiling: false,
  showHumanFigure: true,
  showLabels: true,
  showContext: true,
  activeCam: 'dollhouse',
  isFirstPerson: false,
  isInteriorCam: false,
  // Real 1:1 human walkthrough state
  humanHeightCm: HUMAN_SCALE.defaultHeightCm,
  eyeHeightM: (HUMAN_SCALE.defaultHeightCm / 100) * HUMAN_SCALE.eyeHeightRatio,
  walkDistanceM: 0,
  walkPhase: 0,
};

let camLerp = null;

// First-Person Controls State (Keyboard + Multi-Touch Virtual Joystick & Look)
const fpKeys = new Set();
const fpEuler = new THREE.Euler(0, 0, 0, 'YXZ');
let fpDragging = false;
let fpLookPointerId = null;
let fpPrevX = 0, fpPrevY = 0;

// Virtual Touch Joystick State (x: -1..1 right, y: -1..1 forward)
const joyInput = { x: 0, y: 0, pointerId: null };
const joyEl = document.getElementById('touch-joystick');
const joyKnob = document.getElementById('joy-knob');

function resetJoystick() {
  joyInput.x = 0;
  joyInput.y = 0;
  joyInput.pointerId = null;
  if (joyKnob) joyKnob.style.transform = 'translate(0px, 0px)';
}

if (joyEl) {
  const updateJoyFromEvent = (e) => {
    const rect = joyEl.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxR = rect.width * 0.36;
    let dx = e.clientX - cx;
    let dy = e.clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }
    joyKnob.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
    joyInput.x = dx / maxR;
    joyInput.y = -dy / maxR; // screen up -> move forward (+1)
  };
  joyEl.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    joyInput.pointerId = e.pointerId;
    joyEl.setPointerCapture(e.pointerId);
    updateJoyFromEvent(e);
  });
  joyEl.addEventListener('pointermove', (e) => {
    if (e.pointerId === joyInput.pointerId) {
      e.stopPropagation();
      updateJoyFromEvent(e);
    }
  });
  const endJoy = (e) => {
    if (e.pointerId === joyInput.pointerId) {
      e.stopPropagation();
      resetJoystick();
    }
  };
  joyEl.addEventListener('pointerup', endJoy);
  joyEl.addEventListener('pointercancel', endJoy);
}

// =========================================================================
// TRUE 1:1 HUMAN COLLISION SOLVER (2D Circle vs AABB with smooth sliding!)
// =========================================================================
function getActiveColliders() {
  const list = [...arch.wallColliders];
  // Add closed doors as solid barriers (open a door to walk right through!)
  for (const d of arch.interactiveDoors) {
    if (!d.isOpen && d.closedBox) list.push(d.closedBox);
  }
  // Add furniture colliders (only active loose colliders when furnished)
  for (const fc of furn.furnitureColliders) {
    if (!fc.isLoose || state.displayMode === 'furnished') list.push(fc);
  }
  return list;
}

function resolveHumanPosition(x, z, radius = HUMAN_SCALE.bodyRadius) {
  let rx = THREE.MathUtils.clamp(x, 0.20 + radius, ARCH.W - 0.22 - radius);
  let rz = THREE.MathUtils.clamp(z, -ARCH.D_REAR + 0.18 + radius, ARCH.D_MAIN + ARCH.D_BALCONY - 0.14 - radius);

  const boxes = getActiveColliders();
  // 2 relaxation passes cleanly handle inner corners without jitter
  for (let pass = 0; pass < 2; pass++) {
    for (const b of boxes) {
      const nearestX = Math.max(b.x0, Math.min(rx, b.x1));
      const nearestZ = Math.max(b.z0, Math.min(rz, b.z1));
      const dx = rx - nearestX;
      const dz = rz - nearestZ;
      const distSq = dx * dx + dz * dz;
      if (distSq < radius * radius) {
        if (distSq > 1e-8) {
          const dist = Math.sqrt(distSq);
          const push = radius - dist;
          rx += (dx / dist) * push;
          rz += (dz / dist) * push;
        } else {
          // Inside box center fallback: push out along smallest penetration axis
          const penL = Math.abs(rx - b.x0), penR = Math.abs(b.x1 - rx);
          const penT = Math.abs(rz - b.z0), penB = Math.abs(b.z1 - rz);
          const minP = Math.min(penL, penR, penT, penB);
          if (minP === penL) rx = b.x0 - radius;
          else if (minP === penR) rx = b.x1 + radius;
          else if (minP === penT) rz = b.z0 - radius;
          else rz = b.z1 + radius;
        }
      }
    }
  }
  return { x: rx, z: rz };
}

function detectCurrentRoom(x, z) {
  for (const r of Object.values(ROOMS)) {
    if (x >= r.x0 - 0.08 && x <= r.x1 + 0.08 && z >= r.z0 - 0.08 && z <= r.z1 + 0.08) {
      return r.nameZh;
    }
  }
  return '走廊 / 過道';
}

// =========================================================================
// LIVE 1:1 FLOORPLAN RADAR MINIMAP RENDERER
// =========================================================================
const radarCanvas = document.getElementById('walk-radar-canvas');
const radarCtx = radarCanvas.getContext('2d');
const radarRoomEl = document.getElementById('radar-room');
const radarDistEl = document.getElementById('radar-dist');

function drawWalkRadar() {
  if (!state.isFirstPerson) return;
  const W = radarCanvas.width, H = radarCanvas.height;
  radarCtx.clearRect(0, 0, W, H);

  const scale = 17.5; // pixels per meter
  const offX = 13;
  const offZ = 24;
  const mx = (x) => offX + x * scale;
  const mz = (z) => offZ + z * scale;

  // Draw rooms
  radarCtx.fillStyle = 'rgba(255, 255, 255, 0.06)';
  radarCtx.strokeStyle = 'rgba(229, 183, 105, 0.45)';
  radarCtx.lineWidth = 1.2;
  for (const r of Object.values(ROOMS)) {
    const x = mx(r.x0), y = mz(r.z0), w = (r.x1 - r.x0) * scale, h = (r.z1 - r.z0) * scale;
    radarCtx.fillRect(x, y, w, h);
    radarCtx.strokeRect(x, y, w, h);
  }
  // Tiny room codes
  radarCtx.fillStyle = 'rgba(210, 220, 232, 0.58)';
  radarCtx.font = '9px sans-serif';
  radarCtx.textAlign = 'center';
  radarCtx.fillText('睡1', mx(1.45), mz(1.85));
  radarCtx.fillText('主人', mx(1.45), mz(5.20));
  radarCtx.fillText('浴', mx(3.56), mz(0.45));
  radarCtx.fillText('廚', mx(5.08), mz(0.45));
  radarCtx.fillText('睡2', mx(6.98), mz(1.85));
  radarCtx.fillText('客廳', mx(4.35), mz(4.35));
  radarCtx.fillText('飯廳', mx(6.95), mz(5.10));
  radarCtx.fillText('露台', mx(4.05), mz(7.52));

  // Player exact 1:1 footprint (44cm shoulder circle) & live gaze cone
  const px = mx(camera.position.x), pz = mz(camera.position.z);
  const dir = new THREE.Vector3();
  camera.getWorldDirection(dir);
  const yaw = Math.atan2(dir.z, dir.x);

  // Field-of-view cone
  radarCtx.fillStyle = 'rgba(229, 183, 105, 0.26)';
  radarCtx.beginPath();
  radarCtx.moveTo(px, pz);
  radarCtx.arc(px, pz, 28, yaw - 0.52, yaw + 0.52);
  radarCtx.closePath();
  radarCtx.fill();

  // Exact 1:1 human body circle (radius = 0.22m * scale ≈ 3.85px)
  radarCtx.fillStyle = '#f5c770';
  radarCtx.beginPath();
  radarCtx.arc(px, pz, Math.max(4, HUMAN_SCALE.bodyRadius * scale), 0, Math.PI * 2);
  radarCtx.fill();
  radarCtx.strokeStyle = '#ffffff';
  radarCtx.lineWidth = 1.5;
  radarCtx.stroke();

  // Telemetry readout
  radarRoomEl.textContent = detectCurrentRoom(camera.position.x, camera.position.z);
  const steps = Math.round(state.walkDistanceM / HUMAN_SCALE.stepLength);
  radarDistEl.textContent = `${state.walkDistanceM.toFixed(1)} m · ${steps} 步`;
}

// =========================================================================
// CAMERA TRANSITIONS & FIRST-PERSON WALKTHROUGH
// =========================================================================
function setLightingMode(mode) {
  state.lightingMode = mode;
  document.querySelectorAll('#light-group .seg-btn').forEach((b) => b.classList.toggle('active', b.dataset.light === mode));
  env.setLightingMode(mode);
}

function applyCamPreset(key) {
  const preset = CAMERA_PRESETS[key];
  if (!preset) return;

  state.activeCam = key;
  state.isFirstPerson = !!preset.firstPerson;
  state.isInteriorCam = !!preset.interior;

  // Toggle ceiling, interior real exterior vista (adjacent E/G wing + real Kung Lok Rd photo), and human figure
  arch.ceilingGroup.visible = state.isInteriorCam;
  document.getElementById('chk-ceiling').checked = state.isInteriorCam;
  state.showCeiling = state.isInteriorCam;
  controls.maxPolarAngle = state.isInteriorCam ? Math.PI * 0.85 : Math.PI * 0.495;

  // Show real 10/F window photo & adjacent wing in interior/balcony/walkthrough views; keep dollhouse cleanly single-unit!
  env.setInteriorVistaVisible(state.isInteriorCam);

  // Hide 3D reference mannequin in First-Person walkthrough so you don't bump into yourself
  furn.humanScaleFigure.visible = state.showHumanFigure && !state.isFirstPerson && state.displayMode === 'furnished';

  // Auto-switch to crisp Night Real Photo lighting when selecting "主人房窗景" (Photos 5 & 6 are night views!)
  if (key === 'masterView' && state.lightingMode === 'day') {
    setLightingMode('night');
  }

  // Toggle Walkthrough HUD, Virtual Touch Joystick & Radar
  document.getElementById('fp-hud').classList.toggle('visible', state.isFirstPerson);
  document.getElementById('walk-radar-card').classList.toggle('visible', state.isFirstPerson);
  if (joyEl) joyEl.classList.toggle('visible', state.isFirstPerson);
  if (!state.isFirstPerson) resetJoystick();
  document.getElementById('compass-widget').style.opacity = state.isFirstPerson ? '0' : '1';
  controls.enabled = !state.isFirstPerson;

  dims.visible = !state.isInteriorCam && state.showLabels;

  document.querySelectorAll('#camera-dock .cam-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.cam === key);
  });

  const startPos = camera.position.clone();
  const endPos = new THREE.Vector3(...preset.pos);
  if (state.isFirstPerson) endPos.y = state.eyeHeightM;
  const startTarget = controls.target.clone();
  const endTarget = new THREE.Vector3(...preset.target);
  const startFov = camera.fov;
  const endFov = preset.fov || 46;

  camLerp = {
    startPos, endPos, startTarget, endTarget, startFov, endFov,
    t: 0, duration: 0.70,
    onDone() {
      if (state.isFirstPerson) {
        camera.lookAt(endTarget);
        fpEuler.setFromQuaternion(camera.quaternion, 'YXZ');
      }
    },
  };
}

// First-Person Keyboard & Mouse Look
window.addEventListener('keydown', (e) => {
  if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ShiftLeft', 'ShiftRight'].includes(e.code)) {
    fpKeys.add(e.code);
  }
});
window.addEventListener('keyup', (e) => fpKeys.delete(e.code));

renderer.domElement.addEventListener('pointerdown', (e) => {
  if (state.isFirstPerson && fpLookPointerId === null && e.pointerId !== joyInput.pointerId) {
    fpDragging = true;
    fpLookPointerId = e.pointerId;
    fpPrevX = e.clientX;
    fpPrevY = e.clientY;
  }
});
const endFpLook = (e) => {
  if (e.pointerId === fpLookPointerId) {
    fpDragging = false;
    fpLookPointerId = null;
  }
};
window.addEventListener('pointerup', endFpLook);
window.addEventListener('pointercancel', endFpLook);
window.addEventListener('pointermove', (e) => {
  if (state.isFirstPerson && fpDragging && e.pointerId === fpLookPointerId) {
    const dx = e.clientX - fpPrevX, dy = e.clientY - fpPrevY;
    fpPrevX = e.clientX; fpPrevY = e.clientY;
    const sens = e.pointerType === 'touch' ? 0.0046 : 0.0030;
    fpEuler.y -= dx * sens;
    fpEuler.x = THREE.MathUtils.clamp(fpEuler.x - dy * (sens * 0.85), -Math.PI * 0.38, Math.PI * 0.38);
    camera.quaternion.setFromEuler(fpEuler);
  }
  if (e.pointerType !== 'touch') handleDoorHover(e);
});

function updateFirstPerson(dt) {
  if (!state.isFirstPerson || camLerp) return;
  const isBrisk = fpKeys.has('ShiftLeft') || fpKeys.has('ShiftRight');
  const speed = (isBrisk ? HUMAN_SCALE.runSpeed : HUMAN_SCALE.walkSpeed) * dt;

  const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
  forward.y = 0; forward.normalize();
  const right = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion);
  right.y = 0; right.normalize();

  const move = new THREE.Vector3();
  if (fpKeys.has('KeyW') || fpKeys.has('ArrowUp')) move.add(forward);
  if (fpKeys.has('KeyS') || fpKeys.has('ArrowDown')) move.sub(forward);
  if (fpKeys.has('KeyD') || fpKeys.has('ArrowRight')) move.add(right);
  if (fpKeys.has('KeyA') || fpKeys.has('ArrowLeft')) move.sub(right);
  if (Math.hypot(joyInput.x, joyInput.y) > 0.08) {
    move.addScaledVector(forward, joyInput.y);
    move.addScaledVector(right, joyInput.x);
  }

  const isOnBalcony = camera.position.z > ARCH.D_MAIN;
  const floorOffset = isOnBalcony ? ARCH.BALCONY_DROP : 0;

  if (move.lengthSq() > 0) {
    const mag = Math.min(1, move.length());
    move.normalize().multiplyScalar(speed * mag);
    const oldX = camera.position.x, oldZ = camera.position.z;
    const resolved = resolveHumanPosition(oldX + move.x, oldZ + move.z);
    const stepDist = Math.hypot(resolved.x - oldX, resolved.z - oldZ);
    state.walkDistanceM += stepDist;
    state.walkPhase += (stepDist / HUMAN_SCALE.stepLength) * Math.PI;
    const bob = Math.sin(state.walkPhase * 2) * HUMAN_SCALE.bobAmplitude;
    camera.position.set(resolved.x, floorOffset + state.eyeHeightM + bob, resolved.z);
  } else {
    // Gently settle head bob back to true standing eye height
    const targetY = floorOffset + state.eyeHeightM;
    camera.position.y += (targetY - camera.position.y) * Math.min(1, dt * 8);
  }
}

// Human Height Slider Wiring
const heightSlider = document.getElementById('fp-height-slider');
const heightValEl = document.getElementById('fp-height-val');
const eyeValEl = document.getElementById('fp-eye-val');
heightSlider.addEventListener('input', () => {
  state.humanHeightCm = Number(heightSlider.value);
  state.eyeHeightM = (state.humanHeightCm / 100) * HUMAN_SCALE.eyeHeightRatio;
  heightValEl.textContent = `${state.humanHeightCm} cm`;
  eyeValEl.textContent = `${state.eyeHeightM.toFixed(2)}m`;
  // Scale 3D 1:1 mannequin figure proportionally too!
  const sc = state.humanHeightCm / 172;
  furn.humanScaleFigure.scale.set(sc, sc, sc);
});
document.getElementById('fp-reset-dist').addEventListener('click', () => {
  state.walkDistanceM = 0;
  state.walkPhase = 0;
});

// =========================================================================
// SMART CUTAWAY WALLS + CURTAIN SYNC
// =========================================================================
const unitCenter = new THREE.Vector3(ARCH.W / 2, 1.2, ARCH.D_MAIN / 2);
const wallNormals = {
  NW: new THREE.Vector3(-1, 0, 0), NE: new THREE.Vector3(0, 0, -1),
  SW: new THREE.Vector3(0, 0, 1), SE: new THREE.Vector3(1, 0, 0),
};

function updateSmartCutaway() {
  const enableCut = state.smartCutaway && !state.isInteriorCam && state.activeCam !== 'topdown';
  if (!enableCut) {
    for (const k of ['NW', 'NE', 'SW', 'SE']) {
      arch.cutawayGroups[k].visible = true;
      arch.cutawayStubs[k].visible = false;
      if (furn.curtainsBySide[k]) furn.curtainsBySide[k].forEach((c) => { c.visible = true; });
    }
    return;
  }
  const toCam = new THREE.Vector3().subVectors(camera.position, unitCenter);
  toCam.y = 0; toCam.normalize();
  for (const k of ['NW', 'NE', 'SW', 'SE']) {
    const facingCamera = wallNormals[k].dot(toCam) > 0.22;
    arch.cutawayGroups[k].visible = !facingCamera;
    arch.cutawayStubs[k].visible = facingCamera;
    if (furn.curtainsBySide[k]) furn.curtainsBySide[k].forEach((c) => { c.visible = !facingCamera; });
  }
}

// =========================================================================
// INTERACTIVE RAYCASTING FOR CLICK-TO-OPEN DOORS
// =========================================================================
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
const interactHint = document.getElementById('interact-hint');
let pointerDownXY = { x: 0, y: 0 };

function findDoorUnderPointer(event) {
  pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(event.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(arch.root.children, true);
  for (const h of hits) {
    if (h.object.userData && h.object.userData.doorControl) return h.object.userData.doorControl;
  }
  return null;
}

function handleDoorHover(e) {
  if (fpDragging) return;
  const door = findDoorUnderPointer(e);
  if (door) {
    renderer.domElement.style.cursor = 'pointer';
    interactHint.textContent = `點擊${door.isOpen ? '關閉' : '打開'} ${door.name}`;
    interactHint.classList.add('visible');
  } else {
    renderer.domElement.style.cursor = state.isFirstPerson ? 'grab' : 'default';
    interactHint.classList.remove('visible');
  }
}

renderer.domElement.addEventListener('pointerdown', (e) => { pointerDownXY = { x: e.clientX, y: e.clientY }; });
renderer.domElement.addEventListener('pointerup', (e) => {
  if (Math.hypot(e.clientX - pointerDownXY.x, e.clientY - pointerDownXY.y) < 5) {
    const door = findDoorUnderPointer(e);
    if (door) door.toggle();
  }
});

// =========================================================================
// UI WIRING & REFERENCE MODAL (REAL UPLOADED PHOTOS + 1982 BLUEPRINT)
// =========================================================================
function setDisplayMode(mode) {
  state.displayMode = mode;
  document.querySelectorAll('#mode-group .seg-btn').forEach((b) => b.classList.toggle('active', b.dataset.mode === mode));
  if (mode === 'furnished') {
    furn.looseFurnitureGroup.visible = true;
    furn.builtInsGroup.visible = true;
    furn.humanScaleFigure.visible = state.showHumanFigure && !state.isFirstPerson;
    arch.blueprintOverlay.visible = false;
  } else if (mode === 'shell') {
    furn.looseFurnitureGroup.visible = false;
    furn.builtInsGroup.visible = true;
    furn.humanScaleFigure.visible = state.showHumanFigure && !state.isFirstPerson;
    arch.blueprintOverlay.visible = false;
  } else if (mode === 'blueprint') {
    furn.looseFurnitureGroup.visible = false;
    furn.builtInsGroup.visible = true;
    furn.humanScaleFigure.visible = false;
    arch.blueprintOverlay.visible = true;
    if (state.isInteriorCam) applyCamPreset('topdown');
  }
}

document.querySelectorAll('#mode-group .seg-btn').forEach((btn) => btn.addEventListener('click', () => setDisplayMode(btn.dataset.mode)));
document.querySelectorAll('#light-group .seg-btn').forEach((btn) => btn.addEventListener('click', () => setLightingMode(btn.dataset.light)));
document.querySelectorAll('#camera-dock .cam-btn').forEach((btn) => btn.addEventListener('click', () => applyCamPreset(btn.dataset.cam)));

document.getElementById('chk-cutaway').addEventListener('change', (e) => { state.smartCutaway = e.target.checked; });
document.getElementById('chk-ceiling').addEventListener('change', (e) => { state.showCeiling = e.target.checked; arch.ceilingGroup.visible = state.showCeiling; });
document.getElementById('chk-human').addEventListener('change', (e) => {
  state.showHumanFigure = e.target.checked;
  furn.humanScaleFigure.visible = state.showHumanFigure && !state.isFirstPerson;
});
document.getElementById('chk-labels').addEventListener('change', (e) => { state.showLabels = e.target.checked; dims.visible = state.showLabels; });
document.getElementById('chk-context').addEventListener('change', (e) => { state.showContext = e.target.checked; env.contextGroup.visible = state.showContext; });
document.getElementById('inspector-toggle').addEventListener('click', () => document.getElementById('inspector').classList.toggle('collapsed'));

const refModal = document.getElementById('ref-modal');
const refImg = document.getElementById('ref-img');
const refCap = document.getElementById('ref-caption');
const refData = {
  realMaster: {
    src: './assets/real/real_master_wide.jpg',
    cap: '1號主人房全景實拍：西牆單人黑布藝床配高窗窗口冷氣、中間約 0.95 米寬柚木地板走道、東牆白色 A 字腳書桌配人體工學椅、北牆香港地圖、小圓几及東北角打印機。',
  },
  realMasterDoor: {
    src: './assets/real/real_master_door.jpg',
    cap: '1號主人房門側實拍：斜紋蜂蜜柚木房門配門背黃銅掛衣排鉤、東牆頂部橫樑、雙位橙燈開關、紅金「福」字 12 月掛曆及白框圓形掛鐘。',
  },
  realMasterBlind: {
    src: './assets/real/real_master_blind.jpg',
    cap: '1號主人房西南大窗實拍：米褐橫紋斑馬捲簾、胡桃木樹枝衣帽架、窗下淺木三層開放書架及角落四桶白色抽屜櫃。',
  },
  realMasterTop: {
    src: './assets/real/real_master_overhead.jpg',
    cap: '1號主人房俯視實拍：清晰展示床架、書桌、人體工學椅、四層白色網籃推車與柚木地板之間的真實空間比例。',
  },
  realView: {
    src: './assets/real/real_view_hd_src.jpg',
    cap: '1號主人房 SW 窗外高清實拍夜景（1702×1276 橫幅原圖）：左側為本廈相連凸出翼、下方為功樂道與閘口、正前方右側為碧麗苑停車場與住宅大廈，遠景清晰可見宏利廣場、橙色高樓與維港夜色。',
  },
  realKitchen: {
    src: './assets/real/real_kitchen.jpg',
    cap: '廚房實景原照：L 型黑麻石枱面配米黃光面廚櫃、西門子前置洗衣機、磨砂玻璃吊櫃、雙頭石油氣／煤氣爐配鑊與煲、鋁箔排風軟喉抽油煙機、抽氣扇、窗花、煤氣錶、掛牆環保袋與大包香米。',
  },
  realBath: {
    src: './assets/real/real_bath_wide.jpg',
    cap: '浴室實景原照：紅棕陶土方磚地板、左牆高窗配圓形抽氣扇、白色雲石門檻企缸配小方磚、牆掛熱水爐與灰白藍三色浴簾、掛牆弧形洗手盆配鏡面與酒店毛巾架。',
  },
  bp1982: {
    src: './assets/blueprint_1982.png',
    cap: '1982年 華光地產發展有限公司《二至十二樓平面圖》：27\'-0" × 25\'-11"，實用 678 平方呎。',
  },
  midland: {
    src: './assets/midland_10a.png',
    cap: '美聯物業《功樂大廈 10樓 A室》獨立單位平面圖。',
  },
};

document.getElementById('btn-open-ref').addEventListener('click', () => refModal.classList.add('open'));
document.getElementById('btn-close-ref').addEventListener('click', () => refModal.classList.remove('open'));
refModal.addEventListener('click', (e) => { if (e.target === refModal) refModal.classList.remove('open'); });
document.querySelectorAll('.modal-tabs .seg-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.modal-tabs .seg-btn').forEach((b) => b.classList.toggle('active', b === btn));
    const item = refData[btn.dataset.ref];
    refImg.src = item.src; refCap.textContent = item.cap;
  });
});

window.__KUNGLOK_APP__ = { applyCamPreset, setDisplayMode, setLightingMode };

arch.ceilingGroup.visible = state.showCeiling;
dims.visible = state.showLabels;
furn.humanScaleFigure.visible = state.showHumanFigure;

// =========================================================================
// MAIN LOOP
// =========================================================================
const clock = new THREE.Clock();
const compassDial = document.getElementById('compass-dial');

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);

  if (camLerp) {
    camLerp.t += dt / camLerp.duration;
    const raw = Math.min(camLerp.t, 1);
    const ease = raw < 0.5 ? 4 * raw * raw * raw : 1 - Math.pow(-2 * raw + 2, 3) / 2;
    camera.position.lerpVectors(camLerp.startPos, camLerp.endPos, ease);
    controls.target.lerpVectors(camLerp.startTarget, camLerp.endTarget, ease);
    const nextFov = THREE.MathUtils.lerp(camLerp.startFov, camLerp.endFov, ease);
    if (Math.abs(camera.fov - nextFov) > 0.01) { camera.fov = nextFov; camera.updateProjectionMatrix(); }
    if (state.isFirstPerson) camera.lookAt(controls.target);
    if (raw >= 1) {
      const done = camLerp.onDone; camLerp = null; if (done) done();
    }
  } else if (state.isFirstPerson) {
    updateFirstPerson(dt);
  } else {
    controls.update();
  }

  for (const d of arch.interactiveDoors) {
    d.pivot.rotation.y += (d.targetAngle - d.pivot.rotation.y) * Math.min(1, dt * 10);
  }

  updateSmartCutaway();
  drawWalkRadar();

  const camDir = new THREE.Vector3();
  camera.getWorldDirection(camDir);
  const camYaw = Math.atan2(camDir.x, -camDir.z);
  compassDial.style.transform = `rotate(${THREE.MathUtils.radToDeg(ARCH.NORTH_ANGLE_RAD - camYaw).toFixed(1)}deg)`;

  renderer.render(scene, camera);
  labelRenderer.render(scene, camera);
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  labelRenderer.setSize(window.innerWidth, window.innerHeight);
});

animate();
setTimeout(() => document.getElementById('loading-screen').classList.add('hidden'), 420);
