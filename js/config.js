/**
 * 1:1 Architectural Coordinate Specification
 * Property: Flat A, 10/F, Block A (NW Wing), Kung Lok Building, 44 Kung Lok Road, Kwun Tong, HK
 * Calibrated from:
 *   - 1982 Wah Kwong Properties Ltd. Typical Floor Plan (2/F-12/F)
 *   - Midland 10/F Flat A Floor Plan
 *   - Owner's 6 Real Interior & Window-View Photographs (Kitchen, Bathroom, Master Bedroom, SW Window View)
 *
 * Coordinate Convention (Meters, 1 unit = 1.000 m):
 *   +X = Right on blueprint (SE, toward central lift/stair core)
 *   +Z = Down on blueprint  (SW, toward recessed balcony & Kung Lok Road)
 *   +Y = Upward             (0.00 = finished indoor floor top; 2.68 = real 1974 HK clear ceiling height)
 */

export const ARCH = {
  // Overall footprint bounds (meters)
  W: 8.230,          // 27'-0"
  D_MAIN: 6.985,     // 22'-11"
  D_REAR: 0.914,     // 3'-0" (bathroom & kitchen bump-out: z from -0.914 to 0.000)
  D_BALCONY: 0.975,  // 3'-2" (recessed balcony: z from 6.985 to 7.960)

  // Real 1974 HK residential vertical heights (verified against real interior photos)
  H_CEIL: 2.68,      // Clear floor-to-ceiling height (~8'-9.5")
  H_SLAB: 0.20,      // Structural concrete slab thickness below y=0
  H_CUTAWAY: 0.32,   // Stub wall height when smart cutaway drops a wall
  H_DOOR: 2.02,      // Real HK timber interior door height
  H_ENTRY_DOOR: 2.12,// Main entrance fire door height
  H_BALCONY_DOOR: 2.30,
  BALCONY_DROP: -0.035,

  // Wall thicknesses (meters)
  T_EXT: 0.18,       // Exterior reinforced concrete wall
  T_PARTY: 0.20,     // Party wall facing lift/stair core (SE) & neighboring flat E/G
  T_INT: 0.12,       // Internal brick/block partition wall

  // Key partition centerlines (calibrated to pixel grid of 1982 developer plan)
  X_BED_WALL: 2.81,  // Separates Bed1 & Master Bed (left) from Bath & Living (right)
  X_BATH_KIT: 4.31,  // Separates Bathroom (left) from Kitchen (right)
  X_BALC_R: 5.28,    // Right edge of recessed balcony (abuts front unit E/G)
  X_BED2_WALL: 5.87, // Separates Kitchen & Living (left) from Bedroom 2 (right)

  Z_KIT_BOT: 1.70,   // Bottom wall of Bathroom & Kitchen
  Z_MID: 3.51,       // Separates Bed1/MasterBed on left, and bottom of Bed2 on right

  // Compass angle: True North is ~45 deg up-left (-X, -Z)
  NORTH_ANGLE_RAD: -Math.PI * 0.25,
};

// True 1:1 Human Scale & Indoor Walking Physics Parameters
export const HUMAN_SCALE = {
  defaultHeightCm: 172, // Realistic adult height (adjustable 155cm - 185cm in UI)
  eyeHeightRatio: 0.93, // Eye level ≈ 93% of standing height (1.60m for 172cm adult)
  bodyRadius: 0.22,     // Realistic adult shoulder half-width (~44cm clearance)
  walkSpeed: 1.05,      // Realistic casual indoor walking speed (m/s, ~1.6 steps/sec)
  runSpeed: 1.65,       // Brisk walk when holding Shift (m/s)
  stepLength: 0.64,     // Natural indoor stride length (m per step)
  bobAmplitude: 0.015,  // Subtle realistic head-bob (±1.5 cm)
  naturalFov: 47,       // Natural human vertical FOV (~35mm lens, zero fisheye room distortion!)
};

