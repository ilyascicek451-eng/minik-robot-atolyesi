import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '@/phaser/config';
import {
  ISLANDS, IslandConfig, getLevelsForIsland, isLevelUnlocked, isIslandUnlocked
} from '@/phaser/data/levels';
import { SaveSystem } from '@/phaser/systems/SaveSystem';
import { AudioSystem } from '@/phaser/systems/AudioSystem';
import { ParentalGate } from '@/phaser/systems/ParentalGate';

/**
 * Ada haritası: 6 ada dikey şeritte listelenir.
 * Ücretsiz adalar (1-2) doğrudan açılır.
 * Premium adalar (3-6) için ebeveyn kapısı zorunludur.
 * Bir ada seçilince alt panelde o adanın 10 bölümü gösterilir.
 */

export class MapScene extends Phaser.Scene {
  private selectedIsland = 1;
  private islandLayer!: Phaser.GameObjects.Container;
  private levelLayer!: Phaser.GameObjects.Container;
  private backButton!: Phaser.GameObjects.Container;
  private islandNodes: Partial<Record<number, Phaser.GameObjects.Container>> = {};

  constructor() {
    super({ key: 'MapScene' });
  }

  create(): void {
    // UIScene üstte
    if (!this.scene.isActive('UIScene')) {
      this.scene.launch('UIScene');
    }
    this.scene.bringToTop('UIScene');

    this.buildBackground();
    this.buildIslandRow();
    this.buildLevelPanel();
    this.buildBackButton();

    this.cameras.main.fadeIn(260, 26, 43, 74);

    // İlk açılışta 1. adayı seç
    this.selectIsland(1);
  }

  // ---------- ARKA PLAN ----------

  private buildBackground(): void {
    const g = this.add.graphics();
    g.fillGradientStyle(0x1a2b4a, 0x1a2b4a, 0x24365a, 0x24365a, 1);
    g.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // Dekoratif yıldızlar / noktalar
    for (let i = 0; i < 40; i++) {
      const x = Phaser.Math.Between(0, GAME_WIDTH);
      const y = Phaser.Math.Between(0, GAME_HEIGHT);
      const r = Phaser.Math.FloatBetween(1, 2.5);
      const a = Phaser.Math.FloatBetween(0.15, 0.5);
      this.add.circle(x, y, r, 0xc8d4ea, a);
    }

    this.add.text(GAME_WIDTH / 2, 130, 'Adalar', {
      fontFamily: 'system-ui, sans-serif',
      fontSize: '40px',
      fontStyle: 'bold',
      color: '#ffffff',
      stroke: '#1e2b45',
      strokeThickness: 5
    }).setOrigin(0.5);
  }

  // ---------- ADA SATIRI ----------

  private buildIslandRow(): void {
    this.islandLayer = this.add.container(0, 0);

    // 6 ada — 2 sütun × 3 satır
    const cols = 3;
    const rows = 2;
    const cellW = (GAME_WIDTH - 60) / cols;
    const cellH = 190;
    const startX = 30;
    const startY = 200;

    ISLANDS.forEach((island, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const cx = startX + col * cellW + cellW / 2;
      const cy = startY + row * cellH + cellH / 2;
      const node = this.buildIslandNode(island, cx, cy, cellW - 20, cellH - 30);
      this.islandNodes[island.id] = node;
      this.islandLayer.add(node);
    });
  }

