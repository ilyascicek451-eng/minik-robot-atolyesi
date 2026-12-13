import Phaser from 'phaser';
import { getPartById, PartSlot, PARTS } from '@/phaser/data/parts';
import { FACING_ANGLE } from '@/phaser/data/robotAnim';

/**
 * Robot görseli: seçili parçaları tek bir Container'da birleştirir.
 * Kenney Robot Pack PNG'leri yüklüyse onları, değilse yumuşak vektörel
 * çizimleri (fallback) kullanır — böylece oyun varlıklar eklenmeden de çalışır.
 */

export interface RobotParts {
  head: string;
  body: string;
  arm: string;
  wheel: string;
  antenna: string;
  color: string;
}

export class Robot extends Phaser.GameObjects.Container {
  private headLayer!: Phaser.GameObjects.Container;
  private bodyLayer!: Phaser.GameObjects.Container;
  private armLeftLayer!: Phaser.GameObjects.Container;
  private armRightLayer!: Phaser.GameObjects.Container;
  private wheelLayer!: Phaser.GameObjects.Container;
  private antennaLayer!: Phaser.GameObjects.Container;

  private baseTint = 0x4aa8ff;
  private idleTween?: Phaser.Tweens.Tween;

  constructor(scene: Phaser.Scene, x: number, y: number, parts: RobotParts) {
    super(scene, x, y);
    scene.add.existing(this);
    this.setSize(180, 240);
    this.build(parts);
    this.playIdle();
  }

  /** Parçaları yeniden kurar (atölyede değişikliklerde çağrılır). */
  rebuild(parts: RobotParts): void {
    this.stopIdle();
    this.removeAll(true);
    this.build(parts);
    this.playIdle();
  }

  private build(parts: RobotParts): void {
    const colorDef = getPartById(parts.color);
    this.baseTint = colorDef?.tint ?? 0x4aa8ff;

    // Zemin gölgesi
    const shadow = this.scene.add.ellipse(0, 118, 150, 26, 0x000000, 0.22);
    this.add(shadow);

    this.wheelLayer = this.scene.add.container(0, 78);
    this.buildWheel(parts.wheel);
    this.add(this.wheelLayer);

    this.bodyLayer = this.scene.add.container(0, 10);
    this.buildBody(parts.body);
    this.add(this.bodyLayer);

    this.armLeftLayer = this.scene.add.container(-68, 10);
    this.armRightLayer = this.scene.add.container(68, 10);
    this.buildArms(parts.arm);
    this.add(this.armLeftLayer);
    this.add(this.armRightLayer);

    this.headLayer = this.scene.add.container(0, -80);
    this.buildHead(parts.head);
    this.add(this.headLayer);

    this.antennaLayer = this.scene.add.container(0, -136);
    this.buildAntenna(parts.antenna);
    this.add(this.antennaLayer);
  }

  // ---- Alt parça çizimleri (texture varsa kullan, yoksa fallback) ----

  private tryImage(container: Phaser.GameObjects.Container, textureKey: string, tint?: number): boolean {
    if (!textureKey || !this.scene.textures.exists(textureKey)) return false;
    const img = this.scene.add.image(0, 0, textureKey);
    img.setOrigin(0.5, 0.5);
    if (tint !== undefined) img.setTint(tint);
    container.add(img);
    return true;
  }

  private buildHead(partId: string): void {
    const def = getPartById(partId);
    if (def && this.tryImage(this.headLayer, def.textureKey, this.baseTint)) return;

    // Fallback: yuvarlatılmış kare + gözler
    const g = this.scene.add.graphics();
    g.fillStyle(this.baseTint, 1);
    g.fillRoundedRect(-62, -46, 124, 92, 22);
    g.lineStyle(5, 0x1e2b45, 1);
    g.strokeRoundedRect(-62, -46, 124, 92, 22);
    // Vizör
    g.fillStyle(0xf6f9ff, 1);
    g.fillRoundedRect(-50, -22, 100, 48, 14);
    // Gözler
    g.fillStyle(0x1e2b45, 1);
    g.fillCircle(-22, 2, 9);
    g.fillCircle(22, 2, 9);
    // Ağız
    g.lineStyle(4, 0x1e2b45, 1);
    g.beginPath();
    g.arc(0, 12, 16, Phaser.Math.DegToRad(20), Phaser.Math.DegToRad(160), false);
    g.strokePath();
    this.headLayer.add(g);
  }

  private buildBody(partId: string): void {
    const def = getPartById(partId);
    if (def && this.tryImage(this.bodyLayer, def.textureKey, this.baseTint)) return;

    const g = this.scene.add.graphics();
    g.fillStyle(this.baseTint, 1);
    g.fillRoundedRect(-58, -50, 116, 108, 22);
    g.lineStyle(5, 0x1e2b45, 1);
    g.strokeRoundedRect(-58, -50, 116, 108, 22);
    // Göğüs paneli
    g.fillStyle(0xffffff, 0.35);
    g.fillCircle(0, 0, 20);
    g.fillStyle(0xffd166, 1);
    g.fillCircle(0, 0, 10);
    this.bodyLayer.add(g);
  }

