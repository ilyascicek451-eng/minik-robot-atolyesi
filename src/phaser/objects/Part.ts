import Phaser from 'phaser';
import { PartDef } from '@/phaser/data/parts';

/**
 * Atölyede sürüklenebilir parça. Kilitliyse "kilit + gereken yıldız"
 * gösterir ve sürüklenemez. Açıksa aynı slottaki robot parçasının
 * üzerine bırakıldığında 'part:drop' olayını yayar.
 */

export const PART_EVENTS = {
  DROP: 'part:drop',      // { def, targetSlot }
  SELECT: 'part:select'   // { def }
} as const;

export class Part extends Phaser.GameObjects.Container {
  readonly def: PartDef;
  private locked: boolean;
  private isDragging = false;
  private startX = 0;
  private startY = 0;
  private static readonly SIZE = 110;

  constructor(scene: Phaser.Scene, x: number, y: number, def: PartDef, locked: boolean) {
    super(scene, x, y);
    this.def = def;
    this.locked = locked;
    this.build();
    this.enableDragging();
    scene.add.existing(this);
  }

  private build(): void {
    const size = Part.SIZE;

    // Arka plan
    const bg = this.scene.add.graphics();
    bg.fillStyle(this.locked ? 0x354468 : 0xffffff, 0.95);
    bg.fillRoundedRect(-size / 2, -size / 2, size, size, 22);
    bg.lineStyle(4, this.locked ? 0x4a5f8a : 0x8fa8d8, 1);
    bg.strokeRoundedRect(-size / 2, -size / 2, size, size, 22);
    this.add(bg);

    // Parça görseli (texture ya da fallback şekil)
    const preview = this.buildPreview();
    this.add(preview);

    if (this.locked) {
      // Kilit ikonu
      const lock = this.scene.add.graphics();
      lock.fillStyle(0xffd166, 1);
      lock.fillRoundedRect(-22, -8, 44, 34, 8);
      lock.lineStyle(6, 0xffd166, 1);
      lock.beginPath();
      lock.arc(0, -8, 16, Phaser.Math.DegToRad(180), Phaser.Math.DegToRad(360), false);
      lock.strokePath();
      lock.setPosition(0, -6);
      this.add(lock);

      // Gereken yıldız
      const starIcon = this.scene.add.text(size / 2 - 12, size / 2 - 12, '⭐', {
        fontSize: '26px'
      }).setOrigin(0.5);
      this.add(starIcon);
      const needText = this.scene.add.text(size / 2 - 34, size / 2 - 12, `${this.def.unlockStars}`, {
        fontFamily: 'system-ui, sans-serif',
        fontSize: '20px',
        fontStyle: 'bold',
        color: '#ffd166'
      }).setOrigin(1, 0.5);
      this.add(needText);
    }

    // Dokunma alanı
    const hit = this.scene.add.zone(0, 0, size, size)
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true, draggable: !this.locked });
    this.add(hit);
    (this as any).hitZone = hit;
  }

  private buildPreview(): Phaser.GameObjects.GameObject {
    const def = this.def;

    // Renk parçası: daire olarak
    if (def.slot === 'color' && def.tint !== undefined) {
      const g = this.scene.add.graphics();
      g.fillStyle(def.tint, 1);
      g.fillCircle(0, 0, 32);
      g.lineStyle(4, 0x1e2b45, 1);
      g.strokeCircle(0, 0, 32);
      // Küçük parlama
      g.fillStyle(0xffffff, 0.35);
      g.fillCircle(-10, -12, 8);
      return g;
    }

    // Diğer parçalar: texture varsa göster
    if (def.textureKey && this.scene.textures.exists(def.textureKey)) {
      const img = this.scene.add.image(0, 0, def.textureKey);
      img.setOrigin(0.5);
      // Önizleme ölçeği: 80px kutuya sığdır
      const maxSide = 80;
      const s = Math.min(maxSide / img.width, maxSide / img.height, 1.5);
      img.setScale(s);
      return img;
    }

    // Fallback: slota göre basit şekil
    const g = this.scene.add.graphics();
    const tint = def.tint ?? 0x4aa8ff;
    switch (def.slot) {
      case 'head':
        g.fillStyle(tint, 1);
        g.fillRoundedRect(-30, -22, 60, 44, 10);
        g.fillStyle(0xffffff, 1);
        g.fillRoundedRect(-22, -10, 44, 22, 6);
        g.fillStyle(0x1e2b45, 1);
        g.fillCircle(-8, 2, 4);
        g.fillCircle(8, 2, 4);
        break;
      case 'body':
        g.fillStyle(tint, 1);
        g.fillRoundedRect(-28, -30, 56, 60, 12);
        g.fillStyle(0xffd166, 1);
        g.fillCircle(0, 0, 8);
        break;
      case 'arm':
        g.fillStyle(tint, 1);
        g.fillRoundedRect(-34, -8, 32, 18, 8);
        g.fillRoundedRect(2, -8, 32, 18, 8);
        break;
      case 'wheel':
        g.fillStyle(0x2a3550, 1);
        g.fillCircle(0, 0, 26);
        g.fillStyle(0x5a6a90, 1);
        g.fillCircle(0, 0, 16);
        g.fillStyle(0x1e2b45, 1);
        g.fillCircle(0, 0, 6);
        break;
      case 'antenna':
        g.lineStyle(4, 0x1e2b45, 1);
        g.beginPath();
        g.moveTo(0, 24);
        g.lineTo(0, -8);
        g.strokePath();
        g.fillStyle(0xffd166, 1);
        g.fillCircle(0, -14, 10);
        break;
    }
    return g;
  }

  private enableDragging(): void {
    if (this.locked) return;
    this.setSize(Part.SIZE, Part.SIZE);
    this.setInteractive(
      new Phaser.Geom.Rectangle(-Part.SIZE / 2, -Part.SIZE / 2, Part.SIZE, Part.SIZE),
      Phaser.Geom.Rectangle.Contains
    );
    this.scene.input.setDraggable(this);

    this.on('dragstart', (_p: Phaser.Input.Pointer) => {
      this.isDragging = true;
      this.startX = this.x;
      this.startY = this.y;
      this.scene.children.bringToTop(this);
      this.setScale(1.08);
      this.scene.tweens.add({ targets: this, angle: -4, duration: 100, yoyo: true });
    });

    this.on('drag', (_p: Phaser.Input.Pointer, dragX: number, dragY: number) => {
      this.x = dragX;
      this.y = dragY;
    });

    this.on('dragend', (pointer: Phaser.Input.Pointer) => {
      this.isDragging = false;
      this.setScale(1);
      this.emitDrop(pointer);
    });
  }

  private emitDrop(pointer: Phaser.Input.Pointer): void {
    // Bırakıldığı yerdeki hedef slotu (WorkshopScene yönetir).
    this.emit(PART_EVENTS.DROP, {
      def: this.def,
      worldX: pointer.worldX,
      worldY: pointer.worldY
    });
    // Her durumda eski yerine döner (robot içine kopya yerleşir).
    this.scene.tweens.add({
      targets: this,
      x: this.startX,
      y: this.startY,
      duration: 220,
      ease: 'Back.Out'
    });
  }
}
