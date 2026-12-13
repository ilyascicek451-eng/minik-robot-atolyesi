export type ArrowType = 'forward' | 'left' | 'right' | 'jump' | 'repeat';
export type Facing = 'N' | 'E' | 'S' | 'W';

export interface Vec2 { x: number; y: number; }

export interface LevelConfig {
  id: string;
  island: number;
  index: number;
  gridW: number;
  gridH: number;
  start: { x: number; y: number; facing: Facing };
  goal: Vec2;
  stars: Vec2[];
  obstacles: Vec2[];
  available: ArrowType[];
  maxSlots: number;
  reward: number;
}

export interface IslandConfig {
  id: number;
  name: string;
  theme: string;
  backgroundColor: number;
  accentColor: number;
  premium: boolean;
  levelCount: number;
}

export const ISLANDS: IslandConfig[] = [
  { id: 1, name: 'Yeni Dostlar',    theme: 'candy',   backgroundColor: 0x8ed1ff, accentColor: 0xffd166, premium: false, levelCount: 10 },
  { id: 2, name: 'Rengarenk Ada',   theme: 'meadow',  backgroundColor: 0x9be7c4, accentColor: 0xffb86b, premium: false, levelCount: 10 },
  { id: 3, name: 'Yıldız Tepesi',   theme: 'sunset',  backgroundColor: 0xffb8a3, accentColor: 0xffe066, premium: true,  levelCount: 10 },
  { id: 4, name: 'Kristal Mağara',  theme: 'cave',    backgroundColor: 0x6a83c8, accentColor: 0x9fe0ff, premium: true,  levelCount: 10 },
  { id: 5, name: 'Bulut Şatosu',    theme: 'sky',     backgroundColor: 0xb0d8ff, accentColor: 0xfff1a8, premium: true,  levelCount: 10 },
  { id: 6, name: 'Uzay İstasyonu',  theme: 'space',   backgroundColor: 0x2a2f5a, accentColor: 0x8ff0ff, premium: true,  levelCount: 10 }
];

const L = (
  id: string,
  island: number,
  index: number,
  start: { x: number; y: number; facing: Facing },
  goal: Vec2,
  stars: Vec2[],
  opts: Partial<Pick<LevelConfig, 'gridW' | 'gridH' | 'obstacles' | 'available' | 'maxSlots' | 'reward'>> = {}
): LevelConfig => ({
  id, island, index,
  gridW: opts.gridW ?? 4,
  gridH: opts.gridH ?? 4,
  start, goal, stars,
  obstacles: opts.obstacles ?? [],
  available: opts.available ?? ['forward', 'left', 'right'],
  maxSlots: opts.maxSlots ?? 8,
  reward: opts.reward ?? 3
});

const E = 'E' as const, W = 'W' as const, N = 'N' as const, S = 'S' as const;

