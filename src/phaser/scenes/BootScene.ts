import Phaser from 'phaser';
import { AudioSystem } from '@/phaser/systems/AudioSystem';
import { SaveSystem } from '@/phaser/systems/SaveSystem';
import { GAME_WIDTH, GAME_HEIGHT } from '@/phaser/config';

/**
 * İlk sahne: yükleme çubuğu gösterir, varlıkları yükler, kayıt/ses
 * sistemlerini başlatır ve MapScene'e geçer.
 *
 * - Tüm PNG'ler public/assets/kenney/ altındadır. Dosya yoksa oyun
 *   fallback vektörel çizimlerle çalışır (geliştirici dostu).
 * - Sesler yoksa sessiz çalışır.
 */

const KENNEY_BASE = 'assets/kenney';

// Kenney Robot Pack — indirme sonrası bu isimlerle public/assets/kenney/robot-pack/ altına konur.
// Eksik dosyalar Phaser.load.on('loaderror') ile yutulur.
const ROBOT_ASSETS: { key: string; file: string }[] = [
  { key: 'robot_head_a',    file: 'robot-pack/head_a.png' },
  { key: 'robot_head_b',    file: 'robot-pack/head_b.png' },
  { key: 'robot_head_c',    file: 'robot-pack/head_c.png' },
  { key: 'robot_head_d',    file: 'robot-pack/head_d.png' },
  { key: 'robot_head_e',    file: 'robot-pack/head_e.png' },
  { key: 'robot_body_a',    file: 'robot-pack/body_a.png' },
  { key: 'robot_body_b',    file: 'robot-pack/body_b.png' },
  { key: 'robot_body_c',    file: 'robot-pack/body_c.png' },
  { key: 'robot_body_d',    file: 'robot-pack/body_d.png' },
  { key: 'robot_body_e',    file: 'robot-pack/body_e.png' },
  { key: 'robot_arm_a',     file: 'robot-pack/arm_a.png' },
  { key: 'robot_arm_b',     file: 'robot-pack/arm_b.png' },
  { key: 'robot_arm_c',     file: 'robot-pack/arm_c.png' },
  { key: 'robot_arm_d',     file: 'robot-pack/arm_d.png' },
  { key: 'robot_wheel_a',   file: 'robot-pack/wheel_a.png' },
  { key: 'robot_wheel_b',   file: 'robot-pack/wheel_b.png' },
  { key: 'robot_wheel_c',   file: 'robot-pack/wheel_c.png' },
  { key: 'robot_wheel_d',   file: 'robot-pack/wheel_d.png' },
  { key: 'robot_wheel_e',   file: 'robot-pack/wheel_e.png' },
  { key: 'robot_antenna_a', file: 'robot-pack/antenna_a.png' },
  { key: 'robot_antenna_b', file: 'robot-pack/antenna_b.png' },
  { key: 'robot_antenna_c', file: 'robot-pack/antenna_c.png' },
  { key: 'robot_antenna_d', file: 'robot-pack/antenna_d.png' },
  { key: 'robot_antenna_e', file: 'robot-pack/antenna_e.png' }
];

export class BootScene extends Phaser.Scene {
  private progressBar!: Phaser.GameObjects.Graphics;
  private progressText!: Phaser.GameObjects.Text;

  constructor() {
    super({ key: 'BootScene' });
  }

  preload(): void {
    this.buildLoadingUI();

    // Ses dosyalarını AudioSystem üzerinden yükle (yoksa sessiz).
    AudioSystem.preload(this);

    // Eksik varlıkları sessizce yut (fallback devreye girsin).
    this.load.on('loaderror', (file: Phaser.Loader.File) => {
      console.warn(`[BootScene] Varlık yüklenemedi: ${file.src}. Fallback kullanılacak.`);
    });

    // Robot parçaları (varsa yüklenir)
    for (const a of ROBOT_ASSETS) {
      this.load.image(a.key, `${KENNEY_BASE}/${a.file}`);
    }

    // Yükleme ilerlemesi
    this.load.on('progress', (value: number) => this.updateProgress(value));
  }

  create(): void {
    // Yükleme UI'sını temizle
    this.progressBar.destroy();
    this.progressText.destroy();

    // Sistemler zaten main.ts'de başlatıldı, ama emin olalım.
    SaveSystem.init();

    // Kısa "merhaba" animasyonu
    const robot = this.add.container(GAME_WIDTH / 2, GAME_HEIGHT / 2);
    const g = this.add.graphics();
    g.fillStyle(0x4aa8ff, 1);
    g.fillRoundedRect(-60, -40, 120, 90, 20);
    g.fillStyle(0xffffff, 1);
    g.fillRoundedRect(-48, -20, 96, 44, 12);
    g.fillStyle(0x1e2b45, 1);
    g.fillCircle(-20, 2, 8);
    g.fillCircle(20, 2, 8);
    robot.add(g);
    robot.setScale(0);
    this.tweens.add({
      targets: robot,
      scale: 1.2,
      duration: 400,
      ease: 'Back.Out',
      onComplete: () => {
        this.tweens.add({
          targets: robot,
          scale: 1,
          duration: 200,
          onComplete: () => {
            this.time.delayedCall(280, () => {
              this.cameras.main.fadeOut(240, 26, 43, 74);
              this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
                this.scene.start('WorkshopScene');
              });
            });
          }
        });
      }
    });
  }

  private buildLoadingUI(): void {
    const cx = GAME_WIDTH / 2;
    const cy = GAME_HEIGHT / 2 + 140;

    const bg = this.add.graphics();
    bg.fillStyle(0x2a3b5a, 1);
    bg.fillRoundedRect(cx - 200, cy - 18, 400, 36, 18);
    bg.lineStyle(3, 0x4a5f8a, 1);
    bg.strokeRoundedRect(cx - 200, cy - 18, 400, 36, 18);

    this.progressBar = this.add.graphics();

    this.progressText = this.add.text(cx, cy - 60, 'Yükleniyor…', {
      fontFamily: 'system-ui, sans-serif',
      fontSize: '22px',
      color: '#c8d4ea'
    }).setOrigin(0.5);
  }

  private updateProgress(value: number): void {
    const cx = GAME_WIDTH / 2;
    const cy = GAME_HEIGHT / 2 + 140;
    this.progressBar.clear();
    this.progressBar.fillStyle(0xffd166, 1);
    const w = 380 * value;
    this.progressBar.fillRoundedRect(cx - 190, cy - 12, Math.max(w, 12), 24, 12);
  }
}