  private buildIslandNode(
    island: IslandConfig,
    x: number, y: number,
    w: number, h: number
  ): Phaser.GameObjects.Container {
    const c = this.add.container(x, y);
    const unlocked = isIslandUnlocked(island.id, SaveSystem.isPremium());

    // Zemin (ada görünümü)
    const g = this.add.graphics();
    // Gölge
    g.fillStyle(0x000000, 0.25);
    g.fillEllipse(0, h / 2 - 10, w * 0.85, 26);
    // Su/adası
    g.fillStyle(island.backgroundColor, 1);
    g.fillRoundedRect(-w / 2, -h / 2, w, h - 10, 26);
    g.lineStyle(4, island.accentColor, 1);
    g.strokeRoundedRect(-w / 2, -h / 2, w, h - 10, 26);
    c.add(g);

    // Ada numarası (büyük, yuvarlak)
    const circle = this.add.circle(0, -20, 38, island.accentColor, 1);
    circle.setStrokeStyle(4, 0x1e2b45, 1);
    c.add(circle);

    const num = this.add.text(0, -20, island.id.toString(), {
      fontFamily: 'system-ui, sans-serif',
      fontSize: '44px',
      fontStyle: 'bold',
      color: '#1e2b45'
    }).setOrigin(0.5);
    c.add(num);

    // Ada adı (küçük)
    const name = this.add.text(0, 30, island.name, {
      fontFamily: 'system-ui, sans-serif',
      fontSize: '18px',
      fontStyle: 'bold',
      color: '#ffffff',
      stroke: '#1e2b45',
      strokeThickness: 3,
      align: 'center',
      wordWrap: { width: w - 20 }
    }).setOrigin(0.5);
    c.add(name);

    // Kilit ikonu (kilitliyse)
    if (!unlocked) {
      const lock = this.add.container(0, -20);
      const lockG = this.add.graphics();
      lockG.fillStyle(0x1a2b4a, 0.75);
      lockG.fillRoundedRect(-38, -38, 76, 76, 20);
      lockG.lineStyle(4, 0xffffff, 0.6);
      lockG.strokeRoundedRect(-38, -38, 76, 76, 20);
      lock.add(lockG);

      const icon = this.add.graphics();
      icon.fillStyle(0xffd166, 1);
      icon.fillRoundedRect(-14, -2, 28, 20, 5);
      icon.lineStyle(4, 0xffd166, 1);
      icon.beginPath();
      icon.arc(0, -2, 9, Phaser.Math.DegToRad(180), Phaser.Math.DegToRad(360), false);
      icon.strokePath();
      lock.add(icon);
      c.add(lock);
    }

    // Seçim vurgusu için ayrı bir grafik
    const highlight = this.add.graphics();
    highlight.lineStyle(5, 0xfff1a8, 1);
    highlight.strokeRoundedRect(-w / 2 - 2, -h / 2 - 2, w + 4, h + 2, 28);
    highlight.setVisible(false);
    c.add(highlight);
    (c as any)._highlight = highlight;

    // Dokunma
    const hit = this.add.zone(0, 0, w, h)
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });
    c.add(hit);

    hit.on('pointerdown', () => {
      this.tweens.add({ targets: c, scale: 0.95, duration: 80, yoyo: true });
    });
    hit.on('pointerup', () => this.onIslandTap(island));

    return c;
  }

  private onIslandTap(island: IslandConfig): void {
    AudioSystem.play('sfx_tap');
    const unlocked = isIslandUnlocked(island.id, SaveSystem.isPremium());

    if (!unlocked) {
      // Ebeveyn kapısı
      ParentalGate.show(this, {
        title: 'Bu ada kilitli',
        onSuccess: () => {
          // Ebeveyn onayı geçti — premium mağaza panelini aç (UIScene üstünde)
          this.game.events.emit('ui:openStore');
        }
      });
      return;
    }

    this.selectIsland(island.id);
  }

  private selectIsland(islandId: number): void {
    this.selectedIsland = islandId;

    // Vurguları güncelle
    for (const [id, node] of Object.entries(this.islandNodes)) {
      const hl = (node as any)._highlight as Phaser.GameObjects.Graphics;
      if (hl) hl.setVisible(parseInt(id) === islandId);
    }

    this.refreshLevelPanel();
  }

  // ---------- BÖLÜM PANELİ ----------

  private buildLevelPanel(): void {
    this.levelLayer = this.add.container(0, 0);
    this.add.text(GAME_WIDTH / 2, 620, 'Bölümler', {
      fontFamily: 'system-ui, sans-serif',
      fontSize: '24px',
      fontStyle: 'bold',
      color: '#c8d4ea'
    }).setOrigin(0.5);
  }

  private refreshLevelPanel(): void {
    this.levelLayer.removeAll(true);

    const island = ISLANDS.find((i) => i.id === this.selectedIsland);
    if (!island) return;

    const levels = getLevelsForIsland(island.id);
    const premium = SaveSystem.isPremium();
    const completed = SaveSystem.snapshot().completedLevels;

    // 5 sütun × 2 satır (10 bölüm)
    const cols = 5;
    const gap = 12;
    const cellW = (GAME_WIDTH - 60 - (cols - 1) * gap) / cols;
    const cellH = 110;
    const startX = 30 + cellW / 2;
    const startY = 700;

    levels.forEach((level, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const cx = startX + col * (cellW + gap);
      const cy = startY + row * (cellH + gap);

      const unlocked = isLevelUnlocked(level.id, completed, premium);
      const done = completed.includes(level.id);

      const node = this.buildLevelNode(level.id, level.index, cx, cy, cellW, cellH, unlocked, done);
      this.levelLayer.add(node);
    });
  }

  private buildLevelNode(
    levelId: string,
    index: number,
    x: number, y: number,
    w: number, h: number,
    unlocked: boolean, done: boolean
  ): Phaser.GameObjects.Container {
    const c = this.add.container(x, y);

    const bg = this.add.graphics();
    let fill = 0x2a3b5a;
    let stroke = 0x4a5f8a;
    if (done) { fill = 0x5adf6e; stroke = 0x38a048; }
    else if (unlocked) { fill = 0x3a5f96; stroke = 0x4aa8ff; }

    bg.fillStyle(fill, 1);
    bg.fillRoundedRect(-w / 2, -h / 2, w, h, 18);
    bg.lineStyle(3, stroke, 1);
    bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 18);
    c.add(bg);

    // Bölüm numarası
    const num = this.add.text(0, 0, index.toString(), {
      fontFamily: 'system-ui, sans-serif',
      fontSize: '40px',
      fontStyle: 'bold',
      color: unlocked ? '#ffffff' : '#6a7a9a'
    }).setOrigin(0.5);
    c.add(num);

    // Yıldız (tamamlandıysa)
    if (done) {
      const star = this.add.graphics();
      this.drawStar(star, 0, h / 2 - 16, 10);
      c.add(star);
    }

    // Kilit (kilitliyse)
    if (!unlocked) {
      const lock = this.add.graphics();
      lock.fillStyle(0x1a2b4a, 0.8);
      lock.fillRoundedRect(-w / 2, -h / 2, w, h, 18);
      c.add(lock);
      const lockIcon = this.add.graphics();
      lockIcon.fillStyle(0xffd166, 1);
      lockIcon.fillRoundedRect(-9, -2, 18, 14, 4);
      lockIcon.lineStyle(3, 0xffd166, 1);
      lockIcon.beginPath();
      lockIcon.arc(0, -2, 7, Phaser.Math.DegToRad(180), Phaser.Math.DegToRad(360), false);
      lockIcon.strokePath();
      c.add(lockIcon);
    }

    // Dokunma
    const hit = this.add.zone(0, 0, w, h)
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });
    c.add(hit);

    hit.on('pointerdown', () => {
      if (unlocked) this.tweens.add({ targets: c, scale: 0.94, duration: 80, yoyo: true });
    });
    hit.on('pointerup', () => {
      if (!unlocked) {
        AudioSystem.play('sfx_error');
        return;
      }
      this.startLevel(levelId);
    });

    return c;
  }

  private drawStar(g: Phaser.GameObjects.Graphics, cx: number, cy: number, r: number): void {
    const pts = 5;
    const step = Math.PI / pts;
    g.fillStyle(0xffd166, 1);
    g.beginPath();
    for (let i = 0; i < pts * 2; i++) {
      const rad = i % 2 === 0 ? r : r * 0.45;
      const a = -Math.PI / 2 + i * step;
      const px = cx + Math.cos(a) * rad;
      const py = cy + Math.sin(a) * rad;
      if (i === 0) g.moveTo(px, py);
      else g.lineTo(px, py);
    }
    g.closePath();
    g.fillPath();
  }

  private startLevel(levelId: string): void {
    AudioSystem.play('sfx_tap');
    this.cameras.main.fadeOut(280, 26, 43, 74);
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
      this.scene.start('PuzzleScene', { levelId });
    });
  }

  // ---------- GERİ ----------

  private buildBackButton(): void {
    const y = 1100;
    const w = 260;
    const h = 90;
    this.backButton = this.add.container(GAME_WIDTH / 2, y);

    const bg = this.add.graphics();
    bg.fillStyle(0x2a3b5a, 1);
    bg.fillRoundedRect(-w / 2, -h / 2, w, h, 22);
    bg.lineStyle(3, 0x4a5f8a, 1);
    bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 22);
    this.backButton.add(bg);

    const lbl = this.add.text(0, 0, '‹ Atölye', {
      fontFamily: 'system-ui, sans-serif',
      fontSize: '28px',
      fontStyle: 'bold',
      color: '#ffffff'
    }).setOrigin(0.5);
    this.backButton.add(lbl);

    const hit = this.add.zone(0, 0, w, h)
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });
    this.backButton.add(hit);

    hit.on('pointerdown', () => {
      this.tweens.add({ targets: this.backButton, scale: 0.94, duration: 80, yoyo: true });
    });
    hit.on('pointerup', () => {
      AudioSystem.play('sfx_tap');
      this.cameras.main.fadeOut(240, 26, 43, 74);
      this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
        this.scene.start('WorkshopScene');
      });
    });
  }
}