export const LEVELS: LevelConfig[] = [
  // ============================= ADA 1 — ÜCRETSİZ =============================
  L('1-1', 1, 1, { x: 0, y: 0, facing: E }, { x: 3, y: 0 }, [{ x: 1, y: 0 }, { x: 2, y: 0 }],
    { available: ['forward'], maxSlots: 3 }),
  L('1-2', 1, 2, { x: 0, y: 3, facing: E }, { x: 3, y: 3 }, [{ x: 0, y: 3 }, { x: 1, y: 3 }, { x: 2, y: 3 }],
    { available: ['forward'], maxSlots: 3 }),
  L('1-3', 1, 3, { x: 0, y: 0, facing: E }, { x: 0, y: 2 }, [{ x: 1, y: 0 }, { x: 1, y: 1 }, { x: 0, y: 1 }],
    { available: ['forward', 'left', 'right'], maxSlots: 8 }),
  L('1-4', 1, 4, { x: 0, y: 0, facing: E }, { x: 3, y: 0 }, [{ x: 1, y: 0 }],
    { available: ['forward', 'jump'], maxSlots: 3, obstacles: [{ x: 2, y: 0 }] }),
  L('1-5', 1, 5, { x: 0, y: 0, facing: E }, { x: 2, y: 2 }, [{ x: 1, y: 0 }, { x: 1, y: 1 }, { x: 2, y: 1 }],
    { available: ['forward', 'left', 'right'], maxSlots: 8 }),
  L('1-6', 1, 6, { x: 0, y: 0, facing: E }, { x: 3, y: 3 }, [{ x: 2, y: 0 }, { x: 2, y: 1 }, { x: 2, y: 2 }, { x: 2, y: 3 }],
    { available: ['forward', 'left', 'right'], maxSlots: 9 }),
  L('1-7', 1, 7, { x: 0, y: 3, facing: E }, { x: 3, y: 3 }, [{ x: 1, y: 3 }, { x: 3, y: 3 }],
    { available: ['forward', 'jump'], maxSlots: 3, obstacles: [{ x: 2, y: 3 }] }),
  L('1-8', 1, 8, { x: 0, y: 0, facing: E }, { x: 4, y: 4 }, [{ x: 4, y: 0 }, { x: 4, y: 1 }, { x: 4, y: 2 }, { x: 4, y: 3 }],
    { gridW: 5, gridH: 5, available: ['forward', 'left', 'right'], maxSlots: 10 }),
  L('1-9', 1, 9, { x: 0, y: 0, facing: E }, { x: 2, y: 2 }, [{ x: 1, y: 0 }, { x: 2, y: 0 }, { x: 2, y: 1 }],
    { available: ['forward', 'left', 'right'], maxSlots: 8, obstacles: [{ x: 1, y: 1 }] }),
  L('1-10', 1, 10, { x: 0, y: 0, facing: E }, { x: 4, y: 0 }, [{ x: 1, y: 0 }, { x: 2, y: 0 }, { x: 3, y: 0 }, { x: 4, y: 0 }],
    { gridW: 5, gridH: 5, available: ['forward'], maxSlots: 4, reward: 4 }),

  // ============================= ADA 2 — ÜCRETSİZ =============================
  L('2-1', 2, 1, { x: 0, y: 0, facing: E }, { x: 2, y: 2 }, [{ x: 1, y: 0 }, { x: 1, y: 1 }, { x: 1, y: 2 }, { x: 2, y: 2 }],
    { gridW: 5, gridH: 5, available: ['forward', 'left', 'right'], maxSlots: 8, obstacles: [{ x: 2, y: 0 }, { x: 2, y: 1 }] }),
  L('2-2', 2, 2, { x: 0, y: 4, facing: E }, { x: 4, y: 4 }, [{ x: 1, y: 4 }, { x: 2, y: 4 }, { x: 3, y: 4 }, { x: 4, y: 4 }],
    { gridW: 5, gridH: 5, available: ['forward'], maxSlots: 4 }),
  L('2-3', 2, 3, { x: 0, y: 0, facing: N }, { x: 0, y: 4 }, [{ x: 0, y: 3 }, { x: 0, y: 2 }, { x: 0, y: 1 }],
    { gridW: 5, gridH: 5, available: ['forward'], maxSlots: 4 }),
  L('2-4', 2, 4, { x: 0, y: 0, facing: E }, { x: 4, y: 2 }, [{ x: 2, y: 0 }, { x: 2, y: 1 }, { x: 2, y: 2 }, { x: 4, y: 2 }],
    { gridW: 5, gridH: 5, available: ['forward', 'left', 'right'], maxSlots: 10, obstacles: [{ x: 4, y: 0 }, { x: 4, y: 1 }] }),
  L('2-5', 2, 5, { x: 0, y: 0, facing: E }, { x: 4, y: 4 }, [{ x: 1, y: 0 }, { x: 2, y: 0 }, { x: 3, y: 0 }, { x: 4, y: 0 }, { x: 4, y: 1 }, { x: 4, y: 2 }, { x: 4, y: 3 }, { x: 4, y: 4 }],
    { gridW: 5, gridH: 5, available: ['forward', 'right'], maxSlots: 10 }),
  L('2-6', 2, 6, { x: 0, y: 0, facing: E }, { x: 3, y: 3 }, [{ x: 1, y: 1 }, { x: 2, y: 1 }, { x: 3, y: 1 }, { x: 3, y: 2 }],
    { gridW: 5, gridH: 5, available: ['forward', 'left', 'right'], maxSlots: 10 }),
  L('2-7', 2, 7, { x: 0, y: 0, facing: E }, { x: 5, y: 5 }, [{ x: 2, y: 2 }, { x: 3, y: 3 }, { x: 5, y: 5 }],
    { gridW: 6, gridH: 6, available: ['forward', 'left', 'right'], maxSlots: 15 }),
  L('2-8', 2, 8, { x: 0, y: 0, facing: E }, { x: 4, y: 4 }, [{ x: 4, y: 0 }, { x: 4, y: 4 }],
    { gridW: 5, gridH: 5, available: ['forward', 'left', 'right'], maxSlots: 10 }),
  L('2-9', 2, 9, { x: 0, y: 0, facing: E }, { x: 0, y: 4 }, [{ x: 1, y: 0 }, { x: 1, y: 1 }, { x: 0, y: 1 }, { x: 0, y: 2 }, { x: 0, y: 3 }, { x: 0, y: 4 }],
    { gridW: 5, gridH: 5, available: ['forward', 'left', 'right'], maxSlots: 12 }),
  L('2-10', 2, 10, { x: 0, y: 0, facing: E }, { x: 5, y: 5 }, [{ x: 3, y: 3 }, { x: 5, y: 5 }],
    { gridW: 6, gridH: 6, available: ['forward', 'left', 'right'], maxSlots: 15, reward: 4 }),

  // ============================= ADA 3 — PREMIUM =============================
  L('3-1', 3, 1, { x: 0, y: 0, facing: E }, { x: 4, y: 0 }, [{ x: 2, y: 0 }, { x: 3, y: 0 }],
    { gridW: 5, gridH: 5, available: ['forward', 'jump'], maxSlots: 4, obstacles: [{ x: 1, y: 0 }] }),
  L('3-2', 3, 2, { x: 0, y: 0, facing: E }, { x: 4, y: 0 }, [{ x: 2, y: 0 }, { x: 4, y: 0 }],
    { gridW: 5, gridH: 5, available: ['forward', 'jump'], maxSlots: 3, obstacles: [{ x: 1, y: 0 }, { x: 3, y: 0 }] }),
  L('3-3', 3, 3, { x: 0, y: 2, facing: E }, { x: 4, y: 2 }, [{ x: 2, y: 2 }, { x: 3, y: 2 }],
    { gridW: 5, gridH: 5, available: ['forward', 'jump'], maxSlots: 4, obstacles: [{ x: 1, y: 2 }] }),
  L('3-4', 3, 4, { x: 0, y: 0, facing: E }, { x: 2, y: 4 }, [{ x: 2, y: 0 }, { x: 2, y: 2 }, { x: 2, y: 4 }],
    { gridW: 5, gridH: 5, available: ['forward', 'left', 'right', 'jump'], maxSlots: 8, obstacles: [{ x: 1, y: 0 }, { x: 1, y: 2 }] }),
  L('3-5', 3, 5, { x: 0, y: 0, facing: E }, { x: 4, y: 0 }, [{ x: 2, y: 0 }],
    { gridW: 5, gridH: 5, available: ['forward', 'jump'], maxSlots: 3, obstacles: [{ x: 1, y: 0 }, { x: 3, y: 0 }] }),
  L('3-6', 3, 6, { x: 0, y: 0, facing: E }, { x: 4, y: 4 }, [{ x: 2, y: 0 }, { x: 4, y: 0 }, { x: 4, y: 4 }],
    { gridW: 5, gridH: 5, available: ['forward', 'left', 'right', 'jump'], maxSlots: 10,
      obstacles: [{ x: 1, y: 0 }, { x: 3, y: 0 }, { x: 1, y: 2 }, { x: 2, y: 2 }, { x: 3, y: 2 }] }),
  L('3-7', 3, 7, { x: 0, y: 0, facing: E }, { x: 5, y: 5 }, [{ x: 2, y: 0 }, { x: 4, y: 0 }, { x: 5, y: 5 }],
    { gridW: 6, gridH: 6, available: ['forward', 'left', 'right', 'jump'], maxSlots: 12,
      obstacles: [{ x: 1, y: 0 }, { x: 3, y: 0 }, { x: 1, y: 2 }] }),
  L('3-8', 3, 8, { x: 0, y: 3, facing: E }, { x: 5, y: 3 }, [{ x: 2, y: 3 }, { x: 4, y: 3 }, { x: 5, y: 3 }],
    { gridW: 6, gridH: 6, available: ['forward', 'jump'], maxSlots: 4, obstacles: [{ x: 1, y: 3 }, { x: 3, y: 3 }] }),
  L('3-9', 3, 9, { x: 0, y: 0, facing: E }, { x: 4, y: 4 }, [{ x: 2, y: 0 }, { x: 2, y: 4 }, { x: 4, y: 4 }],
    { gridW: 5, gridH: 5, available: ['forward', 'left', 'right', 'jump'], maxSlots: 12,
      obstacles: [{ x: 1, y: 0 }, { x: 2, y: 2 }, { x: 3, y: 2 }] }),
  L('3-10', 3, 10, { x: 0, y: 0, facing: E }, { x: 5, y: 5 }, [{ x: 2, y: 0 }, { x: 4, y: 0 }, { x: 5, y: 5 }],
    { gridW: 6, gridH: 6, available: ['forward', 'left', 'right', 'jump'], maxSlots: 12,
      obstacles: [{ x: 1, y: 0 }, { x: 3, y: 0 }, { x: 5, y: 0 }], reward: 4 }),

  // ============================= ADA 4 — PREMIUM =============================
  L('4-1', 4, 1, { x: 0, y: 0, facing: E }, { x: 4, y: 4 }, [{ x: 2, y: 0 }, { x: 4, y: 0 }, { x: 4, y: 4 }],
    { gridW: 5, gridH: 5, available: ['forward', 'left', 'right', 'jump'], maxSlots: 12,
      obstacles: [{ x: 1, y: 1 }, { x: 3, y: 1 }, { x: 3, y: 3 }] }),
  L('4-2', 4, 2, { x: 0, y: 4, facing: E }, { x: 4, y: 4 }, [{ x: 2, y: 4 }, { x: 4, y: 4 }],
    { gridW: 5, gridH: 5, available: ['forward', 'jump'], maxSlots: 3, obstacles: [{ x: 1, y: 4 }, { x: 3, y: 4 }] }),
  L('4-3', 4, 3, { x: 0, y: 0, facing: S }, { x: 0, y: 5 }, [{ x: 0, y: 2 }, { x: 0, y: 4 }, { x: 0, y: 5 }],
    { gridW: 6, gridH: 6, available: ['forward', 'jump'], maxSlots: 5, obstacles: [{ x: 0, y: 1 }, { x: 0, y: 3 }] }),
  L('4-4', 4, 4, { x: 0, y: 0, facing: E }, { x: 5, y: 3 }, [{ x: 2, y: 0 }, { x: 2, y: 3 }, { x: 5, y: 3 }],
    { gridW: 6, gridH: 6, available: ['forward', 'left', 'right', 'jump'], maxSlots: 12,
      obstacles: [{ x: 1, y: 1 }, { x: 3, y: 1 }] }),
  L('4-5', 4, 5, { x: 0, y: 0, facing: E }, { x: 5, y: 5 }, [{ x: 2, y: 0 }, { x: 4, y: 0 }, { x: 5, y: 5 }],
    { gridW: 6, gridH: 6, available: ['forward', 'left', 'right', 'jump'], maxSlots: 12,
      obstacles: [{ x: 1, y: 0 }, { x: 3, y: 0 }, { x: 1, y: 2 }, { x: 3, y: 2 }, { x: 4, y: 4 }] }),
  L('4-6', 4, 6, { x: 0, y: 0, facing: E }, { x: 4, y: 2 }, [{ x: 1, y: 0 }, { x: 3, y: 0 }, { x: 4, y: 2 }],
    { gridW: 5, gridH: 5, available: ['forward', 'left', 'right', 'jump'], maxSlots: 10 }),
  L('4-7', 4, 7, { x: 0, y: 0, facing: E }, { x: 5, y: 5 }, [{ x: 3, y: 3 }, { x: 5, y: 5 }],
    { gridW: 6, gridH: 6, available: ['forward', 'left', 'right'], maxSlots: 15 }),
  L('4-8', 4, 8, { x: 0, y: 0, facing: E }, { x: 5, y: 0 }, [{ x: 2, y: 0 }, { x: 4, y: 0 }, { x: 5, y: 0 }],
    { gridW: 6, gridH: 6, available: ['forward', 'jump'], maxSlots: 4, obstacles: [{ x: 1, y: 0 }, { x: 3, y: 0 }] }),
  L('4-9', 4, 9, { x: 2, y: 2, facing: E }, { x: 0, y: 0 }, [{ x: 2, y: 0 }, { x: 0, y: 0 }],
    { gridW: 5, gridH: 5, available: ['forward', 'left', 'right', 'jump'], maxSlots: 8,
      obstacles: [{ x: 2, y: 1 }] }),
  L('4-10', 4, 10, { x: 0, y: 0, facing: E }, { x: 5, y: 5 }, [{ x: 2, y: 0 }, { x: 4, y: 0 }, { x: 5, y: 5 }],
    { gridW: 6, gridH: 6, available: ['forward', 'left', 'right', 'jump'], maxSlots: 12,
      obstacles: [{ x: 1, y: 0 }, { x: 3, y: 0 }, { x: 3, y: 3 }, { x: 4, y: 4 }], reward: 4 }),

  // ============================= ADA 5 — PREMIUM =============================
  L('5-1', 5, 1, { x: 0, y: 0, facing: E }, { x: 5, y: 5 }, [{ x: 2, y: 0 }, { x: 5, y: 0 }, { x: 5, y: 5 }],
    { gridW: 6, gridH: 6, available: ['forward', 'left', 'right', 'jump'], maxSlots: 14,
      obstacles: [{ x: 1, y: 1 }, { x: 3, y: 1 }, { x: 4, y: 3 }] }),
  L('5-2', 5, 2, { x: 0, y: 0, facing: E }, { x: 5, y: 5 }, [{ x: 2, y: 0 }, { x: 5, y: 0 }, { x: 5, y: 5 }],
    { gridW: 6, gridH: 6, available: ['forward', 'left', 'right', 'jump'], maxSlots: 14,
      obstacles: [{ x: 1, y: 0 }, { x: 3, y: 0 }, { x: 4, y: 2 }, { x: 2, y: 4 }] }),
  L('5-3', 5, 3, { x: 0, y: 0, facing: S }, { x: 0, y: 5 }, [{ x: 0, y: 2 }, { x: 0, y: 5 }],
    { gridW: 6, gridH: 6, available: ['forward', 'jump', 'repeat'], maxSlots: 6,
      obstacles: [{ x: 0, y: 1 }, { x: 0, y: 3 }, { x: 0, y: 4 }] }),
  L('5-4', 5, 4, { x: 0, y: 0, facing: E }, { x: 5, y: 4 }, [{ x: 2, y: 0 }, { x: 5, y: 0 }, { x: 5, y: 4 }],
    { gridW: 6, gridH: 6, available: ['forward', 'left', 'right', 'jump'], maxSlots: 14,
      obstacles: [{ x: 1, y: 0 }, { x: 3, y: 2 }, { x: 4, y: 4 }] }),
  L('5-5', 5, 5, { x: 0, y: 0, facing: E }, { x: 5, y: 5 }, [{ x: 2, y: 0 }, { x: 4, y: 2 }, { x: 5, y: 5 }],
    { gridW: 6, gridH: 6, available: ['forward', 'left', 'right', 'jump'], maxSlots: 15,
      obstacles: [{ x: 1, y: 0 }, { x: 3, y: 0 }, { x: 1, y: 2 }, { x: 3, y: 4 }, { x: 5, y: 4 }] }),
  L('5-6', 5, 6, { x: 0, y: 0, facing: E }, { x: 5, y: 0 }, [{ x: 2, y: 0 }, { x: 4, y: 0 }, { x: 5, y: 0 }],
    { gridW: 6, gridH: 6, available: ['forward', 'jump'], maxSlots: 4, obstacles: [{ x: 1, y: 0 }, { x: 3, y: 0 }] }),
  L('5-7', 5, 7, { x: 0, y: 0, facing: E }, { x: 5, y: 5 }, [{ x: 2, y: 0 }, { x: 5, y: 0 }, { x: 5, y: 5 }],
    { gridW: 6, gridH: 6, available: ['forward', 'left', 'right', 'jump'], maxSlots: 14,
      obstacles: [{ x: 1, y: 0 }, { x: 3, y: 0 }, { x: 3, y: 2 }, { x: 4, y: 4 }] }),
  L('5-8', 5, 8, { x: 0, y: 0, facing: E }, { x: 5, y: 5 }, [{ x: 2, y: 0 }, { x: 2, y: 5 }, { x: 5, y: 5 }],
    { gridW: 6, gridH: 6, available: ['forward', 'left', 'right', 'jump'], maxSlots: 15,
      obstacles: [{ x: 1, y: 0 }, { x: 3, y: 0 }, { x: 1, y: 2 }, { x: 3, y: 2 }, { x: 4, y: 4 }] }),
  L('5-9', 5, 9, { x: 0, y: 0, facing: E }, { x: 5, y: 5 }, [{ x: 2, y: 0 }, { x: 4, y: 0 }, { x: 5, y: 5 }],
    { gridW: 6, gridH: 6, available: ['forward', 'left', 'right', 'jump', 'repeat'], maxSlots: 12,
      obstacles: [{ x: 1, y: 0 }, { x: 3, y: 0 }, { x: 2, y: 2 }, { x: 4, y: 3 }] }),
  L('5-10', 5, 10, { x: 0, y: 0, facing: E }, { x: 5, y: 5 }, [{ x: 2, y: 0 }, { x: 4, y: 0 }, { x: 5, y: 5 }],
    { gridW: 6, gridH: 6, available: ['forward', 'left', 'right', 'jump', 'repeat'], maxSlots: 12,
      obstacles: [{ x: 1, y: 0 }, { x: 3, y: 0 }, { x: 3, y: 2 }, { x: 4, y: 4 }, { x: 0, y: 3 }], reward: 5 }),

  // ============================= ADA 6 — PREMIUM =============================
  L('6-1', 6, 1, { x: 0, y: 0, facing: E }, { x: 6, y: 6 }, [{ x: 3, y: 0 }, { x: 6, y: 0 }, { x: 6, y: 6 }],
    { gridW: 7, gridH: 7, available: ['forward', 'left', 'right', 'jump'], maxSlots: 15,
      obstacles: [{ x: 1, y: 1 }, { x: 3, y: 1 }, { x: 5, y: 2 }, { x: 4, y: 4 }] }),
  L('6-2', 6, 2, { x: 0, y: 6, facing: E }, { x: 6, y: 6 }, [{ x: 2, y: 6 }, { x: 6, y: 6 }],
    { gridW: 7, gridH: 7, available: ['forward', 'jump', 'repeat'], maxSlots: 6,
      obstacles: [{ x: 1, y: 6 }, { x: 3, y: 6 }, { x: 5, y: 6 }] }),
  L('6-3', 6, 3, { x: 3, y: 0, facing: S }, { x: 3, y: 6 }, [{ x: 3, y: 3 }, { x: 3, y: 6 }],
    { gridW: 7, gridH: 7, available: ['forward', 'jump'], maxSlots: 5, obstacles: [{ x: 3, y: 1 }, { x: 3, y: 4 }] }),
  L('6-4', 6, 4, { x: 0, y: 0, facing: E }, { x: 6, y: 3 }, [{ x: 3, y: 0 }, { x: 6, y: 0 }, { x: 6, y: 3 }],
    { gridW: 7, gridH: 7, available: ['forward', 'left', 'right', 'jump'], maxSlots: 15,
      obstacles: [{ x: 1, y: 0 }, { x: 3, y: 1 }, { x: 5, y: 2 }, { x: 2, y: 4 }] }),
  L('6-5', 6, 5, { x: 0, y: 0, facing: E }, { x: 6, y: 6 }, [{ x: 3, y: 0 }, { x: 6, y: 0 }, { x: 6, y: 6 }],
    { gridW: 7, gridH: 7, available: ['forward', 'left', 'right', 'jump'], maxSlots: 16,
      obstacles: [{ x: 1, y: 0 }, { x: 3, y: 0 }, { x: 5, y: 0 }, { x: 2, y: 3 }, { x: 4, y: 3 }, { x: 5, y: 5 }] }),
  L('6-6', 6, 6, { x: 0, y: 0, facing: E }, { x: 6, y: 6 }, [{ x: 3, y: 0 }, { x: 6, y: 3 }, { x: 6, y: 6 }],
    { gridW: 7, gridH: 7, available: ['forward', 'left', 'right', 'jump', 'repeat'], maxSlots: 12,
      obstacles: [{ x: 1, y: 1 }, { x: 3, y: 1 }, { x: 5, y: 2 }, { x: 2, y: 4 }, { x: 4, y: 5 }] }),
  L('6-7', 6, 7, { x: 0, y: 3, facing: E }, { x: 6, y: 3 }, [{ x: 3, y: 3 }, { x: 6, y: 3 }],
    { gridW: 7, gridH: 7, available: ['forward', 'jump', 'repeat'], maxSlots: 5,
      obstacles: [{ x: 1, y: 3 }, { x: 4, y: 3 }] }),
  L('6-8', 6, 8, { x: 0, y: 0, facing: E }, { x: 6, y: 6 }, [{ x: 3, y: 0 }, { x: 3, y: 6 }, { x: 6, y: 6 }],
    { gridW: 7, gridH: 7, available: ['forward', 'left', 'right', 'jump', 'repeat'], maxSlots: 16,
      obstacles: [{ x: 1, y: 0 }, { x: 3, y: 1 }, { x: 5, y: 2 }, { x: 2, y: 4 }, { x: 4, y: 4 }, { x: 5, y: 6 }] }),
  L('6-9', 6, 9, { x: 0, y: 0, facing: E }, { x: 6, y: 6 }, [{ x: 3, y: 0 }, { x: 6, y: 0 }, { x: 6, y: 6 }],
    { gridW: 7, gridH: 7, available: ['forward', 'left', 'right', 'jump', 'repeat'], maxSlots: 16,
      obstacles: [{ x: 1, y: 0 }, { x: 3, y: 0 }, { x: 5, y: 1 }, { x: 2, y: 3 }, { x: 4, y: 3 }, { x: 2, y: 5 }, { x: 4, y: 5 }] }),
  L('6-10', 6, 10, { x: 0, y: 0, facing: E }, { x: 6, y: 6 }, [{ x: 3, y: 0 }, { x: 6, y: 0 }, { x: 6, y: 3 }, { x: 6, y: 6 }],
    { gridW: 7, gridH: 7, available: ['forward', 'left', 'right', 'jump', 'repeat'], maxSlots: 16,
      obstacles: [{ x: 1, y: 0 }, { x: 3, y: 1 }, { x: 5, y: 2 }, { x: 2, y: 4 }, { x: 4, y: 4 }, { x: 1, y: 6 }, { x: 5, y: 6 }], reward: 6 })
];

// ---- Sorgu yardımcıları ----
export function getLevel(id: string): LevelConfig | undefined {
  return LEVELS.find((l) => l.id === id);
}

export function getLevelsForIsland(islandId: number): LevelConfig[] {
  return LEVELS.filter((l) => l.island === islandId);
}

export function getIsland(id: number): IslandConfig | undefined {
  return ISLANDS.find((i) => i.id === id);
}

export function getNextLevel(currentId: string): LevelConfig | undefined {
  const idx = LEVELS.findIndex((l) => l.id === currentId);
  return idx >= 0 ? LEVELS[idx + 1] : undefined;
}

export function isIslandUnlocked(islandId: number, premiumUnlocked: boolean): boolean {
  const island = getIsland(islandId);
  if (!island) return false;
  return !island.premium || premiumUnlocked;
}

export function isLevelUnlocked(levelId: string, completedIds: string[], premiumUnlocked: boolean): boolean {
  const level = getLevel(levelId);
  if (!level) return false;
  if (!isIslandUnlocked(level.island, premiumUnlocked)) return false;
  if (level.index === 1) return true;
  const prevId = `${level.island}-${level.index - 1}`;
  return completedIds.includes(prevId);
}
