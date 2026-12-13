import Phaser from 'phaser';
import { BootScene } from '@/phaser/scenes/BootScene';
import { WorkshopScene } from '@/phaser/scenes/WorkshopScene';
import { MapScene } from '@/phaser/scenes/MapScene';
import { PuzzleScene } from '@/phaser/scenes/PuzzleScene';
import { UIScene } from '@/phaser/scenes/UIScene';

/**
 * Tasarım çözünürlüğü: 720×1280 (dikey, telefonlar için).
 * Phaser FIT ölçekleme ile tüm ekranlara sığar.
 */
export const GAME_WIDTH = 720;
export const GAME_HEIGHT = 1280;

export const phaserConfig: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: 'game-root',
  backgroundColor: '#1a2b4a',
  width: GAME_WIDTH,
  height: GAME_HEIGHT,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH
  },
  render: {
    antialias: true,
    pixelArt: false,
    roundPixels: true,
    powerPreference: 'low-power'
  },
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { x: 0, y: 0 },
      debug: false
    }
  },
  input: {
    activePointers: 2,
    touch: { capture: true }
  },
  scene: [BootScene, WorkshopScene, MapScene, PuzzleScene, UIScene],
  disableContextMenu: true,
  banner: false
};
