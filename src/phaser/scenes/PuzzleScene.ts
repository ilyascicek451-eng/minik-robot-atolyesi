import Phaser from 'phaser';
import { GAME_WIDTH, GAME_HEIGHT } from '@/phaser/config';
import {
  LevelConfig, ArrowType, Facing, Vec2, getLevel, getIsland
} from '@/phaser/data/levels';
import { Robot, RobotParts } from '@/phaser/objects/Robot';
import { ArrowTile, ARROW_EVENTS } from '@/phaser/objects/ArrowTile';
import { Star } from '@/phaser/objects/Star';
import { SaveSystem } from '@/phaser/systems/SaveSystem';
import { AudioSystem } from '@/phaser/systems/AudioSystem';
import { MOVE_STEP_MS } from '@/phaser/data/robotAnim';

interface PuzzleSceneData { levelId: string; }

interface SequenceSlot {
  index: number;
  x: number;
  y: number;
  size: number;
  arrowType: ArrowType | null;
  container?: Phaser.GameObjects.Container;
  bg?: Phaser.GameObjects.Graphics;
}

const ARROW_LABELS: Record<ArrowType, string> = {
  forward: 'İleri',
  left: 'Sol',
  right: 'Sağ',
  jump: 'Zıpla',
  repeat: 'Tekrar'
};

/** "Tekrar et" okunun kaç önceki adımı tekrarlayacağı. */
const REPEAT_REPEAT_COUNT = 2;

export class PuzzleScene extends Phaser.Scene {
  private levelId = '1-1';
  private level!: LevelConfig;
  private cellSize = 80;
  private gridOrigin = { x: 0, y: 0 };
  private gridLayer!: Phaser.GameObjects.Container;
  private robot!: Robot;
  private robotPos: Vec2 = { x: 0, y: 0 };
  private robotFacing: Facing = 'E';
  private starsInWorld: Star[] = [];
  private starsCollected = 0;
  private slots: SequenceSlot[] = [];
  private slotContainer!: Phaser.GameObjects.Container;
  private paletteLayer!: Phaser.GameObjects.Container;
  private paletteTiles: Partial<Record<ArrowType, ArrowTile>> = {};
  private playBtn!: Phaser.GameObjects.Container;
  private clearBtn!: Phaser.GameObjects.Container;
  private backBtn!: Phaser.GameObjects.Container;
  private isRunning = false;
  private isFinished = false;
  private stripTop = 0;
  private stripBottom = 0;

  constructor() { super({ key: 'PuzzleScene' }); }

  init(data: PuzzleSceneData): void {
    this.levelId = data?.levelId ?? '1-1';
    this.starsInWorld = [];
    this.starsCollected = 0;
    this.slots = [];
    this.paletteTiles = {};
    this.isRunning = false;
    this.isFinished = false;
  }

  create(): void {
    this.level = getLevel(this.levelId) ?? getLevel('1-1')!;
    this.robotPos = { x: this.level.start.x, y: this.level.start.y };
    this.robotFacing = this.level.start.facing;

    if (!this.scene.isActive('UIScene')) this.scene.launch('UIScene');
    this.scene.bringToTop('UIScene');

    this.buildBackground();
    this.buildHeader();
    this.buildGrid();
    this.buildSequenceStrip();
    this.buildPalette();
    this.buildActionButtons();
    this.buildBackButton();

    this.cameras.main.fadeIn(260, 26, 43, 74);
  }

  // ============ ARKA PLAN ============

