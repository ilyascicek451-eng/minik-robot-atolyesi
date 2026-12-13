import Phaser from 'phaser';
import { ArrowType } from '@/phaser/data/levels';

/**
 * Bulmacadaki ok taşı. İki modda kullanılır:
 *  - "palette": alt paneldeki sürüklenebilir kaynak taş.
 *  - "sequence": üstteki sıraya yerleşmiş ok (tıklayınca silinir).
 */

export const ARROW_EVENTS = {
  DROP_IN_SLOT: 'arrow:dropSlot',
  REMOVE: 'arrow:remove'
} as const;

export class ArrowTile extends Phaser.GameObjects.Container {
  readonly arrowType: ArrowType;
  private mode: 'palette' | 'sequence';
  private slotIndex: number;
  private startX = 0;
  private startY = 0;

  static readonly SIZE = 84;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    arrowType: ArrowType,
    mode: 'palette' | 'sequence',
    slotIndex = -1
  ) {
    super(scene, x, y);
    this.arrowType = arrowType;
    this.mode = mode;
    this.slotIndex = slotIndex;
    this.build();
    this.enableInteraction();
    scene.add.existing(this);
  }

  private build(): void {
    const size = ArrowTile.SIZE;
    const bg = this.scene.add.graphics();
    bg.fillStyle(0xffffff, 0.96);
    bg.fillRoundedRect(-size / 2, -size / 2, size, size, 18);
    bg.lineStyle(3, 0x8fa8d8, 1);
    bg.strokeRoundedRect(-size / 2, -size / 2, size, size, 18);
    this.add(bg);

    this.add(this.buildArrowGraphic());

    const hit = this.scene.add.zone(0, 0, size, size)
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true, draggable: this.mode === 'palette' });
    this.add(hit);
    (this as any).hitZone = hit;

    this.setSize(size, size);
  }

  private buildArrowGraphic(): Phaser.GameObjects.Graphics {
    const g = this.scene.add.graphics();
    g.fillStyle(0x2a3550, 1);
    g.lineStyle(6, 0x2a3550, 1);

    switch (this.arrowType) {
      case 'forward':
        // Yukarı ok
        g.beginPath();
        g.moveTo(0, -26);
        g.lineTo(-22, 0);
        g.lineTo(-8, 0);
        g.lineTo(-8, 24);
        g.lineTo(8, 24);
        g.lineTo(8, 0);
        g.lineTo(22, 0);
        g.closePath();
        g.fillPath();
        break;
      case 'left':
        // Sola ok
        g.beginPath();
        g.moveTo(-26, 0);
        g.lineTo(0, -22);
        g.lineTo(0, -8);
        g.lineTo(24, -8);
        g.lineTo(24, 8);
        g.lineTo(0, 8);
        g.lineTo(0, 22);
        g.closePath();
        g.fillPath();
        break;
      case 'right':
        g.beginPath();
        g.moveTo(26, 0);
        g.lineTo(0, -22);
        g.lineTo(0, -8);
        g.lineTo(-24, -8);
        g.lineTo(-24, 8);
        g.lineTo(0, 8);
        g.lineTo(0, 22);
        g.closePath();
        g.fillPath();
        break;
      case 'jump':
        // Zıplama: yay + ok
        g.beginPath();
        g.moveTo(-20, 12);
        g.lineTo(0, -18);
        g.lineTo(20, 12);
        g.strokePath();
        g.fillStyle(0x2a3550, 1);
        g.fillCircle(0, 22, 6);
        break;
      case 'repeat':
        // Dairesel ok
        g.lineStyle(6, 0x2a3550, 1);
        g.beginPath();
        g.arc(0, 0, 20, Phaser.Math.DegToRad(-40), Phaser.Math.DegToRad(220), false);
        g.strokePath();
        // Ok ucu
        g.fillStyle(0x2a3550, 1);
        g.fillTriangle(20, -20, 30, -6, 12, -8);
        break;
    }
    return g;
  }

  private enableInteraction(): void {
    if (this.mode === 'palette') {
      this.scene.input.setDraggable(this);
      this.on('dragstart', () => {
        this.startX = this.x;
        this.startY = this.y;
        this.scene.children.bringToTop(this);
        this.setScale(1.1);
      });
      this.on('drag', (_p: Phaser.Input.Pointer, dx: number, dy: number) => {
        this.x = dx;
        this.y = dy;
      });
      this.on('dragend', (pointer: Phaser.Input.Pointer) => {
        this.setScale(1);
        this.emit(ARROW_EVENTS.DROP_IN_SLOT, {
          arrowType: this.arrowType,
          worldX: pointer.worldX,
          worldY: pointer.worldY
        });
        // Kaynak taş hep geri döner.
        this.scene.tweens.add({
          targets: this,
          x: this.startX,
          y: this.startY,
          duration: 200,
          ease: 'Back.Out'
        });
      });
    } else {
      // Sequence modu: tıklayınca sil
      this.on('pointerup', () => {
        this.emit(ARROW_EVENTS.REMOVE, { slotIndex: this.slotIndex });
      });
    }
  }

  /** Sequence'e eklendiğinde otomatik animasyon (puf). */
  playPopIn(): void {
    this.setScale(0);
    this.scene.tweens.add({
      targets: this,
      scale: 1,
      duration: 260,
      ease: 'Back.Out'
    });
  }
}
