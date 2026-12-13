import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '@/phaser/config';
import { Robot, RobotParts } from '@/phaser/objects/Robot';
import { Part, PART_EVENTS } from '@/phaser/objects/Part';
import {
  ALL_SLOTS, PartSlot, getPartsBySlot, getDefaultForSlot, getPartById, PARTS
} from '@/phaser/data/parts';
import { SaveSystem } from '@/phaser/systems/SaveSystem';
import { AudioSystem } from '@/phaser/systems/AudioSystem';
import { UI_EVENTS } from '@/phaser/scenes/UIScene';

/**
 * Çocuk robotu burada sürükle-bırak ile oluşturur.
 * - 6 kategori sekmesi: kafa, gövde, kol, tekerlek, anten, renk
 * - Seçilen kategoriye göre parça paleti gösterilir
 * - Kilitli parçalar yıldız sayısı ile gösterilir
 * - "Oynaya Başla" → robot dans eder → MapScene
 */

const TAB_INFO: Record<PartSlot, { label: string; icon: (g: Phaser.GameObjects.Graphics) => void }> = {
  head: {
    label: 'Kafa',
    icon: (g) => {
      g.fillStyle(0xffffff, 1);
      g.fillRoundedRect(-18, -16, 36, 32, 8);
      g.fillStyle(0x1e2b45, 1);
      g.fillCircle(-7, 0, 4);
      g.fillCircle(7, 0, 4);
    }
  },
  body: {
    label: 'Gövde',
    icon: (g) => {
      g.fillStyle(0xffffff, 1);
      g.fillRoundedRect(-18, -20, 36, 40, 8);
      g.fillStyle(0xffd166, 1);
      g.fillCircle(0, 0, 6);
    }
  },
  arm: {
    label: 'Kol',
    icon: (g) => {
      g.fillStyle(0xffffff, 1);
      g.fillRoundedRect(-24, -8, 22, 14, 6);
      g.fillRoundedRect(2, -8, 22, 14, 6);
    }
  },
  wheel: {
    label: 'Tekerlek',
    icon: (g) => {
      g.fillStyle(0xffffff, 1);
      g.fillCircle(0, 0, 18);
      g.fillStyle(0x1e2b45, 1);
      g.fillCircle(0, 0, 10);
      g.fillStyle(0xffffff, 1);
      g.fillCircle(0, 0, 4);
    }
  },
  antenna: {
    label: 'Anten',
    icon: (g) => {
      g.lineStyle(4, 0xffffff, 1);
      g.beginPath();
      g.moveTo(0, 20);
      g.lineTo(0, -6);
      g.strokePath();
      g.fillStyle(0xffd166, 1);
      g.fillCircle(0, -14, 8);
    }
  },
  color: {
    label: 'Renk',
    icon: (g) => {
      g.fillStyle(0xff8ac4, 1);
      g.fillCircle(-8, -6, 7);
      g.fillStyle(0x5adf6e, 1);
      g.fillCircle(8, -6, 7);
      g.fillStyle(0x4aa8ff, 1);
      g.fillCircle(-8, 8, 7);
      g.fillStyle(0xffd166, 1);
      g.fillCircle(8, 8, 7);
    }
  }
};

export class WorkshopScene extends Phaser.Scene {
  private robot!: Robot;
  private partsLayer!: Phaser.GameObjects.Container;
  private tabsLayer!: Phaser.GameObjects.Container;
  private tabs: Partial<Record<PartSlot, Phaser.GameObjects.Container>> = {};
  private activeSlot: PartSlot = 'head';
  private playButton!: Phaser.GameObjects.Container;
  private isTransitioning = false;
  private currentParts!: RobotParts;

  // Robotun sürükle-bırak hedef alanı (dünya koordinatında)
  private dropRect!: Phaser.Geom.Rectangle;

  constructor() {
    super({ key: 'WorkshopScene' });
  }