  private buildBackground(): void {
    const island = getIsland(this.level.island);
    const baseColor = island?.backgroundColor ?? 0x8ed1ff;

    const g = this.add.graphics();
    g.fillGradientStyle(baseColor, baseColor, 0x1a2b4a, 0x1a2b4a, 0.9);
    g.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    for (let i = 0; i < 5; i++) {
      const cx = Phaser.Math.Between(60, GAME_WIDTH - 60);
      const cy = Phaser.Math.Between(180, 320);
      const c = this.add.ellipse(cx, cy,
        Phaser.Math.Between(120, 200),
        Phaser.Math.Between(40, 60), 0xffffff, 0.18);
      this.tweens.add({
        targets: c,
        x: cx + Phaser.Math.Between(-40, 40),
        duration: Phaser.Math.Between(4000, 7000),
        yoyo: true, repeat: -1, ease: 'Sine.InOut'
      });
    }
  }

  private buildHeader(): void {
    const island = getIsland(this.level.island);
    this.add.text(GAME_WIDTH / 2, 152, `Bölüm ${this.level.id}`, {
      fontFamily: 'system-ui, sans-serif', fontSize: '30px',
      fontStyle: 'bold', color: '#ffffff',
      stroke: '#1e2b45', strokeThickness: 5
    }).setOrigin(0.5);
    this.add.text(GAME_WIDTH / 2, 190, island?.name ?? '', {
      fontFamily: 'system-ui, sans-serif', fontSize: '18px', color: '#e6eefc'
    }).setOrigin(0.5);
  }

  // ============ IZGARA ============

  private buildGrid(): void {
    const { gridW, gridH } = this.level;
    const available = GAME_WIDTH - 80;
    this.cellSize = Math.min(90, Math.floor(available / Math.max(gridW, gridH)));

    const totalW = gridW * this.cellSize;
    const totalH = gridH * this.cellSize;
    const cx = GAME_WIDTH / 2;
    const cy = 440;
    this.gridOrigin = { x: cx - totalW / 2, y: cy - totalH / 2 };

    this.gridLayer = this.add.container(0, 0);

    const bg = this.add.graphics();
    bg.fillStyle(0x000000, 0.25);
    bg.fillRoundedRect(this.gridOrigin.x - 8, this.gridOrigin.y - 8, totalW + 16, totalH + 16, 20);
    this.gridLayer.add(bg);

    for (let gy = 0; gy < gridH; gy++) {
      for (let gx = 0; gx < gridW; gx++) {
        const px = this.gridOrigin.x + gx * this.cellSize + this.cellSize / 2;
        const py = this.gridOrigin.y + gy * this.cellSize + this.cellSize / 2;
        const isEven = (gx + gy) % 2 === 0;
        const fillColor = isEven ? 0xeaf3ff : 0xd5e6f7;
        const cell = this.add.graphics();
        cell.fillStyle(fillColor, 1);
        cell.fillRoundedRect(
          px - this.cellSize / 2 + 2, py - this.cellSize / 2 + 2,
          this.cellSize - 4, this.cellSize - 4, 12);
        this.gridLayer.add(cell);
      }
    }

    for (const obs of this.level.obstacles) this.drawObstacle(obs);
    this.drawGoal(this.level.goal);
    for (const sp of this.level.stars) this.addStarAt(sp);
    this.buildRobotAtStart();
  }

  private cellCenterToWorld(gx: number, gy: number): { x: number; y: number } {
    return {
      x: this.gridOrigin.x + gx * this.cellSize + this.cellSize / 2,
      y: this.gridOrigin.y + gy * this.cellSize + this.cellSize / 2
    };
  }

  private drawObstacle(pos: Vec2): void {
    const p = this.cellCenterToWorld(pos.x, pos.y);
    const g = this.add.graphics();
    const r = this.cellSize * 0.32;
    g.fillStyle(0x4a5f8a, 1);
    g.fillRoundedRect(p.x - r, p.y - r + 4, r * 2, r * 2 - 6, 14);
    g.fillStyle(0x6a7a9a, 1);
    g.fillRoundedRect(p.x - r + 6, p.y - r + 8, r * 2 - 12, r * 2 - 16, 10);
    g.lineStyle(3, 0x2a3550, 1);
    g.strokeRoundedRect(p.x - r, p.y - r + 4, r * 2, r * 2 - 6, 14);
    this.gridLayer.add(g);
  }

