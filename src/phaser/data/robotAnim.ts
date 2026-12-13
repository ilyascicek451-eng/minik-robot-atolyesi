/**
 * Robot görselinin animasyon kısayolları ve yürüme mantığı sabitleri.
 * Fiziksel konum bulmacada ızgara biriminde tutulur; bu modül sadece
 * görsel dönüşüm ve animasyon adlarını tanımlar.
 */

export const ROBOT_SCALE_IN_WORKSHOP = 1.0;
export const ROBOT_SCALE_IN_PUZZLE = 0.85;

export const ANIM = {
  IDLE: 'robot_idle',
  HAPPY: 'robot_happy',
  DANCE: 'robot_dance',
  THINK: 'robot_think',
  WALK: 'robot_walk'
} as const;

/** Yön → görsel açı (derece). Robot sprite'ı sağa (E) bakacak şekilde hazırlanır. */
export const FACING_ANGLE: Record<string, number> = {
  E: 0,
  S: 90,
  W: 180,
  N: 270
};

/** Bulmaca sırasında tek hücre hareketi için gecikme (ms). */
export const MOVE_STEP_MS = 260;

/** "Tekrar et" okunun tekrarlayacağı en fazla adım sayısı. */
export const REPEAT_CHUNK = 2;