// Derived clear interior room rectangles (x0, x1, z0, z1)
export const ROOMS = {
  bed1: {
    id: 'bed1',
    nameZh: '睡房 1',
    nameEn: 'Bedroom 1',
    x0: ARCH.T_EXT,
    x1: ARCH.X_BED_WALL - ARCH.T_INT / 2,
    z0: ARCH.T_EXT,
    z1: ARCH.Z_MID - ARCH.T_INT / 2,
    dimText: "8'-5\" × 10'-9\" (90呎)",
  },
  master: {
    id: 'master',
    nameZh: '1號 主人房',
    nameEn: 'Master Bedroom (Near Balcony)',
    x0: ARCH.T_EXT,
    x1: ARCH.X_BED_WALL - ARCH.T_INT / 2,
    z0: ARCH.Z_MID + ARCH.T_INT / 2,
    z1: ARCH.D_MAIN - ARCH.T_EXT,
    dimText: "8'-5\" × 10'-7\" (89呎)",
  },
  bath: {
    id: 'bath',
    nameZh: '浴室 / 洗手間',
    nameEn: 'Bathroom',
    x0: ARCH.X_BED_WALL + ARCH.T_INT / 2,
    x1: ARCH.X_BATH_KIT - ARCH.T_INT / 2,
    z0: -ARCH.D_REAR + ARCH.T_EXT,
    z1: ARCH.Z_KIT_BOT - ARCH.T_INT / 2,
    dimText: "4'-6\" × 7'-10\" (35呎)",
  },
  kitchen: {
    id: 'kitchen',
    nameZh: '廚房',
    nameEn: 'Kitchen',
    x0: ARCH.X_BATH_KIT + ARCH.T_INT / 2,
    x1: ARCH.X_BED2_WALL - ARCH.T_INT / 2,
    z0: -ARCH.D_REAR + ARCH.T_EXT,
    z1: ARCH.Z_KIT_BOT - ARCH.T_INT / 2,
    dimText: "4'-9\" × 7'-10\" (37呎)",
  },
  bed2: {
    id: 'bed2',
    nameZh: '睡房 2',
    nameEn: 'Bedroom 2',
    x0: ARCH.X_BED2_WALL + ARCH.T_INT / 2,
    x1: ARCH.W - ARCH.T_PARTY,
    z0: ARCH.T_EXT,
    z1: ARCH.Z_MID - ARCH.T_INT / 2,
    dimText: "6'-11\" × 10'-9\" (74呎)",
  },
  living: {
    id: 'living',
    nameZh: '客廳',
    nameEn: 'Living Room',
    x0: ARCH.X_BED_WALL + ARCH.T_INT / 2,
    x1: ARCH.X_BED2_WALL - ARCH.T_INT / 2,
    z0: ARCH.Z_KIT_BOT + ARCH.T_INT / 2,
    z1: ARCH.D_MAIN - ARCH.T_EXT,
    dimText: "9'-8\" × 16'-7\" (客飯廳共237呎)",
  },
  dining: {
    id: 'dining',
    nameZh: '飯廳 / 玄關',
    nameEn: 'Dining & Foyer',
    x0: ARCH.X_BED2_WALL - ARCH.T_INT / 2,
    x1: ARCH.W - ARCH.T_PARTY,
    z0: ARCH.Z_MID + ARCH.T_INT / 2,
    z1: ARCH.D_MAIN - ARCH.T_EXT,
    dimText: "7'-3\" × 10'-7\"",
  },
  balcony: {
    id: 'balcony',
    nameZh: '露台',
    nameEn: 'Recessed Balcony',
    x0: ARCH.X_BED_WALL + ARCH.T_INT / 2,
    x1: ARCH.X_BALC_R - 0.06,
    z0: ARCH.D_MAIN,
    z1: ARCH.D_MAIN + ARCH.D_BALCONY,
    dimText: "7'-10\" × 3'-2\" (25呎)",
  },
};

// Exact 6 RC Structural Columns from the 1982 Developer Plan
export const COLUMNS = [
  { x0: 0.00, x1: 0.36, z0: 0.00, z1: 0.68, side: 'NW' },     // Col 1: NW corner Bed 1
  { x0: 0.00, x1: 0.36, z0: 2.96, z1: 3.57, side: 'NW' },     // Col 2: NW wall Bed1/Master junction
  { x0: 0.00, x1: 0.36, z0: 6.38, z1: 6.985, side: 'NW' },    // Col 3: SW corner Master Bed
  { x0: 5.81, x1: 6.16, z0: 0.00, z1: 0.62, side: 'INT' },    // Col 4: Kitchen/Bed2 top corner
  { x0: 5.81, x1: 6.18, z0: 2.92, z1: 3.57, side: 'INT' },    // Col 5: Dining/Bed2 corner
  { x0: 5.22, x1: 6.20, z0: 6.805, z1: 7.16, side: 'SW' },    // Col 6: Pier between balcony & entrance
];

// Camera Presets (real human eye-level & exact real-photo camera angles)
export const CAMERA_PRESETS = {
  dollhouse: {
    pos: [12.6, 10.2, 14.4],
    target: [4.1, 0.9, 3.6],
    interior: false,
    fov: 42,
  },
  topdown: {
    pos: [4.12, 14.8, 3.60],
    target: [4.12, 0.0, 3.55],
    interior: false,
    fov: 42,
  },
  walkthrough: {
    pos: [6.85, 1.60, 5.95],
    target: [4.15, 1.52, 4.45],
    interior: true,
    firstPerson: true,
    fov: HUMAN_SCALE.naturalFov,
  },
  living: {
    pos: [7.62, 1.58, 6.22],
    target: [4.15, 1.18, 4.35],
    interior: true,
    fov: 54,
  },
  balcony: {
    pos: [4.95, 1.56, 7.25],
    target: [3.22, 1.20, 9.20],
    interior: true,
    fov: 54,
  },
  // Master Bedroom panoramic view showing single bed, 0.95m walkway, white A-frame desk, HK map & W window AC
  master: {
    pos: [2.55, 1.55, 6.35],
    target: [0.95, 0.85, 4.10],
    interior: true,
    fov: 58,
  },
  // Looking naturally out SW window toward Kung Lok Rd, Belleview Garden & Kwun Tong harbour skyline
  masterView: {
    pos: [1.54, 1.50, 5.70],
    target: [1.54, 0.40, 12.0],
    interior: true,
    fov: 50,
  },
  bed1: {
    pos: [2.36, 1.48, 0.68],
    target: [0.95, 0.90, 2.45],
    interior: true,
    fov: 56,
  },
  bed2: {
    pos: [7.18, 1.48, 2.68],
    target: [7.22, 0.98, 0.88],
    interior: true,
    fov: 56,
  },
  // Matches User's Real Photo 1 (standing at Kitchen doorway looking straight toward rear NE window!)
  kitchen: {
    pos: [5.28, 1.50, 1.64],
    target: [4.98, 1.08, -0.65],
    interior: true,
    fov: 58,
  },
  // Matches User's Real Photo 2 (standing at Bathroom doorway looking straight toward rear wall!)
  bath: {
    pos: [3.44, 1.50, 1.66],
    target: [3.60, 1.06, -0.62],
    interior: true,
    fov: 58,
  },
};