  private drawGoal(pos: Vec2): void {
    const p = this.cellCenterToWorld(pos.x, pos.y);
    const g = this.add.graphics();
    const r = this.cellSize * 0.36;
    g.fillStyle(0xffd166, 0.35);
    g.fillCircle(p.x, p.y, r + 6);
    g.fillStyle(0xffd166, 1);
    g.fillCircle(p.x, p.y, r);
    this.drawStarShape(g, p.x, p.y, 5, r * 0.75, r * 0.34);
    this.gridLayer.add(g);
    this.tweens.add({
      targets: g, alpha: { from: 1, to: 0.7 },
      duration: 900, yoyo: true, repeat: -1, ease: 'Sine.InOut'
    });
  }

  private drawStarShape(
    g: Phaser.GameObjects.Graphics,
    cx: number, cy: number,
    points: number, outerR: number, innerR: number
  ): void {
    const step = Math.PI / points;
    g.fillStyle(0xffffff, 1);
    g.beginPath();
    for (let i = 0; i < points * 2; i++) {
      const rad = i % 2 === 0 ? outerR : innerR;
      const a = -Math.PI / 2 + i * step;
      const px = cx + Math.cos(a) * rad;
      const py = cy + Math.sin(a) * rad;
      if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
    }
    g.closePath();
    g.fillPath();
  }

  private addStarAt(pos: Vec2): void {
    const p = this.cellCenterToWorld(pos.x, pos.y);
    const star = new Star(this, p.x, p.y);
    star.setData('gridPos', pos);
    this.starsInWorld.push(star);
  }

  private buildRobotAtStart(): void {
    const startPos = this.cellCenterToWorld(this.level.start.x, this.level.start.y);
    const saved = SaveSystem.getSelectedParts();
    const parts: RobotParts = {
      head: saved.head ?? 'head_basic',
      body: saved.body ?? 'body_basic',
      arm: saved.arm ?? 'arm_basic',
      wheel: saved.wheel ?? 'wheel_basic',
      antenna: saved.antenna ?? 'antenna_basic',
      color: saved.color ?? 'color_blue'
    };
    this.robot = new Robot(this, startPos.x, startPos.y + this.cellSize * 0.15, parts);
    const scale = Math.min(this.cellSize / 200, 0.5);
    this.robot.setScale(scale);
    const angleMap: Record<Facing, number> = { E: 0, S: 90, W: 180, N: 270 };
    this.robot.setAngle(angleMap[this.level.start.facing]);
  }

  // ============ DİZİ ŞERİDİ ============

  private buildSequenceStrip(): void {
    const slotCount = this.level.maxSlots;
    const perRow = Math.min(8, slotCount);
    const rows = Math.ceil(slotCount / perRow);
    const size = 58;
    const gap = 8;
    const maxRowW = GAME_WIDTH - 80;
    const rowW = Math.min(maxRowW, perRow * size + (perRow - 1) * gap);
    const startX = (GAME_WIDTH - rowW) / 2 + size / 2;
    const baseY = 700;

    this.stripTop = baseY - size / 2 - 16;
    this.stripBottom = baseY + (rows - 1) * (size + gap) + size / 2 + 16;

    const bg = this.add.graphics();
    bg.fillStyle(0x1a2b4a, 0.55);
    bg.fillRoundedRect(24, this.stripTop, GAME_WIDTH - 48, this.stripBottom - this.stripTop, 20);
    this.slotContainer = this.add.container(0, 0);

    this.slots = [];
    for (let i = 0; i < slotCount; i++) {
      const row = Math.floor(i / perRow);
      const col = i % perRow;
      const x = startX + col * (size + gap);
      const y = baseY + row * (size + gap);
      const slot: SequenceSlot = { index: i, x, y, size, arrowType: null };
      slot.bg = this.add.graphics();
      this.drawSlotBg(slot);
      this.slotContainer.add(slot.bg);

      const hit = this.add.zone(x, y, size, size)
        .setOrigin(0.5).setInteractive({ useHandCursor: true });
      this.slotContainer.add(hit);
      hit.on('pointerup', () => {
        if (this.isRunning || this.isFinished) return;
        if (slot.arrowType) this.removeArrowAt(i);
      });

      this.slots.push(slot);
    }
  }

