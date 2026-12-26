import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { ARCH } from './config.js';

/**
 * Photorealistic Lighting, PMREM Reflections & REAL 10/F Master Bedroom Exterior Vista!
 * Integrates the user's real photographs of the view out of 10/F Flat A SW Window:
 *   - Real 3D Protruding Adjacent E/G Wing Wall (x = 5.28 -> 6.0, z = 6.985 -> 16.5) clad with
 *     the actual photographed facade + 3D AC condensers & pipes (true 3D parallax!)
 *   - Real High-Res Photographed Kwun Tong / Belleview Garden (碧麗苑) / Kung Lok Rd / Harbour
 *     backdrop curved gently across the SW exterior so looking out Master Bed SW window or Balcony
 *     recreates Photos 5 & 6 authentically!
 */

function createTowerFacadeTexture(night = false) {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = night ? '#1b2433' : '#b7c2cc';
  ctx.fillRect(0, 0, 256, 512);
  const cols = 6, rows = 24, cw = 256 / cols, ch = 512 / rows;
  let seed = 4410;
  const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  for (let r = 0; r < rows; r++) {
    ctx.fillStyle = night ? '#141c28' : '#9aa6b1';
    ctx.fillRect(0, r * ch + ch * 0.68, 256, ch * 0.32);
    for (let col = 0; col < cols; col++) {
      const lit = rand() > 0.52;
      ctx.fillStyle = night ? (lit ? (rand() > 0.35 ? '#ffd694' : '#c8def7') : '#121a26') : (lit ? '#6e8397' : '#536779');
      ctx.fillRect(col * cw + 5, r * ch + 3, cw - 10, ch * 0.56);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function setupEnvironment(scene, renderer, mats) {
  RectAreaLightUniformsLib.init();

  scene.fog = new THREE.FogExp2('#cfdce8', 0.0042);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.54;

  // =========================================================================
  // 1. PROCEDURAL SKY DOME
  // =========================================================================
  const skyUniforms = {
    topColor: { value: new THREE.Color('#4d83c2') },
    horizonColor: { value: new THREE.Color('#dce8f4') },
    bottomColor: { value: new THREE.Color('#b8c5d0') },
    sunDir: { value: new THREE.Vector3(-0.45, 0.58, 0.68).normalize() },
    sunColor: { value: new THREE.Color('#fff4db') },
  };
  const skyDome = new THREE.Mesh(
    new THREE.SphereGeometry(220, 32, 24),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: skyUniforms,
      vertexShader: `
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 topColor;
        uniform vec3 horizonColor;
        uniform vec3 bottomColor;
        uniform vec3 sunDir;
        uniform vec3 sunColor;
        varying vec3 vWorldPos;
        void main() {
          vec3 d = normalize(vWorldPos);
          float h = d.y;
          vec3 col = h >= 0.0
            ? mix(horizonColor, topColor, pow(clamp(h, 0.0, 1.0), 0.55))
            : mix(horizonColor, bottomColor, pow(clamp(-h, 0.0, 1.0), 0.48));
          float sunAmt = max(dot(d, normalize(sunDir)), 0.0);
          col += sunColor * (pow(sunAmt, 20.0) * 0.35 + pow(sunAmt, 220.0) * 1.1);
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    })
  );
  scene.add(skyDome);

  // =========================================================================
  // 2. 10/F REAL EXTERIOR VISTA (DIRECTLY FROM USER'S PHOTOS 5 & 6!)
  // =========================================================================
  const contextGroup = new THREE.Group();
  contextGroup.name = 'HorizonContext';

  const texLoader = new THREE.TextureLoader();

  // Studio-horizon floor far below (10/F ≈ 30m above Kung Lok Road)
  const groundMat = new THREE.MeshStandardMaterial({ color: '#9ba7b2', roughness: 0.96 });
  const ground = new THREE.Mesh(new THREE.CircleGeometry(200, 48), groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(4, -30, 4);
  contextGroup.add(ground);

  // --- REAL PHOTO WINDOW VIEW: Single Sharp Landscape Night Shot (real_view_hd_src.jpg) ---
  // Camera-projected plane at real camera angle (~69 deg HFOV, f≈1252px, pitched ~14 deg downward)
  // with smooth blurred/faded dark night-sky margins so zero seams or haze appear from any window angle!
  const realVistaGroup = new THREE.Group();
  realVistaGroup.name = 'RealSWVista';

  const viewCanvas = document.createElement('canvas');
  viewCanvas.width = 2302;
  viewCanvas.height = 1936;
  const vCtx = viewCanvas.getContext('2d');
  vCtx.fillStyle = '#14151d';
  vCtx.fillRect(0, 0, 2302, 1936);

  const viewTex = new THREE.CanvasTexture(viewCanvas);
  viewTex.colorSpace = THREE.SRGBColorSpace;
  viewTex.generateMipmaps = false;
  viewTex.minFilter = THREE.LinearFilter;
  viewTex.magFilter = THREE.LinearFilter;
  viewTex.anisotropy = renderer.capabilities.getMaxAnisotropy();

  const viewImg = new Image();
  viewImg.onload = () => {
    vCtx.fillStyle = '#14151d';
    vCtx.fillRect(0, 0, 2302, 1936);

    // Soft blurred edge-stretch into margins (L=300, R=300, T=460, B=200)
    vCtx.save();
    vCtx.filter = 'blur(8px)';
    vCtx.drawImage(viewImg, 0, 0, 2, 1276, 0, 460, 300, 1276);
    vCtx.drawImage(viewImg, 1700, 0, 2, 1276, 2002, 460, 300, 1276);
    vCtx.drawImage(viewImg, 0, 0, 1702, 2, 300, 0, 1702, 460);
    vCtx.drawImage(viewImg, 0, 1274, 1702, 2, 300, 1736, 1702, 200);
    vCtx.restore();

    // Crisp un-blurred 1702x1276 source photograph in exact center-lower region
    vCtx.filter = 'none';
    vCtx.drawImage(viewImg, 300, 460);

    // Smooth dark night-sky fade gradients over each margin
    const topGrad = vCtx.createLinearGradient(0, 490, 0, 120);
    topGrad.addColorStop(0, 'rgba(20, 21, 29, 0)');
    topGrad.addColorStop(1, 'rgba(20, 21, 29, 1)');
    vCtx.fillStyle = topGrad;
    vCtx.fillRect(0, 0, 2302, 490);

    const botGrad = vCtx.createLinearGradient(0, 1720, 0, 1936);
    botGrad.addColorStop(0, 'rgba(20, 21, 29, 0)');
    botGrad.addColorStop(1, 'rgba(20, 21, 29, 1)');
    vCtx.fillStyle = botGrad;
    vCtx.fillRect(0, 1720, 2302, 216);

    const leftGrad = vCtx.createLinearGradient(315, 0, 0, 0);
    leftGrad.addColorStop(0, 'rgba(20, 21, 29, 0)');
    leftGrad.addColorStop(1, 'rgba(20, 21, 29, 1)');
    vCtx.fillStyle = leftGrad;
    vCtx.fillRect(0, 0, 315, 1936);

    const rightGrad = vCtx.createLinearGradient(1987, 0, 2302, 0);
    rightGrad.addColorStop(0, 'rgba(20, 21, 29, 0)');
    rightGrad.addColorStop(1, 'rgba(20, 21, 29, 1)');
    vCtx.fillStyle = rightGrad;
    vCtx.fillRect(1987, 0, 315, 1936);

    viewTex.needsUpdate = true;
  };
  viewImg.src = './assets/real/real_view_hd_src.jpg';

  const skylineMat = new THREE.MeshBasicMaterial({
    map: viewTex,
    toneMapped: false,
    fog: false,
    side: THREE.FrontSide,
    color: new THREE.Color('#ffffff'),
  });

  // Perspective camera-projection plane (D=30m, f=1252px, pitched 0.15 rad down from window V so gate & street appear cleanly above sill)
  const D = 30;
  const pxToM = D / 1252;
  const viewGroup = new THREE.Group();
  viewGroup.position.set(1.54, 1.45, 6.90);
  viewGroup.rotation.set(0.15, 0, 0, 'YXZ');

  const realSkylineMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(2302 * pxToM, 1936 * pxToM),
    skylineMat
  );
  realSkylineMesh.rotation.y = Math.PI;
  realSkylineMesh.position.set(0, 130 * pxToM, D);
  viewGroup.add(realSkylineMesh);
  realVistaGroup.add(viewGroup);

  // Kept unattached (photo already contains the real adjacent E/G wing cleanly with zero parallax seam!)
  const egWingGroup = new THREE.Group();
  egWingGroup.name = 'AdjacentEGWing';

  const egTex = texLoader.load('./assets/real/real_eg_wing.jpg');
  egTex.colorSpace = THREE.SRGBColorSpace;
  egTex.anisotropy = 8;

  const egWallFaceMat = new THREE.MeshStandardMaterial({
    map: egTex,
    roughness: 0.72,
    metalness: 0.04,
    fog: false,
    emissiveMap: egTex,
    emissive: new THREE.Color('#ffffff'),
    emissiveIntensity: 0.45,
  });
  const egWallSideMat = new THREE.MeshStandardMaterial({ color: '#7c8288', roughness: 0.9, fog: false });
  const egWall = new THREE.Mesh(
    new THREE.BoxGeometry(1.4, 24.0, 9.6),
    [egWallSideMat, egWallFaceMat, egWallSideMat, egWallSideMat, egWallSideMat, egWallSideMat]
  );
  egWall.position.set(6.02, -3.5, 12.78);
  egWingGroup.add(egWall);

  contextGroup.add(realVistaGroup);

  // --- NE Distant Backdrop: Crocodile Hill (鱷魚山) softly wooded hillside ridge ---
  const hillMat = new THREE.MeshStandardMaterial({ color: '#587559', roughness: 0.96 });
  const hillMatFar = new THREE.MeshStandardMaterial({ color: '#6b856e', roughness: 0.96 });
  for (const [rx, ry, rz, rad, h, sx, sy, sz, mat] of [
    [4, -18, -76, 56, 36, 2.4, 1.0, 0.9, hillMat],
    [-48, -20, -64, 48, 32, 1.9, 1.0, 0.9, hillMat],
    [54, -20, -68, 52, 34, 1.8, 1.0, 0.9, hillMatFar],
  ]) {
    const m = new THREE.Mesh(new THREE.ConeGeometry(rad, h, 32), mat);
    m.scale.set(sx, sy, sz);
    m.position.set(rx, ry, rz);
    contextGroup.add(m);
  }

  // Side NW/SE distant towers so looking out NW Master/Bed1 windows shows real HK high-rises too
  const dayFacadeTex = createTowerFacadeTexture(false);
  const nightFacadeTex = createTowerFacadeTexture(true);
  const towerMat = new THREE.MeshStandardMaterial({
    map: dayFacadeTex, roughness: 0.72, metalness: 0.12,
    emissive: new THREE.Color('#ffcf86'), emissiveMap: nightFacadeTex, emissiveIntensity: 0.0,
  });
  for (const [bx, bz, bw, bh, bd] of [
    [-58, 12, 14, 58, 12], [-66, 38, 15, 68, 12], [-52, -16, 13, 52, 12],
    [64, 38, 15, 66, 12], [68, 12, 14, 58, 12],
  ]) {
    const tower = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), towerMat);
    tower.position.set(bx, -30 + bh / 2, bz);
    contextGroup.add(tower);
  }

  scene.add(contextGroup);

  // =========================================================================
  // 3. LIGHTING: SUN + HEMI + WINDOW PORTALS + REAL INTERIOR FIXTURE LIGHTS
  // =========================================================================
  const hemiLight = new THREE.HemisphereLight('#deeeff', '#927f6a', 0.65);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight('#fff6e5', 2.25);
  sunLight.position.set(-9.5, 14.5, 13.5);
  sunLight.target.position.set(4.1, 0.8, 3.6);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.near = 2;
  sunLight.shadow.camera.far = 38;
  sunLight.shadow.camera.left = -8.5;
  sunLight.shadow.camera.right = 8.5;
  sunLight.shadow.camera.top = 8.5;
  sunLight.shadow.camera.bottom = -8.5;
  sunLight.shadow.bias = -0.00045;
  sunLight.shadow.normalBias = 0.022;
  scene.add(sunLight);
  scene.add(sunLight.target);

  const fillLight = new THREE.DirectionalLight('#c4dcf5', 0.45);
  fillLight.position.set(11, 9, -10);
  scene.add(fillLight);

  const portalLights = [];
  function addWindowPortal(x, y, z, w, h, lookX, lookY, lookZ, intensity = 2.4) {
    const rl = new THREE.RectAreaLight('#e8f2ff', intensity, w, h);
    rl.position.set(x, y, z);
    rl.lookAt(lookX, lookY, lookZ);
    scene.add(rl);
    portalLights.push({ light: rl, baseIntensity: intensity });
  }
  addWindowPortal(4.05, 1.30, ARCH.D_MAIN - 0.12, 2.25, 2.20, 4.05, 1.10, 4.0, 3.2);
  addWindowPortal(1.54, 1.55, ARCH.D_MAIN - 0.14, 2.10, 1.25, 1.54, 1.20, 4.5, 2.2);
  addWindowPortal(1.52, 1.55, 0.22, 2.05, 1.25, 1.52, 1.20, 2.5, 2.1);
  addWindowPortal(7.06, 1.55, 0.22, 1.58, 1.25, 7.06, 1.20, 2.5, 2.0);
  addWindowPortal(5.09, 1.65, -0.70, 1.10, 1.00, 5.09, 1.20, 1.0, 1.6);

  // Indoor Fixture Lights (calibrated to real photos: bright cool-white fluorescent in Kitchen & Bath, warm-white in Master & Living!)
  const indoorLights = [];
  function addIndoorLight(x, y, z, color, intensity, distance, decay = 2, alwaysOnRatio = 0.45) {
    const pt = new THREE.PointLight(color, intensity, distance, decay);
    pt.position.set(x, y, z);
    scene.add(pt);
    indoorLights.push({ light: pt, baseIntensity: intensity, alwaysOnRatio });
  }

  addIndoorLight(4.35, 2.24, 4.35, '#ffcf86', 3.4, 8.5, 1.9, 0.38); // Living Chandelier
  addIndoorLight(6.95, 2.06, 4.68, '#ffc572', 2.8, 7.0, 1.9, 0.38); // Dining Pendant
  addIndoorLight(6.55, 2.30, 6.15, '#ffd89e', 1.6, 5.2, 1.9, 0.38); // Foyer
  addIndoorLight(1.45, 2.36, 5.20, '#ffebd2', 3.0, 6.4, 1.8, 0.55); // Master Bedroom Main Ceiling Light (Photo 4!)
  addIndoorLight(1.45, 2.36, 1.80, '#ffd8a2', 2.0, 6.0, 1.9, 0.38); // Bed 1
  addIndoorLight(7.00, 2.36, 1.85, '#ffd8a2', 1.9, 5.6, 1.9, 0.38); // Bed 2
  addIndoorLight(5.08, 2.40, 0.25, '#f6faff', 3.6, 5.6, 1.7, 0.85); // Kitchen Bright Linear Fluorescent Tube (Photo 1!)
  addIndoorLight(3.56, 2.40, 0.35, '#f9fbff', 3.4, 5.2, 1.7, 0.85); // Bathroom Bright Ceiling LED (Photos 2 & 3!)
  addIndoorLight(4.05, 2.44, 7.42, '#ffcb82', 1.2, 4.5, 1.9, 0.30); // Balcony

  // Show/hide real exterior adjacent E/G wing & panoramic night-photo curtain ONLY in Interior views
  // (so in 3D Dollhouse mode, the user cleanly sees ONLY Flat A single unit as requested!)
  function setInteriorVistaVisible(isInterior) {
    realVistaGroup.visible = isInterior;
  }
  setInteriorVistaVisible(false);

  // =========================================================================
  // 4. LIGHTING PRESET CONTROLLER
  // =========================================================================
  function setLightingMode(mode) {
    if (mode === 'day') {
      skyUniforms.topColor.value.set('#4d83c2');
      skyUniforms.horizonColor.value.set('#dce8f4');
      skyUniforms.bottomColor.value.set('#b8c5d0');
      skyUniforms.sunDir.value.set(-0.42, 0.58, 0.68).normalize();
      skyUniforms.sunColor.value.set('#fff5de');
      scene.fog.color.set('#d2dfec');
      scene.fog.density = 0.0044;

      sunLight.color.set('#fff6e5');
      sunLight.intensity = 2.30;
      sunLight.position.set(-9.5, 14.5, 13.5);
      hemiLight.color.set('#deeeff');
      hemiLight.groundColor.set('#927f6a');
      hemiLight.intensity = 0.66;
      fillLight.intensity = 0.45;
      scene.environmentIntensity = 0.54;
      renderer.toneMappingExposure = 1.04;

      portalLights.forEach((p) => { p.light.color.set('#e8f2ff'); p.light.intensity = p.baseIntensity; });
      indoorLights.forEach((l) => { l.light.intensity = l.baseIntensity * l.alwaysOnRatio; });
      mats.lampGlobe.emissiveIntensity = 0.65;
      mats.downlightEmissive.emissiveIntensity = 0.85;
      mats.coveLedEmissive.emissiveIntensity = 0.60;
      mats.fluorescentTube.emissiveIntensity = 2.0;
      groundMat.color.set('#9ba7b2');
      hillMat.color.set('#587559');
      hillMatFar.color.set('#6b856e');
      towerMat.map = dayFacadeTex;
      towerMat.emissiveIntensity = 0.0;
      towerMat.needsUpdate = true;
      // Gently brighten real window photo slightly in daytime while preserving real neighborhood detail
      skylineMat.color.set('#dcdde8');
      egWallFaceMat.emissiveIntensity = 0.25;
    } else if (mode === 'sunset') {
      skyUniforms.topColor.value.set('#27355d');
      skyUniforms.horizonColor.value.set('#f0955a');
      skyUniforms.bottomColor.value.set('#6d4d48');
      skyUniforms.sunDir.value.set(-0.44, 0.17, 0.88).normalize();
      skyUniforms.sunColor.value.set('#ff9938');
      scene.fog.color.set('#cc8e6c');
      scene.fog.density = 0.0052;

      sunLight.color.set('#ff943b');
      sunLight.intensity = 3.10;
      sunLight.position.set(-8.5, 4.2, 18.5);
      hemiLight.color.set('#ffb87a');
      hemiLight.groundColor.set('#4d392f');
      hemiLight.intensity = 0.42;
      fillLight.intensity = 0.18;
      scene.environmentIntensity = 0.34;
      renderer.toneMappingExposure = 0.98;

      portalLights.forEach((p) => { p.light.color.set('#ffaa5c'); p.light.intensity = p.baseIntensity * 0.85; });
      indoorLights.forEach((l) => { l.light.intensity = l.baseIntensity * 1.15; });
      mats.lampGlobe.emissiveIntensity = 1.8;
      mats.downlightEmissive.emissiveIntensity = 1.85;
      mats.coveLedEmissive.emissiveIntensity = 1.55;
      mats.fluorescentTube.emissiveIntensity = 2.3;
      groundMat.color.set('#5e4c4a');
      hillMat.color.set('#3f483b');
      hillMatFar.color.set('#524c48');
      towerMat.map = dayFacadeTex;
      towerMat.emissiveIntensity = 0.35;
      towerMat.needsUpdate = true;
      skylineMat.color.set('#ffe2cc');
      egWallFaceMat.emissiveIntensity = 0.48;
    } else if (mode === 'night') {
      skyUniforms.topColor.value.set('#14121d');
      skyUniforms.horizonColor.value.set('#2a2535');
      skyUniforms.bottomColor.value.set('#121019');
      skyUniforms.sunDir.value.set(-0.3, 0.45, 0.84).normalize();
      skyUniforms.sunColor.value.set('#385380');
      scene.fog.color.set('#1a1824');
      scene.fog.density = 0.0046;

      sunLight.color.set('#6a92cc');
      sunLight.intensity = 0.14;
      sunLight.position.set(-8, 12, 14);
      hemiLight.color.set('#232a3e');
      hemiLight.groundColor.set('#1a1410');
      hemiLight.intensity = 0.22;
      fillLight.intensity = 0.06;
      scene.environmentIntensity = 0.16;
      renderer.toneMappingExposure = 0.98;

      portalLights.forEach((p) => { p.light.color.set('#273552'); p.light.intensity = p.baseIntensity * 0.10; });
      indoorLights.forEach((l) => { l.light.intensity = l.baseIntensity * 1.85; });
      mats.lampGlobe.emissiveIntensity = 2.5;
      mats.downlightEmissive.emissiveIntensity = 2.4;
      mats.coveLedEmissive.emissiveIntensity = 2.1;
      mats.fluorescentTube.emissiveIntensity = 2.6;
      groundMat.color.set('#14141d');
      hillMat.color.set('#151d17');
      hillMatFar.color.set('#101718');
      towerMat.map = nightFacadeTex;
      towerMat.emissiveIntensity = 0.95;
      towerMat.needsUpdate = true;
      // 100% crisp native real night photograph exposure!
      skylineMat.color.set('#ffffff');
      egWallFaceMat.emissiveIntensity = 0.78;
    }
  }

  setLightingMode('day');

  return {
    contextGroup,
    setLightingMode,
    setInteriorVistaVisible,
  };
}