  create(): void {
    this.isTransitioning = false;

    // UIScene üst katman olarak aç
    if (!this.scene.isActive('UIScene')) {
      this.scene.launch('UIScene');
      this.scene.bringToTop('UIScene');
    }

    this.buildBackground();
    this.buildHeader();
    this.buildRobot();
    this.buildTabs();
    this.buildPlayButton();

    this.partsLayer = this.add.container(0, 0);
    this.refreshPalette();

    // Parçalardan gelen olayları dinle
    this.events.on(PART_EVENTS.DROP, this.onPartDropped, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.events.off(PART_EVENTS.DROP, this.onPartDropped, this);
    });

    // Giriş animasyonu
    this.cameras.main.fadeIn(240, 26, 43, 74);

    // İlk kez açılıyorsa ipucu
    if (!this.registry.get('workshopSeen')) {
      this.registry.set('workshopSeen', true);
      this.showHint('Parçalara dokun ve robotunu değiştir!');
    }
  }

  // ---------- ARKA PLAN ----------

  private buildBackground(): void {
    const g = this.add.graphics();
    // Yumuşak degrade
    g.fillGradientStyle(0x24365a, 0x24365a, 0x1a2b4a, 0x1a2b4a, 1);
    g.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // Zeminde atölye platformu
    g.fillStyle(0x2f4b7a, 1);
    g.fillEllipse(GAME_WIDTH / 2, 780, 640, 120);
    g.fillStyle(0x3a5f96, 1);
    g.fillEllipse(GAME_WIDTH / 2, 770, 560, 90);
    g.lineStyle(3, 0x4a7ac0, 1);
    g.strokeEllipse(GAME_WIDTH / 2, 770, 560, 90);

    // Dekoratif yıldızlar
    for (let i = 0; i < 18; i++) {
      const x = Phaser.Math.Between(30, GAME_WIDTH - 30);
      const y = Phaser.Math.Between(120, 720);
      const r = Phaser.Math.Between(2, 5);
      const a = Phaser.Math.FloatBetween(0.2, 0.6);
      const star = this.add.circle(x, y, r, 0xfff1c2, a);
      this.tweens.add({
        targets: star,
        alpha: { from: a, to: a * 0.2 },
        duration: Phaser.Math.Between(1200, 2400),
        yoyo: true,
        repeat: -1,
        delay: Phaser.Math.Between(0, 800)
      });
    }
  }

  private buildHeader(): void {
    const title = this.add.text(GAME_WIDTH / 2, 150, 'Atölye', {
      fontFamily: 'system-ui, sans-serif',
      fontSize: '44px',
      fontStyle: 'bold',
      color: '#ffffff',
      stroke: '#1e2b45',
      strokeThickness: 6
    }).setOrigin(0.5);

    this.add.text(GAME_WIDTH / 2, 200, 'Robotunu tasarla', {
      fontFamily: 'system-ui, sans-serif',
      fontSize: '22px',
      color: '#c8d4ea'
    }).setOrigin(0.5);

    // Küçük yıldız ipucu (sağ üst köşe UIScene'de zaten var)
    title.setAlpha(0);
    this.tweens.add({ targets: title, alpha: 1, y: 140, duration: 400, ease: 'Back.Out' });
  }

  // ---------- ROBOT ----------

  private buildRobot(): void {
    this.currentParts = this.getCurrentPartsFromSave();

    this.robot = new Robot(this, GAME_WIDTH / 2, 470, this.currentParts);
    this.robot.setScale(1.15);

    // Drop alanı: robot merkezinden 260x300 boyutlarında bir kutu
    this.dropRect = new Phaser.Geom.Rectangle(
      GAME_WIDTH / 2 - 130, 320, 260, 340
    );

    // Giriş animasyonu
    this.robot.setScale(0);
    this.tweens.add({
      targets: this.robot,
      scale: 1.15,
      duration: 500,
      ease: 'Back.Out'
    });
  }

  private getCurrentPartsFromSave(): RobotParts {
    const sel = SaveSystem.getSelectedParts();
    return {
      head: sel.head ?? getDefaultForSlot('head')!.id,
      body: sel.body ?? getDefaultForSlot('body')!.id,
      arm: sel.arm ?? getDefaultForSlot('arm')!.id,
      wheel: sel.wheel ?? getDefaultForSlot('wheel')!.id,
      antenna: sel.antenna ?? getDefaultForSlot('antenna')!.id,
      color: sel.color ?? getDefaultForSlot('color')!.id
    };
  }

  // ---------- KATEGORİ SEKMELERİ ----------

  private buildTabs(): void {
    this.tabsLayer = this.add.container(0, 0);
    const y = 820;
    const count = ALL_SLOTS.length;
    const gap = 8;
    const tabW = (GAME_WIDTH - 40 - (count - 1) * gap) / count;
    const tabH = 100;

    ALL_SLOTS.forEach((slot, i) => {
      const x = 20 + i * (tabW + gap) + tabW / 2;
      const tab = this.createTab(slot, x, y, tabW, tabH);
      this.tabs[slot] = tab;
      this.tabsLayer.add(tab);
    });

    this.updateTabSelection();
  }

  private createTab(slot: PartSlot, x: number, y: number, w: number, h: number): Phaser.GameObjects.Container {
    const c = this.add.container(x, y);
    const bg = this.add.graphics();
    c.add(bg);
    (c as any)._bg = bg;
    (c as any)._w = w;
    (c as any)._h = h;

    const icon = this.add.graphics();
    TAB_INFO[slot].icon(icon);
    icon.setPosition(0, -8);
    c.add(icon);

    const lbl = this.add.text(0, h / 2 - 20, TAB_INFO[slot].label, {
      fontFamily: 'system-ui, sans-serif',
      fontSize: '16px',
      fontStyle: 'bold',
      color: '#ffffff'
    }).setOrigin(0.5);
    c.add(lbl);
    (c as any)._label = lbl;

    const hit = this.add.zone(0, 0, w, h)
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });
    c.add(hit);

    hit.on('pointerup', () => {
      if (this.activeSlot === slot) return;
      AudioSystem.play('sfx_tap');
      this.activeSlot = slot;
      this.updateTabSelection();
      this.refreshPalette();
    });

    return c;
  }

  private updateTabSelection(): void {
    ALL_SLOTS.forEach((slot) => {
      const tab = this.tabs[slot];
      if (!tab) return;
      const bg = (tab as any)._bg as Phaser.GameObjects.Graphics;
      const w = (tab as any)._w as number;
      const h = (tab as any)._h as number;
      const label = (tab as any)._label as Phaser.GameObjects.Text;
      const active = slot === this.activeSlot;

      bg.clear();
      bg.fillStyle(active ? 0xffd166 : 0x2a3b5a, 1);
      bg.fillRoundedRect(-w / 2, -h / 2, w, h, 18);
      bg.lineStyle(3, active ? 0xffe9a8 : 0x4a5f8a, 1);
      bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 18);

      label.setColor(active ? '#1a2b4a' : '#ffffff');
    });
  }

  // ---------- PARÇA PALETİ ----------

  private refreshPalette(): void {
    this.partsLayer.removeAll(true);

    const defs = getPartsBySlot(this.activeSlot);
    const n = defs.length;
    if (n === 0) return;

    const gap = 14;
    const tileSize = 110;
    const totalW = n * tileSize + (n - 1) * gap;
    const scale = totalW > GAME_WIDTH - 40 ? (GAME_WIDTH - 40) / totalW : 1;
    const startX = (GAME_WIDTH - (totalW * scale)) / 2 + (tileSize * scale) / 2;
    const y = 980;

    defs.forEach((def, i) => {
      const locked = this.isLocked(def.id);
      const part = new Part(
        this,
        startX + i * (tileSize + gap) * scale,
        y,
        def,
        locked
      );
      part.setScale(scale);
      this.partsLayer.add(part);

      // Kilitliyse dokununca geri bildirim
      if (locked) {
        part.setInteractive(
          new Phaser.Geom.Rectangle(-tileSize / 2, -tileSize / 2, tileSize, tileSize),
          Phaser.Geom.Rectangle.Contains
        );
        part.on('pointerup', () => this.showLockedFeedback(def.unlockStars, def.premiumOnly));
      }

      // Parçadan gelen drop sinyalini dinle
      part.on(PART_EVENTS.DROP, (data: { def: any; worldX: number; worldY: number }) => {
        this.events.emit(PART_EVENTS.DROP, data);
      });

      // Giriş animasyonu
      part.setAlpha(0);
      part.y = y + 30;
      this.tweens.add({
        targets: part,
        alpha: 1,
        y,
        duration: 260,
        delay: i * 40,
        ease: 'Back.Out'
      });
    });
  }

  private isLocked(partId: string): boolean {
    if (SaveSystem.isPartUnlocked(partId)) return false;
    const def = getPartById(partId);
    if (!def) return true;
    if (def.premiumOnly && !SaveSystem.isPremium()) return true;
    return SaveSystem.getStars() < def.unlockStars;
  }

  // ---------- PARÇA BIRAKMA ----------

  private onPartDropped(data: { def: any; worldX: number; worldY: number }): void {
    if (this.isTransitioning) return;
    if (!data.def) return;

    // Bırakılan nokta robot alanı içinde mi?
    if (!Phaser.Geom.Rectangle.Contains(this.dropRect, data.worldX, data.worldY)) {
      return;
    }

    // Slot eşleşmesi
    if (data.def.slot !== this.activeSlot) {
      // Kafa parçası gövdeye bırakıldıysa da kabul et — hangi sekmeye aitse o slota
      // Ama basitlik için yalnızca seçili kategoriye ait parçaları kabul et.
      this.flashMessage('Yanlış yer!', 0xff7a7a);
      AudioSystem.play('sfx_error');
      this.robot.playThink();
      return;
    }

    // Açık mı?
    if (this.isLocked(data.def.id)) {
      this.showLockedFeedback(data.def.unlockStars, data.def.premiumOnly);
      return;
    }

    // Parçayı uygula
    this.applyPart(data.def.slot as PartSlot, data.def.id);
  }

  private applyPart(slot: PartSlot, partId: string): void {
    // Zaten bu parça takılıysa küçük bir "pop" göster
    if (this.currentParts[slot] === partId) {
      this.robot.playHappy();
      AudioSystem.play('sfx_robot');
      return;
    }

    SaveSystem.setSelected(slot, partId);
    (this.currentParts as any)[slot] = partId;

    this.robot.rebuild(this.currentParts);

    // Kısa kutlama
    AudioSystem.play('sfx_drop');
    this.playSparkle(this.robot.x, this.robot.y - 60);

    // Konfeti/parıltı
    if (this.allPartsCustomized()) {
      this.time.delayedCall(400, () => this.celebrateCustomization());
    } else {
      this.robot.playHappy();
    }

    // Yeni parça açıldı mı?
    this.checkAutoUnlocks();
  }

  private allPartsCustomized(): boolean {
    const d = SaveSystem.getSelectedParts();
    return ALL_SLOTS.every((slot) => {
      const def = getDefaultForSlot(slot);
      return def && d[slot] && d[slot] !== def.id;
    });
  }

  private celebrateCustomization(): void {
    AudioSystem.play('sfx_confetti');
    this.robot.playDance();
    this.emitConfetti();
    this.flashMessage('Harika! Robotun hazır!', 0xffd166);
  }

  private checkAutoUnlocks(): void {
    const stars = SaveSystem.getStars();
    for (const p of PARTS) {
      if (p.premiumOnly) continue;
      if (p.unlockStars === 0) continue;
      if (SaveSystem.isPartUnlocked(p.id)) continue;
      if (p.unlockStars <= stars) {
        SaveSystem.unlockPart(p.id);
        AudioSystem.play('sfx_unlock');
        this.flashMessage('Yeni parça açıldı!', 0x5adf6e);
        this.refreshPalette();
        break;
      }
    }
  }

  private playSparkle(x: number, y: number): void {
    for (let i = 0; i < 10; i++) {
      const angle = (i / 10) * Math.PI * 2;
      const dist = Phaser.Math.Between(40, 90);
      const s = this.add.circle(x, y, Phaser.Math.Between(3, 6), 0xfff1c2, 1)
        .setDepth(500);
      this.tweens.add({
        targets: s,
        x: x + Math.cos(angle) * dist,
        y: y + Math.sin(angle) * dist,
        alpha: 0,
        scale: 0.2,
        duration: 500,
        ease: 'Cubic.Out',
        onComplete: () => s.destroy()
      });
    }
  }

  // ---------- OYNA BUTONU ----------

  private buildPlayButton(): void {
    const y = 1160;
    const w = GAME_WIDTH - 100;
    const h = 96;

    this.playButton = this.add.container(GAME_WIDTH / 2, y);

    const bg = this.add.graphics();
    bg.fillStyle(0x5adf6e, 1);
    bg.fillRoundedRect(-w / 2, -h / 2, w, h, 26);
    bg.lineStyle(4, 0x38a048, 1);
    bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 26);
    this.playButton.add(bg);

    // Oynat ikonu (üçgen)
    const icon = this.add.graphics();
    icon.fillStyle(0xffffff, 1);
    icon.fillTriangle(-w / 2 + 50, -18, -w / 2 + 50, 18, -w / 2 + 88, 0);
    this.playButton.add(icon);

    const lbl = this.add.text(20, 0, 'Oynaya Başla', {
      fontFamily: 'system-ui, sans-serif',
      fontSize: '30px',
      fontStyle: 'bold',
      color: '#ffffff'
    }).setOrigin(0.5);
    this.playButton.add(lbl);

    const hit = this.add.zone(0, 0, w, h)
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });
    this.playButton.add(hit);

    hit.on('pointerdown', () => {
      this.tweens.add({ targets: this.playButton, scale: 0.96, duration: 80, yoyo: true });
    });
    hit.on('pointerup', () => this.goToMap());

    // Hafif nefes alma
    this.tweens.add({
      targets: this.playButton,
      scale: 1.03,
      duration: 900,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.InOut'
    });
  }

  private goToMap(): void {
    if (this.isTransitioning) return;
    this.isTransitioning = true;

    AudioSystem.play('sfx_tap');
    AudioSystem.play('sfx_robot');

    // Robot dansı → sonra haritaya geç
    this.robot.playDance();

    this.time.delayedCall(1300, () => {
      this.cameras.main.fadeOut(300, 26, 43, 74);
      this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
        this.scene.start('MapScene');
      });
    });
  }

  // ---------- YARDIMCI GÖRSELLER ----------

  private flashMessage(text: string, color: number): void {
    const t = this.add.text(GAME_WIDTH / 2, 260, text, {
      fontFamily: 'system-ui, sans-serif',
      fontSize: '26px',
      fontStyle: 'bold',
      color: '#' + color.toString(16).padStart(6, '0'),
      stroke: '#1e2b45',
      strokeThickness: 4
    }).setOrigin(0.5).setAlpha(0).setDepth(1000);

    this.tweens.add({
      targets: t,
      alpha: 1,
      y: 240,
      duration: 220,
      onComplete: () => {
        this.tweens.add({
          targets: t,
          alpha: 0,
          y: 220,
          delay: 700,
          duration: 300,
          onComplete: () => t.destroy()
        });
      }
    });
  }

  private showLockedFeedback(requiredStars: number, premiumOnly?: boolean): void {
    AudioSystem.play('sfx_error');
    const text = premiumOnly
      ? 'Büyüklerden yardım iste!'
      : `${requiredStars} ⭐ daha topla!`;
    this.flashMessage(text, 0xffd166);
    this.robot.playThink();
  }

  private showHint(text: string): void {
    this.time.delayedCall(600, () => this.flashMessage(text, 0xffd166));
  }

  private emitConfetti(): void {
    const colors = [0xffd166, 0xff8ac4, 0x5adf6e, 0x4aa8ff, 0xb57bff];
    for (let i = 0; i < 50; i++) {
      const angle = Phaser.Math.FloatBetween(-Math.PI, Math.PI);
      const dist = Phaser.Math.Between(100, 380);
      const c = this.add.rectangle(
        GAME_WIDTH / 2, 470,
        Phaser.Math.Between(8, 18),
        Phaser.Math.Between(8, 18),
        colors[i % colors.length]
      ).setDepth(600);
      this.tweens.add({
        targets: c,
        x: GAME_WIDTH / 2 + Math.cos(angle) * dist,
        y: 470 + Math.sin(angle) * dist + 260,
        angle: Phaser.Math.Between(-540, 540),
        alpha: 0,
        duration: Phaser.Math.Between(900, 1600),
        ease: 'Cubic.Out',
        onComplete: () => c.destroy()
      });
    }
  }
}