  private drawSlotBg(slot: SequenceSlot): void {
    if (!slot.bg) return;
    const g = slot.bg;
    g.clear();
    const half = slot.size / 2;
    if (slot.arrowType) {
      g.fillStyle(0xfff1a8, 1);
      g.fillRoundedRect(slot.x - half, slot.y - half, slot.size, slot.size, 12);
      g.lineStyle(3, 0xffd166, 1);
      g.strokeRoundedRect(slot.x - half, slot.y - half, slot.size, slot.size, 12);
    } else {
      g.fillStyle(0x2a3b5a, 0.5);
      g.fillRoundedRect(slot.x - half, slot.y - half, slot.size, slot.size, 12);
      g.lineStyle(2, 0x6a7a9a, 0.8);
      g.strokeRoundedRect(slot.x - half, slot.y - half, slot.size, slot.size, 12);
    }
  }

  private getFirstEmptySlot(): SequenceSlot | null {
    return this.slots.find((s) => s.arrowType === null) ?? null;
  }

  private placeArrowInSlot(slot: SequenceSlot, arrowType: ArrowType): void {
    slot.arrowType = arrowType;
    this.drawSlotBg(slot);
    const tile = new ArrowTile(this, slot.x, slot.y, arrowType, 'sequence', slot.index);
    tile.setScale(slot.size / 84);
    tile.playPopIn();
    tile.on(ARROW_EVENTS.REMOVE, () => this.removeArrowAt(slot.index));
    slot.container = tile;
    this.slotContainer.add(tile);
    AudioSystem.play('sfx_drop');
  }

  private removeArrowAt(index: number): void {
    const slot = this.slots[index];
    if (!slot || !slot.arrowType) return;
    slot.arrowType = null;
    slot.container?.destroy();
    slot.container = undefined;
    this.drawSlotBg(slot);
    AudioSystem.play('sfx_tap');
  }

  private clearSequence(): void {
    for (let i = 0; i < this.slots.length; i++) {
      const slot = this.slots[i];
      if (slot.arrowType) {
        slot.arrowType = null;
        slot.container?.destroy();
        slot.container = undefined;
        this.drawSlotBg(slot);
      }
    }
    AudioSystem.play('sfx_tap');
  }

  private collectSequence(): ArrowType[] {
    return this.slots
      .map((s) => s.arrowType)
      .filter((a): a is ArrowType => a !== null);
  }

  // ============ PALET ============

  private buildPalette(): void {
    this.paletteLayer = this.add.container(0, 0);
    const types = this.level.available;
    const n = types.length;
    const gap = 12;
    const size = 84;
    const totalW = n * size + (n - 1) * gap;
    const scale = totalW > GAME_WIDTH - 60 ? (GAME_WIDTH - 60) / totalW : 1;
    const startX = (GAME_WIDTH - totalW * scale) / 2 + (size * scale) / 2;
    const y = 855;

    types.forEach((t, i) => {
      const x = startX + i * (size + gap) * scale;
      const tile = new ArrowTile(this, x, y, t, 'palette', -1);
      tile.setScale(scale);
      this.paletteLayer.add(tile);
      this.paletteTiles[t] = tile;
      tile.on(ARROW_EVENTS.DROP_IN_SLOT,
        (data: { arrowType: ArrowType; worldX: number; worldY: number }) => {
          this.onPaletteDrop(data);
        });
    });

    const labelY = y + size * scale / 2 + 16;
    types.forEach((t, i) => {
      const x = startX + i * (size + gap) * scale;
      this.add.text(x, labelY, ARROW_LABELS[t], {
        fontFamily: 'system-ui, sans-serif', fontSize: '14px', color: '#e6eefc'
      }).setOrigin(0.5, 0);
    });
  }

