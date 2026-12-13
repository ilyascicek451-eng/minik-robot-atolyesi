/**
 * Atölye parçaları. Tüm parçalar Kenney.nl "Robot Pack" (CC0) içinden gelir.
 * Dosya adları indirilen paketteki PNG'lerle eşleşmeli; README'de haritalama
 * tablosu verilmiştir. Renk parçası bir texture kullanmaz; robot parçalarını tint'ler.
 */

export type PartSlot = 'head' | 'body' | 'arm' | 'wheel' | 'antenna' | 'color';

export interface PartDef {
  id: string;
  slot: PartSlot;
  /** Okuma bilmeyenler için ekranda ikon + bu kısa ad birlikte gösterilir. */
  name: string;
  /** public/assets/kenney/robot-pack/ içindeki dosya adı (uzantısız). Renk için boş. */
  textureKey: string;
  /** Renk slotu için hex ton. */
  tint?: number;
  /** Bu kadar toplam yıldıza ulaşınca açılır (0 = zaten açık). */
  unlockStars: number;
  /** Yalnızca premium (tek seferlik satın alma) ile açılır. */
  premiumOnly?: boolean;
  /** Oyuna başlarken açık mı. */
  isDefault?: boolean;
}

export const PARTS: PartDef[] = [
  // ---- KAFA ----
  { id: 'head_basic',     slot: 'head',    name: 'Kafa',          textureKey: 'robot_head_a',     unlockStars: 0,  isDefault: true },
  { id: 'head_round',     slot: 'head',    name: 'Yuvarlak',      textureKey: 'robot_head_b',     unlockStars: 5 },
  { id: 'head_square',    slot: 'head',    name: 'Kare',          textureKey: 'robot_head_c',     unlockStars: 10 },
  { id: 'head_antenna',   slot: 'head',    name: 'Antenli',       textureKey: 'robot_head_d',     unlockStars: 20 },
  { id: 'head_premium',   slot: 'head',    name: 'Altın',         textureKey: 'robot_head_e',     unlockStars: 30, premiumOnly: true },

  // ---- GÖVDE ----
  { id: 'body_basic',     slot: 'body',    name: 'Gövde',         textureKey: 'robot_body_a',     unlockStars: 0,  isDefault: true },
  { id: 'body_tall',      slot: 'body',    name: 'Uzun',          textureKey: 'robot_body_b',     unlockStars: 8 },
  { id: 'body_wide',      slot: 'body',    name: 'Geniş',         textureKey: 'robot_body_c',     unlockStars: 15 },
  { id: 'body_armor',     slot: 'body',    name: 'Zırhlı',        textureKey: 'robot_body_d',     unlockStars: 25 },
  { id: 'body_premium',   slot: 'body',    name: 'Kristal',       textureKey: 'robot_body_e',     unlockStars: 40, premiumOnly: true },

  // ---- KOL ----
  { id: 'arm_basic',      slot: 'arm',     name: 'Kollar',        textureKey: 'robot_arm_a',      unlockStars: 0,  isDefault: true },
  { id: 'arm_claw',       slot: 'arm',     name: 'Pense',         textureKey: 'robot_arm_b',      unlockStars: 6 },
  { id: 'arm_wave',       slot: 'arm',     name: 'Sallayan',      textureKey: 'robot_arm_c',      unlockStars: 18 },
  { id: 'arm_premium',    slot: 'arm',     name: 'Lazer',         textureKey: 'robot_arm_d',      unlockStars: 35, premiumOnly: true },

  // ---- TEKERLEK ----
  { id: 'wheel_basic',    slot: 'wheel',   name: 'Tekerlek',      textureKey: 'robot_wheel_a',    unlockStars: 0,  isDefault: true },
  { id: 'wheel_tank',     slot: 'wheel',   name: 'Palet',         textureKey: 'robot_wheel_b',    unlockStars: 7 },
  { id: 'wheel_single',   slot: 'wheel',   name: 'Tek Teker',     textureKey: 'robot_wheel_c',    unlockStars: 12 },
  { id: 'wheel_power',    slot: 'wheel',   name: 'Turbo',         textureKey: 'robot_wheel_d',    unlockStars: 22 },
  { id: 'wheel_premium',  slot: 'wheel',   name: 'Hover',         textureKey: 'robot_wheel_e',    unlockStars: 45, premiumOnly: true },

  // ---- ANTEN ----
  { id: 'antenna_basic',  slot: 'antenna', name: 'Anten',         textureKey: 'robot_antenna_a',  unlockStars: 0,  isDefault: true },
  { id: 'antenna_star',   slot: 'antenna', name: 'Yıldız',        textureKey: 'robot_antenna_b',  unlockStars: 4 },
  { id: 'antenna_spring', slot: 'antenna', name: 'Yaylı',         textureKey: 'robot_antenna_c',  unlockStars: 14 },
  { id: 'antenna_double', slot: 'antenna', name: 'Çift',          textureKey: 'robot_antenna_d',  unlockStars: 28 },
  { id: 'antenna_premium',slot: 'antenna', name: 'Elmas',         textureKey: 'robot_antenna_e',  unlockStars: 50, premiumOnly: true },

  // ---- RENK ----
  { id: 'color_blue',     slot: 'color',   name: 'Mavi',          textureKey: '', tint: 0x4aa8ff, unlockStars: 0,  isDefault: true },
  { id: 'color_red',      slot: 'color',   name: 'Kırmızı',       textureKey: '', tint: 0xff5a5a, unlockStars: 3 },
  { id: 'color_green',    slot: 'color',   name: 'Yeşil',         textureKey: '', tint: 0x5adf6e, unlockStars: 9 },
  { id: 'color_yellow',   slot: 'color',   name: 'Sarı',          textureKey: '', tint: 0xffd166, unlockStars: 16 },
  { id: 'color_purple',   slot: 'color',   name: 'Mor',           textureKey: '', tint: 0xb57bff, unlockStars: 26 },
  { id: 'color_pink',     slot: 'color',   name: 'Pembe',         textureKey: '', tint: 0xff8ac4, unlockStars: 35, premiumOnly: true }
];

export function getPartById(id: string): PartDef | undefined {
  return PARTS.find((p) => p.id === id);
}

export function getPartsBySlot(slot: PartSlot): PartDef[] {
  return PARTS.filter((p) => p.slot === slot);
}

export function getDefaultForSlot(slot: PartSlot): PartDef | undefined {
  return PARTS.find((p) => p.slot === slot && p.isDefault);
}

export function getAutoUnlockableParts(totalStars: number): PartDef[] {
  return PARTS.filter(
    (p) => !p.premiumOnly && p.unlockStars > 0 && p.unlockStars <= totalStars
  );
}

export const ALL_SLOTS: PartSlot[] = ['head', 'body', 'arm', 'wheel', 'antenna', 'color'];
