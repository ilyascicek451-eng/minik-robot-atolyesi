import Phaser from 'phaser';

/**
 * Bulmacada toplanacak yıldız. Yumuşak salınım animasyonu ve
 * toplandığında yukarı süzülme efekti.
 */

export const STAR_EVENTS = {
  COLLECTED: 'star:collected'
} as const;

export class Star extends Phaser.GameObjects.Container {
  private static readonly RADIUS = 22;
  private collected = false;
  private bobTween?: Phaser.Tweens.Tween;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y);
    this.build();
    this.startBob();
    scene.add.existing(this);
  }

  private build(): void {
    const g = this.scene.add.graphics();
    // Beş köşeli yıldız (Phaser.Geom.Polygon ile değil, doğrudan çizim)
    this.drawStar(g, 0, 0, 5, Star.RADIUS, Star.RADIUS * 0.45);
    g.fillStyle(0xffd166, 1);
    g.fillPath();
    g.lineStyle(3, 0xb98a12, 1);
    g.strokePath();

    // Parıltı
    const shine = this.scene.add.graphics();
    shine.fillStyle(0xffffff, 0.7);
    shine.fillCircle(-6, -8, 5);
    this.add(shine);
    this.add(g);
    this.setSize(Star.RADIUS * 2, Star.RADIUS * 2);
  }

  private drawStar(
    g: Phaser.GameObjects.Graphics,
    cx: number, cy: number,
    points: number, outerR: number, innerR: number
  ): void {
    const step = Math.PI / points;
    g.beginPath();
    for (let i = 0; i < points * 2; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const a = -Math.PI / 2 + i * step;
      const x = cx + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r;
      if (i === 0) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    g.closePath();
  }

  private startBob(): void {
    this.bobTween = this.scene.tweens.add({
      targets: this,
      y: this.y - 8,
      duration: 800,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.InOut'
    });
  }

  /** Yıldızı toplar ve yukarı süzülerek kaybolur. Callback'te tamamlanır. */
  collect(onComplete?: () => void): void {
    if (this.collected) return;
    this.collected = true;
    this.bobTween?.stop();

    this.scene.tweens.add({
      targets: this,
      y: this.y - 80,
      scale: 1.5,
      alpha: 0,
      angle: 180,
      duration: 480,
      ease: 'Cubic.Out',
      onComplete: () => {
        this.emit(STAR_EVENTS.COLLECTED, this);
        this.destroy();
        onComplete?.();
      }
    });

    // Kısa "pat" halkası
    const ring = this.scene.add.circle(this.x, this.y, 8, 0xffd166, 0.9);
    this.scene.tweens.add({
      targets: ring,
      radius: 60,
      alpha: 0,
      duration: 480,
      ease: 'Cubic.Out',
      onComplete: () => ring.destroy()
    });
  }

  isCollected(): boolean { return this.collected; }
}