  private onPaletteDrop(data: { arrowType: ArrowType; worldX: number; worldY: number }): void {
    if (this.isRunning || this.isFinished) return;
    if (data.worldY < this.stripTop || data.worldY > this.stripBottom) return;
    const slot = this.getFirstEmptySlot();
    if (!slot) {
      AudioSystem.play('sfx_error');
      this.flashMessage('Yer doldu! Bir oku sil.', 0xff7a7a);
      return;
    }
    this.placeArrowInSlot(slot, data.arrowType);
  }

  // ============ BUTONLAR ============

  private buildActionButtons(): void {
    const y = 1020;
    const btnH = 90;
    const btnW = (GAME_WIDTH - 60 - 20) / 2;

    this.clearBtn = this.buildButton(
      30 + btnW / 2, y, btnW, btnH, 0x6a7a9a, 'Temizle',
      () => { if (!this.isRunning && !this.isFinished) this.clearSequence(); });

    this.playBtn = this.buildButton(
      30 + btnW + 20 + btnW / 2, y, btnW, btnH, 0x5adf6e, '▶ Başlat',
      () => { if (!this.isRunning && !this.isFinished) this.runSequence(); });

    this.tweens.add({
      targets: this.playBtn, scale: 1.025,
      duration: 900, yoyo: true, repeat: -1, ease: 'Sine.InOut'
    });
  }