  private buildArms(partId: string): void {
    const def = getPartById(partId);
    const tint = this.baseTint;

    // Sol kol
    if (!(def && this.tryImage(this.armLeftLayer, def.textureKey, tint))) {
      const g1 = this.scene.add.graphics();
      g1.fillStyle(tint, 1);
      g1.fillRoundedRect(-18, -30, 34, 68, 14);
      g1.lineStyle(4, 0x1e2b45, 1);
      g1.strokeRoundedRect(-18, -30, 34, 68, 14);
      this.armLeftLayer.add(g1);
    }
    // Sağ kol — aynı texture'ı flipX ile kullan
    if (def && this.scene.textures.exists(def.textureKey)) {
      const img = this.scene.add.image(0, 0, def.textureKey).setTint(tint);
      img.setFlipX(true);
      this.armRightLayer.add(img);
    } else {
      const g2 = this.scene.add.graphics();
      g2.fillStyle(tint, 1);
      g2.fillRoundedRect(-16, -30, 34, 68, 14);
      g2.lineStyle(4, 0x1e2b45, 1);
      g2.strokeRoundedRect(-16, -30, 34, 68, 14);
      this.armRightLayer.add(g2);
    }
  }

  private buildWheel(partId: string): void {
    const def = getPartById(partId);
    if (def && this.tryImage(this.wheelLayer, def.textureKey, this.baseTint)) return;

    const g = this.scene.add.graphics();
    // Tek geniş tekerlek
    g.fillStyle(0x2a3550, 1);
    g.fillCircle(0, 0, 42);
    g.fillStyle(0x5a6a90, 1);
    g.fillCircle(0, 0, 26);
    g.fillStyle(0x1e2b45, 1);
    g.fillCircle(0, 0, 10);
    this.wheelLayer.add(g);
  }

  private buildAntenna(partId: string): void {
    const def = getPartById(partId);
    if (def && this.tryImage(this.antennaLayer, def.textureKey, 0xffd166)) return;

    const g = this.scene.add.graphics();
    g.lineStyle(5, 0x1e2b45, 1);
    g.beginPath();
    g.moveTo(0, 20);
    g.lineTo(0, -18);
    g.strokePath();
    g.fillStyle(0xffd166, 1);
    g.fillCircle(0, -22, 12);
    g.lineStyle(3, 0x1e2b45, 1);
    g.strokeCircle(0, -22, 12);
    this.antennaLayer.add(g);
  }

  // ---- Animasyonlar ----

  private stopIdle(): void {
    if (this.idleTween) {
      this.idleTween.stop();
      this.idleTween = undefined;
    }
  }

  playIdle(): void {
    this.stopIdle();
    this.setScale(1);
    this.idleTween = this.scene.tweens.add({
      targets: this,
      y: this.y - 6,
      duration: 900,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.InOut'
    });
  }

  playHappy(onComplete?: () => void): void {
    this.stopIdle();
    this.scene.tweens.add({
      targets: this,
      y: this.y - 30,
      duration: 180,
      yoyo: true,
      repeat: 1,
      ease: 'Quad.Out',
      onComplete: () => {
        this.playIdle();
        onComplete?.();
      }
    });
    // Göz kırpma efekti
    this.scene.tweens.add({
      targets: [this.headLayer],
      scaleY: 0.85,
      duration: 110,
      yoyo: true,
      repeat: 1
    });
  }

  playDance(): void {
    this.stopIdle();
    const start = this.angle;
    this.scene.tweens.add({
      targets: this,
      angle: { from: -8, to: 8 },
      duration: 320,
      yoyo: true,
      repeat: 5,
      ease: 'Sine.InOut',
      onComplete: () => {
        this.setAngle(start);
        this.playIdle();
      }
    });
    this.scene.tweens.add({
      targets: this,
      scaleX: 1.06,
      scaleY: 0.94,
      duration: 200,
      yoyo: true,
      repeat: 8,
      ease: 'Sine.InOut'
    });
  }

  playThink(): void {
    this.stopIdle();
    this.scene.tweens.add({
      targets: this.headLayer,
      angle: { from: -10, to: 10 },
      duration: 220,
      yoyo: true,
      repeat: 2,
      ease: 'Sine.InOut',
      onComplete: () => {
        this.headLayer.setAngle(0);
        this.playIdle();
      }
    });
  }

  setFacing(facing: 'N' | 'E' | 'S' | 'W'): void {
    const angle = FACING_ANGLE[facing] ?? 0;
    // Kontrol: yürürken robotu yumuşak döndür.
    this.scene.tweens.add({
      targets: this,
      angle,
      duration: 180,
      ease: 'Sine.Out'
    });
  }

  /** Tüm olası parça renklerini gösteren bir önizleme paleti (atölye için). */
  static allColorTints(): { id: string; tint: number }[] {
    return PARTS.filter((p) => p.slot === ('color' as PartSlot))
      .map((p) => ({ id: p.id, tint: p.tint ?? 0x4aa8ff }));
  }
}