  private buildButton(
    x: number, y: number, w: number, h: number,
    color: number, label: string, onClick: () => void
  ): Phaser.GameObjects.Container {
    const c = this.add.container(x, y);
    const bg = this.add.graphics();
    bg.fillStyle(color, 1);
    bg.fillRoundedRect(-w / 2, -h / 2, w, h, 22);
    bg.lineStyle(3, 0x1e2b45, 0.6);
    bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 22);
    c.add(bg);
    const t = this.add.text(0, 0, label, {
      fontFamily: 'system-ui, sans-serif', fontSize: '26px',
      fontStyle: 'bold', color: '#ffffff'
    }).setOrigin(0.5);
    c.add(t);
    const hit = this.add.zone(0, 0, w, h)
      .setOrigin(0.5).setInteractive({ useHandCursor: true });
    c.add(hit);
    hit.on('pointerdown', () => {
      this.tweens.add({ targets: c, scale: 0.95, duration: 80, yoyo: true });
    });
    hit.on('pointerup', onClick);
    return c;
  }

  private buildBackButton(): void {
    const y = 1140;
    const w = 240;
    const h = 72;
    this.backBtn = this.add.container(GAME_WIDTH / 2, y);
    const bg = this.add.graphics();
    bg.fillStyle(0x2a3b5a, 1);
    bg.fillRoundedRect(-w / 2, -h / 2, w, h, 20);
    bg.lineStyle(3, 0x4a5f8a, 1);
    bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 20);
    this.backBtn.add(bg);
    const t = this.add.text(0, 0, '‹ Adalar', {
      fontFamily: 'system-ui, sans-serif', fontSize: '24px',
      fontStyle: 'bold', color: '#ffffff'
    }).setOrigin(0.5);
    this.backBtn.add(t);
    const hit = this.add.zone(0, 0, w, h)
      .setOrigin(0.5).setInteractive({ useHandCursor: true });
    this.backBtn.add(hit);
    hit.on('pointerup', () => {
      if (this.isRunning) return;
      AudioSystem.play('sfx_tap');
      this.cameras.main.fadeOut(240, 26, 43, 74);
      this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE,
        () => this.scene.start('MapScene'));
    });
  }

  // ============ YARDIMCI ============

  private flashMessage(text: string, color: number): void {
    const t = this.add.text(GAME_WIDTH / 2, 240, text, {
      fontFamily: 'system-ui, sans-serif', fontSize: '24px',
      fontStyle: 'bold',
      color: '#' + color.toString(16).padStart(6, '0'),
      stroke: '#1e2b45', strokeThickness: 4
    }).setOrigin(0.5).setAlpha(0).setDepth(2000);

    this.tweens.add({
      targets: t, alpha: 1, y: 225, duration: 220,
      onComplete: () => {
        this.tweens.add({
          targets: t, alpha: 0, y: 205,
          delay: 800, duration: 300,
          onComplete: () => t.destroy()
        });
      }
    });
  }

  // ============ YÜRÜTME MOTORU ============

  private runSequence(): void {
    if (this.isRunning || this.isFinished) return;
    const seq = this.collectSequence();
    if (seq.length === 0) {
      this.flashMessage('Önce ok ekle!', 0xffd166);
      AudioSystem.play('sfx_error');
      return;
    }
    this.isRunning = true;
    AudioSystem.play('sfx_tap');
    this.paletteLayer.setAlpha(0.4);

    const expanded = this.expandSequence(seq);
    this.executeStep(expanded, 0);
  }

  private expandSequence(seq: ArrowType[]): ArrowType[] {
    const out: ArrowType[] = [];
    for (const a of seq) {
      if (a === 'repeat') {
        const chunk = out.slice(-REPEAT_REPEAT_COUNT);
        if (chunk.length > 0) out.push(...chunk);
      } else {
        out.push(a);
      }
    }
    return out;
  }

  private executeStep(steps: ArrowType[], i: number): void {
    if (this.isFinished) return;
    if (this.cellIsGoal(this.robotPos)) {
      this.endLevel(true);
      return;
    }
    if (i >= steps.length) {
      this.time.delayedCall(220, () => {
        if (this.cellIsGoal(this.robotPos)) this.endLevel(true);
        else this.endLevel(false, 'Hedefe ulaşamadım. Tekrar dene!');
      });
      return;
    }
    this.executeOne(steps[i], () => this.executeStep(steps, i + 1));
  }

  private executeOne(step: ArrowType, done: () => void): void {
    switch (step) {
      case 'forward':
        this.moveRobot(1, done);
        break;
      case 'left':
        this.robotFacing = this.turnLeft(this.robotFacing);
        this.robot.setFacing(this.robotFacing);
        this.time.delayedCall(240, () => this.moveRobot(1, done));
        break;
      case 'right':
        this.robotFacing = this.turnRight(this.robotFacing);
        this.robot.setFacing(this.robotFacing);
        this.time.delayedCall(240, () => this.moveRobot(1, done));
        break;
      case 'jump':
        this.jumpRobot(done);
        break;
      default:
        done();
    }
  }

  private moveRobot(cells: number, done: () => void): void {
    const delta = this.dirDelta(this.robotFacing);
    let remaining = cells;

    const step = () => {
      if (remaining <= 0) { done(); return; }
      const nx = this.robotPos.x + delta.dx;
      const ny = this.robotPos.y + delta.dy;
      if (!this.isInside(nx, ny) || this.isObstacle(nx, ny)) {
        this.robot.playThink();
        AudioSystem.play('sfx_error');
        this.flashMessage('Hmm, oraya gidemem!', 0xffd166);
        this.time.delayedCall(500, done);
        return;
      }
      const target = this.cellCenterToWorld(nx, ny);
      this.tweens.add({
        targets: this.robot,
        x: target.x,
        y: target.y + this.cellSize * 0.15,
        duration: MOVE_STEP_MS,
        ease: 'Sine.InOut',
        onComplete: () => {
          this.robotPos = { x: nx, y: ny };
          this.collectStarsAt(this.robotPos);
          remaining--;
          step();
        }
      });
    };
    step();
  }

  private jumpRobot(done: () => void): void {
    const delta = this.dirDelta(this.robotFacing);
    const nx = this.robotPos.x + delta.dx * 2;
    const ny = this.robotPos.y + delta.dy * 2;

    if (!this.isInside(nx, ny) || this.isObstacle(nx, ny)) {
      this.robot.playThink();
      AudioSystem.play('sfx_error');
      this.flashMessage('Çok uzak!', 0xffd166);
      this.time.delayedCall(500, done);
      return;
    }

    const target = this.cellCenterToWorld(nx, ny);
    const baseScale = this.robot.scale;

    this.tweens.add({
      targets: this.robot,
      x: target.x,
      y: target.y + this.cellSize * 0.15,
      duration: MOVE_STEP_MS * 1.6,
      ease: 'Quad.InOut',
      onStart: () => {
        this.tweens.add({
          targets: this.robot,
          scale: baseScale * 1.2,
          duration: MOVE_STEP_MS * 0.8,
          yoyo: true, ease: 'Sine.InOut'
        });
      },
      onComplete: () => {
        this.robot.setScale(baseScale);
        this.robotPos = { x: nx, y: ny };
        this.collectStarsAt(this.robotPos);
        done();
      }
    });
  }

  private collectStarsAt(pos: Vec2): void {
    const match = this.starsInWorld.find((s) => {
      const p = s.getData('gridPos') as Vec2 | undefined;
      return p && p.x === pos.x && p.y === pos.y && !s.isCollected();
    });
    if (match) {
      match.collect();
      this.starsCollected++;
      AudioSystem.play('sfx_star');
    }
  }

  private cellIsGoal(pos: Vec2): boolean {
    return pos.x === this.level.goal.x && pos.y === this.level.goal.y;
  }

  private isInside(x: number, y: number): boolean {
    return x >= 0 && y >= 0 && x < this.level.gridW && y < this.level.gridH;
  }

  private isObstacle(x: number, y: number): boolean {
    return this.level.obstacles.some((o) => o.x === x && o.y === y);
  }

  private dirDelta(f: Facing): { dx: number; dy: number } {
    return {
      E: { dx: 1, dy: 0 },
      S: { dx: 0, dy: 1 },
      W: { dx: -1, dy: 0 },
      N: { dx: 0, dy: -1 }
    }[f];
  }

  private turnLeft(f: Facing): Facing {
    return ({ E: 'N', N: 'W', W: 'S', S: 'E' } as Record<Facing, Facing>)[f];
  }

  private turnRight(f: Facing): Facing {
    return ({ E: 'S', S: 'W', W: 'N', N: 'E' } as Record<Facing, Facing>)[f];
  }

  // ============ BİTİŞ ============

  private endLevel(won: boolean, message?: string): void {
    if (this.isFinished) return;
    this.isFinished = true;
    this.isRunning = false;

    if (won) {
      const totalReward = this.level.reward + this.starsCollected;
      const firstTime = !SaveSystem.isLevelCompleted(this.levelId);
      SaveSystem.markLevelCompleted(this.levelId);
      SaveSystem.addStars(totalReward);
      this.game.events.emit('ui:starsChanged');

      AudioSystem.play('sfx_success');
      this.robot.playHappy();
      this.time.delayedCall(320, () => {
        this.robot.playDance();
        AudioSystem.play('sfx_confetti');
      });
      this.emitConfetti();

      this.time.delayedCall(1400, () => this.showWinPanel(totalReward, firstTime));
    } else {
      AudioSystem.play('sfx_error');
      this.robot.playThink();
      this.flashMessage(message ?? 'Tekrar dene!', 0xffd166);
      this.time.delayedCall(1200, () => {
        this.isFinished = false;
        this.isRunning = false;
        this.paletteLayer.setAlpha(1);
      });
    }
  }

  private showWinPanel(reward: number, firstTime: boolean): void {
    const root = this.add.container(0, 0).setDepth(3000);
    const blocker = this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x000000, 0.7)
      .setOrigin(0).setInteractive();
    root.add(blocker);

    const pw = GAME_WIDTH - 100;
    const ph = 560;
    const px = 50;
    const py = (GAME_HEIGHT - ph) / 2;

    const panel = this.add.graphics();
    panel.fillStyle(0x2a3b5a, 1);
    panel.fillRoundedRect(px, py, pw, ph, 32);
    panel.lineStyle(4, 0xffd166, 1);
    panel.strokeRoundedRect(px, py, pw, ph, 32);
    root.add(panel);

    const title = this.add.text(GAME_WIDTH / 2, py + 70, 'Harika!', {
      fontFamily: 'system-ui, sans-serif', fontSize: '48px',
      fontStyle: 'bold', color: '#ffd166'
    }).setOrigin(0.5);
    root.add(title);

    const sub = this.add.text(
      GAME_WIDTH / 2, py + 130,
      firstTime ? 'Bölüm tamamlandı!' : 'Tekrar tamamlandı!',
      { fontFamily: 'system-ui, sans-serif', fontSize: '22px', color: '#e6eefc' }
    ).setOrigin(0.5);
    root.add(sub);

    const starRow = this.add.container(GAME_WIDTH / 2, py + 240);
    const starG = this.add.graphics();
    this.drawStarShape(starG, 0, 0, 5, 42, 19);
    starRow.add(starG);
    const rewardT = this.add.text(56, 0, `+${reward}`, {
      fontFamily: 'system-ui, sans-serif', fontSize: '44px',
      fontStyle: 'bold', color: '#ffd166'
    }).setOrigin(0, 0.5);
    starRow.add(rewardT);
    root.add(starRow);

    const btnW = (pw - 80) / 2;
    const btnH = 90;
    const btnY = py + ph - 90;

    const retry = this.buildButton(
      px + 40 + btnW / 2, btnY, btnW, btnH, 0x6a7a9a, '↻ Tekrar',
      () => this.scene.start('PuzzleScene', { levelId: this.levelId })
    );
    root.add(retry);

    const nextId = this.getNextLevelId();
    if (nextId) {
      const next = this.buildButton(
        px + 40 + btnW + 20 + btnW / 2, btnY, btnW, btnH,
        0x5adf6e, 'İleri ›',
        () => this.scene.start('PuzzleScene', { levelId: nextId })
      );
      root.add(next);
    } else {
      const map = this.buildButton(
        px + 40 + btnW + 20 + btnW / 2, btnY, btnW, btnH,
        0x5adf6e, 'Adalar', () => this.scene.start('MapScene')
      );
      root.add(map);
    }

    root.setAlpha(0);
    this.tweens.add({ targets: root, alpha: 1, duration: 260 });
  }

  private getNextLevelId(): string | null {
    const island = this.level.island;
    const idx = this.level.index;
    const maxIdx = getIsland(island)?.levelCount ?? 10;
    if (idx < maxIdx) return `${island}-${idx + 1}`;
    if (island < 6) return `${island + 1}-1`;
    return null;
  }

  private emitConfetti(): void {
    const colors = [0xffd166, 0xff8ac4, 0x5adf6e, 0x4aa8ff, 0xb57bff];
    for (let i = 0; i < 70; i++) {
      const angle = Phaser.Math.FloatBetween(-Math.PI, Math.PI);
      const dist = Phaser.Math.Between(100, 400);
      const c = this.add.rectangle(
        GAME_WIDTH / 2, 400,
        Phaser.Math.Between(8, 18),
        Phaser.Math.Between(8, 18),
        colors[i % colors.length]
      ).setDepth(2500);
      this.tweens.add({
        targets: c,
        x: GAME_WIDTH / 2 + Math.cos(angle) * dist,
        y: 400 + Math.sin(angle) * dist + 300,
        angle: Phaser.Math.Between(-540, 540),
        alpha: 0,
        duration: Phaser.Math.Between(900, 1600),
        ease: 'Cubic.Out',
        onComplete: () => c.destroy()
      });
    }
  }
}
